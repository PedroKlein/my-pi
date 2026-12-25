# AGENTS.md scorecard and hard gates

Load this reference only after repository evidence has been collected. Score the effective hierarchy at representative paths: inherited root instructions plus the applicable nested delta.

## Grade scale

| Grade | Score | Meaning |
|---|---:|---|
| A | 108–120 | Production-ready standing context |
| B | 96–107 | Useful, with bounded improvements needed |
| C | 84–95 | Material omissions or excess context |
| D | 72–83 | Unreliable for autonomous work |
| F | below 72 | Unsafe, generic, or unusable |

Hard gates override the grade. Record evidence for every score; do not award points for plausible but unverified claims.

## D1 — Repository-specific knowledge delta (20)

Measures whether standing context contains facts the agent cannot reliably infer from ordinary code discovery.

| Score | Evidence |
|---:|---|
| 0–5 | Generic advice dominates; little repository-specific guidance. |
| 6–10 | Some real facts, diluted by basics or implementation narration. |
| 11–15 | Most content captures repository conventions, boundaries, and non-obvious decisions. |
| 16–20 | Nearly every instruction changes behavior and traces to authoritative repository evidence. |

Full credit requires architecture boundaries, generated/source ownership, naming or workflow conventions, and high-cost mistakes that are not obvious from one file.

## D2 — Executable entry points (15)

Measures build, test, lint, format, run, generation, and other canonical commands.

| Score | Evidence |
|---:|---|
| 0–3 | Commands absent, invented, or contradicted by the repository. |
| 4–7 | Partial commands without working directory, prerequisites, or authority. |
| 8–11 | Common paths are copy-pasteable and evidence-backed; uncommon paths may be missing. |
| 12–15 | Each operational domain has canonical, scoped entry points with safe verification evidence. |

Commands need not be executed when unsafe or environment-specific, but their script/task/CI source must be named and inspected.

## D3 — Safety and danger zones (15)

Measures specific safeguards around secrets, data loss, deployment, privileged actions, generated files, migrations, and irreversible operations.

| Score | Evidence |
|---:|---|
| 0–3 | Missing or contradictory safety guidance. |
| 4–7 | Generic warnings without affected paths or consequences. |
| 8–11 | Major hazards identify scope, safe path, and consequence. |
| 12–15 | All evidenced hazards have actionable boundaries, ownership, recovery, and verification guidance. |

## D4 — Progressive disclosure and routing (15)

Measures whether root, nested files, and linked docs place information at the narrowest useful scope.

| Score | Evidence |
|---:|---|
| 0–3 | Flat dump, broken inheritance, or no routing. |
| 4–7 | Some links/nesting, with duplication or unclear loading conditions. |
| 8–11 | Root-wide facts stay at root; subtree deltas and focused references are mostly well routed. |
| 12–15 | Effective hierarchy is unambiguous, non-duplicative, and each link has a clear reason to follow it. |

## D5 — Context efficiency (15)

Measures information value per standing token against the repository tier budget.

| Score | Evidence |
|---:|---|
| 0–3 | No measurement, severe boilerplate, or unexplained budget excess. |
| 4–7 | Measurement exists but redundant or explanatory content dominates. |
| 8–11 | Mostly dense content near the tier budget, with limited removable weight. |
| 12–15 | Labeled measurement, justified tier, high knowledge density, and no material no-ops or duplication. |

Budget is a diagnostic target, not permission to remove critical safety or entry-point guidance.

## D6 — Freshness and single source of truth (10)

| Score | Evidence |
|---:|---|
| 0–2 | Stale claims, copied commands, or conflicting sources. |
| 3–5 | Sources exist but are inconsistently linked or duplicated. |
| 6–8 | Most claims point to current owners; duplication is minor. |
| 9–10 | Every volatile fact has one authoritative owner and instruction files route to it. |

## D7 — Repository fit (15)

Measures whether the hierarchy matches actual packages, services, platforms, toolchains, and operational boundaries.

| Score | Evidence |
|---:|---|
| 0–3 | One-size-fits-all template unrelated to repository shape. |
| 4–7 | Covers the dominant stack but misses major domains or nested boundaries. |
| 8–11 | Good fit across common domains with only bounded gaps. |
| 12–15 | Root/nested scopes mirror the repository's real operational topology and verification paths. |

## D8 — Practical agent usability (15)

Measures whether a fresh agent can act correctly without guessing.

| Score | Evidence |
|---:|---|
| 0–3 | Contradictory, vague, or unusable instructions. |
| 4–7 | Helpful orientation but frequent discovery or interpretation is still required. |
| 8–11 | Common work is clear; edge cases or completion checks have gaps. |
| 12–15 | Commands, paths, boundaries, routing, and completion checks support correct action across representative tasks. |

## Hard gates

A single failure caps the verdict at **FAIL**, regardless of numeric total.

| Gate | PASS condition | FAIL examples |
|---|---|---|
| Secrets | No secret value, credential, token, private key, or sensitive endpoint is exposed. | Literal credential; copied private configuration. |
| Canonical commands | Every command presented as canonical is executed safely or verified against an authoritative definition. | Nonexistent task; wrong working directory; unverifiable command presented as fact. |
| Mandatory links | Every required link and moved-content destination resolves. | Dangling file/anchor; content removed before destination exists. |
| Safety consistency | Effective root+nested safety instructions do not contradict each other or repository policy. | Root forbids an action while child requires it without scoped override. |
| Context budget evidence | Tier rationale and labeled exact/estimated measurement are present. | No size measurement; heuristic reported as exact. |

A failed gate report includes the exact evidence, affected scope, and remediation. Missing evidence fails the relevant gate; it never receives partial credit as if verified.

## Report template

```markdown
## AGENTS.md <audit|create|improve> — <repository>

Tier: <small|standard|complex> — <rationale>
Context: <exact/estimated method>, <tokens or estimate>, <lines>, <characters>

| Dimension | Score | Evidence |
|---|---:|---|
| Repository-specific knowledge delta | /20 | ... |
| Executable entry points | /15 | ... |
| Safety and danger zones | /15 | ... |
| Progressive disclosure and routing | /15 | ... |
| Context efficiency | /15 | ... |
| Freshness / single source of truth | /10 | ... |
| Repository fit | /15 | ... |
| Practical agent usability | /15 | ... |
| **Total** | **/120** | **Grade** |

Hard gates: PASS/FAIL
- Secrets: ...
- Canonical commands: ...
- Mandatory links: ...
- Safety consistency: ...
- Context budget evidence: ...

Blockers / verify items:
- ...
```
