---
description: Structured refactoring analysis with blast radius
argument-hint: "<file | function | package-path>"
---

Analyze the target code and produce a structured refactoring plan with concrete steps and blast radius estimates.

## Step 1: Detect Language and Load Skills

Check for project markers in the repository root:
- `go.mod` → **Go**: Load `go-dev`, `go-safety`, and `go-testing` skills. Apply all conventions as refactoring criteria.
- `Cargo.toml` → **Rust**
- `tsconfig.json` or `package.json` → **TypeScript/JavaScript**

## Step 2: Identify the Target

Parse the argument ($@):

- **file path** (e.g., `internal/auth/handler.go`): Analyze the entire file.
- **function name** (e.g., `BuildChain`): Find the function definition and its containing file.
- **package/directory path** (e.g., `internal/auth`): Analyze the full package.

If a function name is given, locate it:
```
grep -rn "func.*<name>" --include="*.go" --include="*.rs" --include="*.ts" .
```

## Step 3: Read and Understand the Code

1. Read all source files in the target scope completely.
2. Read the corresponding test files.
3. Identify the public API surface (exported types, functions, methods).

## Step 4: Analyze Code Quality

Assess the target against these dimensions:

### Complexity
- Function length (lines, cyclomatic complexity by eye)
- Nesting depth
- Number of parameters
- Number of responsibilities per function/type

### Coupling
- Who depends on this code?
  ```
  grep -rn "<import-path-or-usage>" --include="*.go" --include="*.rs" --include="*.ts" . | grep -v "_test" | head -30
  ```
- Who does this code depend on?
- Are dependencies concrete or abstract (interfaces/traits)?
- Are there circular or unnecessary dependencies?

### Cohesion
- Does each type/struct have a single clear responsibility?
- Are there methods that don't use the receiver's state?
- Are there unrelated functions sharing a file or package?

### Convention Violations

**Go** (from `go-dev` skill):
- Package naming (singular, no utils/common/helpers)
- Interface placement (should be consumer-defined, not producer-defined)
- Error handling (wrapping with `%w`, lowercase, no "failed" prefix)
- Constructor patterns (functional options, New* functions)
- Context usage (first parameter, never stored)
- Domain purity (no I/O in domain methods)

**Rust**:
- Module organization and visibility
- Trait design (coherence, no god traits)
- Error handling patterns (thiserror vs anyhow)
- Ownership clarity

**TypeScript**:
- Module boundaries and barrel exports
- Interface/type organization
- Dependency injection patterns
- Error handling consistency

### Safety Concerns

**Go** (from `go-safety` skill): nil maps, slice aliasing, defer in loops, numeric conversions.
**Rust**: unnecessary unsafe, lifetime complexity, potential panics.
**TypeScript**: any/unknown usage, null safety, unhandled promise rejections.

## Step 5: Identify Refactoring Opportunities

For each opportunity, specify:
1. **What**: The specific refactoring (extract function, extract type, inline, rename, move, split package, introduce interface, etc.)
2. **Why**: What problem it solves (coupling, readability, testability, convention violation)
3. **Before/After**: Brief sketch of the change (signatures only, not full implementation)

## Step 6: Estimate Blast Radius

For each proposed refactoring:

### Files Affected
List every file that would need changes:
- **Direct**: Files containing the code being refactored
- **Consumers**: Files that import/call the refactored code
- **Tests**: Test files that need updating

### Risk Assessment
- **Low risk**: Rename, extract function (purely additive, existing behavior unchanged)
- **Medium risk**: Move, split package, introduce interface (changes import paths, may break consumers)
- **High risk**: Merge types, change signatures, restructure package hierarchy (cross-cutting)

## Step 7: Propose an Execution Plan

Order the refactorings for safe, incremental execution:

### Phase 1: Safe mechanical changes (low risk)
- Renames, extract functions, move private helpers
- Each step should pass tests before moving on

### Phase 2: Structural changes (medium risk)
- Extract types/interfaces, split packages, introduce abstractions
- Write tests first for new boundaries (TDD approach)

### Phase 3: Behavioral refinements (higher risk)
- Simplify logic, eliminate dead code, change signatures
- Requires careful test coverage before attempting

For each phase, list:
- The specific steps in order
- Which tests to write or run at each step
- What to verify before moving to the next step

### Estimated Effort
- **Size**: Small (1-3 files) / Medium (4-8 files) / Large (9+ files)
- **Suggested approach**: `/build` directly for small, `/plan` first for medium/large

Do NOT make any changes to the code. Only output the analysis and plan.
