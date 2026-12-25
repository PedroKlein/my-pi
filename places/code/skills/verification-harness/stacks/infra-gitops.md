# Stack · Infrastructure & GitOps

For repos that declare infrastructure — Kubernetes manifests, Helm charts, Kustomize overlays, Flux/Argo apps, Crossplane compositions, Terraform, Pulumi. The tests are structural (does it parse, does it apply, does it satisfy policy?) and behavioral (does the declared state match the running state?).

## Detection signature

Any of these is a positive infra signal:

**Filename-based (fast path):**

- `flux-system/` directory (Flux GitOps)
- `kustomization.yaml` / `kustomization.yml` (Kustomize)
- `Chart.yaml` + `templates/` (Helm chart)
- `crossplane.yaml`, `providers/`, `compositions/` (Crossplane)
- ArgoCD `Application` / `AppProject` CRDs in-repo
- Terraform: `*.tf`, `terraform.tfstate*`, `.terraform.lock.hcl`
- Pulumi: `Pulumi.yaml`, `Pulumi.<stack>.yaml`
- Vanilla K8s manifests: any `apiVersion:` + `kind:` YAML under `manifests/`, `k8s/`, `deploy/`, `infra/`
- CI hints: `.github/workflows/deploy.yml`, targets calling `kubectl`, `flux`, `argocd`, `helm`, `terraform`

**Content-based (fallback — catches repos with unconventional filenames):**

Run this grep at scan time — real GitOps repos frequently name their manifests by function (`onboarding.yaml`, `landscapes.yaml`, `platform.yaml`) rather than by convention:

```sh
grep -RlE '^kind:[[:space:]]+(Application|AppProject|Kustomization|GitRepository|HelmRelease|HelmRepository|Composition|CompositeResourceDefinition|ResourceGraphDefinition|ClusterSecretStore|SecretStore|ExternalSecret|CustomResourceDefinition|Deployment|StatefulSet|Namespace|ClusterRole|ClusterRoleBinding|Role|RoleBinding|Certificate|Issuer|ClusterIssuer)$' \
  --include='*.yaml' --include='*.yml' . 2>/dev/null | head -5
```

A non-empty result on repos with **zero** conventional filenames indicates a GitOps-adjacent repo the fast path missed — e.g., `concur-infrastructure/platform` layout with `mcp-config/flux/*.yaml` for reconcilers, `mcp-config/rbac/*.yaml` for permissions, `mcp-config/eso/*.yaml` for secrets.

Modern operators to recognize (2026):

- **KRO** (Kube Resource Orchestrator) — `ResourceGraphDefinition` kind; the modern successor to Crossplane compositions in SAP ecosystems and beyond
- **External Secrets Operator** — `ClusterSecretStore`, `SecretStore`, `ExternalSecret`
- **cert-manager** — `Certificate`, `Issuer`, `ClusterIssuer`
- **Flux v2** — `GitRepository`, `Kustomization`, `HelmRepository`, `HelmRelease`, `Alert`, `Provider`
- **ArgoCD** — `Application`, `AppProject`, `ApplicationSet`

Layout hint: `apps/`, `clusters/`, `infrastructure/`, `platform/`, `mcp-config/`, `rgds/` directories strongly imply GitOps monorepo.

## Method table

