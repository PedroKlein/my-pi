---
name: verification-harness
description: >
  Set up or upgrade an agent-friendly quality and verification environment in any repo —
  greenfield or brownfield, code or docs or infra. Produces a portable, agent-agnostic
  harness (AGENTS.md section + `.agents/skills/verification-harness/` + `.agents/verification/`)
  that lets any agent (Claude Code, Cursor, Codex, Pi, plain shell) build features and prove
  their work with excellent assertions. Use when: setting up verification in a fresh repo,
  auditing an existing test harness, adding quality gates, designing a proof-of-work
  environment for AI-assisted development, or /verify-harness is invoked. Triggers on:
  "set up verification", "audit test harness", "quality environment", "proof-of-work
  harness", "add mutation testing", "add visual regression", "acceptance criteria
  environment", "make this repo agent-friendly", "gate for agent PRs", "how do agents prove
  work here". Do NOT use to author features (use tdd or proof-of-work); do NOT use to
  verify a specific piece of work (use verify).
disable-model-invocation: true
---

# Verification Harness Skill

**Mission.** Walk into any repo and produce a **portable, agent-agnostic environment**
that lets agents build and test with excellent assertions. Ship a *harness* — methodology,
schema, gates, counter-metrics — that any agent runtime can drive.

## Four modes

| Mode | Entry | Output |
|---|---|---|
| `scan` | Existing repo, want gap analysis | `.agents/verification/gap-analysis.md` — detected tooling, missing methods ranked by cost / value, waivers to record |
| `design` | Empty or nearly-empty repo | Interview-driven harness plan (see `interview.md`) — a proposed method set to review before scaffold |
| `improve` | Existing harness, want to upgrade | Ranked additions from the 2026 method matrix, scaled to project risk (see `improve-playbook.md`) |
| `scaffold` | After `design` or `improve` approval | Installs configs, adds `AGENTS.md` section, populates `.agents/verification/`, runs the harness smoke test, produces the first receipt |

Auto-detect the mode when the user does not specify:

- `AGENTS.md` present with a "Verification & Quality" section → `improve`
- `.agents/verification/` present but no harness section in `AGENTS.md` → `improve`
- Existing tests / lint config / CI present, no harness → `scan`
- Empty or near-empty repo → `design`

## The Flexibility Principle (non-negotiable)

**Every mode is advisory, not prescriptive.** The skill *proposes*; the user *picks*.

The reason: a 200-LOC internal utility does not need mutation testing, visual regression,
chaos, contract, or LLM-vision. A payments router does. Auto-installing the full 2026
menu on a hello-world repo is worse than useless — it teaches agents that gates are noise
to route around.

Rules the skill must obey:

1. **After every mode, present proposals via `ask_user` (multi-select) before writing files.** No file is created without an explicit selection.
2. **Auto-detect scale and risk.** Rough heuristics for the initial proposed set:
   - `< 1 000 LOC + 1 contributor + local-only deploy` → T0 only (compile, lint, format, unit tests)
   - `1 000–10 000 LOC + few contributors + package registry / library` → T0 + T1 (coverage, snapshot / golden, vuln scan)
   - `> 10 000 LOC + team + service` → T0 + T1 + selected T2 (property tests where invariants exist, contract if service consumes/produces)
   - `payments / auth / write-heavy / regulated` → add T2 + T3 (mutation on critical modules, visual on UI, chaos in canary, LLM-judge on soft criteria)
3. **Nothing is mandatory.** Even T0 gates can be declined; record the waiver in `.agents/verification/README.md` with a reason. Silent absence is worse than declared absence.
4. **When in doubt, propose fewer.** A harness that survives is a harness that gets used. A harness the team resents is a harness that gets bypassed.

Example flow (paraphrased):

> Scan found: `go test` in CI, no `-race`, no coverage, no vuln scan, no mutation.
> Proposal (multi-select): add `-race`, add `govulncheck`, add coverage report,
> add mutation nightly. Cost estimate: +6s per CI run, +30s nightly. Value: catches
> races that leak to prod, catches known-vuln deps at merge, catches false coverage.
> Decline any → we record why in the README.

## Portability rule (non-negotiable)

Artifacts committed to *target repos* must be **agent-agnostic**. Zero references to
Pi-specific tools. The target repo may be reviewed by a colleague using Claude Code,
Cursor, Codex, or a plain shell — none of them can execute Pi tooling.

Forbidden tokens in target-repo artifacts:

```
pi_
agent_browser
pi-repos
pi-subagents
baml_
memory_
plan_tasks
web_search
```

Verification (run before commit):

```sh
grep -rE 'pi_|agent_browser|pi-repos|pi-subagents|baml_|memory_|plan_tasks|web_search' \
  AGENTS.md .agents/ .github/workflows/verify.yml .gitignore
# Must return nothing. Any hit → fix before shipping.
```

Split rule:

