---
name: kubernetes
description: "Kubernetes debugging and operations for kubectl, Helm, Flux, kustomize, pods, deployments, and CRDs. Use for failed or stuck reconciliation, rollouts, OOMKilled, CrashLoopBackOff, ImagePullBackOff, pod crashes, or CRDs not applying. GitOps-first: diagnose with kubectl; change desired state through GitOps rather than deploying imperatively. Triggers include k8s, debug pod, deployment not rolling out, CRD not applying, reconciliation stuck, kustomization, and pod is crashing."
---

# Kubernetes Operations Skill

Debug, inspect, and operate Kubernetes clusters. This skill assumes a **GitOps-first workflow** — you deploy through Flux/kustomize manifests in git, and use kubectl/k9s for debugging and inspection only.

## Before Debugging — Route by Symptom

Identify the symptom first, then go to the matching section:

| Symptom | First action | Section |
|---|---|---|
| Pod `Pending` | Check node resources, taints, PVC bindings | Core Debugging |
| `CrashLoopBackOff` | `logs --previous` → exit code or OOM? | Core Debugging |
| Deployment stuck rolling out | `rollout status` → HPA conflict? Flux reverted? | Core Debugging |
| CRD not reconciling | Operator pod healthy? RBAC? Flux suspended? | CRD / Operator |
| Flux kustomization failing | `flux get kustomizations` + `flux logs --level=error` | Flux / GitOps |
| Helm release failed | `helm status` + `flux get helmreleases` | Helm Operations |
| Namespace stuck `Terminating` | `kubectl get ns -o yaml` → check APIService health | NEVER section |

**MANDATORY — Load `references/workflows.md`** when debugging a multi-step failure crossing pod/Flux/operator boundaries (e.g., CRD stuck + operator + Flux all involved at once).

**Do NOT load any reference file** for single-symptom, single-command questions — the sections below are sufficient.

### Escalation Decision

| Situation | Action |
|---|---|
| Followed checklist, nothing explains it | Load `references/workflows.md` — multi-layer debugging sequence |
| Issue is in prod and time-sensitive | Check Flux reconciliation first — direct kubectl changes will revert |
| Memory grows over time (OOMKilled) | Treat as leak, not limit — profile before adjusting |
| Namespace stuck Terminating > 10 min | Check `kubectl get apiservice` — broken APIService stalls namespace cleanup |
| Operator healthy but resource not reconciling | Check finalizers + Flux suspension before diving into operator code |

## Principles

### GitOps-First
- **Never `kubectl apply` in production** — changes go through git → Flux
- kubectl is for **reading state and debugging**, not mutating prod
- Acceptable mutations: dev clusters, `kubectl delete pod` to force restart, port-forwards, exec for debugging

### Safety
- Always verify context before any operation: `kubectl config current-context`
- Use `--dry-run=server` if you must test an apply
- Use `kubectl diff -f` to preview what would change
- Be explicit about namespace: `-n <namespace>`

### Tooling Integration
- **k9s** (`M-k` tmux popup) — preferred for interactive cluster exploration
- **television** kubectl channels — contexts, pods quick-switching
- **Flux CLI** — reconciliation status, suspend/resume
- **Helm** — release inspection (not direct installs in prod)

## Core Debugging Workflow

**MANDATORY — Load `references/kubectl_reference.md`** only if you need flag details beyond the commands below. **Do NOT load** for routine pod debugging — the commands here cover 95% of cases.

### 1. Check Pod Status
```bash
kubectl get pods -n <ns>
kubectl get pods -n <ns> -o wide    # node, IP details
kubectl get pods -l app=<name>      # by label
```

Status indicators:
- `Pending` — scheduling issue (resources, node selector, PVC)
- `ContainerCreating` — image pull or volume mount in progress
- `CrashLoopBackOff` — container keeps crashing (check logs)
- `ImagePullBackOff` — bad image ref or missing pull secret
- `Error` — container exited non-zero
- `Terminating` — stuck deletion (finalizers?)

### 2. Describe the Resource
```bash
kubectl describe pod <name> -n <ns>
```
Look at: Events (bottom), Container state/reason, Volume mounts, Resource limits hit.

### 3. Check Logs
```bash
kubectl logs <pod> -n <ns>                    # current
kubectl logs <pod> -n <ns> --previous         # previous crash
kubectl logs <pod> -n <ns> -c <container>     # specific container
kubectl logs <pod> -n <ns> -f                 # follow
kubectl logs <pod> -n <ns> --since=5m         # recent only
```

### 4. Check Events
```bash
kubectl get events -n <ns> --sort-by='.lastTimestamp' | tail -20
```

### 5. Exec for Live Debugging
```bash
kubectl exec -it <pod> -n <ns> -- /bin/sh
kubectl exec -it <pod> -n <ns> -c <container> -- /bin/sh
```

## Flux / GitOps Operations

### Check Reconciliation Status
```bash
flux get kustomizations                       # all kustomizations
flux get kustomizations -n flux-system        # system namespace
flux get helmreleases -A                      # all helm releases
flux get sources git                          # git source status
```

### Force Reconciliation
```bash
flux reconcile kustomization <name>           # trigger sync now
flux reconcile source git <name>              # fetch latest git
flux reconcile helmrelease <name> -n <ns>     # reconcile helm release
```

### Suspend / Resume (for debugging without GitOps reverting changes)
```bash
flux suspend kustomization <name>
flux resume kustomization <name>
```

### Debug Flux Failures
```bash
flux get kustomizations --status-selector ready=false
kubectl get events -n flux-system --sort-by='.lastTimestamp'
flux logs --level=error
```

