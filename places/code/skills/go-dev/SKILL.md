---
name: go-dev
description: "Idiomatic, senior-level Go conventions for features, refactors, bug fixes, tests, and architecture: project structure, error handling, interfaces, naming, concurrency, and dependency injection. Use for .go files, Go modules, is this idiomatic, or how should I structure this? Do NOT use for basic Go tutorials or standard-library lookups. Covers project structure, naming, interfaces, dependency injection, concurrency boundaries, and non-obvious conventions a senior reviewer would flag."
---

# Go Development Conventions

These conventions produce Go code that is idiomatic, testable, and reads clearly. They apply to every Go task — new code, refactors, reviews, and tests.

-> See `go-testing` skill for Go test patterns and mechanics.
-> See `go-concurrency` skill for goroutines, channels, and sync primitives.
-> See `go-safety` skill for defensive coding and panic prevention.
-> See `go-wiring` skill for server constructor patterns and dependency wiring.

## Error Handling

### Sentinel Errors

Define sentinel errors only when the caller can branch on them.

```go
var ErrNotFound = errors.New("not found")
var ErrInvalidInput = errors.New("invalid input")
```

### Error Wrapping

Wrap every error before returning. Rules:

- No "failed" or "fail" in messages — the error itself implies failure
- Lowercase, no trailing punctuation
- Use `%w` to preserve the error chain; use `%v` at system boundaries to avoid leaking internal types
- Use `errors.Is` / `errors.As` — never direct comparison or type assertion
- Low-cardinality messages — don't interpolate variable data (IDs, paths) into error strings; attach at the log site

```go
return fmt.Errorf("loading root material from vault: %w", err)
return fmt.Errorf("creating key %q in database: %w", name, err)
```

> **WHEN REVIEWING ERROR HANDLING**: Load `references/patterns.md` → "Error Handling" for full good/bad wrapping and inspection examples.

### The Single Handling Rule

Errors must be either logged OR returned — never both. Logging and returning produces duplicate log lines that clutter aggregators.

```go
// Bad — log-and-return
if err != nil {
    log.Error("query failed", "err", err)
    return fmt.Errorf("querying user: %w", err)
}

// Good
if err != nil {
    return fmt.Errorf("querying user: %w", err)
}
```

## Dependency Injection

Pick the pattern that fits the complexity:

- **Constructor injection** — single required dependency
- **Functional options** — optional config with defaults
- **Struct constructor** — three or more dependencies
- **Validation in constructors** — return an error, never panic

> **WHEN IMPLEMENTING DI**: Load `references/patterns.md` → "Dependency Injection Patterns" for full code examples of all four patterns.

## Package Structure

Use a hybrid layout — infrastructure is layer-based, business logic is domain-driven:

```
internal/
├── order/              # Domain: types, logic, validation
│   ├── store/          # Repository layer
│   └── convert/        # DB <-> domain converters
├── payment/            # Domain: payment processing
├── app/                # HTTP handlers, middleware
├── config/             # Configuration
└── db/                 # Database connection, migrations
```

### Naming

| Decision | Rule | Why it matters |
|----------|------|----------------|
| Generic package name (`utils`, `helpers`) | Never — pick a domain noun | `helpers.Parse(...)` tells the reader nothing about *what* is parsed; concept-search fails |
| Plural vs singular | Always singular (`order` not `orders`) | `order.Item` reads as a noun phrase; `orders.Item` sounds like a collection member |
| Stutter (`http.HTTPClient`) | Never — drop the package prefix | The package name is already the qualifier; repeating it is noise |
| Function leverages context | Yes — `json.Parse`, not `json.ParseJSON` | The package is the first word at the call site |
| Call site readability | `order.Item`, not `models.OrderItem` | The package name is visible at every call site; embed the domain there |

**Why no `utils`/`common`/`helpers`:** These names leak nothing about domain meaning. `helpers.Parse(x)` — parse *what*? The caller must read the source to find out. This makes the codebase unsearchable by concept and forces readers into implementation details to understand intent.

## Interfaces

Go idiom: accept interfaces, return concretes.

| Question | Yes → | No → |
|----------|-------|------|
| Do 2+ types implement this behavior? | Define an interface | Return the concrete type |
| Is this needed for testing via a stub? | Define a narrow interface (1-3 methods) | Use the concrete type in tests |
| Does the interface live in the implementer's package? | Move it to the consumer's package | Keep it there |
| Is the interface public (exported)? | Ask: does an external consumer need to implement it? | Make it private |

- **Consumer-defined** — define where used, not where implemented
- **Private** — unexported; they are implementation details of the consumer
- **No `interfaces.go` files** — interfaces live next to the code that depends on them
- **`-er` suffix** for behavior: `storer`, `transactioner`, `notifier`
- **Don't create interfaces prematurely** — wait for 2+ implementations or a testability requirement

