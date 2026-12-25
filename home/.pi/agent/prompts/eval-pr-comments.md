---
description: Evaluate PR review comments and propose a fix plan
argument-hint: "[PR-URL | PR-number]"
---

Fetch all review comments on a PR, evaluate them, and propose a plan to address each one.

## Step 1: Find the PR

Check the argument provided (`$1`):

- **No argument**: Detect from the current branch.
- **PR URL** (starts with `https://`): Parse the owner, repo, and PR number from the URL pattern `https://github.com/<owner>/<repo>/pull/<number>`.
- **PR number** (digits only): Use the number against the current repo.

### For no argument (current branch):

1. Get the current branch name:
   ```
   git rev-parse --abbrev-ref HEAD
   ```

2. Get the repository owner and name:
   ```
   git remote get-url origin
   ```

3. Find the PR for this branch:
   ```
   gh pr view --json number,title,state,baseRefName 2>/dev/null
   ```

If no PR exists for this branch, stop and tell the user.

### For PR URL or PR number:

1. If a URL, extract the owner/repo/number.
2. Fetch PR metadata:
   ```
   gh pr view <number> --repo <owner>/<repo> --json number,title,state,baseRefName
   ```

## Step 2: Fetch Review Comments

Fetch all review threads:
```
gh api repos/<owner>/<repo>/pulls/<number>/reviews --paginate
```

Fetch review comments (inline code comments):
```
gh api repos/<owner>/<repo>/pulls/<number>/comments --paginate
```

Fetch general PR comments (not attached to code lines):
```
gh api repos/<owner>/<repo>/issues/<number>/comments --paginate
```

For each review thread, note:
- Whether it appears resolved (check for resolved/outdated markers in the API response)
- The file path and line number
- The comment author and body

## Step 3: Filter and Categorize

Skip threads that are already resolved. Focus on active, unresolved threads.

For each active comment thread:

1. **Read the referenced file** at the relevant lines to understand the full context of what the reviewer is commenting on. Do not evaluate a comment without reading the code it refers to.

2. **Categorize the comment** into one of these types:
   - **Actionable fix** — The reviewer identified a concrete issue that needs a code change (bug, missing error handling, wrong logic, security concern)
   - **Design question** — The reviewer is questioning an architectural or design choice and wants rationale or a different approach
   - **Nit / style** — Minor style, naming, or formatting preference
   - **Request for clarification** — The reviewer is asking a question, not requesting a change
   - **Already addressed** — The comment was made on an earlier revision and the current code already addresses it (but the thread wasn't resolved)

3. **Estimate effort**:
   - **Trivial** — one-line change, rename, formatting fix
   - **Small** — a few lines, localized to one function or file
   - **Medium** — changes across multiple files or requires some design thought
   - **Large** — significant refactor or architectural change

4. **Determine the action needed**:
   - For actionable fixes: describe the specific code change needed
   - For design questions: propose an answer or an alternative approach
   - For nits: describe the change if you agree, or explain why the current code is fine
   - For clarification requests: draft a response
   - For already addressed: note that it can be resolved with a reply

## Step 4: Output the Plan

### Summary

**PR**: #<number> — <title>
**Total threads**: X | **Resolved**: Y | **Active**: Z

### Active Comments

Group by priority — actionable fixes first, then design questions, then nits, then clarification requests.

For each active comment:

- **Thread**: Reviewer name, file:line
- **Reviewer says**: Quote or paraphrase the key ask
- **Category**: Actionable fix / Design question / Nit / Clarification / Already addressed
- **Effort**: Trivial / Small / Medium / Large
- **Code context**: The relevant code snippet (what it currently looks like)
- **Proposed action**: What to do — the specific change, response, or explanation
- **Files to modify**: List of files that would need changes (if any)

### Recommended Order

Suggest an order to address the comments:
1. Critical fixes first (bugs, security)
2. Design questions (may affect other fixes)
3. Nits and style (batch these together)
4. Clarification replies (can be done in parallel)

Do NOT make any changes to the code or reply to any comments. Only present the plan and ask the user which items to proceed with.
