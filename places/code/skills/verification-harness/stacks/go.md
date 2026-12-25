# Stack · Go

## Detection signature

Any of these is a positive Go signal:

- `go.mod` in repo root or in a subdirectory (multi-module repo)
- `*.go` files anywhere in the tree
- `Makefile` targets referencing `go test`, `go build`, `gofmt`, `gofumpt`
- `.golangci.yml` / `.golangci.yaml`
- `tools/tools.go` with `// +build tools` for pinning tool versions

Strong signal: `go.mod` present. Confirm module path with `head -1 go.mod`.

Multi-module repos (`go.mod` in subdirs) → each module verified independently. Root-level commands must be run under each module directory or with `-C <dir>`.

## Method table

| Method | Tool | Command | Tier | Counter-metric |
|---|---|---|---|---|
| Compile | `go` | `go build ./...` | T0 | No `// +build ignore` on production files |
| Vet | `go` | `go vet ./...` | T0 | No `//nolint:govet` suppressions without a linked issue |
| Static analysis | `staticcheck` | `staticcheck ./...` | T0 | Zero `SA` codes; `//lint:ignore` requires a comment naming the reason |
| Meta-linter | `golangci-lint` | `golangci-lint run --timeout=5m ./...` | T0 | `.golangci.yml` reviewed in the PR that adds a new disable |
| Format | `gofumpt` (stricter than `gofmt`) | `gofumpt -l -d .` (fail on any output) | T0 | Diff size after format ≈ 0 on well-formatted PRs |
| Imports | `goimports` | `goimports -l -local $(go list -m) .` | T0 | No wildcard imports; local imports grouped separately |
| Unit tests + race | `go test` | `go test -race -count=1 -shuffle=on ./...` | T0/T1 | `-count=1` disables cache; `-shuffle=on` breaks order dependencies |
| Coverage | `go test` + `go tool cover` | `go test -race -covermode=atomic -coverprofile=cover.out ./... && go tool cover -func=cover.out` | T1 | Mutation score on changed packages |
| Property-based | [`pgregory.net/rapid`](https://github.com/flyingmutant/rapid) | Test uses `rapid.Check(t, func(t *rapid.T) { ... })` | T2 | Shrinker produces a minimal counter-example, recorded in test log |
| Snapshot / golden | Go stdlib + [`goccy/go-yaml`](https://github.com/goccy/go-yaml) or [`hexops/autogold`](https://github.com/hexops/autogold) | `go test -run TestX -update` gated by CI flag | T1 | Snapshot refresh reviewed in the PR that touches goldens |
| Integration (testcontainers) | [`testcontainers-go`](https://golang.testcontainers.org) | Test spins up Postgres/Redis/Kafka; `go test -tags=integration -race ./...` | T1 | Container image tags pinned to digest, not `latest` |
| Fuzz | Go stdlib (Go ≥ 1.18) | `go test -run='^$' -fuzz=FuzzX -fuzztime=30s ./pkg/parser` | T3 | Corpus committed under `testdata/fuzz/`; findings turn into unit tests |
| Mutation | [`go-mutesting`](https://github.com/avito-tech/go-mutesting) or `mewt` | `go-mutesting ./internal/mypackage/` | T3 | Surviving mutants triaged; equivalent-mutant list in `.mutation-allow` |
| Vulnerability scan | `govulncheck` | `govulncheck ./...` | T1 | Zero unhandled findings; suppressions require CVE reference |
| Benchmarks + regression | `go test` + `benchstat` | `go test -run='^$' -bench=. -benchmem -count=10 -cpu=1,2,4 ./... > new.txt && benchstat old.txt new.txt` | T2 | `p < 0.05` for regression claims; fixture is representative |
| Data race (long-run) | `go test -race` under load | `stress ./mypkg.test -test.run TestFoo -test.count=1000` | T2 | Runs on CI weekly, not per PR |
| Escape analysis (perf work only) | `go build -gcflags='-m=2'` | `go build -gcflags='-m=2' ./pkg/hot 2> escape.log` | T2 | Diff escape count against baseline on hot paths |

## Exact commands the harness scaffolds

Minimal set (any Go repo):

```sh
go build ./...
go vet ./...
gofumpt -l -d .          # fail if any output
go test -race -count=1 -shuffle=on ./...
```

Recommended additions (proposed via ask_user, not auto-installed):

```sh
staticcheck ./...
golangci-lint run --timeout=5m ./...
govulncheck ./...
go test -race -covermode=atomic -coverprofile=cover.out ./... && go tool cover -func=cover.out
```

## Counter-metric pairings (summary)

| Gate | Primary claim | Counter that must also hold |
|---|---|---|
| Compile clean | `go build ./...` exit 0 | No new build tag `ignore` on production files |
| Tests pass | `go test -race` exit 0 | No test file modified in same commit as production file it tests (bypass: PR notes state test-code coupling) |
| Coverage ≥ threshold | `go tool cover -func` shows N% | `go-mutesting` on changed packages ≥ M% mutation score |
| Lint clean | `golangci-lint run` exit 0 | Cyclomatic complexity (gocyclo) ≤ threshold; no new `//nolint` without comment |
| Benchmarks green | `benchstat` shows no regression | Benchmark uses realistic input size (documented in test) |
| No vulns | `govulncheck ./...` clean | Every suppressed CVE has a linked mitigation issue |

## Known gotchas

- **`-race` cost**: race detector adds ~5–10× runtime and memory. Fine per PR; not fine for `go test -bench`. Run benches without `-race`.
- **Test cache lies**: `go test` caches results by input hash. Add `-count=1` in CI to force re-run. Do not add it in local dev where the cache is useful.
- **`t.Parallel` + shared state**: parallel tests share package-level state including `testing.T` output. Always call `t.Cleanup` for shared resources; consider `t.TempDir` over `os.MkdirTemp`.
- **`goimports -local`**: without `-local $(go list -m)`, third-party and internal imports get mixed. Always pass the module path.
- **Fuzz corpus growth**: fuzz corpora committed to `testdata/fuzz/FuzzName/` grow the repo. Add `.gitattributes` `filter=lfs` if any single input exceeds 100 KB.
- **`govulncheck` on private modules**: needs `GOPROXY` and `GOPRIVATE` correctly configured. On enterprise repos, set `GOPRIVATE=github.enterprise.com`.
- **`golangci-lint` version drift**: pin the version in `.github/workflows/verify.yml` — a newer minor version can add lints that break green CI overnight.
- **Table-driven tests + subtests**: use `tt := tt` copy inside the range loop before `t.Run` to avoid the closure-over-loop-variable bug (fixed in Go 1.22, but many repos still on 1.21).
- **Race detector on Windows / macOS ARM64**: works, but slower and occasionally reports false positives on CGO-heavy code. Run race exclusively on Linux in CI when possible.
- **`go-mutesting` speed**: slow on large packages. Run on the changed package only via `git diff --name-only | xargs dirname | sort -u | xargs -I{} go-mutesting {}`. Never full-repo per PR.

## Method → tier map (for the harness proposal UI)

```
T0: go build, go vet, gofumpt, goimports, go test (unit)
T1: -race, coverage, integration (testcontainers), govulncheck, snapshot/golden
T2: property (rapid), benchmarks + benchstat, escape analysis, long-run race stress
T3: go test -fuzz, go-mutesting / mewt
T4: (no Go-specific tools; use language-agnostic — record/replay via `rr` on Linux)
T5: differential (custom) / formal (TLA+ external)
```
