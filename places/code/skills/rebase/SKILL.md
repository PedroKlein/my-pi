---
name: rebase
description: >
  Rebase the current feature branch onto the latest master and force-push. Use when the user says
  "rebase", "sync with master", "update branch", "force-push", "/rebase", or is working in a
  worktree and needs to sync a branch. Handles conflict resolution with project-specific patterns,
  verifies clean working tree before starting, and uses --force-with-lease for safe push. Covers
  edge cases: force-with-lease rejection, empty commits, diverged upstream, stash-pop conflicts,
  worktree stale-ref. Do NOT use for merging branches, cherry-picking individual commits, or
  squashing a branch's commits before a PR (those need different commands).
disable-model-invocation: true
---

# Rebase

Rebase the current branch onto the latest master and push.

## Before starting, ask yourself

- **Is rebase the right move?** Rebase rewrites commit SHAs. If this branch has been reviewed with
  specific SHAs referenced in comments, or if others have based work on it, rewriting history loses
  that context. Merge preserves history at the cost of a merge commit. Default to rebase for solo
  feature branches; prefer merge when history has been shared or referenced.
- **Am I in a worktree?** In a worktree, `git fetch origin master` fetches into the shared object
  store, but the worktree's local tracking ref may be stale if another session fetched recently.
  Always fetch from the worktree itself — do not assume another session's fetch updated your ref.
- **Can I draw the commit graph?** If you're about to use `--onto`, cherry-pick during rebase, or
  skip multiple commits, you should be able to name exactly which commits survive and which don't.
  If you can't, abort and do a plain rebase — the simple path is almost always correct.

## Checks

1. **Uncommitted changes**: `git status`. If dirty, `git stash` before rebasing and `git stash pop`
   after. Never rebase with uncommitted changes — they silently mix into conflict resolution and
   produce commits that don't match their message.
2. **Correct branch**: verify you're on a feature branch, not master or a detached HEAD. Rebasing
   master onto itself is a no-op at best, destructive at worst.
3. **Upstream divergence**: `git rev-list --left-right --count HEAD...origin/<branch>`. If the
   remote is ahead (right count > 0), someone else pushed to this branch — coordinate before
   rebasing, or their commits get rewritten.

Then: `git fetch origin master`, `git rebase origin/master`, resolve conflicts if any,
`git push origin <branch> --force-with-lease`. If the user specifies a different target (a tag, SHA,
or another branch), substitute it in both the fetch and rebase commands.

## Conflict resolution

**Before resolving any conflict, ask:** which side is more recent? Does the branch's change still
make sense given what master changed? If the conflict is in code (not docs), does the resolution
compile?

**MANDATORY — Read `references/conflict-patterns.md` before resolving any conflict.** It contains
project-specific resolution rules for known high-conflict files.

**Do NOT load** `references/conflict-patterns.md` if the rebase completed with no conflicts.

**If no reference file exists**, apply these defaults by file category:

- **Convention files** (project config, CI, linter config): master wins for contradictions; keep
  both for independent additions. Exception: if the branch intentionally fixes something master got
  wrong, keep the branch version and note the override in the PR body.
- **Documentation**: read both versions, pick the more current one; if the branch added a section
  and master changed surrounding context, rebase yours onto the new context
- **Task lists / changelogs**: if both sides removed items, accept both removals; if master emptied
  a section the branch also edited, master wins — the items were completed
- **Lock files** (dependency locks, generated manifests): never hand-edit conflict markers. Accept
  master's version, then regenerate with the project's package manager
- **Timestamped append-only files** (DB migrations, changelog entries): these should never conflict.
  If they do, two files share a timestamp — rename the branch's file to a new timestamp and verify
  the execution order is still correct

After resolving each file: `git add <file>` then `git rebase --continue`.

## Edge cases

| Situation                     | Detection                                                     | Recovery                                                                                                                                                                           |
| ----------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Force-with-lease rejected** | Push exits non-zero: "stale info" or "failed to push"         | Someone pushed to the branch. `git log origin/<branch>..<branch>` to see divergence. Solo branch: `git fetch origin && git rebase origin/<branch>` then retry. Shared: coordinate. |
| **Empty commit**              | Rebase pauses: "No changes — did you forget to use git add?"  | Both sides made the same change. `git rebase --skip` to drop the duplicate — but only after confirming both sides are identical.                                                   |
| **Unresolvable conflict**     | You've read both sides and neither version is clearly correct  | `git rebase --abort`. Present options to user via `ask_user`: keep branch version / keep master version / abort and decide manually.                                               |
| **Stash pop conflicts**       | `git stash pop` after rebase reports merge conflicts          | The stashed changes conflict with rebased code. Resolve manually, then `git stash drop` (pop failed, so stash is still on the stack).                                              |
| **Test failures post-rebase** | Project check command fails after push                        | Rebase exposed incompatibility with master. Flag it — don't silently leave broken code on the branch.                                                                              |

## Post-Push Verification

Before declaring done, verify:

1. `git log origin/<branch> --oneline -5` — confirm expected commits are present on the remote
2. `git diff --check HEAD` — confirm no stray conflict markers were accidentally committed
3. If the project has a CI trigger command, run it or note that CI is running

**Gate:** Do NOT report success if step 2 finds conflict markers — amend the relevant commit and
force-push again.

## Report

After verifying, report: commits replayed, conflicts resolved (if any), and the new HEAD sha.

## NEVER

- **NEVER `--force` instead of `--force-with-lease`** — force-push overwrites the remote
  unconditionally; force-with-lease fails if someone else pushed to the branch, preventing lost work
- **NEVER rebase with uncommitted changes** — stash first, pop after; uncommitted changes mix into
  conflict resolution and produce commits whose contents don't match their message
- **NEVER rebase if other contributors have pushed to the branch** — their commits would be
  rewritten; the pre-flight upstream divergence check catches this; coordinate or merge instead
- **NEVER silently drop conflict markers** — if `<<<<<<<` appears in a committed file, the conflict
  was not actually resolved; `git diff --check` after each resolution catches stray markers
- **NEVER `git rebase --skip` without understanding why the commit is empty** — skipping discards
  the commit permanently; verify both sides made the same change before dropping it
- **NEVER use `--onto` to "fix" a messy rebase** — `git rebase --onto` silently excludes commits
  from the replayed range; the "ask yourself: can I draw the graph?" test applies here — if you
  can't name exactly which commits survive, abort and start fresh
- **NEVER use `git rebase -i`** — agents cannot open interactive editors; the command stalls
  silently with no error. Use plain `git rebase` or explicit commands (`git reset --soft`,
  `git commit`) to achieve the same result.
