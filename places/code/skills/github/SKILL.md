---
name: github
description: "GitHub and GitHub Enterprise operations for PRs, branches, checks, merges, pushes, GitHub Actions, CI runners, and workflow availability. Use for GitHub URLs or prompts mentioning PR, pull request, branch, checks, merge, workflow, action, CI, or runner. Do NOT use for inline PR review comments; use gh-pr-review. Covers reviews, branch synchronization, action availability, and checking or troubleshooting workflow runs without taking over inline review-comment posting."
---

# GitHub

Interact with GitHub or GitHub Enterprise using the `gh` CLI.

Before creating a branch, merging, writing a workflow, or opening a PR, read the target
project's `AGENTS.md` or `CLAUDE.md`. Use the defaults below when conventions are absent;
ask only for consequential unresolved choices, such as the merge method. Load
[`references/project-config.md`](references/project-config.md) when documenting a project's
GitHub workflow, not as a prerequisite for ordinary Git operations.

---

## GHE Hostname

For GitHub Enterprise, all `gh` commands must set the host:

```bash
GH_HOST=github.concur.com gh <command>
```

For cross-repository operations, use `gh --repo HOST/OWNER/REPO` explicitly. For `gh api`,
use `--hostname HOST` and the target repository in the endpoint. Local Git operations use
`git -C <path>`. Read each target's instructions; never infer the target or merge permission
from the current working directory.

---

## Quick Reference — gh CLI

### Pull Requests

| Intent | Command |
|---|---|
| List PRs | `gh pr list --repo OWNER/REPO` |
| View PR | `gh pr view PR_NUMBER --repo OWNER/REPO` |
| View PR diff | `gh pr diff PR_NUMBER --repo OWNER/REPO` |
| View PR checks | `gh pr checks PR_NUMBER --repo OWNER/REPO` |
| Create PR | `gh pr create --title "..." --body "..." --base main` |
| Merge PR | `gh pr merge PR_NUMBER --repo OWNER/REPO --rebase` |
| Auto-merge | `gh pr merge PR_NUMBER --repo OWNER/REPO --auto --rebase` |
| Disable auto-merge | `gh pr merge PR_NUMBER --repo OWNER/REPO --disable-auto` |
| Watch checks | `gh pr checks PR_NUMBER --repo OWNER/REPO --watch` |

### Workflow Runs

| Intent | Command |
|---|---|
| List runs | `gh run list --repo OWNER/REPO --limit 5` |
| Failed runs | `gh run list --repo OWNER/REPO --status failed --limit 5` |
| Get failed steps | `gh api repos/OWNER/REPO/actions/runs/RUN_ID/jobs --jq '.jobs[] \| select(.name=="JOB") \| .steps[] \| {name, status, conclusion}'` |

### Repository

| Intent | Command |
|---|---|
| Clone | `gh repo clone OWNER/REPO` |
| View | `gh repo view OWNER/REPO` |
| Search code | `gh search code "query" --repo OWNER/REPO` |

---

## Project Conventions

### Git Autonomy and Merge Permission

Stage, commit, and push task-related changes without confirmation after the repository checks.
Preserve unrelated work. Direct commits to the default branch are allowed when the repository's
workflow permits them; branch protection still applies. Force-pushes and destructive history
rewrites require explicit approval; prefer `--force-with-lease` when approved.

Merge a PR or enable auto-merge only with explicit user permission for that PR, task, or named
set of repositories. Commit/push permission is not merge permission. Resolve ambiguous scope
with `ask_user`; do not extend a grant to unrelated PRs or repositories.

### Merge Method

Use the merge method defined in the project docs (rebase, squash, or merge commit). If unspecified,
ask the user before merging. Bind check results and merge execution to the exact current PR head;
use `--match-head-commit <sha>` and re-evaluate changed heads. Never use administrative bypass.

**Before merging, ask yourself:**

- Are all required checks green? (Not just passing — required.)
- Are there any unresolved "Request changes" reviews still open?
- Is the branch up to date with the base?

| Method       | Best for                                   | Trade-off                                      |
| ------------ | ------------------------------------------ | ---------------------------------------------- |
| Rebase       | Linear history; `git bisect` works cleanly | Rewrites SHAs; harder to revert a PR as a unit |
| Squash       | Clean log; each PR = one commit            | Loses commit context; bisect lands at PR level |
| Merge commit | Preserves topology; easy PR revert         | Noisy log with merge commits everywhere        |

