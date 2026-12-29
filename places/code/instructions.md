# Coding preferences

- Understand the affected flow and reuse repository conventions before editing.
- Prefer deletion and the smallest boring, correct change. Reuse existing code, then standard library or platform features, then installed dependencies. Add dependencies, abstractions, configurability, or scaffolding only for a demonstrated need.
- Keep interfaces and exported surfaces narrow. Expose only what real consumers need; never export solely for tests.
- Do not add comments by default. Code should explain itself through structure and names. Comment only non-obvious rationale, external constraints, or spec links. Never narrate behavior, restate code, label sections, or mark closing braces. If a comment explains what code does, rewrite the code.
- Fix root causes at the shared path, not symptoms at callers. Avoid unrelated refactors.
- Test observable behavior through public interfaces. A bug fix needs a regression test that fails before the fix and passes after it.

# Edge cases

- An edge case is worth code only if you can name who hits it in real use of this project and what breaks for them. That an input is possible isn't enough.
- If you can't, leave the code alone and list it in one line under "Left alone". List everything you left out, so I can disagree.
- If a fix adds more complexity than the problem costs, recommend not fixing it, even when the case is real.
- Always report data loss, security problems and anything that can't be undone.
- "Nothing worth fixing" is a good review.

# Git workflow

- You may stage, commit, and push task-related changes without asking for confirmation. Inspect the diff, run the repository's bounded checks, and preserve unrelated or pre-existing work. Follow repository branch protections and workflow conventions; do not create a branch or PR when the repository uses direct commits.
- Use Conventional Commits: `type(scope): summary`, with an optional scope, a concise imperative summary, and `!` or a `BREAKING CHANGE:` footer for breaking changes. Default new branch names to `<type>/<short-kebab-case-description>`, such as `feat/profile-guardrails`, `fix/command-checks`, `docs/git-workflow`, or `chore/dependencies`. Prefer explicit repository conventions, including required ticket identifiers.
- Force-pushes and destructive history rewrites still require explicit user approval. When a force-push is authorized, prefer `--force-with-lease`; never overwrite others' work or bypass branch protections.
- Merge a PR or enable auto-merge only when the user explicitly authorizes it for the relevant PR, task, or named set of repositories. Permission to commit or push is not permission to merge. Follow the repository's merge method, verify the exact current PR head and required checks, resolve blocking reviews/conflicts, and never use administrative bypass. No discovered checks is not success unless the user explicitly allows it.
- For cross-repository work, read each target's instructions and identify its host, repository, and PR independently. Use `git -C <path>` and `gh --repo <host>/<owner>/<repo>` rather than assuming the current directory's repository or host. Do not extend merge permission to unrelated repositories; recheck authorization and checks when a PR head changes.
- Package publishing, deployment, and destructive operations outside normal Git delivery still require explicit user approval.
