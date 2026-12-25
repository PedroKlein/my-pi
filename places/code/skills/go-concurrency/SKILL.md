---
name: go-concurrency
description: "Go concurrency patterns and safety for goroutines, channels, select, sync primitives, errgroup, singleflight, worker pools, and fan-out/fan-in. Use for goroutine leaks, data races, race conditions, deadlocks, WaitGroup, RWMutex, context cancellation, channel ownership, concurrent maps, sync.Pool, and atomics. Do NOT use for general Go idioms or error handling; use go-dev. Also covers channel direction, select behavior, errgroup cancellation, singleflight, fan-out/fan-in, and ownership of channel closure."
---

# Go Concurrency

Go's concurrency model is built on goroutines and channels. Goroutines are cheap but not free — every goroutine you spawn is a resource you must manage. The goal is structured concurrency: every goroutine has a clear owner, a predictable exit, and proper error propagation.

-> See `go-dev` skill for context patterns and error handling.
-> See `go-safety` skill for nil channels, concurrent map access.
-> See `go-testing` skill for race detection and goleak.

## Core Principles

1. **Every goroutine must have a clear exit** — without a shutdown mechanism (context, done channel, WaitGroup), they leak and accumulate until the process crashes
2. **Share memory by communicating** — channels transfer ownership explicitly; mutexes protect shared state but make ownership implicit
3. **Send copies, not pointers** on channels — sending pointers creates invisible shared memory, defeating the purpose of channels
4. **Only the sender closes a channel** — closing from the receiver side panics if the sender writes after close
5. **Specify channel direction** (`chan<-`, `<-chan`) — the compiler prevents misuse at build time
6. **Default to unbuffered channels** — larger buffers mask backpressure; use them only with measured justification
7. **Always include `ctx.Done()` in select** — without it, goroutines leak after caller cancellation
8. **Never use `time.After` in loops** — each call creates a timer that lives until it fires, accumulating memory. Use `time.NewTimer` + `Reset`
9. **Track goroutine leaks in tests** with `go.uber.org/goleak`

## Channel vs Mutex vs Atomic

| Scenario | Use | Why |
| --- | --- | --- |
| Passing data between goroutines | Channel | Communicates ownership transfer |
| Coordinating goroutine lifecycle | Channel + context | Clean shutdown with select |
| Protecting shared struct fields | `sync.Mutex` / `sync.RWMutex` | Simple critical sections |
| Simple counters, flags | `sync/atomic` | Lock-free, lower overhead |
| Many readers, few writers on a map | `sync.Map` | Optimized for read-heavy workloads |
| Caching expensive computations | `sync.Once` / `singleflight` | Execute once or deduplicate |

## WaitGroup vs errgroup

| Need | Use | Why |
| --- | --- | --- |
| Wait for goroutines, errors not needed | `sync.WaitGroup` | Fire-and-forget |
| Wait + collect first error | `errgroup.Group` | Error propagation |
| Wait + cancel siblings on first error | `errgroup.WithContext` | Context cancellation on error |
| Wait + limit concurrency | `errgroup.SetLimit(n)` | Built-in worker pool |

### errgroup example

```go
g, ctx := errgroup.WithContext(ctx)

g.Go(func() error { return s.httpServer.Serve(ctx) })
g.Go(func() error { return s.worker.Run(ctx) })

return g.Wait()
```

### errgroup as worker pool

```go
g, ctx := errgroup.WithContext(ctx)
g.SetLimit(10) // max 10 concurrent goroutines

for _, item := range items {
    item := item
    g.Go(func() error {
        return process(ctx, item)
    })
}

return g.Wait()
```

## Sync Primitives Quick Reference

| Primitive | Use case | Key notes |
| --- | --- | --- |
| `sync.Mutex` | Protect shared state | Keep critical sections short; never hold across I/O |
| `sync.RWMutex` | Many readers, few writers | Never upgrade RLock to Lock (deadlock) |
| `sync/atomic` | Simple counters, flags | Prefer typed atomics (Go 1.19+): `atomic.Int64`, `atomic.Bool` |
| `sync.Map` | Concurrent map, read-heavy | No explicit locking; use `RWMutex`+map when writes dominate |
| `sync.Pool` | Reuse temporary objects | Always `Reset()` before `Put()`; reduces GC pressure |
| `sync.Once` | One-time initialization | Go 1.21+: `OnceFunc`, `OnceValue`, `OnceValues` |
| `sync.WaitGroup` | Wait for goroutine completion | `Add` before `go`; Go 1.24+: `wg.Go()` simplifies usage |
| `x/sync/singleflight` | Deduplicate concurrent calls | Cache stampede prevention |
| `x/sync/errgroup` | Goroutine group + errors | `SetLimit(n)` replaces hand-rolled worker pools |

