# Scan playbook — brownfield gap analysis

For `scan` mode: walk into an existing repo, inventory what runs, compare against the
2026 method matrix, produce ranked proposals. Never write files during scan — proposals
only.

## Step 1 · Detection

Fire the detection signature from each `stacks/*.md` in turn. Any positive signal loads
that stack. Multiple positive signals → mixed stack.

Quick detection commands (batch these):

```sh
ls go.mod Cargo.toml package.json tsconfig.json 2>/dev/null
find . -maxdepth 3 \( -name 'Chart.yaml' -o -name 'kustomization.yaml' -o -name 'crossplane.yaml' -o -name 'flux-system' -o -name '*.tf' \) 2>/dev/null | head -20
find . -maxdepth 2 \( -name 'mkdocs.yml' -o -name 'docusaurus.config.*' -o -name 'hugo.toml' -o -name 'astro.config.*' -o -name 'book.toml' \) 2>/dev/null
wc -l README.md 2>/dev/null
find . -maxdepth 4 -name '*.md' -not -path './node_modules/*' -not -path './.git/*' | wc -l
```

Rule: if `README.md > 10KB` AND `.md` file count > 100 AND no code stack signature, treat
as docs-only stack.

## Step 2 · Inventory

For each detected stack, inventory what already runs. Do this by inspecting artifacts,
not by asking. Recipes below.

### Test discovery

