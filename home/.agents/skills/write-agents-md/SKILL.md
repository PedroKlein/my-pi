---
name: write-agents-md
description: Create, improve, or audit repository AGENTS.md instruction hierarchies using evidence, context budgets, hard gates, and an approval-gated retention map. Use when asked to write AGENTS.md, create agent instructions, improve or slim standing repository context, audit AGENTS.md quality, resolve root versus nested instructions, or reduce context-file token cost. Triggers on "write AGENTS.md", "create AGENTS.md", "improve AGENTS.md", "audit AGENTS.md", "agent instructions", "context budget", "retention map", and "nested AGENTS". Do NOT use for general documentation, skill authoring, or editing harness-specific context files without explicit scope expansion.
---

# Write AGENTS.md

Build repository instruction contracts from evidence. The skill owns root and nested
`AGENTS.md`/`AGENTS.override.md` files inside the repository; it audits other context files and
ancestor instructions read-only.

## Modes

| Signal | Mode | Result |
|---|---|---|
| No repository instructions exist | `create` | Approved root/nested hierarchy |
| Instructions exist and changes are requested | `improve` | Approved revision with before/after score |
| Review, score, or recommendations only | `audit` | Read-only scorecard and retention map |

If the request does not establish one mode, use `ask_user` to select it. Audit mode never writes.
Create and improve never write before retention approval.

## Workflow

### 1. Establish scope and evidence roots

Resolve the repository root with `git rev-parse --show-toplevel`. If the directory is not a Git
repository, use the requested workspace root and label that fallback.

Inventory, without editing:

- root and nested `AGENTS.md` and `AGENTS.override.md` files;
- build, test, lint, format, run, deploy, and generation entry points;
- package/service/platform boundaries and independent toolchains;
- safety, data-loss, credential, deployment, and generated-file boundaries;
- canonical architecture and workflow documentation;
- repository-local harness-specific context files;
- inherited instruction files above the repository root.

**MANDATORY — load [`references/repository-assessment.md`](references/repository-assessment.md).**
It defines hierarchy discovery, evidence precedence, command verification, operational-complexity
tiers, and portable token measurement.

**Gate:** Do not classify the repository or score instructions until each claimed canonical command,
danger zone, and source of truth has evidence or is explicitly marked unverified.

### 2. Build the repository evidence table

Record each candidate instruction with:

| Fact | Evidence/source of truth | Confidence | Scope |
|---|---|---|---|
| What an agent must know or do | Exact file, task, script, CI job, or observed command | verified/unverified | root or nested path |

Execute safe, bounded discovery and verification commands. For destructive, privileged,
environment-specific, paid, or deploy commands, inspect the authoritative script/task/CI definition
instead and mark the command unexecuted. Missing evidence is a blocker, not permission to invent.

Classify the repository as small/single-purpose, standard, or complex using operational domains,
not file count or lines of code. Record the tier rationale and corresponding approximate standing
context budget.

**Gate:** Every proposed instruction must trace to repository evidence or to an explicit user
requirement.

### 3. Audit the current or proposed hierarchy

**MANDATORY — load [`references/scorecard.md`](references/scorecard.md).** Apply all eight dimensions
and every hard gate. Score the effective hierarchy, not isolated files: inherited root content plus
the nested delta that applies at each path.

For `create`, score the evidence-backed proposed hierarchy. For `improve` and `audit`, score the
current hierarchy before proposing changes.

Report:

- dimension scores and evidence;
- total and grade;
- hard-gate pass/fail with exact findings;
- tier budget, measurement method, and current size;
- contradictions, duplicated inherited content, stale facts, and missing routing.

A numeric A never overrides a failed hard gate.

### 4. Produce the retention map

**MANDATORY — load [`references/retention-map.md`](references/retention-map.md).** Classify every
meaningful current section and every proposed addition as:

- `keep` — standing context that belongs at its current scope;
- `move` — useful detail better owned by an authoritative linked document or nested instruction;
- `remove` — redundant, stale, generic, contradicted, or implementation-detail content;
- `add` — missing repository-specific guidance supported by evidence;
- `verify` — plausible content whose source of truth is not yet established.

