---
description: Generate changelog between two git refs
argument-hint: "[from-ref..to-ref | from-ref]"
---

Generate a changelog grouped by change type between two git refs.

## Step 1: Determine the Range

Check the argument ($1):

- **No argument**: Use the last git tag to HEAD.
  ```
  git describe --tags --abbrev=0 2>/dev/null
  ```
  If no tags exist, use the initial commit to HEAD.

- **Range with ..** (e.g., v1.2.0..HEAD): Use as provided.

- **Single ref** (e.g., v1.2.0): Use $1..HEAD.

## Step 2: Gather Commits

```
git log <from>..<to> --pretty=format:"%H %s" --reverse
```

For each commit, also check if it's associated with a PR:
```
git log <from>..<to> --pretty=format:"%H %s" --grep="(#" --reverse
```

## Step 3: Categorize

Group commits by conventional commit type prefix:
- **Features** (feat)
- **Bug Fixes** (fix)
- **Refactoring** (refactor)
- **Performance** (perf)
- **Documentation** (docs)
- **Tests** (test)
- **Chores** (chore)
- **Other** (no conventional prefix)

For commits without a conventional prefix, infer the category from the change content.

## Step 4: Detect Breaking Changes

Look for:
- Commits with `BREAKING CHANGE` in the body
- Commits with `!` after the type (e.g., `feat!:`)
- Removed public functions, types, or API endpoints (check the diffs if needed)

## Step 5: Generate the Changelog

Format:

```
## [<to-ref>] - <date>

### Breaking Changes
- <description> (<short-hash>)

### Features
- <description> (<short-hash>)

### Bug Fixes
- <description> (<short-hash>)

### Refactoring
- <description> (<short-hash>)

### Performance
- <description> (<short-hash>)

### Other
- <description> (<short-hash>)
```

Rules:
- Each entry is one line: clear description + commit hash in parens
- If a PR number is in the commit message, include it: (#123)
- Omit sections with no entries
- Breaking Changes section always comes first if present

## Step 6: Polish

Load the humanizer skill if available and apply it to the descriptions. Keep entries concise and direct.

Print the changelog as raw markdown so the user can copy it.