```sh
# Go
find . -name '*_test.go' -not -path './vendor/*' | head -5
grep -R 'testing.T\|t.Parallel\|t.Run\|require\.\|assert\.' --include='*_test.go' . | wc -l

# Rust
find . -name 'tests' -type d -not -path '*/target/*' | head -5
grep -R '#\[test\]\|#\[tokio::test\]' --include='*.rs' . | wc -l

# TypeScript / JavaScript
find . -type f \( -name '*.test.ts' -o -name '*.spec.ts' -o -name '*.test.js' -o -name '*.spec.js' \) -not -path '*/node_modules/*' | head -5
grep -R 'describe\|it(\|test(' --include='*.test.*' . | wc -l

# Docs
find . -name 'doctests' -type d 2>/dev/null
grep -R '```' --include='*.md' . | wc -l   # fenced blocks (candidates for snippet exec)
```

### CI discovery

```sh
# GitHub Actions
find .github/workflows -name '*.yml' -o -name '*.yaml' 2>/dev/null
# Named jobs and their commands
for f in .github/workflows/*.y*ml; do
  echo "== $f =="
  yq '.jobs | to_entries | .[] | .key + ": " + (.value.steps | map(.name // .uses) | join(" | "))' "$f" 2>/dev/null || \
  grep -E '^\s*(name|run|uses):' "$f"
done

# GitLab
ls .gitlab-ci.yml 2>/dev/null && head -30 .gitlab-ci.yml

# Buildkite / CircleCI / Jenkins
ls .buildkite/pipeline.yml .circleci/config.yml Jenkinsfile 2>/dev/null

# Pre-commit
ls .pre-commit-config.yaml pre-commit-hooks.yaml 2>/dev/null
```

### Linter / formatter discovery

```sh
# Go
ls .golangci.yml .golangci.yaml .staticcheck.conf 2>/dev/null

# Rust
ls rustfmt.toml .rustfmt.toml clippy.toml .clippy.toml 2>/dev/null

# TypeScript / JavaScript
ls .eslintrc* eslint.config.* .prettierrc* prettier.config.* 2>/dev/null

# Docs
ls .markdownlint.jsonc .markdownlint-cli2.jsonc .vale.ini .remarkrc 2>/dev/null

# Infra
ls .yamllint .yamllint.yaml .yamllint.yml 2>/dev/null
```

### Coverage discovery

```sh
# Common files that indicate coverage runs somewhere:
find . -maxdepth 3 \( -name 'lcov.info' -o -name 'coverage.xml' -o -name 'cover.out' -o -name 'coverage.json' -o -name '.coverage' \) 2>/dev/null
# Config
ls codecov.yml .codecov.yml sonar-project.properties 2>/dev/null
```

### Mutation / property / fuzz discovery

```sh
# Mutation configs
ls stryker.conf.* .mutation.yml mutants.yml 2>/dev/null
find . -maxdepth 3 -name '.mutants-allow' -o -name 'reports/mutation' -type d 2>/dev/null

# Property tests (heuristic: source imports)
grep -R 'proptest\|quickcheck\|fast-check\|hypothesis\|rapid.Check' --include='*.rs' --include='*.ts' --include='*.js' --include='*.py' --include='*.go' . 2>/dev/null | head -5

# Fuzz
find . -type d \( -name 'fuzz' -o -name 'testdata' -o -name '__fuzz__' \) -not -path '*/node_modules/*' 2>/dev/null | head -5
```

### Visual regression / contract discovery

```sh
# Playwright
ls playwright.config.* 2>/dev/null
find . -type d -name '__screenshots__' 2>/dev/null | head -5

# Percy / Chromatic
grep -R 'percy\|chromatic' package.json 2>/dev/null | head -3

# Pact
find . -type d -name 'pacts' -o -type d -name 'pact' 2>/dev/null | head -5
```

### Vuln scan discovery

```sh
# Language-specific configs
ls .cargo/audit.toml audit-ignore.json .trivyignore checkov.yml .tfsec 2>/dev/null
grep -R 'govulncheck\|npm audit\|cargo audit\|pip-audit\|trivy' .github/workflows/ 2>/dev/null | head -3
```

## Step 3 · Gap analysis output

Produce `.agents/verification/gap-analysis.md` (temporary — user reviews before scaffold).

Structure:

```markdown
# Gap analysis — <repo-name> (scanned <date>)

## Detected stack(s)
- <stack1> · <confidence> · <signal>
- <stack2> · ...

## Detected

Methods that already run and are trusted:

| Tier | Method | Where it runs | Notes |
|---|---|---|---|
| T0 | Compile | CI job `build`, pre-commit hook | Fine as-is |
| T0 | Lint (golangci-lint) | CI job `lint`, `.golangci.yml` v1.55 | Config reviewed 2025-11; up to date |
| T0 | Unit tests | CI job `test`, `go test -race` | Missing `-count=1` — cache may hide flakes |
| ... | ... | ... | ... |

## Partially detected

Methods that appear in config but do not fully run, or run without the counter-metric:

| Tier | Method | Gap | Cost to fix |
|---|---|---|---|
| T1 | Coverage | Config exists, no CI upload; no threshold gate | Low |
| T2 | Property tests | `rapid` imported but only in one test file; no CI hook | Low-medium |

## Missing

Methods absent from the repo that would apply given the stack + risk class:

| Tier | Method | Purpose | Cost | Value | Rank |
|---|---|---|---|---|---|
| T3 | Mutation (`go-mutesting`) | Prove tests catch bugs; counter to coverage padding | Medium (nightly job, +30-90s per changed package) | High (repo has DAG-heavy code with only line coverage) | 1 |
| T1 | `govulncheck` | Reject known-vuln transitive deps | Low (5s per CI run) | High (repo pulls in external HTTP clients) | 2 |
| T2 | `pgregory.net/rapid` property tests | Invariants over input space | Low-medium (needs 2–3 test files added) | Medium | 3 |
| ... | ... | ... | ... | ... | ... |

## Declined (existing waivers)

Methods the repo has explicitly declined. Read `AGENTS.md` and `.agents/verification/README.md` if present.

| Method | Reason | Date | Revisit |
|---|---|---|---|
| ... | ... | ... | ... |

## Proposed next (ranked)

Top additions ranked by (Value × Applicability) / Cost:

1. `govulncheck` — quick win, high value, matches risk class
2. `go-mutesting` on changed packages nightly — high value; nightly is cheap
3. Property tests on the input-validation module — invariants are natural here

Presented via `ask_user` (multi-select). Nothing installed without explicit selection.
```

## Step 4 · Ranking heuristic

Score each missing method:

```
score = (value_1_to_5 × applicability_0_to_1) / cost_1_to_5
```

Where:

- **value** — how many defect classes does this method catch that nothing else in the repo catches?
  - 1 · style / cosmetic
  - 2 · known-family bugs (e.g., lint patterns)
  - 3 · logic bugs in the current test scope
  - 4 · bugs current tests miss (mutation, property, contract)
  - 5 · production-visible regressions (visual, chaos, drift)
- **applicability** — fraction of the codebase the method exercises
  - 0.2 · rare surface (specific fuzz target)
  - 0.5 · one subsystem
  - 1.0 · repo-wide
- **cost** — sum of install effort + per-run time
  - 1 · seconds, no new dep
  - 2 · seconds, new dep, well-known tool
  - 3 · tens of seconds, new dep
  - 4 · minutes, needs infra (kind, testcontainers)
  - 5 · nightly-only, dedicated CI runner

Rank descending. Present top 5 (or fewer) via `ask_user`. Present cost + value + score
per row so the user can override the ranking.

## Step 5 · Present via `ask_user`

Format the proposals as a `multi`-type `ask_user` with per-option `description` showing:

- what the method does
- cost estimate
- what it catches that nothing else catches
- its counter-metric

Example option (paraphrased):

```
label: "Add govulncheck to CI"
description: |
  Method: govulncheck (Go stdlib vulnerability database check).
  Runs: on every PR (~5s).
  Catches: transitive deps with known CVEs. Nothing else in this repo currently checks this.
  Counter-metric: every advisory-ignore must carry a linked mitigation issue.
```

Nothing is installed without an explicit selection. Declined items become waiver entries.
The scan output plus the user's selections is the input for `scaffold`.

## Rules

- **Never** modify the repo during scan. Read-only.
- **Never** rank a method above a T0 gate that is missing. Missing compile / lint / format is always higher priority than any T2+ addition.
- **Always** include existing waivers in the output — a method the repo *declined* is not "missing"; it is "declined". Different category, different UX.
- **Always** show cost + value per proposed method. The user cannot pick well without both.
- **Always** end the scan with an explicit "nothing to do" option — a repo may be already sufficient.
