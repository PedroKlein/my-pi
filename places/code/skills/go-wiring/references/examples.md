# Go Wiring — Constructor Examples

> Do NOT load for rule lookups or decision questions — load only when writing or reviewing constructor code.

## Constructor Pattern

```go
type Server struct {
    orderService *order.Service
    userService  *user.Service
    healthCheck  *health.Checker
}

func New(cfg Config, db *sql.DB, vault vault.Client) (*Server, error) {
    // Build stores (one instance, reused)
    orderStore := order.NewStore(db)
    userStore := user.NewStore(db)

    // Build services (consume stores)
    orderSvc := order.NewService(orderStore, vault)
    userSvc := user.NewService(userStore)

    // Build server
    return &Server{
        orderService: orderSvc,
        userService:  userSvc,
        healthCheck:  health.NewChecker(db),
    }, nil
}
```

## Wiring Test

At least one test must construct the real Server/DatabaseManager to catch missing constructor args. Mocking the top-level interface hides all wiring bugs:

```go
func TestServerConstructor(t *testing.T) {
    db := testdb.New(t)
    vault := testvault.New(t)
    cfg := testconfig.Default()

    srv, err := New(cfg, db, vault)
    require.NoError(t, err)
    require.NotNil(t, srv)
}
```

## Optional Dependencies

The required-dep rule applies to **required** deps only. Optional deps need explicit handling:

```go
// Required dep — no nil guard
func NewService(store storer) *Service {
    return &Service{store: store}
}

// Optional dep — nil guard scoped to the optional path only
func NewService(store storer, cache cacher /* optional */) *Service {
    svc := &Service{store: store}
    if cache != nil {
        svc.cache = cache
        // cache path: try cache first, fall through to store on miss
    }
    // zero-value behavior: all requests hit store directly (no caching)
    return svc
}
```

Rules for optional deps:
- Mark the parameter with a comment (`/* optional */`)
- Document the zero-value behavior in a comment (what happens when nil)
- Nil guard only in the optional code path — never at the top of the constructor

## Anti-Patterns

```go
// ❌ Adapter closure in wiring — fix the interface instead
handler := NewHandler(func(ctx context.Context, id string) (*Thing, error) {
    return store.GetThing(ctx, id)
})

// ✅ Fix the interface to match the store
type thingGetter interface {
    GetThing(ctx context.Context, id string) (*Thing, error)
}
handler := NewHandler(store) // store already satisfies thingGetter
```

```go
// ❌ Re-instantiating what's already built
orderStore := order.NewStore(db)
orderSvc := order.NewService(order.NewStore(db)) // redundant!

// ✅ Reuse the instance
orderStore := order.NewStore(db)
orderSvc := order.NewService(orderStore)
```

```go
// ❌ Nil guard on required dep
func NewService(store storer) *Service {
    if store == nil {
        return &Service{} // wrong — this is required
    }
    return &Service{store: store}
}

// ✅ Required means it must exist
func NewService(store storer) *Service {
    return &Service{store: store}
}
```
