---
description: Generate a PR title and description for the current branch
argument-hint: "[type | PR-URL | PR-number]"
---

Generate a PR title and description following conventional commit format.

## Step 1: Determine the Target

Check the argument provided (`$1`):

- **No argument**: Use the current local branch against `main`.
- **PR URL** (starts with `https://`): Parse the owner, repo, and PR number. Fetch the existing PR's base branch and generate an improved description.
- **PR number** (digits only): Fetch the PR from the current repo and generate an improved description.
- **Conventional commit type** (e.g., `feat`, `fix`, `refactor`): Use as the type override for the current local branch against `main`.

### For local branch mode:

1. Get the current branch name:
   ```
   git rev-parse --abbrev-ref HEAD
   ```

2. Get the repository owner and name:
   ```
   git remote get-url origin
   ```

3. Check if a PR already exists for this branch:
   ```
   gh pr view --json number,title,body,state,baseRefName 2>/dev/null
   ```

4. Get the base branch (use the PR's base if one exists, otherwise `main`).

5. Get ALL commit messages:
   ```
   git log <base>..HEAD --pretty=format:"%h %s" --reverse
   ```

6. Get the diff summary:
   ```
   git diff <base>...HEAD --stat
   ```

7. Get the full diff for analysis. If the diff is very large (>5000 lines), skip this and rely on the stat output and commit messages instead:
   ```
   git diff <base>...HEAD
   ```

### For PR URL or PR number mode:

1. If a URL, extract the owner/repo and PR number from `https://github.com/<owner>/<repo>/pull/<number>`.

2. Fetch PR metadata:
   ```
   gh pr view <number> --repo <owner>/<repo> --json title,body,state,baseRefName,headRefName
   ```

3. Fetch commits:
   ```
   gh pr view <number> --repo <owner>/<repo> --json commits --jq '.commits[].messageHeadline'
   ```

4. Fetch the diff:
   ```
   gh pr diff <number> --repo <owner>/<repo>
   ```

## Step 2: Check for Repo Conventions

Look for project-specific PR conventions by checking for these files in the repo root (read the first one found):
- `AGENTS.md`
- `CLAUDE.md`
- `CONVENTIONS.md`
- `.github/PULL_REQUEST_TEMPLATE.md`

If a PR template exists, use its structure instead of the default template in Step 5.

## Step 3: Determine the Change Type

Based on the branch name prefix and commit messages, determine the conventional commit type:
- `feat` - new feature or capability
- `fix` - bug fix
- `refactor` - code restructuring without behavior change
- `chore` - maintenance, deps, CI changes
- `docs` - documentation only
- `test` - test additions/changes only
- `perf` - performance improvement

Branch name prefixes map directly: `feat/` to `feat`, `refactor/` to `refactor`, `fix/` to `fix`, etc.

If `$1` was a valid conventional commit type, use it as an override regardless of branch name.

## Step 4: Generate the PR Title

Format: `<type>(<TICKET>): <short description>`

Rules:
- Type comes from Step 3
- Use `<TICKET>` as a literal placeholder for the user to replace with their Jira ticket
- Description should be lowercase, imperative mood, under 60 characters
- Description should summarize the overall change, not individual commits

Examples:
- `feat(<TICKET>): add iam auth method`
- `refactor(<TICKET>): add new keychain logic`
- `feat(<TICKET>): add canonical kms-lite go client`

## Step 5: Generate the PR Body

Follow this exact template structure:

```
### This PR adds the following changes

- <verb-first bullet describing a significant change>
- <verb-first bullet describing a significant change>
- ...

#### About <key topic> (include if the PR has non-trivial concepts)

<1-2 paragraphs explaining a key architectural decision, new pattern, or important concept>

#### About <key topic 2> (optional, add more if needed)

<1-2 paragraphs>

> [!NOTE] or [!IMPORTANT] or [!WARNING] or [!TIP] (optional)
> <helpful callout for reviewers>
```

Rules for the bullet list:
- Each bullet starts with a verb: add, remove, refactor, update, fix, extract, migrate, wire, change, embed, relocate
- Group related changes into single bullets rather than listing every file
- Focus on WHAT changed and WHY, not HOW
- Aim for 5-15 bullets depending on PR size
- Order from most to least important

Rules for "About" sections:
- Include 1-3 sections for non-trivial PRs, skip for simple changes
- Each section explains a key concept, pattern, or decision
- Use `####` (h4) heading
- Name the section after the concept: "About the new key builder", "About the Helm changes"
- Keep each section to 1-2 short paragraphs

Rules for callouts:
- Use `> [!TIP]` to tell reviewers what to focus on
- Use `> [!NOTE]` for important context
- Use `> [!IMPORTANT]` for breaking changes or migration notes
- Use `> [!WARNING]` for known limitations or risks
- Include at most one callout

## Step 6: Polish the Output

Review the generated title and body. Ensure the writing sounds natural and direct:
- No inflated phrasing ("This groundbreaking change revolutionizes...")
- No bullet points that start with "Ensures" or "Leverages"
- Use plain language a teammate would use in a PR
- **NEVER use em dashes (—) or arrows (→) anywhere in the output.** Replace with commas, colons, or plain words.
- Load the `humanizer` skill and apply it to the body text. This is mandatory, not optional.

## Step 7: Output the Result

Display the generated title and body as raw markdown so the user can copy it directly:

1. Print the title on its own line, prefixed with `**Title:**`
2. Print a blank line
3. Print the full PR body as-is in raw markdown (NOT inside a code block)

After displaying the output, copy the raw markdown (title + body) to the clipboard if on macOS:

```bash
# Check if pbcopy is available (macOS) and copy the raw markdown
echo '<title line>\n\n<body markdown>' | pbcopy
```

Inform the user that the markdown has been copied to their clipboard.

Do NOT create, update, or push any PR. Only output the title and description.