## Graceful Shutdown

```go
ctx, cancel := context.WithCancel(context.Background())

sigCh := make(chan os.Signal, 1)
signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM)

go func() {
    <-sigCh
    cancel()
}()

if err := server.Run(ctx); err != nil && !errors.Is(err, context.Canceled) {
    log.Fatal(err)
}
```

## Concurrency Checklist

Before spawning a goroutine, answer:

- [ ] **How will it exit?** — context cancellation, channel close, or explicit signal
- [ ] **Can I signal it to stop?** — pass `context.Context` or done channel
- [ ] **Can I wait for it?** — `sync.WaitGroup` or `errgroup`
- [ ] **Who owns the channels?** — creator/sender owns and closes
- [ ] **Should this be synchronous instead?** — don't add concurrency without measured need

## Diagnosing Concurrency Bugs

| Symptom | Diagnostic tool | What to look for |
| --- | --- | --- |
| Goroutine leak | `go.uber.org/goleak` + `go test -v` | `goleak.VerifyNone(t)` in TestMain; goleak reports unclosed goroutines by stack trace |
| Data race | `go test -race ./...` | Race detector output shows conflicting accesses with goroutine stacks; fix by adding mutex or channel ownership |
| Deadlock | `SIGQUIT` (`kill -3 <pid>`) or `runtime.Stack` | Full goroutine dump shows which goroutines are blocked and on what; look for mutual lock waits |
| Mutex contention | `go tool pprof -mutex` | Shows which mutexes are hot; consider splitting locks or switching to `sync.RWMutex` / `sync.Map` |
| Goroutine explosion | `runtime.NumGoroutine()` + pprof `/debug/pprof/goroutine` | Rising count with no bound = missing `SetLimit` or unbounded fan-out |

## Common Mistakes

| Mistake | Fix |
| --- | --- |
| Fire-and-forget goroutine | Provide stop mechanism (context, done channel) |
| Closing channel from receiver | Only the sender closes |
| `time.After` in hot loop | Reuse `time.NewTimer` + `Reset` |
| Missing `ctx.Done()` in select | Always select on context to allow cancellation |
| Unbounded goroutine spawning | Use `errgroup.SetLimit(n)` or semaphore |
| Sharing pointer via channel | Send copies or immutable values |
| `wg.Add` inside goroutine | Call `Add` before `go` — `Wait` may return early |
| Forgetting `-race` in CI | Always run `go test -race ./...` |
| Mutex held across I/O | Keep critical sections short |
| Concurrent map read/write | Use `sync.Mutex`, `sync.RWMutex`, or `sync.Map` |

## NEVER

- **NEVER use `time.After` in a hot loop** — each call allocates a new timer that lives until it fires, not until the loop iteration ends; this accumulates unbounded memory. Use `time.NewTimer` + `Reset` instead.
- **NEVER call `wg.Add` inside the goroutine it counts** — `Wait` can return before `Add` is called, causing the program to proceed as if work is done when it isn't. Always call `Add` before the `go` statement.
- **NEVER upgrade `RLock` to `Lock` inside the same goroutine** — `RWMutex` does not support lock promotion; attempting it deadlocks immediately since the write lock waits for all readers to release, including the caller.
- **NEVER close a channel from the receiver** — if the sender writes after the close, the program panics with "send on closed channel". Only the goroutine that sends owns the close.
- **NEVER omit `ctx.Done()` from a `select` that blocks** — without it, the goroutine ignores cancellation and leaks for the lifetime of the process after the caller has moved on.
- **NEVER send a pointer over a channel expecting exclusive ownership** — the sender retains the pointer and can read/write it concurrently with the receiver, creating a data race that `-race` may not catch deterministically.
- **NEVER `Put` a `sync.Pool` object without resetting it first** — the pool reuses objects across goroutines; a dirty object returned to another caller silently corrupts its state with leftover data from the previous use.

## Generic Concurrent-Safe Wrappers (csync)

For structs with 3+ mutex-guarded fields, a typed `csync` package eliminates lock/unlock boilerplate and makes thread safety explicit at the type level. Single counters → `atomic.Int64`. Read-heavy stable keys → `sync.Map`.

**MANDATORY** — if designing concurrent struct state with 3+ guarded fields, read `references/csync-wrappers.md` for full implementation (`Value[T]`, `Map[K,V]`, `Seq2` iterator) and usage examples.

**Do NOT load** `references/csync-wrappers.md` when the task is debugging a race condition, choosing between channels and mutexes, or working with single atomic values — the core guidance above is sufficient.
