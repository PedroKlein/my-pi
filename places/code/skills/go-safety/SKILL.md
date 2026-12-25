---
name: go-safety
description: "Defensive Go coding against panics, corruption, and subtle runtime bugs. Use for nil-prone pointers, interfaces, maps, slices, or channels; typed nil; comma-ok assertions; numeric conversions; defer in loops; atomic files; defensive copies; append or slice aliasing; zero values; and overflow. Do NOT use for synchronization and concurrent-access design; use go-concurrency. Also covers float comparison, sync.Once, int overflow, type assertions, channel nil behavior, and resource-lifecycle mistakes."
---

# Go Safety: Correctness & Defensive Coding

Prevents programmer mistakes — bugs, panics, and silent data corruption in normal (non-adversarial) code.

-> See `go-dev` skill for general Go conventions and error handling.
-> See `go-concurrency` skill for concurrent access patterns and sync primitives.

## Principles

1. **Typed nil pointer in an interface is not `== nil`** — the type descriptor makes it non-nil
2. **Writing to a nil map panics** — always initialize before use
3. **`append` may reuse the backing array** — both slices share memory if capacity allows
4. **Return defensive copies** from exported functions — otherwise callers mutate your internals
5. **`defer` runs at function exit, not loop iteration** — extract loop body to a function
6. **Integer conversions truncate silently** — `int64` to `int32` wraps without error
7. **Float arithmetic is not exact** — use epsilon comparison or `math/big`
8. **Always use comma-ok for type assertions** — bare assertions panic on mismatch
9. **Use `sync.Once` for lazy init** — guarantees exactly-once even under concurrency
10. **Prefer generics over `any`** when the type set is known — compiler catches mismatches instead of runtime panics

## Nil Safety

Nil-related panics are the most common crash in Go.

### The nil interface trap

Interfaces store (type, value). An interface is `nil` only when both are nil. Returning a typed nil pointer sets the type descriptor, making it non-nil:

```go
// Bad — interface{type: *MyHandler, value: nil} is not == nil
func getHandler() http.Handler {
    var h *MyHandler // nil pointer
    if !enabled {
        return h // interface{type: *MyHandler, value: nil} != nil
    }
    return h
}

// Good — return nil explicitly
func getHandler() http.Handler {
    if !enabled {
        return nil // interface{type: nil, value: nil} == nil
    }
    return &MyHandler{}
}
```

### Nil map, slice, and channel behavior

| Type    | Read from nil     | Write to nil      | Len/Cap of nil | Range over nil  |
| ------- | ----------------- | ----------------- | -------------- | --------------- |
| Map     | Zero value        | **panic**         | 0              | 0 iterations    |
| Slice   | **panic** (index) | **panic** (index) | 0              | 0 iterations    |
| Channel | Blocks forever    | Blocks forever    | 0              | Blocks forever  |

```go
// Bad — nil map panics on write
var m map[string]int
m["key"] = 1

// Good — initialize or lazy-init in methods
m := make(map[string]int)

func (r *Registry) Add(name string, val int) {
    if r.items == nil { r.items = make(map[string]int) }
    r.items[name] = val
}
```

## Slice & Map Safety

### Slice aliasing — the append trap

`append` reuses the backing array if capacity allows. Both slices then share memory:

```go
// Bad — a and b share backing array
a := make([]int, 3, 5)
b := append(a, 4)
b[0] = 99 // also modifies a[0]

// Good — full slice expression forces new allocation
b := append(a[:len(a):len(a)], 4)
```

### Returning internal state

Exported functions returning slices/maps should return defensive copies:

```go
// Bad — exported slice field, anyone can mutate
type Config struct {
    Hosts []string
}

// Good — unexported field with accessor returning a copy
type Config struct {
    hosts []string
}

func (c *Config) Hosts() []string {
    return slices.Clone(c.hosts)
}
```

### Map concurrent access

Maps must not be accessed concurrently without synchronization. Concurrent read/write causes a hard crash (not a data race — an unrecoverable fatal). -> See `go-concurrency` skill for sync primitives.

## Numeric Safety

### Implicit type conversions truncate silently

```go
// Bad — silently wraps around if val > math.MaxInt32
var val int64 = 3_000_000_000
i32 := int32(val) // -1294967296 (silent wraparound)

// Good — check before converting
if val > math.MaxInt32 || val < math.MinInt32 {
    return fmt.Errorf("value %d overflows int32", val)
}
i32 := int32(val)
```

### Float comparison

```go
// Bad — floating point arithmetic is not exact
0.1+0.2 == 0.3 // false

// Good — use epsilon comparison
const epsilon = 1e-9
math.Abs((0.1+0.2)-0.3) < epsilon // true
```

### Division by zero

Integer division by zero panics. Float division by zero produces `+Inf`, `-Inf`, or `NaN`.

```go
func avg(total, count int) (int, error) {
    if count == 0 {
        return 0, errors.New("division by zero")
    }
    return total / count, nil
}
```

## Resource Safety

### defer in loops — resource accumulation

`defer` runs at _function_ exit, not loop iteration. Resources accumulate until the function returns:

