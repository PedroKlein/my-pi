---
description: Deep-dive explanation of a package or module
argument-hint: "<package-path>"
---

Produce a structured explanation of the package or module at the given path.

## Step 1: Detect Project Language

Check for project markers in the repository root:
- `go.mod` → **Go**
- `Cargo.toml` → **Rust**
- `tsconfig.json` or `package.json` → **TypeScript/JavaScript**

If multiple markers exist, prefer the one closest to the target path ($1). If none are found, ask the user.

For **Go**: load the `go-dev` skill and the `mermaid-diagrams` skill.

## Step 2: Read the Package

**Go:**
1. List all source files: `find $1 -maxdepth 1 -name "*.go" -not -name "*_test.go" | sort`
2. List test files: `find $1 -maxdepth 1 -name "*_test.go" | sort`

**Rust:**
1. List all source files: `find $1 -name "*.rs" -not -path "*/tests/*" | sort`
2. List test files: `find $1 -name "*.rs" -path "*/tests/*" | sort` and check for `#[cfg(test)]` modules.

**TypeScript/JavaScript:**
1. List all source files: `find $1 -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" | grep -v test | grep -v spec | grep -v node_modules | sort`
2. List test files: `find $1 -name "*.test.*" -o -name "*.spec.*" | sort`

Read every non-test source file completely.

## Step 3: Analyze the Package

Identify:
- **Purpose**: What does this package do? One sentence.
- **Public API**: All exported types, functions, methods, and constants.
- **Key types**: The central structs/interfaces/classes and what they represent.
- **Dependencies**: What other packages does this import? Group by stdlib vs internal vs external.
- **Consumers**: Who imports this package?

**Go:**
```
grep -rn '"<module-path>/$1"' --include="*.go" . | grep -v "_test.go" | head -20
```

**Rust:**
```
grep -rn "use.*<crate>::$1" --include="*.rs" . | head -20
```

**TypeScript:**
```
grep -rn "from ['\"].*$1" --include="*.ts" --include="*.tsx" . | grep -v node_modules | head -20
```

## Step 4: Validate Against Conventions

**Go**: Load the `go-dev` skill and check: package naming (singular, no utils/common), interface placement (consumer-defined), error handling, constructors.

**Rust**: Check: module naming, trait design, error handling (thiserror/anyhow), visibility modifiers.

**TypeScript**: Check: barrel exports, interface/type design, error handling patterns, naming conventions.

Load the `mermaid-diagrams` skill for diagram syntax.

## Step 5: Generate the Explanation

### Purpose
One paragraph: what this package does and when you'd use it.

### Public API

List every exported symbol grouped by category:
- **Types**: struct, interface, class, trait, and type definitions with one-line descriptions
- **Constructors**: `New*` functions (Go), `::new()` (Rust), factory functions (TS)
- **Functions**: standalone functions
- **Constants/Vars**: exported constants and variables

### Key Types Deep-Dive

For each central type:
- What it represents
- Its fields/properties (exported and unexported, with purpose)
- Key methods and what they do
- How it's constructed

### Dependency Graph

A mermaid diagram showing this package's relationships:
```mermaid
graph TD
    pkg[this-package]
    pkg --> dep1[dependency-1]
    pkg --> dep2[dependency-2]
    consumer1[consumer-1] --> pkg
```

### Usage Patterns

Show 1-3 typical usage patterns found in the codebase (from actual consumer code, not invented examples).

### Convention Notes

Flag any deviations from language conventions (not as criticism, just as notes).
