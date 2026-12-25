# Conflict Patterns

Project-specific resolution rules for files that frequently conflict during rebase. These patterns
are loaded **only** when conflicts occur during a rebase operation.

## Convention files

### AGENTS.md / CLAUDE.md

Additions from both sides are usually independent — keep both. If they contradict (different
conventions for the same thing), master wins: it represents the latest agreed convention.

## Documentation

### docs/

If the same section was rewritten on both sides, read both versions and pick the one that is more
current. If your branch added a new section and master changed surrounding context, rebase yours
onto the new context — don't blindly keep the branch version when the surrounding material moved.

### docs/plans/

Plan files are immutable after their feature ships. If master touched a plan file and the branch
also touched it, the branch change is almost certainly wrong — plans should not be edited
post-merge. Take master's version unless the plan's PR hasn't merged yet.

## Task lists

### TODO.md

Items are removed entirely when gaps are closed (never checked off). If both sides removed different
items, accept both removals. If master emptied a section your branch also edited, master wins — the
items were closed.

## Lock files

### General pattern

Never hand-edit conflict markers in lock files. Accept master's version (`git checkout --theirs <lockfile>`),
then run the project's install command:

| Ecosystem | Command |
|---|---|
| Go | `go mod tidy` |
| Node | `npm install` / `pnpm install` |
| Rust | `cargo generate-lockfile` |
| Ruby | `bundle install` |
| Elixir | `mix deps.get` |

If the dependency spec file itself conflicts (go.mod, package.json, Cargo.toml), take master's
version and re-add the branch's dependency change on top.

## Timestamped append-only files

### Migrations

Migrations must never conflict — they're timestamped and append-only. If a conflict appears, the
branch's migration timestamp collides with one from master. Rename the branch's migration file to a
new timestamp and verify the execution order is still correct.

**Trade-off:** renaming changes execution order. If the branch has multiple migrations that depend
on each other, verify the new timestamp still places them in the correct sequence.
