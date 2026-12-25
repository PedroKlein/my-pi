---
description: Systematic bug or error investigation
argument-hint: "<error message or description>"
---

Investigate the given error or bug systematically and produce a structured diagnosis.

## Step 1: Understand the Problem

Parse the argument ($@) to identify:
- Error message or stack trace
- Affected component or endpoint
- Reproduction conditions (if mentioned)

Detect the project language:
- `go.mod` → **Go** (load `go-dev` and `go-safety` skills)
- `Cargo.toml` → **Rust**
- `tsconfig.json` or `package.json` → **TypeScript/JavaScript**

## Step 2: Search the Codebase

1. Grep for the error message or key phrases:
   ```
   grep -rn "<error text>" --include="*.go" --include="*.rs" --include="*.ts" --include="*.tsx" --include="*.js" .
   ```

2. If a stack trace was provided, read each file and line mentioned in the trace.

3. Identify the function where the error originates and read the full function plus its callers.

## Step 3: Trace the Execution Path

Starting from the error origin:
1. Trace upward through callers to understand how execution reached this point
2. Read the relevant route/handler if it's an HTTP error
3. Check middleware chain if auth/validation related
4. Check database queries if it's a data error

**Go**: Check for nil pointer dereferences, unchecked type assertions, and error wrapping chains (go-safety patterns).
**Rust**: Check for unwrap()/expect() calls, borrow checker issues, and Result chain handling.
**TypeScript**: Check for undefined/null access, unhandled promise rejections, and type assertion failures.

## Step 4: Check Recent Changes

```
git log --oneline -20 -- <affected files>
```

For each recent change to affected files, check if it could have introduced the bug:
```
git show <commit> -- <file>
```

## Step 5: Check Configuration and Environment

- Look for environment variable dependencies in the affected code
- Check if the error is environment-specific (dev vs prod config)
- Check database migration state if schema-related

## Step 6: Output the Diagnosis

### Error Summary
One sentence: what the error is and where it occurs.

### Root Cause
Explain the most likely root cause with evidence from the code.

### Execution Path
Show the call chain from entry point to error:
```
handler -> service -> store -> <error>
```

### Evidence
- Relevant code snippets with file:line references
- Recent git changes that may have caused it
- Configuration or environment factors

### Suggested Fix
Concrete steps to fix the issue. Include code snippets where possible.

### Related Risks
Other places in the codebase that might have the same issue.

Do NOT make any changes to the code. Only output the diagnosis.
