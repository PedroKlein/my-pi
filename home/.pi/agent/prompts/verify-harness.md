---
slash: verify-harness
description: >
  Set up or upgrade an agent-friendly quality & verification harness in the current repo.
  Produces a portable, agent-agnostic environment (AGENTS.md section, .agents/skills/verification-harness/,
  .agents/verification/) that lets any agent build features and prove their work with excellent assertions.
args:
  - name: mode
    optional: true
    values: [scan, design, improve, scaffold]
    description: >
      Explicit mode. Omit to auto-detect from repo state:
      empty repo → design; existing harness → improve; existing repo without harness → scan.
  - name: --stack
    optional: true
    values: [auto, go, rust, typescript, ts, docs, infra, infra-gitops, mixed]
    default: auto
    description: >
      Force a stack; otherwise the skill's detection signatures decide. Aliases normalize as ts→typescript and infra→infra-gitops.
skills:
  - verification-harness
---

# /verify-harness

Route to the `verification-harness` skill. The skill is authoritative for methodology,
mode routing, per-stack details, and templates. This prompt only sets the mission,
enforces the two non-negotiable rules (Flexibility, Portability), and requires the
harness smoke test before commit.

## Mission

Produce an environment in the current repo that lets **any agent** — Claude Code,
Cursor, Codex, this Pi session, plain shell — build features and prove their work
with **excellent assertions**. The output is a *harness*: methodology, gates,
counter-metrics, receipt schema. Not a template dump — a working environment.

## Non-negotiable rules

### 1 · Flexibility (never auto-install)

Every mode is advisory. Nothing is written without an explicit `ask_user` selection.

- After `scan`, present ranked gap-fillers via `ask_user`; nothing is scaffolded without selection.
- After `design` interview (see `verification-harness/interview.md`), present the proposed method set via `ask_user`; user checks and unchecks before scaffold.
- After `improve`, present the **top 3** additions via `ask_user`; user picks any subset (including none).
- Before `scaffold` writes files, confirm the final method set via `ask_user` one last time.
- Auto-scale to project size and risk class. Do not propose T3 mutation on a class-A local utility.
- Every declined method is recorded in `.agents/verification/README.md` as a waiver — silent absence is worse than declared absence.

### 2 · Portability (target-repo artifacts are agent-agnostic)

Anything committed to the target repo must be readable and executable by an agent
that has never heard of Pi. Zero references to Pi-specific tools.

Forbidden tokens in `AGENTS.md`, `.agents/skills/verification-harness/SKILL.md`
(the *target-repo* one, not this dotfiles skill), `.agents/verification/**`,
`.github/workflows/verify.yml`, and appended `.gitignore` content:

```
pi_ · agent_browser · pi-repos · pi-subagents · memory_ · plan_tasks · web_search
```

Enforcement check — run **before commit**:

```sh
grep -rE 'pi_|agent_browser|pi-repos|pi-subagents|memory_|plan_tasks|web_search' \
  AGENTS.md .agents/ .github/workflows/verify.yml .gitignore 2>/dev/null
```

Must return nothing. Any hit → fix before commit. This is not negotiable.

## Execution requirements

### Before scaffold

- Build a `plan_tasks` DAG for the scaffold work. Each installed method gets a task; each `AGENTS.md` / template write gets a task; the smoke test gets a task. Track progress there.
- Freeze the acceptance criteria for the scaffold (`plan_tasks action: freeze`).
- Verify the working tree is clean (`git status --porcelain` empty) or ask the user for permission to proceed on a dirty tree.

### During scaffold

- Fill template placeholders explicitly — never leave `{{PLACEHOLDER}}` markers in scaffolded artifacts.
- Install missing tool deps with the user's preferred package manager (asked via `ask_user`).
- After each file write, run the portability grep on it. Fix any hit immediately.

### The harness smoke test (mandatory closing step)

Every `scaffold` ends with the harness smoke test — a trivial "hello world" acceptance
criterion, verified end-to-end, producing an admissible receipt:

1. Create `AC-smoke-1`: *"README.md exists and is non-empty. Verify: `test -s README.md && wc -l README.md > evidence/smoke-1.log`. Counter: SHA-bound receipt written."*
2. Run the receipt-generation helper. It must:
   - Record HEAD SHA and clean status
   - Run the verify_command and capture the output as evidence
   - Write `.agents/verification/receipts/smoke-1.json` matching `acceptance.schema.json`
3. Validate the receipt against the schema (using `ajv` if available, `jq` + `jsonschema` otherwise).
4. Show the user the produced receipt path, the schema-validation result, and the diff of committed files (harness only — the receipt itself is gitignored).

If the smoke test fails, the harness cannot serve its purpose. Do not commit until it passes.

### At commit time

- Commit only the harness (contract, methodology, config, schema, CI workflow). Per-task evidence stays gitignored.
- The commit message names the mode used and the risk class inferred.

## Handoff to the skill

Load `verification-harness` skill. The skill knows:

- how to route between `scan` / `design` / `improve` / `scaffold`
- per-stack detection and command sets (Go, Rust, TS, docs, infra)
- the 2026 method matrix and counter-metric pairs
- the ADAC 4-round interview
- the template placeholders and their substitutions

This prompt does not re-implement any of that. It sets mission, enforces rules,
and points at the skill.

## Never

- **Never** skip `ask_user`. Auto-adding methods is the anti-pattern this prompt exists to prevent.
- **Never** write Pi-specific tokens into target-repo artifacts. Portability grep must pass.
- **Never** skip the smoke test. A harness that has not proven itself once is not shipped.
- **Never** commit per-task evidence (`runs/`, `evidence/`, `receipts/`). Those are ephemeral by design and rebuildable from source.
- **Never** re-freeze criteria to weaken a gate. Fix the work, not the contract.
