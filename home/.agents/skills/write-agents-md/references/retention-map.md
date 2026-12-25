# Retention map

The retention map is the semantic change contract for create/improve mode and the recommendation ledger for audit mode. One row represents one meaningful instruction or coherent section, not one Markdown line.

## Actions

| Action | Meaning | Required evidence |
|---|---|---|
| `keep` | Valuable standing context remains at its current scope. | Why agents need it before ordinary discovery; current source of truth. |
| `move` | Valuable detail leaves standing context for a linked document or narrower nested scope. | Destination, reason the destination is authoritative, link/loading cue. |
| `remove` | Content is redundant, generic, stale, contradicted, or too implementation-specific. | Evidence it adds no unique current behavior; risk analysis. |
| `add` | Missing instruction is introduced. | Repository source or explicit user requirement; target scope. |
| `verify` | Plausible instruction lacks sufficient evidence. | Missing source, owner/question, and what resolves it. |

`verify` items do not become standing instructions until resolved. In create mode, absence of current text does not remove the need for a row: every proposed section is an `add`.

## Required row schema

```markdown
| ID | Scope | Action | Instruction/section | Standing-context rationale | Source of truth | Destination/link | Token delta | Risk if changed | Status |
|---|---|---|---|---|---|---|---:|---|---|
| R1 | root | keep | Canonical test command | Needed before any change is declared done | `justfile:test` | — | 0 | Low: command is stable | proposed |
| R2 | root | move | Full release walkthrough | Needed only during release work | `docs/release.md` | `docs/release.md` | -220 est. | Medium: link must remain obvious | proposed |
| R3 | `services/api/` | add | Migration danger zone | Prevents editing generated migrations | `services/api/Makefile` | nested AGENTS.md | +55 est. | High: data loss if omitted | proposed |
| R4 | root | verify | Production rollback command | Mentioned in stale README only | unresolved | — | unknown | High: unsafe if wrong | blocked |
```

Every row includes:

- **Scope:** root, exact nested path, focused doc, or read-only external context.
- **Standing-context rationale:** why this must be known before ordinary repository exploration.
- **Source of truth:** exact file, task, script, CI job, safe observed command, or explicit user policy.
- **Destination/link:** `—` for keep/remove, otherwise exact approved destination.
- **Token delta:** exact when measured with an available tokenizer; otherwise labeled estimate.
- **Risk:** concrete consequence of keeping, moving, removing, or omitting the item.
- **Status:** proposed, approved, rejected, annotated, blocked, or applied.

## Map construction

1. Split current content by meaning and effective scope.
2. Add missing evidence-backed instructions as separate rows.
3. Include proposed new focused documents and nested instruction files.
4. Include links that must be added when content moves.
5. Include unresolved facts as `verify`, never silently drop them.
6. Sum token deltas by file and effective representative path.
7. Check that no two rows create competing sources of truth.

Prefer existing destinations. A new document is justified only when useful detail has no authoritative home and is too narrow for standing context. The map must include creation, ownership, and link rows for that document.

## Approval protocol

Audit mode prints the map in chat and stops; it does not request edit approval.

Create/improve mode presents the complete map via `ask_user`:

- **Approve all** — apply every non-blocked row.
- **Choose items** — multi-select row IDs to approve.
- **Reject** — make no edits.
- **Annotate** — capture changes to action, scope, destination, or risk.

Do not encode the whole map in the question prompt. Explain the score, hard-gate failures, and map in chat first; the TUI question references that context and provides concise choices with meaningful descriptions.

Annotations alter the contract. Update affected rows, show the revised map, and request approval again. Approval never covers future rows or semantic changes that were not visible in the approved map.

## Post-edit reconciliation

After edits, mark each approved row applied or blocked and report:

- actual file and scope;
- actual token delta using the original method;
- link/command validation;
- any divergence from the approved row;
- unresolved `verify` items.

If implementation reveals a new move, removal, addition, or destination, stop and return to approval. Mechanical formatting and typo corrections that do not change meaning may proceed without a new row.