- **This skill file (`packages/home/pi/.agents/skills/verification-harness/`)** *may* use Pi tools (`ask_user`, `plan_tasks`, `web_search`). It lives in dotfiles and is Pi-driven.
- **Everything the skill *emits* into a target repo** must pass the portability grep. Templates under `templates/` are agent-agnostic by construction — the skill just fills placeholders.

## Companion files

The skill delegates deep methodology to specialized files:

- [`method-matrix.md`](method-matrix.md) — universal 2026 catalog of verification methods, tiered T0–T5, with counter-metric pairs and LLM-judge protocol.
- [`interview.md`](interview.md) — the 4-round ADAC-style interview for `design` mode.
- [`scan-playbook.md`](scan-playbook.md) — brownfield detection recipes and gap-analysis output format.
- [`improve-playbook.md`](improve-playbook.md) — heuristics for `improve` mode (risk class, minimal-set-per-scale, top-3 rankings).
- [`stacks/go.md`](stacks/go.md), [`rust.md`](stacks/rust.md), [`typescript.md`](stacks/typescript.md), [`docs.md`](stacks/docs.md), [`infra-gitops.md`](stacks/infra-gitops.md) — per-stack detection signatures, method tables, exact commands, gotchas.
- [`templates/`](templates/) — the agent-agnostic artifacts the scaffold writes into target repos.

Template philosophy:

- **Invariant templates** preserve the contract and should stay structurally stable: `target-SKILL.md.tmpl`, `acceptance.schema.json.tmpl`, `write-receipt.sh.tmpl`, `README.md.tmpl`, `gitignore.additions.tmpl`, and the Evidence section of `AGENTS-section.md.tmpl`.
- **Flexible templates** are skeletons generated from repo context: `methods.md.tmpl`, `commands.md.tmpl`, `counter-metrics.md.tmpl`, and `verify-workflow.yml.tmpl`. Fill them from the scan/interview answers; do not stamp canned method rows into every repo.
- If the project already has better-native scripts or CI structure, adapt the flexible templates to that structure while preserving the invariant receipt/schema/portability contract.

Loading rules:

- **MANDATORY — read `method-matrix.md`** before ranking or selecting any method.
- **MANDATORY — read every detected `stacks/<stack>.md`** before proposing stack-specific gates.
- **MANDATORY — read `interview.md`** for `design` mode.
- **MANDATORY — read `scan-playbook.md`** for `scan` mode.
- **MANDATORY — read `improve-playbook.md`** for `improve` mode.
- **Do NOT load irrelevant stack files** after detection unless the repo is mixed or the user asks for comparison.

The skill's job is *routing and orchestration*. The deep content lives in these files.

## Execution flow (per mode)

### scan

1. Load `scan-playbook.md` and `method-matrix.md`.
2. Detect stack(s) — every `stacks/*.md` header has a "Detection signature" block; test each in turn. Normalize aliases (`ts` → `typescript`, `infra` → `infra-gitops`).
3. Load only the applicable `stacks/<stack>.md` files.
4. Inventory: existing linters, formatters, test runners, CI configs, coverage, mutation, visual, contract, fuzz, policy files. Record what runs and what is idle.
5. Compare against `method-matrix.md` and the applicable `stacks/<stack>.md`.
6. Produce `gap-analysis.md` with sections: `detected` / `partially detected` / `missing` / `declined` / `proposed next` (ranked by cost × value).
7. **Present the ranked proposals via `ask_user`** (multi-select, one row per method, cost and value shown per row).
8. Record chosen additions + declined methods.
9. Route to `scaffold` if user accepts.

### design

1. Load `interview.md` and `method-matrix.md`.
2. Run all 4 rounds (Domain & risk → Surfaces & assertions → Stack & constraints → Definition of done).
3. Synthesize seed acceptance-criteria list from Round 4 answers.
4. Propose the harness plan (methods, tiers, why each method matches the interview answers).
5. **Present the plan via `ask_user`** — user checks / unchecks methods before scaffold.
6. Route to `scaffold` if user accepts.

### improve

1. Load `improve-playbook.md` and `method-matrix.md`.
2. Read current harness (`AGENTS.md` section, `.agents/verification/`).
3. Detect stack(s), normalize aliases (`ts` → `typescript`, `infra` → `infra-gitops`), then load the applicable stack file(s).
4. Compare against `method-matrix.md` and the stack file. Identify high-ROI additions.
5. Detect risk class (ADAC A/B/C/D) from repo signals (deploy target, external effects, blast radius).
6. Present top-3 additions ranked by ROI via `ask_user`.
7. Route to `scaffold` for the chosen additions.

### scaffold

