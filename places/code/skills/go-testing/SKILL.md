---
name: go-testing
description: "Go test mechanics and patterns: table-driven tests, testify, mocks or stubs, httptest, goleak, fuzzing, benchmarks, integration tests, concurrent tests, t.Parallel, synctest, helpers, and coverage. Use when writing, reviewing, or debugging Go tests. Do NOT use for TDD methodology or red-green-refactor decisions; use tdd. Covers test organization, goroutine-leak detection, acceptance tests, test helpers, mock and stub boundaries, test coverage, and concurrent-test design."
---

# Go Testing

-> See `tdd` skill for TDD methodology (red-green-refactor, vertical slices, what to test).
-> See `go-dev` skill for interface design that enables testability.
-> See `go-concurrency` skill for race detection and goleak.
-> See `go-safety` skill for nil traps and slice aliasing that commonly surface as test failures.

**MANDATORY — Read `references/patterns.md`** when writing benchmarks, fuzz tests, HTTP handler tests, or `testing/synctest` concurrent tests. Also load for full table-driven test examples or `go test` CLI flags.

**Do NOT load `references/patterns.md`** for routine unit test writing — the principles and patterns below are sufficient.

## Principles

1. Table-driven tests must use named subtests — every test case needs a `name` field passed to `t.Run`
2. Integration tests must use build tags (`//go:build integration`)
3. Tests must not depend on execution order — each test must be independently runnable
4. Independent tests should use `t.Parallel()` when possible
5. Black-box tests only (`package foo_test`) — never `package foo` in test files
6. Use testify as helpers, not a replacement for standard library
7. Mock interfaces, not concrete types
8. Keep unit tests fast (< 1ms), use build tags for integration tests
9. Run tests with race detection in CI: `go test -race ./...`

## Test Structure and Organization

### File Conventions

```go
// All tests use external package — black-box only
// File: internal/order/service_test.go
package order_test

import "myapp/internal/order"
```

No white-box tests (`package order` in test files). If you can't test through the public API, the API is incomplete — fix the API, don't peek at internals.

Integration tests use `_integration_test.go` suffix and build tags:

```go
//go:build integration

// File: internal/order/service_integration_test.go
package order_test
```

### Naming Conventions

```go
func TestAdd(t *testing.T) { ... }              // function test
func TestMyStruct_MyMethod(t *testing.T) { ... } // method test
func BenchmarkAdd(b *testing.B) { ... }          // benchmark
func ExampleAdd() { ... }                        // example
```

## Table-Driven Tests

Idiomatic Go: declare a slice of named structs, call `t.Run(tt.name, ...)` for each case.
Always include a `name` field. For parallel subtests in Go pre-1.22, capture the loop variable explicitly.

**MANDATORY — Read `references/patterns.md`** for a complete table-driven test example.

## Stubs Over Mocks

Hand-written stubs by default. Use testify mocks only to verify critical interactions.

```go
type stubStore struct {
    orders map[string]*order.Order
    err    error
}

func (s *stubStore) Get(_ context.Context, id string) (*order.Order, error) {
    if s.err != nil {
        return nil, s.err
    }
    o, ok := s.orders[id]
    if !ok {
        return nil, order.ErrNotFound
    }
    return o, nil
}
```

## Assertions

Use testify — `require` to stop on failure, `assert` to continue:

```go
require.NoError(t, err)           // stops test immediately on failure
assert.Equal(t, want, got)        // continues on failure
require.ErrorIs(t, err, ErrNotFound)
```

## Test Helpers

Use helpers to keep tests readable. Mark them with `t.Helper()`:

```go
func newTestService(t *testing.T, opts ...func(*stubStore)) *order.Service {
    t.Helper()
    s := &stubStore{orders: make(map[string]*order.Order)}
    for _, o := range opts {
        o(s)
    }
    return order.NewService(s)
}
```

## Parallel Tests

Use `t.Parallel()` to run independent tests concurrently:

```go
for _, tt := range tests {
    t.Run(tt.name, func(t *testing.T) {
        t.Parallel()
        // test body
    })
}
```

## Goroutine Leak Detection with goleak

Use `go.uber.org/goleak` to detect leaking goroutines, especially for concurrent code:

```go
func TestMain(m *testing.M) {
    goleak.VerifyTestMain(m)
}
```

Per-test:

```go
func TestWorkerPool(t *testing.T) {
    defer goleak.VerifyNone(t)
    // ... test code ...
}
```

## HTTP Handler Testing