**Why premature interfaces are harmful:** An interface defined before any second implementation is a guess about what callers will need. It locks the shape before you have evidence, and every refactor must update the interface, all mocks, and all stubs — often for a boundary that never materialized.

```go
// In service.go — the consumer defines what it needs
type storer interface {
    Get(ctx context.Context, id string) (*Order, error)
    Create(ctx context.Context, o *Order) error
}
```

### Compile-Time Interface Checks

```go
var _ io.ReadWriter = (*MyBuffer)(nil)
```

### Struct Field Tags

Exported fields in serialized structs must have tags:

```go
type Order struct {
    ID        string    `json:"id"         db:"id"`
    UserID    string    `json:"user_id"    db:"user_id"`
    Items     []Item    `json:"items"      db:"-"`
    Internal  string    `json:"-"          db:"-"`
}
```

> **WHEN ADDING STRUCT TAGS**: Load `references/quick-reference.md` → "Struct Field Tag Directives" for the full directive table.

### Type Assertions

Always use comma-ok to avoid panics:

```go
s, ok := val.(string)
if !ok { /* handle */ }
```

### Preventing Copies

Structs with a mutex or channel embed `noCopy` so `go vet` catches copy violations.

> **WHEN IMPLEMENTING NOCOPY**: Load `references/patterns.md` → "noCopy Sentinel" for the implementation.

## Naming Conventions

- Go standard acronym casing: `ID`, `ACL`, `HTTP`, `URL`, `API`
- Short names scoped to context: `i` in a loop, `s` for receiver, `ctx` for context
- Boolean fields: `isConnected`, `hasPermission`, `canRetry`
- Error strings fully lowercase including acronyms: `"invalid message id"`
- Constants use MixedCaps: `MaxRetries` not `MAX_RETRIES`

## Context

- Always the first parameter: `func (s *Service) Get(ctx context.Context, id string) error`
- Never store in structs
- Never pass nil — use `context.TODO()` if unsure
- Context value keys must be unexported types to prevent collisions
- Use `context.WithoutCancel` (Go 1.21+) when background work must outlive the parent request
- Timeouts propagate from the top; override only when a specific operation needs a different deadline

> **WHEN MANAGING TIMEOUTS**: Load `references/patterns.md` → "Context Examples" for override pattern.

## Iterators (Range-Over-Func, Go 1.23+)

Use `iter.Seq` / `iter.Seq2` for lazy sequences without allocating full slices.

**When to use:**
- Lazy evaluation over large collections
- Safe iteration over internal state (snapshot + yield)
- Composing filters without intermediate allocations

**When NOT to use:**
- Small, known-size collections — return a slice
- When the caller needs random access or `len()`

> **WHEN IMPLEMENTING ITERATORS**: Load `references/patterns.md` → "Iterators" for full `iter.Seq`/`iter.Seq2` implementations and `slices.Collect` patterns.

## Standard Library Collections (`slices` / `maps`)

Prefer `slices` and `maps` packages over hand-rolled loops (Go 1.21+):

- `slices.Contains`, `slices.Index`, `slices.ContainsFunc` — searching
- `slices.Sort`, `slices.SortFunc` with `cmp.Compare` — sorting
- `slices.Clone`, `maps.Clone` — defensive copies (not manual loops)
- `cmp.Or(a, b, fallback)` — first non-zero value (replaces if-empty chains)
- `slices.Collect(iter)` — materialize iterators to slices

> **WHEN WRITING COLLECTION CODE**: Load `references/patterns.md` → "Standard Library Collections" for usage examples.

## Embed + Template Composition

Use `//go:embed` + `text/template` to compose dynamic content from static files embedded at compile time.

> **WHEN EMBEDDING ASSETS WITH TEMPLATES**: Load `references/patterns.md` → "Embed + Template Composition" for the full pattern.

## Code Style

### Variable Declarations

```go
var count int         // zero value, set later
name := "default"     // non-zero value
var buf bytes.Buffer  // zero value is ready to use
```

### Composite Literals

Always use field names — positional fields break when the type adds or reorders fields:

```go
srv := &http.Server{
    Addr:         ":8080",
    ReadTimeout:  5 * time.Second,
    WriteTimeout: 10 * time.Second,
}
```

### Control Flow

Errors and edge cases first; keep the happy path at minimal indentation. Eliminate unnecessary `else` when the `if` body ends with `return`. Prefer `switch` over if-else chains.

### Function Design

- One function, one job
- 4 parameters max; beyond that, use an options struct
- Parameter order: `context.Context` first, inputs, then output destinations

## Data-Driven Design

Separate pure logic from side effects.

**Domain structs** hold all data needed for business logic. Their methods are pure — no I/O, no dependencies.

