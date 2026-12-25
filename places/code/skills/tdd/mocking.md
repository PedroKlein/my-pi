# When to Mock

Mock at **system boundaries** only:

- External APIs (payment, email, etc.)
- Databases (sometimes - prefer test DB)
- Time/randomness
- File system (sometimes)

Don't mock:

- Your own classes/modules
- Internal collaborators
- Anything you control

## Designing for Mockability

At system boundaries, design interfaces that are easy to mock:

**1. Use dependency injection**

Pass external dependencies in rather than creating them internally:

```go
// Easy to mock — accepts an interface
type OrderProcessor struct {
    payments paymentCharger
}

type paymentCharger interface {
    Charge(ctx context.Context, amount int) (Receipt, error)
}

func (p *OrderProcessor) Process(ctx context.Context, order Order) error {
    _, err := p.payments.Charge(ctx, order.Total)
    return err
}

// Hard to mock — creates its own client
func (p *OrderProcessor) Process(ctx context.Context, order Order) error {
    client := stripe.NewClient(os.Getenv("STRIPE_KEY"))
    _, err := client.Charge(ctx, order.Total)
    return err
}
```

**2. Prefer specific interfaces over generic ones**

Create focused interfaces for each external operation instead of one broad interface:

```go
// GOOD: Each interface is small and independently mockable
type userGetter interface {
    GetUser(ctx context.Context, id string) (*User, error)
}

type orderLister interface {
    ListOrders(ctx context.Context, userID string) ([]Order, error)
}

type orderCreator interface {
    CreateOrder(ctx context.Context, o *Order) error
}

// BAD: One broad interface forces mocking methods you don't use
type apiClient interface {
    Do(ctx context.Context, method, endpoint string, body any) (*http.Response, error)
}
```

The focused approach means:
- Each stub returns one specific shape
- No conditional logic in test setup
- Easier to see which operations a test exercises
- Follows Interface Segregation Principle
