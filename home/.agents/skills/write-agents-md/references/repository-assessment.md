# Repository assessment and context budgets

## Evidence precedence

When sources disagree, prefer the narrowest authoritative executable source:

1. Safe observed command behavior.
2. Task runner, package manifest, build script, or checked-in CI definition.
3. Repository-owned architecture/workflow documentation.
4. Existing instruction files.
5. User statement for an intentional new policy.
6. Inference, which remains a `verify` item and must not become standing fact.

A README example does not override the task or script it describes. Generated output does not override its generator.

## Scope and hierarchy discovery

Resolve the repository root first. Inventory inside it:

- root `AGENTS.md`;
- nested `AGENTS.md` and `AGENTS.override.md` files;
- package/service manifests and task runners;
- CI workflows and deployment definitions;
- generated, vendored, migration, and secret-bearing paths;
- focused documentation linked by existing instructions.

Exclude dependency caches, generated vendor trees, VCS internals, and external worktrees from recursive discovery unless the repository explicitly owns their instructions.

For each representative path, write the effective chain in order. Confirm the active harness's inheritance and override semantics before relying on `AGENTS.override.md`; names do not guarantee identical precedence across agents.

Root content is repository-wide. A nested file earns its existence only when the subtree has a different command, toolchain, safety boundary, ownership rule, generated-source path, or completion check. A nested file that repeats root guidance should be removed or reduced to the delta.

## Read-only context outside ownership

Inspect repository-local `CLAUDE.md`, Copilot instructions, Cursor rules, or similar files for conflicts and duplicated standing context. Inspect inherited instruction files above the repository root because they affect the effective agent contract.

These files remain read-only unless the user explicitly expands scope. Report:

- conflicting command or safety rules;
- duplicated high-cost context;
- precedence uncertainty;
- recommendations for the owning file.

Never edit outside the repository root as a side effect of improving AGENTS.md.

## Command verification

Classify each command before verification:

| Class | Verification |
|---|---|
| Safe and bounded | Execute from the documented working directory with a reasonable timeout. |
| Long-running but safe | Prefer a list/dry-run/help/targeted check; record that full execution was not run. |
| Destructive, privileged, deploy, paid, or environment-specific | Do not execute for documentation validation. Inspect the authoritative task/script/CI definition and mark unexecuted. |
| Missing dependency/environment | Verify syntax and ownership from source; record the blocker and required environment. |

A command is canonical only when its source, working directory, and prerequisites are known. Avoid copying volatile flag lists into standing context when linking to the task runner or focused reference is safer.

## Operational-complexity tiers

Tier by independent ways an agent can do harm or become lost, not by files or lines of code.

### Small / single-purpose — approximately 1,500 tokens

Typical signals:

- one primary toolchain and deliverable;
- one build/test path;
- no meaningful nested package or platform boundary;
- no deployment, migration, credential, or generated-source hazard needing standing rules.

### Standard — approximately 3,000 tokens

Typical signals:

- two or three independent toolchains, packages, services, or verification paths;
- one operational/deployment boundary or several generated-source conventions;
- nested instructions improve locality for a real subtree delta;
- contributors must choose among multiple canonical workflows.

### Complex multi-domain / monorepo / multi-platform — approximately 5,000 tokens

Typical signals:

- several independently operated packages, services, platforms, or languages;
- multiple deployment, data, security, or privileged boundaries;
- materially different build and verification paths;
- root plus multiple nested instruction scopes are necessary;
- incorrect cross-domain assumptions have high cost.

These are review targets, not hard caps. Critical safety and canonical entry points outrank the budget. Excess requires a retention rationale; being under budget does not earn points if essential guidance is absent.

When signals cross tiers, choose the lowest tier that can retain all evidenced standing guidance without compression into ambiguity. Record which operational domains, safety boundaries, packages/services, platforms, and verification paths drove the choice.

## Portable context measurement

Use an exact tokenizer only when the environment already provides one and identify it. An exact count is exact for that tokenizer, not universally exact for every model.

Otherwise report all three:

```text
Lines: <count>
Characters: <count>
Estimated tokens: ceil(characters / 4)
Method: character heuristic; estimate, not active-model tokenizer
```

Measure the effective hierarchy for representative paths, not only each file independently. Also report per-file sizes so duplicated root/nested content is visible. Use the same method before and after edits.

## Freshness checks

For each volatile instruction, record its owner:

- command → task/script/manifest/CI job;
- generated path → generator and regeneration command;
- architecture boundary → canonical design document or package structure;
- deployment/safety policy → checked-in policy or explicit user requirement;
- platform-specific workflow → platform config or setup script.

Prefer links over copied detail when the owner changes frequently. A link without a reason to follow it is not progressive disclosure; state what question the destination answers.
