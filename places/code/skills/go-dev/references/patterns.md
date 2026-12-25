# Go Patterns Reference

Load this file when implementing any of the patterns described below.

---

## Dependency Injection Patterns

### Constructor Injection (simple)

```go
func NewChain(root *Node) *Chain {
    return &Chain{root: root}
}
```

### Functional Options (optional config)

```go
type Option func(*options)

func WithTimeout(d time.Duration) Option {
    return func(o *options) { o.timeout = d }
}

func NewClient(addr string, opts ...Option) *Client {
    o := &options{timeout: 30 * time.Second} // defaults
    for _, opt := range opts {
        opt(o)
    }
    return &Client{addr: addr, opts: o}
}
```

### Struct Constructor (many dependencies)

```go
func NewService(db store, cache cacher, notifier notifier) *Service {
    return &Service{db: db, cache: cache, notifier: notifier}
}
```

### Constructor Validation

```go
func NewMetadata(name string, kind Kind) (*Metadata, error) {
    m := &Metadata{Name: name, Kind: kind}
    if err := m.Validate(); err != nil {
        return nil, fmt.Errorf("validating metadata: %w", err)
    }
    return m, nil
}
```

---

## noCopy Sentinel

Structs containing a mutex or channel must never be copied after first use.
Embed a `noCopy` sentinel so `go vet` catches it:

```go
type noCopy struct{}
func (*noCopy) Lock()   {}
func (*noCopy) Unlock() {}

type ConnPool struct {
    noCopy noCopy
    mu     sync.Mutex
    conns  []*Conn
}
```

---

## Zero Value Lazy Initialization

```go
func (r *Registry) Register(name string, item Item) {
    if r.items == nil {
        r.items = make(map[string]Item)
    }
    r.items[name] = item
}
```

---

## Iterators (`iter.Seq` / `iter.Seq2`)

Go 1.23+. Use for lazy, composable sequences without allocating full slices.

```go
import "iter"

// iter.Seq[V] — single value iterator
func (s *Store) ActiveUsers(ctx context.Context) iter.Seq[*User] {
    return func(yield func(*User) bool) {
        for _, u := range s.users {
            if u.Active {
                if !yield(u) { return }
            }
        }
    }
}

// iter.Seq2[K, V] — key-value pair iterator
func (c *Config) Providers() iter.Seq2[string, Provider] {
    return func(yield func(string, Provider) bool) {
        for name, p := range c.providers {
            if !yield(name, p) { return }
        }
    }
}

// Usage
for user := range store.ActiveUsers(ctx) { ... }
for name, provider := range cfg.Providers() { ... }
```

### Collecting Iterators

```go
users := slices.Collect(store.ActiveUsers(ctx))       // into slice
result := maps.Collect(cfg.Providers())               // into map
```

---

## Standard Library Collections — Code Examples

```go
import (
    "cmp"
    "maps"
    "slices"
)

// Searching
slices.Contains(allowed, name)
idx := slices.Index(items, target)
found := slices.ContainsFunc(users, func(u User) bool { return u.Active })

// Sorting
slices.Sort(names)
slices.SortFunc(entries, func(a, b Entry) int {
    return cmp.Compare(a.Name, b.Name)
})

// Cloning (defensive copies)
copy := slices.Clone(original)
mapCopy := maps.Clone(original)

// Defaults with cmp.Or (Go 1.22+)
dir := cmp.Or(params.WorkingDir, defaultDir)  // first non-zero value wins
name := cmp.Or(override, config, "fallback")
```

---

## Embed + Template Composition

```go
import (
    _ "embed"
    "bytes"
    "text/template"
)

//go:embed templates/prompt.md.tpl
var promptTmpl []byte

var promptTemplate = template.Must(
    template.New("prompt").Parse(string(promptTmpl)),
)

type promptData struct {
    WorkingDir   string
    Date         string
    Skills       []Skill
    ContextFiles []ContextFile
}

func buildPrompt(data promptData) (string, error) {
    var buf bytes.Buffer
    if err := promptTemplate.Execute(&buf, data); err != nil {
        return "", fmt.Errorf("executing prompt template: %w", err)
    }
    return buf.String(), nil
}
```

**Use for:** system prompts composed from skills + context, tool descriptions parameterized by runtime state, config file templates, email/notification templates.

---

## Data-Driven Design — Full Orchestrator Example

Domain struct (pure, no I/O):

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

Orchestrator (holds dependencies, manages side effects):

```go
type Builder struct {
    store   storer
    vault   vaultProvider
}

func (b *Builder) Create(ctx context.Context, input Input) (*Key, error) {
    material, err := b.vault.Generate(ctx, input.Algorithm)
    if err != nil {
        return nil, fmt.Errorf("generating material: %w", err)
    }

    checksum, err := (ChecksumPayload{
        Version:  1,
        Material: material,
    }).Calculate(SHA256)
    if err != nil {
        return nil, fmt.Errorf("calculating checksum: %w", err)
    }

    key := &Key{Material: material, Checksum: checksum}
    if err := b.store.Create(ctx, key); err != nil {
        return nil, fmt.Errorf("persisting key: %w", err)
    }
    return key, nil
}
```

This separation means domain logic is testable with plain structs; orchestrator logic is testable with simple stubs.

---

## Context Examples

```go
// Entry point sets the timeout
ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
defer cancel()

// Override only when needed
func (s *Service) syncExternal(ctx context.Context) error {
    ctx, cancel := context.WithTimeout(ctx, 2*time.Minute)
    defer cancel()
    return s.external.FullSync(ctx)
}
```

---

## Error Handling — Full Examples

### Wrapping

```go
// Good
return fmt.Errorf("loading root material from vault: %w", err)
return fmt.Errorf("creating key %q in database: %w", name, err)

// Bad — redundant "failed"
return fmt.Errorf("failed to get key: %w", err)

// Bad — no useful context
return fmt.Errorf("error: %w", err)
```

### Single Handling Rule

```go
// Bad — log-and-return
if err != nil {
    log.Error("query failed", "err", err)
    return fmt.Errorf("querying user: %w", err) // caller logs again
}

// Good — return with context, let the caller decide
if err != nil {
    return fmt.Errorf("querying user: %w", err)
}
```

### Inspection

```go
// Good — type-safe chain inspection
if errors.Is(err, ErrNotFound) { ... }

var pathErr *os.PathError
if errors.As(err, &pathErr) { ... }

// Bad — breaks with wrapping
if err == ErrNotFound { ... }
if e, ok := err.(*os.PathError); ok { ... }
```
