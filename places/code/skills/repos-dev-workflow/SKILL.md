---
name: repos-dev-workflow
description: "Navigate and manage repositories in the ~/Dev canonical layout with the repos CLI and pi-repos registration pipeline. Use for find repo, clone repo, repos list/path/exec/wt/audit, worktrees, dirty-repo audits, registering or indexing repos, and cross-repo commands. Do NOT use for ordinary git operations unrelated to repos. Also covers repository discovery, cloning, audits, indexing, dirty worktrees, registration, and running commands across matching repositories."
---

# Repos Dev Workflow

## Quick Start

```bash
# Find a repo
repos path guri
# → /Users/.../Dev/github.com/PedroKlein/guri

# Structured discovery
repos --json list kms

# Single-repo details
repos --json info guri
```

## Two Tools, Two Layers

| Tool | Layer | Purpose |
|------|-------|---------|
| `repos` CLI | Git plumbing | Clone, find paths, check dirty, sync, manage worktrees |
| `repos_add` (pi-repos) | Agent memory | Index for search, annotation, groups, and repository context |

**Pipeline**: `repos clone <url>` → `repos_add --local <path>`

## Before Registering, Ask Yourself

Before calling `repos_add` to register a repo in pi-repos:

1. **Will you reference this repo in future sessions?** → Register. Temporary one-off clones don't need indexing.
2. **Is it already registered?** → Check first with `repos_search <name>`. Re-registering creates silent duplicates that corrupt search ranking and group membership.
3. **Which path to register?** → Always the **worktree path** (`/full/path/main`), never the bare root. Confirm: `ls /full/path/main` has actual files.
4. **Is `repos` installed?** → Verify: `command -v repos`. If missing, the CLI commands below won't work.

## Decision Tree

```
Need to work with a repo?
├── Is it in pi-repos? → repos_list / repos_search
│   └── Yes → use repos_info for details
│   └── No → continue below
├── Is it cloned locally? → repos --json list <query>
│   └── Yes → repos_add({ local: "<fullPath>" })
│   └── No → repos clone <url> → then repos_add
└── Need status before operations? → repos --json audit <query>
```

## Commands Reference

### `repos --json list [query]`
```json
[{"path":"github.com/owner/repo","fullPath":"/abs/path","host":"github.com","owner":"owner","repo":"repo"}]
```

### `repos --json info <query>`
```json
{"path":"github.com/owner/repo","fullPath":"/abs/path","remote":"git@github.com:owner/repo.git","defaultBranch":"main","worktrees":["main"],"dirty":false}
```

### `repos --json audit [query]`
```json
[{"path":"github.com/owner/repo","status":"dirty","findings":[{"type":"dirty_worktree","worktree":"main","files":3}]}]
```

### `repos --json sync [query]`
```json
[{"path":"github.com/owner/repo","status":"updated","branch":"main","commits":5}]
```

### `repos clone <url> [-q] [--json]`
```json
{"path":"github.com/owner/repo","fullPath":"/abs/path","branch":"main","remote":"git@..."}
```

## Exit Codes

| Code | Meaning | Agent action |
|------|---------|--------------|
| 0 | Success | Parse stdout |
| 1 | Error | Read stderr for details |
| 2 | Ambiguous | Narrow the query or show matches to user |
| 3 | Not found | Offer to clone, or check spelling |

## Key Patterns

### Find and register a repo
```bash
# Get path
path=$(repos path guri)
# Register in agent memory
repos_add({ local: "$path/main" })
```

### Check before committing
```bash
repos --json audit <query>
# If dirty → warn user before destructive operations
```

### Clone for agent work
```bash
repos clone -q git@github.com:owner/repo.git
# Returns just the worktree path — good for scripting
# Then register: repos_add({ local: "$(repos path repo)/main" })
```

### Worktree management (parallel work)
```bash
# From anywhere inside a repo:
repos wt feature-branch       # Create worktree, prints path
cd $(repos wt feature-branch)  # Create + cd in one shot
repos wt                       # List worktrees for current repo
repos wt --rm feature-branch   # Remove worktree
repos wt -r myrepo feat-x      # Target a different repo by query
```

### Run commands across repos
```bash
repos exec strat -- go mod tidy        # Run in each matching repo
repos exec --all -- git status -s      # All repos
repos --json exec kms -- go test ./... # JSON output with exit codes
```

### Open repos quickly
```bash
repos open guri          # Open or focus the Herdr workspace
repos browse kms-operator # Open in browser
```

### Export/import for machine bootstrap
```bash
repos export -o ~/repos.json    # Save manifest
repos import ~/repos.json       # Clone all on new machine (skips existing)
```

### Lifecycle hooks
```bash
repos hook add post-clone 'echo "cloned $REPO_NAME"'
repos hook list
repos hook rm post-clone 'echo "cloned $REPO_NAME"'
# Hooks stored in ~/.config/repos/hooks.json
# Available events: post-clone, post-sync, post-tidy
# Env vars: $REPO_PATH, $REPO_NAME, $REPO_HOST, $REPO_OWNER, $REPO_BRANCH
```

## NEVER

- **NEVER pass the bare clone root to `repos_add`** — always use the worktree path (e.g. `/path/main`); the bare root has no checked-out files and pi-repos will silently index an empty tree with no error
- **NEVER parse `repos` output without `--json`** — the text format is not stable across CLI versions; regex parsers will break silently when output changes, with no signal that data is wrong
- **NEVER treat exit code 2 as a hard error** — it means the query was ambiguous; the match list is written to stderr, not stdout, so parsing stdout on exit 2 yields empty output with no visible failure
- **NEVER use `repos wt -r` when already inside the target repo** — `repos wt` is context-aware from CWD; use `-r` only when explicitly targeting a *different* repo; using it inside the target repo causes doubled path resolution
- **NEVER call `repos_add` without checking `repos_search` first** — re-registering an already-indexed repo does not error but creates duplicate entries that corrupt search ranking and group membership
