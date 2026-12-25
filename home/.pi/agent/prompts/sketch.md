---
description: Quick implementation sketch for a feature idea
argument-hint: "<feature description>"
---

Produce a lightweight implementation sketch for the described feature. This is faster than a full plan - just enough to evaluate feasibility and approach.

## Step 1: Understand the Feature

Parse the argument ($@) as the feature description.

Check if the project has an AGENTS.md or similar context file and read it for architecture context.

Detect the project language:
- `go.mod` → **Go** (load `go-dev` skill)
- `Cargo.toml` → **Rust**
- `tsconfig.json` or `package.json` → **TypeScript/JavaScript**

## Step 2: Identify Affected Code

Based on the feature description:
1. Search the codebase for related existing code:
   ```
   grep -rn "<key terms>" --include="*.go" --include="*.rs" --include="*.ts" --include="*.tsx" --include="*.js" . | head -20
   ```
2. Read the most relevant files to understand current patterns
3. Identify which packages/layers would be touched

## Step 3: Generate the Sketch

### What
One sentence: what this feature does from the user's perspective.

### Where
List every file that would need changes:
- **New files**: files that don't exist yet
- **Modified files**: existing files with a one-line summary of the change

### Key Interfaces

Show the new or modified interfaces/types (just signatures, no implementation):
```
// Only the new/changed types and function signatures
// Use the project's language
```

### Rough Flow

A short sequence showing how the feature works end-to-end:
```
request -> handler -> service -> store -> response
```

Or a mermaid sequence diagram if the flow is non-trivial.

### Open Questions

List 2-5 things that need answering before building:
- Design choices that could go either way
- Unknowns about requirements
- Potential conflicts with existing code

### Complexity Estimate

- **Size**: Small (1-2 files) / Medium (3-5 files) / Large (6+ files)
- **Risk**: Low (additive) / Medium (modifies existing behavior) / High (cross-cutting change)
- **Suggested approach**: /build directly, or /plan first, or /grill to resolve open questions

Do NOT write any implementation code. Only output the sketch.