| Method | Tool | Command | Tier | Counter-metric |
|---|---|---|---|---|
| YAML lint | [`yamllint`](https://yamllint.readthedocs.io) | `yamllint -c .yamllint.yaml .` | T0 | `.yamllint.yaml` in repo; rules chosen deliberately (not defaults) |
| K8s schema validation | [`kubeconform`](https://github.com/yannh/kubeconform) | `kubeconform -strict -summary -kubernetes-version 1.30.0 manifests/` | T0 | Schema version matches cluster in use; CRDs registered via `-schema-location` |
| Manifest dry-run | `kubectl` | `kubectl apply --dry-run=server -f manifests/ --output=yaml` | T1 | `--dry-run=server` (not `client`); catches admission-webhook rejects |
| Kustomize build | `kustomize` | `kustomize build overlays/prod \| kubeconform -strict -summary -kubernetes-version 1.30.0` | T1 | Every overlay builds; base+overlay round-trip preserved |
| Helm template | `helm` | `helm template myrelease charts/myapp --values values-prod.yaml \| kubeconform -strict` | T1 | Values file per environment; no `--set` flags in CI |
| Helm lint | `helm` | `helm lint charts/myapp --values values-prod.yaml` | T0 | Zero errors; warnings triaged |
| Policy (OPA / Rego) | [`conftest`](https://www.conftest.dev) | `conftest test --policy policies/ manifests/` | T1 | Policies versioned; policy PRs reviewed like code |
| Policy (native) | [`kyverno`](https://kyverno.io) CLI | `kyverno test tests/ --values values.yaml` | T1 | Test cases per policy; positive + negative examples |
| Crossplane render | `crossplane beta render` | `crossplane beta render xr.yaml composition.yaml functions.yaml` | T1 | Rendered composite resource kubeconform-clean |
| Crossplane compose test | `crossplane beta render` + jq | `crossplane beta render ... \| yq eval '.status' -` (assert expected resources) | T2 | Every composition has at least one positive render test |
| Flux tree / dependency | `flux` | `flux tree kustomization <name>` (in-cluster) or `flux build kustomization <name> --path ./` (offline) | T1 | `--path` build ≠ apply; catches ref drift before merge |
| Argo diff | `argocd` | `argocd app diff <app-name>` | T1 | Runs against dry-run before merge; expected diff documented |
| Kubectl diff (drift detection) | `kubectl` | `kubectl diff -f manifests/` (against live cluster) | T2 | Nonzero exit = drift; unexpected drift blocks merge |
| Terraform lint | `terraform fmt` + `terraform validate` | `terraform fmt -check -recursive && terraform validate` | T0 | State-file version pinned; no `terraform apply` in PR |
| Terraform plan | `terraform plan -out=tfplan && terraform show -json tfplan \| jq .` | Same | T1 | Plan JSON diffed against expected changes; unplanned resource-destroy blocks merge |
| Terraform policy | [`checkov`](https://www.checkov.io) or [`tfsec`](https://github.com/aquasecurity/tfsec) | `checkov -d . --framework terraform` | T1 | Every skip has a documented rationale |
| Ansible lint | `ansible-lint` | `ansible-lint --strict playbooks/` | T0 | Same as other linters — no blanket skips |
| Docker | `hadolint` | `hadolint Dockerfile` | T0 | Warnings acknowledged; multi-stage build pattern preferred |
| Image scan | `trivy` / `grype` | `trivy image --severity HIGH,CRITICAL --exit-code 1 <image>` | T1 | CVE ignores stored in `.trivyignore` with expiry dates |
| Manifest golden test | Custom | `kustomize build ... > out.yaml && diff -u expected.yaml out.yaml` | T1 | Golden reviewed on every intentional change |
| KRO ResourceGraphDefinition validation | `kubectl` server dry-run against a cluster with the KRO operator | `kubectl apply --dry-run=server -f rgds/*.yaml` | T1 | RGD schema versions pinned; graph resolvability tested per environment |
| ExternalSecrets validation | `kubectl` dry-run + reachability probe | `kubectl apply --dry-run=server -f eso/ && kubectl auth can-i get secret --as=system:serviceaccount:eso:eso-controller` | T1 | Every `ClusterSecretStore` has a documented backing store; RBAC verified |
| Cluster smoke | Custom + `kubectl wait` | `kubectl apply -f manifests/ && kubectl wait --for=condition=ready pod --all --timeout=180s` | T2 | Runs against ephemeral cluster (kind/k3d), not staging |
| Chaos / fault | [`chaos-mesh`](https://chaos-mesh.org) / [`litmus`](https://litmuschaos.io) | `chaosctl experiment ...` in a canary environment | T3 | Blast radius bounded (namespace-scoped); expected recovery documented |

## Exact commands the harness scaffolds

Minimal set (any infra repo):

```sh
yamllint -c .yamllint.yaml .
kubeconform -strict -summary -kubernetes-version 1.30.0 manifests/
# For each overlay:
kustomize build overlays/prod | kubeconform -strict -summary -kubernetes-version 1.30.0
```

Recommended additions (proposed via ask_user):

```sh
conftest test --policy policies/ manifests/                 # OPA/Rego
helm template myrelease charts/myapp --values values-prod.yaml | kubeconform -strict
flux build kustomization apps-prod --path ./clusters/prod   # if Flux
argocd app diff <app-name>                                  # if Argo (needs cluster login)
```

Terraform additions (if applicable):

```sh
terraform fmt -check -recursive
terraform validate
checkov -d . --framework terraform
```

## Drift detection heuristic

The GitOps promise is: git = truth. Drift = the cluster diverged from git. Detecting drift is the harness's job.

Three signals, weakest to strongest:

1. **Config-only drift** — `kubectl diff -f manifests/` shows differences. Fast, cheap, catches human `kubectl edit`.
2. **Reconciler drift** — Flux/Argo show `HealthStatus != Healthy` or `SyncStatus != Synced` while the reconciler is enabled. Indicates the reconciler cannot converge.
3. **Semantic drift** — the resource exists and matches git, but its runtime behavior differs (secret rotated externally, PVC bound to a different backend). Requires custom health probes; not detectable by `diff`.

Rule: the harness proposes `kubectl diff` + reconciler-health check as the drift-detection baseline. Semantic drift needs domain-specific probes and is a T2 opt-in.

### Sample drift-check script

```sh
# On the cluster where GitOps is authoritative:
set -e

# 1. Client-side dry-run diff
if ! kubectl diff -f manifests/ >/tmp/drift.diff 2>&1; then
  echo "Drift detected — see /tmp/drift.diff"
  exit 1
fi

# 2. Flux reconciler health (if Flux)
if command -v flux >/dev/null; then
  flux get kustomizations --status-selector 'ready=false' -A | grep -q '.' \
    && { echo "Flux kustomizations not ready"; exit 1; } || true
fi

# 3. Argo sync (if Argo)
if command -v argocd >/dev/null; then
  argocd app list -o json | jq -e '.[] | select(.status.sync.status != "Synced")' \
    && { echo "Argo apps not synced"; exit 1; } || true
fi
```

## Counter-metric pairings (summary)

| Gate | Primary claim | Counter that must also hold |
|---|---|---|
| YAML parses | `yamllint` exit 0 | Config file committed, rules chosen (not defaults) |
| Schema clean | `kubeconform -strict` exit 0 | K8s version matches production cluster |
| Manifest applies | `kubectl apply --dry-run=server` exit 0 | Server-side (not client-side) — catches webhook rejects |
| Policy clean | `conftest` / `kyverno test` exit 0 | Both positive and negative test cases present per policy |
| Helm renders | `helm template \| kubeconform` exit 0 | Values file per env; no `--set` flags |
| Flux tree healthy | `flux tree` exit 0 | `flux build` also clean; source paths pinned to commit, not branch |
| Argo synced | `argocd app diff` exit 0 or expected-diff | Diff reviewed; unexpected changes fail |
| No drift | `kubectl diff` exit 0 | Reconciler health = ready |
| Terraform plan clean | `terraform plan` exit 0 | Plan JSON diffed against expected; destroys called out |
| No CVEs | `trivy` / `grype` exit 0 for HIGH/CRITICAL | Ignores expire; every ignore has a linked mitigation |
| Chart lints | `helm lint` exit 0 | Values schema (`values.schema.json`) present |
| Composition renders | `crossplane beta render` exit 0 | Rendered composite kubeconform-clean; expected resources present |

## Known gotchas

- **`kubectl --dry-run=client` is not enough**: only checks parsing. `--dry-run=server` engages admission webhooks and CRD validation. Always use server.
- **`kubeconform` and CRDs**: default schemas are for core K8s only. Register CRDs via `-schema-location 'default' -schema-location 'https://raw.githubusercontent.com/.../schemas/{{ .ResourceKind }}.json'` or generate with `openapi2jsonschema`.
- **Helm test values drift**: `helm template` uses `values.yaml` by default. Every environment needs an explicit `--values values-<env>.yaml`; missing one silently falls back and hides env-specific bugs.
- **Kustomize component vs base**: components (K8s 1.28+) compose with `resources`. Old configs with `patches:` still work but the two behave subtly differently on ordering.
- **Flux `--path` build**: builds locally against declared sources. Ignores in-cluster secrets and cluster-only CRDs. Use for pre-merge validation, not as a substitute for `flux tree` on-cluster.
- **Argo `app diff` exit codes**: exits nonzero on any diff, including expected ones. Wrap in a script that classifies diffs (added ConfigMap keys OK; new Deployment not OK).
- **Terraform `state` version**: Terraform state has a schema version; a newer CLI upgrades state in place, breaking older CLI users. Pin the CLI version in CI.
- **`trivy` DB freshness**: vuln DB refresh daily. First run on a new CI runner is slow (~30 s DB download). Cache `~/.trivy/`.
- **Crossplane render + external functions**: `crossplane beta render` needs the composition's functions available. Either pull them into a local cache or run against a live cluster.
- **`kubectl diff` and immutable fields**: fields like `spec.selector` on Deployments are immutable. A diff on those fields is not drift — it is a real breakage; treat separately from routine drift.
- **Golden manifest tests + Helm hash suffixes**: Helm-generated ConfigMap/Secret names include a hash. Golden diffs churn on every value change. Use `helm template --dry-run` with `--name-template` overrides or strip hashes with `yq` before diffing.

## Method → tier map

```
T0: yamllint, kubeconform, helm lint, hadolint, ansible-lint, terraform fmt/validate
T1: kubectl apply --dry-run=server, kustomize build | kubeconform, helm template | kubeconform, conftest, kyverno test, flux build, argocd app diff, checkov/tfsec, trivy/grype, golden diffs
T2: kubectl diff (drift), cluster smoke on kind/k3d, terraform plan JSON review, semantic-drift probes
T3: chaos-mesh / litmus in canary
T4: (rare — record/replay of cluster state via velero backups for post-incident reconstruction)
T5: differential — shadow-apply to a staging cluster and compare event streams; formal — TLA+ for control-plane protocols (out of scope for default harness)
```