**Auto-merge is allowed when:** the user authorized it, required checks are enforced by branch
protection, no reviewers have open "Request changes", and the branch satisfies repository update
requirements. No discovered checks is not success unless the user explicitly allows it. Use
`github_checks` for exact-SHA status/wait/diagnosis when its session repository matches the target.
For another repository, use explicitly targeted `gh pr checks --repo HOST/OWNER/REPO --watch`
or a target-bound session; do not reuse current-repository check results or poll with shell sleeps.

### Branch Naming

Use the repository's branch convention. Otherwise use `<type>/<short-kebab-case-description>`,
with Conventional Commit types such as `feat/`, `fix/`, `docs/`, and `chore/`. Include ticket
identifiers when required. Do not create a branch if the repository uses direct commits.
Commit messages use `type(scope): summary`; scope is optional, and breaking changes use `!`
or a `BREAKING CHANGE:` footer.

### PR Body Format

Use the repository's PR template. Otherwise use this concise default:

```markdown
## Summary

- Change one
- Change two

## Test plan

- [ ] Tests pass locally
```

### Pre-commit Gates

Run the pre-commit commands listed in the project docs before opening a PR. CI runners can take
several minutes to start; catching failures locally saves a full cycle.

**Before opening a PR, ask yourself:**

- Is this change complete, or should it be a draft?
- Does the PR body explain _why_, not just _what_?
- Have I self-reviewed the diff for accidental debug output or unrelated changes?
- Is the scope right — not so large a reviewer can't reason about it?

---

## GHE Limitations

### Check whether an action is available before using it

GHE instances mirror a subset of public actions. A missing action fails the job with a cryptic
"could not find action" error — check first:

```bash
GH_HOST=github.concur.com gh api repos/ACTION_OWNER/ACTION_REPO 2>&1 \
  | grep -q '"Not Found"' && echo "NOT mirrored" || echo "Available"
```

A `404 Not Found` response means the action is not mirrored. Follow this decision path:

| Signal | Action |
|--------|--------|
| GitHub-owned action (e.g. `actions/checkout`, `actions/setup-go`) | Check GHE admin panel — built-ins are always present; update the `@v` tag |
| Third-party action that can be vendored | Copy into `.github/actions/` and use as a local action (`uses: ./.github/actions/name`) |
| Third-party, cannot vendor | File a mirror request with the platform team AND use a placeholder step that fails fast with a clear message until mirrored |

**Gate:** Do NOT write a `uses:` line for an unconfirmed action — cryptic job failures waste CI minutes and confuse the team.

- **`actions/upload-artifact@v4`** — commonly absent. Look for an alternative.
- **Workflow run logs API** — may return 404. Use the jobs API instead:

  ```bash
  gh api repos/OWNER/REPO/actions/runs/RUN_ID/jobs \
    --jq '.jobs[] | .steps[] | {name, conclusion}'
  ```

---

## NEVER

- **NEVER force-push or rewrite shared history without explicit approval** — preserve others'
  commits and prefer `--force-with-lease` when approved
- **NEVER merge or enable auto-merge outside explicit user permission** — a task's commit/push
  autonomy does not authorize merging its PR or unrelated repositories' PRs
- **NEVER merge without checking the project docs for the required merge method** — using
  squash when the team expects rebase breaks `git bisect` and makes reverts target the wrong unit
- **NEVER use a runner label not listed in the project docs** — unlisted labels cause jobs to queue
  indefinitely then fail with no error pointing at the label
- **NEVER add an action to a GHE workflow without checking it is mirrored first** — a missing action
  fails the job with a cryptic error; run the `gh api` availability check before writing the `uses:`
  line
- **NEVER skip CI checks** — a failed check that gets bypassed doesn't just affect your PR; every PR
  that merges after it inherits the broken base state, causing their CI to fail for reasons
  unrelated to their changes
- **NEVER create or reference GitHub issues if the project docs say issues are disabled** — creates
  noise in an issue tracker the team doesn't watch
- **NEVER open a PR without running the pre-commit gates** — CI runners take several minutes to
  start; a local failure found early saves a full CI cycle