## CRD / Operator Debugging

For kms-operator or any operator-managed resources:

### Check CRD Instances
```bash
kubectl get <crd-kind> -A                     # all instances
kubectl get <crd-kind> <name> -n <ns> -o yaml # full spec + status
```

### Check Operator Logs
```bash
kubectl logs deployment/<operator-name> -n <ns> -f
kubectl logs deployment/<operator-name> -n <ns> --since=10m
```

### Check Conditions
```bash
kubectl get <crd-kind> <name> -n <ns> -o jsonpath='{.status.conditions[*]}'
```

### Operator Not Reconciling?
1. Check operator pod is running
2. Check operator logs for errors
3. Check RBAC (describe the operator serviceaccount)
4. Check if the resource has finalizers blocking deletion
5. Check if Flux suspended the operator's kustomization

## Helm Operations (Inspection-Oriented)

### Check Release Status
```bash
helm list -A                                  # all releases
helm status <release> -n <ns>                 # detailed status
helm history <release> -n <ns>                # release history
helm get values <release> -n <ns>             # current values
helm get manifest <release> -n <ns>           # rendered manifests
```

### Debug Failed Helm Release
```bash
helm status <release> -n <ns>
kubectl get events -n <ns> --sort-by='.lastTimestamp'
# Check if Flux HelmRelease shows the error:
flux get helmreleases -n <ns>
```

### Diff Before Upgrade (dev only)
```bash
helm diff upgrade <release> <chart> -f values.yaml -n <ns>
```

## Context & Namespace Management

```bash
kubectl config get-contexts                   # list contexts
kubectl config use-context <name>             # switch
kubectl config set-context --current --namespace=<ns>  # set default ns
```

## Quick Reference: Key One-Liners

```bash
# Rollback a deployment
kubectl rollout undo deployment/<name> -n <ns>

# Decode all secret values
kubectl get secret <name> -n <ns> -o jsonpath='{.data}' | jq 'to_entries[] | .value |= @base64d'

# Resource pressure on nodes
kubectl top nodes && kubectl top pods -n <ns>

# Port-forward for local testing
kubectl port-forward svc/<name> 8080:80 -n <ns>
```

**MANDATORY — Load `references/kubectl_reference.md`** for full resource inspection commands (deployments, services, PVCs, nodes, all flags). **Do NOT load** if the one-liners above are sufficient.

## Reference Files

Load only when the specific trigger applies:

| Reference | Load when | Do NOT load |
|---|---|---|
| `references/workflows.md` | Multi-step failure crossing pod + Flux + operator boundaries | Single-command questions |
| `references/kubectl_reference.md` | Need flag details, output formats, or full resource listing syntax | Routine pod debugging |
| `references/helm_reference.md` | Managing chart repos, templating, or complex upgrade operations | Simple `helm list` / `helm status` |
| `references/best_practices.md` | Performing a cluster audit, HA review, or safety pattern check | Day-to-day debugging |

## CRD Authoring (kubebuilder)

- Tab (not space) in `//\t+kubebuilder:` CEL markers is intentional — don't "fix" it
- Use single quotes for empty CEL string literals: `rule: "self != ''"`
- Watch for smart-quote corruption from IDE paste — CEL needs straight quotes
- After `make manifests`, verify the CRD Flux reads is the one regenerated (check paths: `config/crd/bases/` vs `helm/templates/crds/`)
- Use `--dry-run=server` before applying regenerated CRDs to catch schema issues
- When adding new fields, ensure the CRD validation markers match the Go type constraints

## Important Reminders

- **Prod changes go through git** — never `kubectl apply` or `helm install` in prod
- **Verify context first** — always `kubectl config current-context` before operating
- **Use k9s for interactive work** — faster than repeated kubectl commands
- **Check Flux before blaming the app** — reconciliation failures cause stale state
- **Operators reconcile on loops** — if the operator is healthy, check its interval/conditions

---

## NEVER

- **NEVER `kubectl apply` in a GitOps-managed production cluster** — Flux reverts direct applies on the next reconciliation interval (default: 5m or 10m); the fix appears to work and then silently undoes itself, making it look like an intermittent application bug; the root cause is impossible to find without knowing Flux drift-detection is active
- **NEVER force-delete a Terminating pod without checking its finalizers first** — finalizers exist to clean up external resources (PVCs, cloud load balancers, DNS records); `kubectl delete pod --force --grace-period=0` bypasses the finalizer lifecycle and orphans those resources with no owner reference, accruing silent cost indefinitely
- **NEVER assume OOMKilled means "just increase the memory limit"** — if container memory grows linearly over time it's a leak; increasing the limit only delays the next crash while the leaked memory pressures other pods on the same node; check `kubectl top pod` trends over 10+ minutes before adjusting limits
- **NEVER scale a Deployment directly when an HPA is active** — `kubectl scale deployment/<name> --replicas=N` is immediately overridden by the HorizontalPodAutoscaler on its next sync cycle (default: 15s); if you need to fix the replica count, adjust the HPA min/max in git or temporarily suspend the HPA
- **NEVER delete a namespace stuck in Terminating by patching its finalizers without checking APIService health** — namespace termination stalls when a registered APIService (e.g., from a metrics-server or custom aggregated API) is unavailable; patching `metadata.finalizers: []` removes the only signal that something is broken; check `kubectl get apiservice` for False status first

**Remember:** kubectl is your debugger, not your deployer. Read state, inspect logs, understand failures — then fix in git.
