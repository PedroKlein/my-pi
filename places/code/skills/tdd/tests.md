# Good and Bad Tests

## Good Tests

**Integration-style**: Test through real interfaces, not mocks of internal parts.

```go
// GOOD: Tests observable behavior
func TestCheckout_WithValidCart(t *testing.T) {
    cart := newCart()
    cart.Add(product)

    result, err := checkout(cart, paymentMethod)

    require.NoError(t, err)
    assert.Equal(t, StatusConfirmed, result.Status)
}
```

Characteristics:

- Tests behavior users/callers care about
- Uses public API only
- Survives internal refactors
- Describes WHAT, not HOW
- One logical assertion per test

## Bad Tests

**Implementation-detail tests**: Coupled to internal structure.

```go
// BAD: Tests implementation details
func TestCheckout_CallsPaymentProcess(t *testing.T) {
    mockPayment := &mockPaymentService{}
    checkout(cart, mockPayment)

    assert.Equal(t, 1, mockPayment.processCalls)
    assert.Equal(t, cart.Total(), mockPayment.lastAmount)
}
```

Red flags:

- Mocking internal collaborators
- Testing private methods
- Asserting on call counts/order
- Test breaks when refactoring without behavior change
- Test name describes HOW not WHAT
- Verifying through external means instead of interface

```go
// BAD: Bypasses interface to verify
func TestCreateUser_SavesRow(t *testing.T) {
    svc := newService(db)
    svc.CreateUser(ctx, "Alice")

    var name string
    err := db.QueryRow("SELECT name FROM users WHERE name = ?", "Alice").Scan(&name)
    require.NoError(t, err)
    assert.Equal(t, "Alice", name)
}

// GOOD: Verifies through interface
func TestCreateUser_IsRetrievable(t *testing.T) {
    svc := newService(db)
    user, err := svc.CreateUser(ctx, "Alice")
    require.NoError(t, err)

    retrieved, err := svc.GetUser(ctx, user.ID)
    require.NoError(t, err)
    assert.Equal(t, "Alice", retrieved.Name)
}
```