Use `httptest` — no real server needed. **MANDATORY — Read `references/patterns.md`** for full example.

## Benchmarks

**MANDATORY — Read `references/patterns.md`** for benchmark examples and sub-benchmark patterns.

## Fuzzing

**MANDATORY — Read `references/patterns.md`** for fuzz test structure and corpus seeding.

## testing/synctest (Go 1.24+, Experimental)

Deterministic time for concurrent code — time advances only when all goroutines are blocked.
**MANDATORY — Read `references/patterns.md`** for synctest examples.
Use when: fixing flaky timing tests, reproducing race conditions, testing time-based concurrency.

## Integration Tests

Build tags separate integration from unit tests:

```go
//go:build integration

package mypackage

func TestDatabaseIntegration(t *testing.T) {
    db, err := sql.Open("postgres", os.Getenv("DATABASE_URL"))
    // ...
}
```

Run separately: `go test -tags=integration ./...`

## Examples as Documentation

Examples are executable documentation verified by `go test`:

```go
func ExampleCalculatePrice() {
    price := CalculatePrice(100, 10.0)
    fmt.Printf("Price: %.2f\n", price)
    // Output: Price: 900.00
}
```

## Code Coverage

```bash
go test -coverprofile=coverage.out ./...     # generate
go tool cover -html=coverage.out             # view in HTML
go tool cover -func=coverage.out | grep total # total percentage
```

Fix low coverage by adding tests for untested **behaviors** — not by exporting private functions. Check which command paths or branches are missed; add integration tests for those paths.

### Coverage Instrumentation (CI/Server Binaries)

- Use `go build -cover` for instrumented server binaries (not just `-coverpkg`)
- Coverage data only flushes on graceful exit — ensure main returns on SIGTERM
- CI reports delta coverage vs main, not absolute — review accordingly

## Which Test Type? (Decision Table)

| Scenario | Test type | Location | Build tag |
|---|---|---|---|
| Pure logic, no I/O, fast | Unit | `*_test.go` (same pkg) | none |
| Calls real DB/network/filesystem | Integration | `*_integration_test.go` | `//go:build integration` |
| Full user-facing behavior, BDD | Acceptance | `test/acceptance/` | `//go:build acceptance` |
| Goroutine lifecycle / leak safety | Unit + goleak | `TestMain` with `goleak.VerifyTestMain` | none |
| Time-dependent concurrency, non-flaky | `testing/synctest` (Go 1.24+) | unit | none |
| Performance regression guard | Benchmark | `*_test.go`, `BenchmarkXxx` | none |
| Edge-input corpus exploration | Fuzz | `*_test.go`, `FuzzXxx` | none |

**Ordering rule:** unit → integration → acceptance, all must pass before merge.

**Package rule:** always `package foo_test` (black-box). If you can't test through the public API — fix the API, don't export internals.

**Boundary rule:** CRUD/contract tests belong in unit/integration, NOT in acceptance. Acceptance tests verify end-to-end behavior, not data layer correctness.

## Export Violations (Red Flags)

These are real violations caught in review — don't repeat them:

- ❌ `WithAdmin bool` field on a test helper struct (exports test internals)
- ❌ Exported store methods named `ForTest()` or suffixed `_test` outside test files
- ❌ Adding public methods to production types just to make tests easier
- ❌ Injectable fields or `if-testing` branches whose only purpose is test support
- ✅ Instead: use black-box `package_test`, test through the public interface only
- ✅ If you can't test without exporting — the design needs fixing, not the visibility

## NEVER

- **NEVER mock concrete types** — any unexported field addition to the concrete type silently breaks the mock; mock the interface the consumer defines, not the implementation
- **NEVER write `package foo` in test files (white-box tests)** — if you need access to unexported internals, the public API is incomplete; fix the API or fix the design, don't bypass visibility
- **NEVER export `ForTest()` methods or add `if-testing` branches to production code** — they permanently couple test requirements into the production interface and ship dead logic to prod
- **NEVER use `init()` or package-level vars for test state** — parallel tests share the same package init; mutable package-level state causes data races under `t.Parallel()`
- **NEVER write tests that depend on execution order** — `go test -shuffle=on` randomizes order; any test that relies on a prior test's side effects will fail non-deterministically in CI
- **NEVER call `t.Parallel()` inside a table-driven loop without capturing the loop variable** — the closure captures the loop pointer; all subtests will run with the last iteration's value (Go 1.21 fixed this for range-over-integer, but struct slices still require explicit capture)