```go
// Bad — all files stay open until function returns
for _, path := range paths {
    f, _ := os.Open(path)
    defer f.Close()
    process(f)
}

// Good — extract to function so defer runs per iteration
for _, path := range paths {
    if err := processOne(path); err != nil { return err }
}

func processOne(path string) error {
    f, err := os.Open(path)
    if err != nil { return err }
    defer f.Close()
    return process(f)
}
```

### Atomic File Writes

Writing directly to a config/state file risks corruption if the process crashes mid-write or the disk fills up. Use the write-to-temp-then-rename pattern: write to a temp file on the same filesystem, then `os.Rename` atomically replaces the target (POSIX guarantee).

**MANDATORY** — Load `references/atomic-write.md` before implementing any file write that must be crash-safe. It contains the full `AtomicWrite` implementation, key rules (Sync before Close, same-filesystem constraint), and a bad/good comparison.

> Do NOT load `references/atomic-write.md` for ordinary file reads, in-memory operations, or when using a database (SQLite WAL already provides atomicity).

## Initialization Safety

### sync.Once for lazy initialization

```go
type DB struct {
    once sync.Once
    conn *sql.DB
}

func (db *DB) connection() *sql.DB {
    db.once.Do(func() {
        db.conn, _ = sql.Open("postgres", connStr)
    })
    return db.conn
}
```

Go 1.21+ provides typed variants: `sync.OnceFunc`, `sync.OnceValue`, `sync.OnceValues`.

## Common Mistakes

| Mistake | Fix | Root cause |
| --- | --- | --- |
| Bare type assertion `v := x.(T)` | Use `v, ok := x.(T)` | Go has no checked casts; any mismatch panics at runtime with no recovery path |
| Returning typed nil in interface function | Return untyped `nil` for the nil case | Interface stores `(type, value)` pair; typed nil sets the type descriptor, making the interface non-nil even when value is nil |
| Writing to a nil map | Initialize with `make(map[K]V)` or lazy-init | Map internals are unallocated; Go detects the write and panics — unlike slice (which silently grows), maps cannot auto-initialize |
| Assuming `append` always copies | Use `s[:len(s):len(s)]` to force a copy | `append` only allocates when `len == cap`; appending within spare capacity silently shares the backing array between both slices |
| `defer` in a loop | Extract body to a separate function | `defer` scope is function exit, not block exit; every iteration pushes onto the defer stack and resources accumulate for the entire loop duration |
| `int64` to `int32` without bounds check | Check against `math.MaxInt32`/`math.MinInt32` | Go numeric casts silently truncate to the low bits — no overflow error, no panic, just wrong data propagating downstream |
| Comparing floats with `==` | Use `math.Abs(a-b) < epsilon` | IEEE 754 arithmetic accumulates rounding error; `0.1+0.2` produces `0.30000000000000004`, not `0.3` |
| Integer division without zero check | Guard with `if divisor == 0` before dividing | Integer division by zero panics (unlike float, which produces `Inf`) with no way to recover |
| Returning internal slice/map reference | Return a defensive copy via `slices.Clone` | Caller holds a reference to the struct's internal state and can mutate it; the struct has no way to detect or prevent it |
| Blocking forever on nil channel | Always initialize channels before use | Send and receive on a nil channel block permanently — they don't panic, making the deadlock silent and hard to trace |
| Using `any` for type-safe operations | Use generics (`[T comparable]`) instead | `any` defers type checking to runtime; a mismatch becomes a panic or silent wrong-type data; generics catch it at compile time |

### Triage: which pattern applies?

| Symptom | Pattern to check first |
| --- | --- |
| `nil pointer dereference` at call site on an interface | Nil interface trap — check if function returns typed nil |
| Writes to one slice corrupt the other | Append aliasing — check if slices share backing array |
| File descriptor / DB connection accumulates under load | `defer` in loop — extract iteration body to function |
| Unexpected value after numeric conversion | Int truncation — add bounds check before cast |
| Map write panics at startup | Nil map — lazy-init in method or initialize in constructor |
| `interface conversion: interface is nil` panic | Typed nil — return untyped `nil` explicitly |
| Caller mutates returned slice and breaks internal state | Defensive copy — return `slices.Clone(s)` |
| Operation hangs with no error | Nil channel — ensure channel is initialized before use |

## NEVER

- **NEVER return a typed nil from a function that returns an interface** — the caller's `if err != nil` check passes, but the interface value is non-nil wrapping a nil pointer; the bug surfaces far from the cause, often as a nil-dereference panic in a completely different function
- **NEVER use `append` on a slice parameter without understanding the backing array** — if the slice was sub-sliced from a larger allocation, append may overwrite elements the caller still references; always `slices.Clone` before mutating shared slices
- **NEVER `defer` resource cleanup inside a loop body** — defers don't run until the function returns, so each iteration accumulates an open handle; extract the loop body to a helper function or use explicit close-before-next-iteration
- **NEVER cast between integer types without a bounds check** — silent truncation produces subtly wrong values (negative lengths, wrapped indices) that pass validation and corrupt downstream state
- **NEVER read from a map concurrently with a write without synchronization** — Go's race detector catches this, but in production without `-race` it silently corrupts the map's internal hash table, causing non-deterministic panics or infinite loops in unrelated goroutines