Each item includes standing-context rationale, source of truth, destination or link, estimated token
delta, and risk if changed. Prefer an existing authoritative destination. Propose a focused new
document only when none exists, and include that file in the map.

In `audit`, return the scorecard, hard gates, and retention map in chat and stop. Add no repository
artifact.

In `create` or `improve`, present the complete map through `ask_user` for approval. Let the user
approve all, choose items, reject, or annotate. Treat annotations as changes to the map.

**Approval gate:** Do not edit any file until the retention map is approved. If approval changes the
scope or destination of an item, revise the map and obtain approval again.

### 5. Write the approved hierarchy

Apply only approved actions:

- root instructions contain repository-wide commands, boundaries, routing, and danger zones;
- nested instructions contain only the delta for that subtree;
- inherited content is linked or relied upon, never copied into each child;
- focused docs own explanatory/reference detail; AGENTS.md links to the exact section or file;
- commands are copy-pasteable and identify required working directory or environment;
- generated or vendored paths say where their source lives and how regeneration works;
- precedence and override behavior are explicit wherever nested files can conflict.

Do not edit `CLAUDE.md`, harness-specific equivalents, or ancestor files unless the user explicitly
expands scope and approves those edits in a new retention map.

**Gate:** The resulting hierarchy contains no unapproved semantic change and no duplicated inherited
instruction.

### 6. Validate and iterate

Validate the effective hierarchy at root and representative nested paths:

1. Re-run safe canonical commands or their bounded checks.
2. Resolve every mandatory link and destination.
3. Search for contradictory commands, safety rules, and scope claims.
4. Re-measure context with the same method used before editing.
5. Re-score all dimensions and hard gates.
6. Confirm moved content exists and removed content has no unique, still-needed fact.

Create/improve completes only at **A (108/120 or higher) with every hard gate passing**. If evidence is
missing, report the blocker. If reaching A requires a retention action outside the approved map,
return to the approval gate rather than editing silently.

### 7. Report in chat

Return:

- mode and repository tier;
- before/after score (or audit score);
- hard-gate verdict;
- exact/estimated context measurement and delta;
- files changed or recommended;
- commands executed versus inspected only;
- unresolved `verify` items and blockers.

Do not create a durable audit report unless the user explicitly requests one.

## Completion criteria

- Every standing instruction is repository-specific, evidence-backed, scoped, and current.
- Canonical entry points are executable or explicitly verified against their source definitions.
- Root and nested instructions compose without duplication or contradiction.
- Safety boundaries and generated-file ownership are explicit.
- Mandatory links resolve.
- Context measurement is present and labeled exact or estimated.
- Create/improve reaches at least 108/120 and all hard gates pass.
- Audit remains read-only and reports all failures without inflating the grade.

## NEVER

- **NEVER generate a generic AGENTS.md template before inspecting the repository** — boilerplate
  consumes standing context while omitting the commands and danger zones agents actually need.
- **NEVER edit before retention-map approval in create/improve mode** — unreviewed deletion or
  relocation can erase the only operational instruction for a fragile workflow.
- **NEVER invent commands, architecture, or ownership to fill a rubric gap** — plausible fiction is
  more dangerous than an explicit blocker because agents will execute it confidently.
- **NEVER copy root guidance into nested files** — inherited duplication increases token cost and
  creates contradictory sources when one copy changes.
- **NEVER execute destructive, privileged, deploy, paid, or environment-specific commands merely to
  verify documentation** — inspect their authoritative definitions and label them unexecuted.
- **NEVER edit ancestor or harness-specific context files implicitly** — their ownership and
  precedence differ; audit them read-only until the user expands scope.
- **NEVER claim an exact token count from a heuristic** — report exact only when an available
  tokenizer matches the measurement; otherwise label lines, characters, and the estimate.
- **NEVER let a numeric A bypass a hard-gate failure** — secrets, broken commands, dangling mandatory
  links, contradictory safety, or missing budget evidence make the hierarchy unsafe regardless of
  total score.
