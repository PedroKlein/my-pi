---
description: Generate a conventional commit message from staged changes
argument-hint: "[type]"
---

Generate a conventional commit message from the currently staged changes.

## Step 1: Check Staged Changes

Run:
```
git diff --cached --stat
```

If nothing is staged, tell the user and stop.

```
git diff --cached
```

If the diff exceeds 5000 lines, use the stat output and file-by-file diffs instead.

## Step 2: Determine the Type

Based on the staged changes, determine the conventional type:
- feat - new feature or capability
- fix - bug fix
- refactor - code restructuring without behavior change
- chore - maintenance, deps, CI changes
- docs - documentation only
- test - test additions/changes only
- perf - performance improvement

If $1 was provided and is a valid type, use it as an override.

## Step 3: Determine the Scope

Identify the most specific scope from the changed files:
- If all changes are in one Go package, use the package name (e.g., keychain, store)
- If changes span a feature area, use the area (e.g., auth, api, db)
- If changes are too broad for a single scope, omit the scope

## Step 4: Generate the Message

Format:
```
<type>(<scope>): <subject>

<body>
```

Subject rules:
- Lowercase, imperative mood ("add", not "added" or "adds")
- Under 60 characters
- No period at the end
- Summarize WHAT, not HOW

Body rules (include only if the change is non-trivial):
- Blank line between subject and body
- Explain WHY the change was made, not what each file does
- Wrap at 72 characters
- Use bullet points for multiple related reasons

## Step 5: Output

Print the message as plain text (not in a code block) so the user can copy it directly.

If unsure between two types or scopes, show the recommended one first and mention the alternative.

Do NOT run any git write commands. Only output the message.
