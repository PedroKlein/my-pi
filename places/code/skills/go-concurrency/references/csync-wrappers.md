# csync — Generic Concurrent-Safe Wrappers

Instead of sprinkling `mu sync.Mutex` across every struct, build a small `csync` utility package with typed generic wrappers. This eliminates lock/unlock boilerplate and makes thread safety explicit at the type level.

## When to use

- Struct has 3+ fields protected by the same mutex → wrap each field in `Value[T]`
- Multiple goroutines share a map → use `Map[K, V]` (not `sync.Map` unless read-dominated with stable keys)
- Agent/service state that changes at runtime (model selection, config) → `Value[T]`

## When NOT to use

- Single atomic counter → use `atomic.Int64` directly
- Read-heavy, rarely-written stable keys → `sync.Map` is fine
- Struct has one or two guarded fields → inline mutex is clearer

## Value[T]

Wraps a single value with RWMutex protection:

```go
package csync

import "sync"

type Value[T any] struct {
    v  T
    mu sync.RWMutex
}

func NewValue[T any](initial T) *Value[T] {
    return &Value[T]{v: initial}
}

func (v *Value[T]) Get() T {
    v.mu.RLock()
    defer v.mu.RUnlock()
    return v.v
}

func (v *Value[T]) Set(t T) {
    v.mu.Lock()
    defer v.mu.Unlock()
    v.v = t
}
```

## Map[K, V]

Wraps a map with RWMutex protection. Use when writes are frequent enough to make `sync.Map` a poor fit:

```go
type Map[K comparable, V any] struct {
    inner map[K]V
    mu    sync.RWMutex
}

func NewMap[K comparable, V any]() *Map[K, V] {
    return &Map[K, V]{inner: make(map[K]V)}
}

func (m *Map[K, V]) Get(key K) (V, bool) {
    m.mu.RLock()
    defer m.mu.RUnlock()
    v, ok := m.inner[key]
    return v, ok
}

func (m *Map[K, V]) Set(key K, value V) {
    m.mu.Lock()
    defer m.mu.Unlock()
    m.inner[key] = value
}

// Seq2 returns a snapshot iterator (safe for concurrent use).
func (m *Map[K, V]) Seq2() iter.Seq2[K, V] {
    dst := m.Copy() // snapshot under lock
    return func(yield func(K, V) bool) {
        for k, v := range dst {
            if !yield(k, v) {
                return
            }
        }
    }
}
```

## Usage example

```go
type sessionAgent struct {
    model    *csync.Value[Model]          // hot-swappable model
    tools    *csync.Slice[AgentTool]      // mutable tool list
    sessions *csync.Map[string, *Session] // concurrent session access
}
```
