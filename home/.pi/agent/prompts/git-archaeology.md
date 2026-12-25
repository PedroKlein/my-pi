---
description: Understand why code exists via git history
argument-hint: "<file:line | function-name | file-path>"
---

Trace the history of specific code to understand why it exists and how it evolved.

## Step 1: Identify the Target

Parse the argument ($@):

- **file:line** (e.g., internal/kms/keychain/builder.go:42): Focus on that specific line and its surrounding function.
- **function name** (e.g., BuildChain): Search for the function definition, then trace its history.
- **file path** (e.g., internal/kms/keychain/builder.go): Trace the entire file's history.

If a function name is given, find it first:
```
grep -rn "func.*<name>" --include="*.go" .
```

## Step 2: Read the Current Code

Read the file/function in its current state to understand what it does now.

## Step 3: Trace the History

### For a specific line or function:

1. Run git blame to find who wrote each line and when:
   ```
   git blame -L <start>,<end> <file>
   ```

2. For the most significant commits found in blame, show the full change:
   ```
   git show <commit> -- <file>
   ```

3. Check if the commit was part of a PR (look for PR number in commit message or use):
   ```
   git log --oneline --all --grep="<commit-short-hash>" | head -5
   ```

### For an entire file:

1. Show the file's commit history:
   ```
   git log --oneline --follow -- <file>
   ```

2. Show when the file was created:
   ```
   git log --diff-filter=A -- <file>
   ```

3. Show the most impactful changes (by lines changed):
   ```
   git log --numstat --follow -- <file> | head -60
   ```

## Step 4: Find Related Changes

Look for related files that changed in the same commits:
```
git log --oneline --name-only -- <file> | grep -v "^[a-f0-9]" | sort | uniq -c | sort -rn | head -20
```

This reveals which files are frequently co-modified, indicating coupling.

## Step 5: Output the Archaeology Report

### Current State
What the code does now (brief).

### Origin Story
When and why this code was first written. Include the original commit message and author.

### Evolution Timeline
Key changes in chronological order:
- **<date>** - <commit-hash> - <what changed and why> (by <author>)

Focus on changes that altered behavior or design, skip trivial reformats.

### Key Decisions
What design decisions were made along the way? Reference commit messages that explain reasoning.

### Frequently Co-Modified Files
List files that often change together with this code, indicating architectural coupling.

### Current Ownership
Who has contributed most recently? Who wrote the bulk of the current code?
