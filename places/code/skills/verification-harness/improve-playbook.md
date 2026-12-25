# Improve playbook — upgrade an existing harness

For `improve` mode: read the current harness, decide what to add, produce the top-3
ranking. Scale is decisive — a 500-LOC utility does not need what a payment router needs.

## Simple-project heuristic (start from the smallest set)

Estimate scale from the repo. Compute once, up front:

```sh
# Rough LOC (excluding vendor / node_modules / target / dist / build)
tokei --exclude '**/vendor/**' --exclude '**/node_modules/**' --exclude '**/target/**' \
      --exclude '**/dist/**' --exclude '**/build/**' 2>/dev/null || \
scc --exclude-dir vendor,node_modules,target,dist,build 2>/dev/null || \
find . -type f \( -name '*.go' -o -name '*.rs' -o -name '*.ts' -o -name '*.py' \) \
  -not -path '*/node_modules/*' -not -path '*/vendor/*' -not -path '*/target/*' \
  -exec wc -l {} + | tail -1

# Contributors (last 12 months)
git log --since='1 year ago' --pretty=format:'%ae' | sort -u | wc -l

# Deploy signal
grep -RE '(dockerfile|Dockerfile|Chart.yaml|flux-system|argocd|kustomization|terraform)' \
  --include='*.yaml' --include='*.yml' --include='*.toml' --include='Dockerfile*' \
  . -l 2>/dev/null | head -3
```

Recommended starter set by scale:

| Scale signal | Contributors | Deploy target | Recommended starter set |
|---|---|---|---|
| < 1 000 LOC | 1 | local-only | T0 static + T0 unit tests only |
| < 1 000 LOC | 1–3 | package registry (library) | T0 + T1 coverage + T1 vuln-scan |
| 1 000–10 000 LOC | 2–5 | any service | T0 + T1 (coverage, contract if service, vuln scan) |
| 10 000–100 000 LOC | > 5 | any service | T0 + T1 + selected T2 (property tests on validators, snapshot for stable outputs) |
| > 100 000 LOC | > 10 | production service | T0 + T1 + T2 + T3 nightly (mutation on critical modules, fuzz on parsers) |

Rule of least ceremony: **propose the minimal set that solves the risk class**; never
propose a T3 method for a class-A project.

## Risk-class detection (ADAC A / B / C / D)

Signals in the repo that push toward higher risk classes:

| Signal | Bump toward |
|---|---|
| `pgx`, `sqlx`, `sqlite3`, `orm` (writes) | B or C |
| `stripe`, `paypal`, `payment`, `charge`, `billing` in code | D |
| HTTP handler / gRPC server exposed on internet (Ingress, LoadBalancer service, public route) | C |
| Kubernetes / Crossplane / Terraform manifests | C or D |
| Cron / scheduled job with writes | B or C |
| Email / SMS / push-notification client | C (irreversible) |
| Auth / session / secret handling | C or D |
| SBOM / SLSA / compliance frameworks (SOC2, HIPAA, PCI, etc.) present | D |
| `unsafe`, FFI, or lots of pointer arithmetic | Bump one class up regardless |
| Feature flag / rollout tooling | -1 (mitigates blast radius) |

Present the inferred class to the user via `ask_user` and let them override. The inferred
class is a proposal, not a verdict.

## Method → risk-class fit table

Which methods make sense at which class:

| Method | A · Local | B · Shared | C · Critical | D · High-impact |
|---|---|---|---|---|
| Compile / typecheck | ✓ | ✓ | ✓ | ✓ |
| Lint / format | ✓ | ✓ | ✓ | ✓ |
| Unit tests | ✓ | ✓ | ✓ | ✓ |
| Coverage | maybe | ✓ | ✓ | ✓ |
| Snapshot / golden | maybe | ✓ | ✓ | ✓ |
| Integration (testcontainers) | ✗ | ✓ | ✓ | ✓ |
| Contract | ✗ | maybe | ✓ | ✓ |
| Vuln scan | ✓ | ✓ | ✓ | ✓ |
| Property-based | ✗ | maybe | ✓ | ✓ |
| Visual regression | ✗ | maybe (if UI) | ✓ (if UI) | ✓ (if UI) |
| Mutation | ✗ | ✗ | maybe | ✓ (on critical) |
| Fuzz | ✗ | maybe (parsers) | ✓ (parsers) | ✓ (parsers, protocols) |
| Chaos / fault | ✗ | ✗ | ✗ | ✓ (canary) |
| LLM-vision assertion | ✗ | ✗ | maybe (UI) | maybe (UI) |
| Differential / shadow | ✗ | ✗ | maybe (rewrites) | ✓ (rewrites) |
| Formal (TLA+ / Lean) | ✗ | ✗ | ✗ | ✓ (protocols) |

Legend: ✓ recommended, maybe = only if the repo has the concrete surface (UI / parser / etc.), ✗ = skip.

## Top-3 ranking

After scan-playbook produced the ranked list, filter through the risk-class fit table
and present the **top 3** for `improve` mode. Three is the target ceiling — more choices
lower confirmation rate; fewer choices miss high-value additions.

Each of the top 3 must include:

1. **Name and tier** (e.g., "T3 · Mutation on critical modules").
2. **Cost estimate** (per PR / nightly / one-time).
3. **Specific value in *this* repo** — not a generic pitch. If the repo has 60% line coverage but only touches 3 out of 12 modules in tests, "mutation on the untested modules will catch coverage padding" is *specific*.
4. **Counter-metric it enforces.**
5. **What would need to be true to decline it** (so the user has a mental model of the alternative).

## Presentation via `ask_user`

Present the top-3 as one `multi`-type question with clearly-worded options and a
`description` field per option. The user can pick any subset (including none). Then
follow with a second question capturing the *reason* for any decline — that becomes
the waiver text in `.agents/verification/README.md`.

## Rules

- **Never** propose more than 3 additions in a single `improve` round. If more are needed, do a second round after the first is scaffolded.
- **Never** propose a method that requires infrastructure (chaos, differential) without asking about the target environment first.
- **Always** compute LOC + contributors + deploy signal before ranking. Skipping that step almost always over-scales the proposal.
- **Always** honor existing waivers. If a method is already declined, do not propose it again unless the user asks.
- **Always** include "nothing to add" as a valid outcome. A well-tended harness may not need anything today.
- **When in doubt, propose fewer.** A harness that survives the team is one they will actually use.
