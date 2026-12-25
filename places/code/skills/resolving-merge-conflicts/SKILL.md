---
name: resolving-merge-conflicts
description: >-
  Work through an in-progress git merge or rebase conflict hunk by hunk, resolving by intent traced to each side's primary source, then finish the operation — never `--abort`. Use when the user is in the middle of a merge or rebase with conflicts, or asks to "resolve conflicts", "fix the merge", "finish this rebase". Triggers on merge conflict markers, `git status` reporting `both modified`, "conflict in <file>", "CONFLICT", "rebase conflict", "cherry-pick conflict". Do NOT use for rebasing onto master before conflicts arise (that's the rebase skill), for squashing commits, or for merge-vs-rebase strategy discussions.
disable-model-invocation: true
---

# Resolving Merge Conflicts

1. **See the current state** of the merge/rebase. Check git history (`git log --oneline -20`, `git log --oneline --graph HEAD ORIG_HEAD` if mid-merge), current operation state (`git status`), and the conflicting files (`git diff --name-only --diff-filter=U`).

2. **Find the primary sources** for each conflict. Understand deeply why each change was made, and what the original intent was. Read the commit messages (`git log --all -- <file>`), check the PRs (`gh pr list --search "<file>"` or the `github` skill), check original issues/tickets. If either side sits inside a wayfinder map or plan, load the relevant map/plan to see the decisions the change was tracking.

3. **Resolve each hunk.** Preserve both intents where possible. Where incompatible, pick the one matching the merge's stated goal and note the trade-off. Do **not** invent new behaviour. Always resolve; never `--abort` (unless the user explicitly asks to abandon the operation, in which case confirm before running).

4. Discover the project's **automated checks** and run them — typically typecheck, then tests, then format. Fix anything the merge broke. Repo-specific commands are usually in `AGENTS.md`, `CONTRIBUTING.md`, `package.json` scripts, `Makefile`, or `justfile`.

5. **Finish the merge/rebase.** Stage everything (`git add`), commit (`git commit` — retain the auto-generated merge message unless the user says otherwise). If rebasing, `git rebase --continue` until all commits are rebased. If cherry-picking, `git cherry-pick --continue`.

---

_Adapted from [mattpocock/skills](https://github.com/mattpocock/skills) @ 2ab9580 (MIT)._