```go
type ChecksumPayload struct {
    Version        int
    Material       []byte
    AssociatedData []byte
}

func (p ChecksumPayload) Calculate(algo Algorithm) (Checksum, error) {
    hasher := algo.NewHash()
    binary.Write(hasher, binary.BigEndian, int32(p.Version))
    hasher.Write(p.Material)
    hasher.Write(p.AssociatedData)
    return Checksum(hasher.Sum(nil)), nil
}
```

**Orchestrators** hold dependencies and manage side effects — they populate domain structs and call their methods. Domain logic is testable with plain structs; orchestrator logic with simple stubs.

> **WHEN WIRING ORCHESTRATORS**: Load `references/patterns.md` → "Data-Driven Design" for the full Builder example.

## Design Patterns

### Enums

```go
type Status int
const (
    StatusUnknown  Status = iota // 0 = invalid/unset — zero value must be explicit
    StatusActive
    StatusInactive
)
```

Use string constants when the value is stored in a database or serialized to JSON.

### Resource Management

`defer Close()` immediately after opening — don't wait, don't forget:

```go
f, err := os.Open(path)
if err != nil {
    return err
}
defer f.Close()
```

### Compiled Patterns

Regexp and expensive patterns compiled once at package level:

```go
var emailRegex = regexp.MustCompile(`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`)
```

### Static Assets

```go
//go:embed templates/*
var templateFS embed.FS
```

### Type Choices

Use `string` by default; `[]byte` for I/O and mutations; `[]rune` when `len()` must mean characters not bytes. Avoid repeated conversions — each allocates.

> **WHEN CHOOSING BETWEEN string/[]byte/[]rune**: Load `references/quick-reference.md` → "string vs []byte vs []rune" for the full comparison table.

## Exports

Export functions because they are useful to consumers — not because tests need access. If a function must be exported solely for testing, test the behavior through the public API instead.

## Comments

Code should be self-readable. Comments explain:

- **Why** something is done a non-obvious way
- External context the reader can't infer from local code
- Genuinely complex algorithms or business rules

Don't add doc comments to every exported function — only when behavior isn't obvious from name and signature.

## Linter Discipline

- Read the project's `.golangci.yaml` before writing code
- Never add blanket linter exclusions — fix the code
- `//nolint:name // reason` on specific lines only when the linter is genuinely wrong

## Input Validation

- Validate at parse time (`flag.Parse` / cobra `PersistentPreRunE`), not deferred to runtime
- Never fail silently — invalid input errors immediately with a clear message
- Validation functions return errors, not booleans

## Data Normalization

- Always normalize unconditionally at write time
- Conditional normalization ("only normalize if changed") creates stale-value bugs
- Normalize at the boundary (handler/service entry), not deep in business logic

## Quick Reference

> **WHEN CHOOSING RECEIVERS OR HANDLING NIL**: Load `references/quick-reference.md` for the Pointer vs Value Receivers table and Nil Safety table.

> **FOR CODE SEARCH GUIDANCE**: Load `references/quick-reference.md` → "Code Search vs Grep".

### `init()`

Avoid. Use only when no alternative exists — registering database drivers or codecs where the library requires it.

### Code Generation

Use `go generate` when possible to reduce boilerplate — enum stringers, mock generation, SQL code gen.

---

> **BEFORE COMPLETING A GO TASK**: Load `references/checklist.md` and verify all items. Run the build verification sequence.

## NEVER

- **NEVER log and return the same error** — produces duplicate log lines across callers; `log.Error` + `return fmt.Errorf` means on-call engineers see the same failure 2–3 times in aggregated logs with no clear owner
- **NEVER define interfaces in the package that implements them** — breaks the consumer-defined idiom; the implementer can't know all the surfaces callers need, and it creates circular import pressure when the interface lives in the wrong layer
- **NEVER create `utils`, `common`, or `helpers` packages** — these names reveal nothing about domain meaning; call sites read `helpers.Parse(...)` which tells the reader nothing about what is being parsed or why, making the codebase unsearchable by concept
- **NEVER use direct error comparison (`err == ErrNotFound`)** — wrapping via `%w` breaks direct equality; `errors.Is` traverses the chain correctly and survives any intermediate wrapping layer
- **NEVER store `context.Context` in a struct field** — contexts are request-scoped; a struct-stored context outlives the request, silently ignoring cancellation signals and causing goroutine leaks on timeout
- **NEVER copy a struct that embeds `sync.Mutex` or a channel** — the copy holds an independent lock state; the original and the copy diverge immediately on the first concurrent access, producing a data race that `go vet` can catch if `noCopy` is embedded
- **NEVER use `iota` with zero value as a meaningful state** — `StatusActive = iota` means the zero value of a freshly declared `Status` variable is secretly "active"; always make iota-0 an explicit Unknown/Invalid sentinel so uninitialized values don't silently behave as valid states