1. Confirm the method set via `ask_user` once more — this is the last "no going back easily" moment.
2. Verify the working tree is clean (`git status --porcelain` empty) or ask permission to proceed.
3. Install missing tool dependencies (with the user's preferred package manager — never install silently).
4. Write files. Treat invariant templates as contracts and flexible templates as generated skeletons:
   - `AGENTS.md` — append the "Verification & Quality" section from `templates/AGENTS-section.md.tmpl`.
   - `.agents/skills/verification-harness/SKILL.md` — from `templates/target-SKILL.md.tmpl` (the *portable* one).
   - `.agents/verification/methods.md` — generated from `templates/methods.md.tmpl` using the chosen method rows; no canned defaults.
   - `.agents/verification/commands.md` — generated from `templates/commands.md.tmpl` using repo-native exact commands.
   - `.agents/verification/counter-metrics.md` — generated from `templates/counter-metrics.md.tmpl`; include only counters for adopted gates.
   - `.agents/verification/acceptance.schema.json` — from `templates/acceptance.schema.json.tmpl` (drop the `.tmpl` suffix and keep the schema `$id` unchanged).
   - `.agents/verification/scripts/write-receipt.sh` — from `templates/write-receipt.sh.tmpl` (drop the `.tmpl`, `chmod +x`); the helper that produces per-task receipts from `runs/<task-id>/plan.json`.
   - `.agents/verification/README.md` — from `templates/README.md.tmpl`, lists chosen methods and waivers.
   - `.github/workflows/verify.yml` — generated from `templates/verify-workflow.yml.tmpl` (opt-in via `ask_user`; adapt to existing CI rather than replacing it blindly).
   - `.gitignore` — append `templates/gitignore.additions.tmpl`.
5. Run the harness **smoke test** (below). If it fails, unwind or debug — do not leave a broken harness.
6. Run the **portability grep** on everything just written. Any hit is a bug in the templates or in the placeholder substitution — fix before commit.
7. Commit only the harness (not the smoke-test evidence). Show the user the diff of committed files.

## The harness smoke test

Every scaffold ends with a "hello world" acceptance criterion, verified end-to-end, to prove
the harness itself works before the user does real work in it:

- Criterion: `AC-smoke-1: The harness can produce an admissible receipt. Verify: run the receipt-generation helper on a trivial criterion (e.g., "README.md exists"). Counter: run an independent counter_metric_command that proves the helper recorded the current HEAD SHA and clean status.`
- Run the receipt helper → produce `.agents/verification/receipts/smoke-1.json` (gitignored).
- Verify the receipt schema-validates and its `git_sha` matches HEAD.
- Show the user the produced receipt and the command that produced it.

If the smoke test fails, the harness cannot serve its purpose. Do not commit until it passes.

## Interaction discipline (using `ask_user`)

Every "add / decline / defer" decision goes through `ask_user`. Never write files based on
inference alone. The three canonical prompts:

1. `Which of these methods should I install?` (multi-select — after `scan` or `improve`)
2. `Which methods do you want to decline (recorded as waivers)?` (multi-select — captured on same round for symmetry)
3. `Ready to scaffold? Confirm the final method set before I write files.` (single-select yes / no / adjust)

Never assume "obvious" defaults for the user. A repo that opted out of coverage may have
reasons the skill cannot see. Ask.

## What the skill NEVER does

- **NEVER** commits per-task evidence (`runs/`, `evidence/`, `receipts/`) to git. Those are ephemeral by design.
- **NEVER** installs a tool without an `ask_user` confirmation, even when it seems obvious.
- **NEVER** writes Pi-specific tool references into target-repo artifacts. The portability grep must return empty for anything committed to the target repo.
- **NEVER** proceeds to scaffold on a dirty working tree without user permission.
- **NEVER** skips the smoke test. A harness that has not proven itself once is not shipped.
- **NEVER** removes a waived-then-reversed method silently. Waivers and un-waivers are decisions with dates.
- **NEVER** softens the receipts-verify job in the CI template. That job is the closing gate of the contract.

## Handoff to other skills

- Use [`tdd`](../tdd/SKILL.md) for the red-green-refactor loop *inside* the harness once scaffolded.
- Use [`proof-of-work`](../proof-of-work/SKILL.md) for the per-task evidence discipline that produces the receipts this harness expects.
- Use [`verify`](../verify/SKILL.md) for independent, blind, parallel verification of a completed piece of work against the frozen criteria.
- Use [`self-review`](../self-review/SKILL.md) before opening a PR — the anti-gaming checklist there is the counter-metric-in-practice.
- Use [`coding-discipline`](../coding-discipline/SKILL.md) for the three core 2026 principles this whole system rests on.

## References

- 2026 method matrix and counter-metrics: [`method-matrix.md`](method-matrix.md).
- ADAC-style interview: [`interview.md`](interview.md).
- Scan / improve playbooks: [`scan-playbook.md`](scan-playbook.md), [`improve-playbook.md`](improve-playbook.md).
- Per-stack details: [`stacks/`](stacks/).
- Target-repo templates: [`templates/`](templates/).
- Persistent plan (dotfiles-local): `docs/plans/verify-harness.md`.
