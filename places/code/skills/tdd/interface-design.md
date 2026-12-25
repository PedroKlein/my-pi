# Interface Design for Testability

Good interfaces make testing natural:

1. **Accept dependencies, don't create them**

   ```go
   // Testable — dependency injected
   func NewOrderProcessor(gateway PaymentGateway) *OrderProcessor {
       return &OrderProcessor{gateway: gateway}
   }

   // Hard to test — creates its own dependency
   func NewOrderProcessor() *OrderProcessor {
       return &OrderProcessor{gateway: stripe.NewClient(os.Getenv("STRIPE_KEY"))}
   }
   ```

2. **Return results, don't produce side effects**

   ```go
   // Testable — returns a value
   func CalculateDiscount(cart Cart) (Discount, error) {
       // ...
   }

   // Hard to test — mutates input
   func ApplyDiscount(cart *Cart) {
       cart.Total -= discount
   }
   ```

3. **Small surface area**
   - Fewer methods = fewer tests needed
   - Fewer params = simpler test setup
