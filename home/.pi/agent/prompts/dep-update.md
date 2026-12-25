---
description: Review module dependency changes and updates
argument-hint: "[module-name]"
---

Analyze project dependencies for updates, security issues, and breaking changes.

## Step 1: Detect Project Language

Check for project markers in the repository root:
- `go.mod` → **Go**
- `Cargo.toml` → **Rust**
- `tsconfig.json` or `package.json` → **TypeScript/JavaScript**

If multiple markers exist, ask the user which to analyze. If none are found, ask the user.

## Step 2: Check Current State

**Go:**
```
go list -m all
```
If $1 was provided, filter to that specific module.

**Rust:**
```
cargo tree --depth 1
```
If $1 was provided: `cargo tree -p $1`

**TypeScript/JavaScript:**
```
npm ls --depth=0
```
If $1 was provided: `npm ls $1`

## Step 3: Find Available Updates

**Go:**
```
go list -m -u all 2>&1
```
If $1 was provided: `go list -m -u $1`

**Rust:**
```
cargo outdated 2>&1
```
If `cargo-outdated` is not installed, use: `cargo update --dry-run 2>&1`

**TypeScript/JavaScript:**
```
npm outdated 2>&1
```

## Step 4: Check for Vulnerabilities

**Go:**
```
govulncheck ./... 2>&1
```
If govulncheck is not installed, note this and skip.

**Rust:**
```
cargo audit 2>&1
```
If cargo-audit is not installed, note this and skip.

**TypeScript/JavaScript:**
```
npm audit 2>&1
```

## Step 5: Analyze Each Outdated Dependency

For each dependency with an available update (or just $1 if specified):

1. **Current vs latest version**: Show the version jump (e.g., v1.2.3 -> v1.5.0)
2. **Semver analysis**: Is this a major (breaking), minor (feature), or patch (fix) update?
3. **Usage in codebase**: How is this dependency used?

**Go:**
```
grep -rn "<module-path>" --include="*.go" . | grep -v vendor | head -10
```

**Rust:**
```
grep -rn "<crate-name>" --include="*.rs" . | head -10
```

**TypeScript/JavaScript:**
```
grep -rn "from ['\"]$1" --include="*.ts" --include="*.tsx" --include="*.js" . | grep -v node_modules | head -10
```

4. **For major version bumps**: Check the module's changelog or release notes for breaking changes. Use web search if needed.

## Step 6: Output the Report

### Summary
X total dependencies | Y with updates available | Z with vulnerabilities

### Vulnerabilities (if any)
For each vulnerability:
- **Module**: name and current version
- **CVE/ID**: vulnerability identifier
- **Severity**: from audit output
- **Affected code**: which of your files imports the vulnerable path
- **Fix**: minimum version that patches it

### Available Updates

Group by risk:

**Safe updates** (patch versions):
- module@v1.2.3 -> v1.2.5 - <what changed>

**Feature updates** (minor versions):
- module@v1.2.3 -> v1.3.0 - <what changed>

**Breaking updates** (major versions):
- module@v1.2.3 -> v2.0.0 - <what changed, migration notes>

### Recommended Actions
Prioritized list of what to update and in what order. Vulnerabilities first, then safe patches, then minor updates. Major updates last with migration guidance.

Do NOT run any update commands or modify dependency files. Only output the report.
