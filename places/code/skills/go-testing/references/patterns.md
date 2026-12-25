# Go Testing — Extended Patterns Reference

Load this file when:
- Writing table-driven tests for the first time in a codebase
- Writing benchmarks
- Writing fuzz tests
- Testing HTTP handlers
- Using `testing/synctest` for concurrent code
- Looking up `go test` CLI flags

---

## Table-Driven Test — Full Example

```go
func TestCalculatePrice(t *testing.T) {
    tests := []struct {
        name      string
        quantity  int
        unitPrice float64
        expected  float64
    }{
        {
            name:      "single item",
            quantity:  1,
            unitPrice: 10.0,
            expected:  10.0,
        },
        {
            name:      "bulk discount",
            quantity:  100,
            unitPrice: 10.0,
            expected:  900.0,
        },
        {
            name:      "zero quantity",
            quantity:  0,
            unitPrice: 10.0,
            expected:  0.0,
        },
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            got := CalculatePrice(tt.quantity, tt.unitPrice)
            assert.Equal(t, tt.expected, got)
        })
    }
}
```

**Convention:** always include a `name` field and pass it to `t.Run`. Capture loop var explicitly for parallel subtests (Go pre-1.22).

---

## HTTP Handler Testing

Use `httptest` for handler tests — no real server needed:

```go
func TestGetUser(t *testing.T) {
    handler := NewUserHandler(stubStore)

    req := httptest.NewRequest(http.MethodGet, "/users/123", nil)
    rec := httptest.NewRecorder()

    handler.ServeHTTP(rec, req)

    require.Equal(t, http.StatusOK, rec.Code)

    var user User
    require.NoError(t, json.NewDecoder(rec.Body).Decode(&user))
    assert.Equal(t, "123", user.ID)
}
```

---

## Benchmarks

```go
func BenchmarkStringConcat(b *testing.B) {
    b.Run("plus-operator", func(b *testing.B) {
        for i := 0; i < b.N; i++ {
            result := "a" + "b" + "c"
            _ = result
        }
    })

    b.Run("strings.Builder", func(b *testing.B) {
        for i := 0; i < b.N; i++ {
            var builder strings.Builder
            builder.WriteString("a")
            builder.WriteString("b")
            builder.WriteString("c")
            _ = builder.String()
        }
    })
}
```

With input sizes:

```go
func BenchmarkFibonacci(b *testing.B) {
    for _, size := range []int{10, 20, 30} {
        b.Run(fmt.Sprintf("n=%d", size), func(b *testing.B) {
            b.ReportAllocs()
            for i := 0; i < b.N; i++ {
                Fibonacci(size)
            }
        })
    }
}
```

Run: `go test -bench=. -benchmem ./...`

---

## Fuzzing

```go
func FuzzReverse(f *testing.F) {
    f.Add("hello")
    f.Add("")
    f.Add("a")

    f.Fuzz(func(t *testing.T, input string) {
        reversed := Reverse(input)
        doubleReversed := Reverse(reversed)
        if input != doubleReversed {
            t.Errorf("Reverse(Reverse(%q)) = %q, want %q", input, doubleReversed, input)
        }
    })
}
```

Run: `go test -fuzz=FuzzReverse ./...`

---

## testing/synctest — Deterministic Goroutine Testing

> **Experimental:** `testing/synctest` (Go 1.24+) is not yet covered by Go's compatibility guarantee.

Provides deterministic time for concurrent code. Time advances only when all goroutines are blocked:

```go
func TestChannelTimeout(t *testing.T) {
    synctest.Run(func(t *testing.T) {
        ch := make(chan int, 1)
        go func() {
            time.Sleep(50 * time.Millisecond)
            ch <- 42
        }()

        select {
        case v := <-ch:
            assert.Equal(t, 42, v)
        case <-time.After(100 * time.Millisecond):
            t.Fatal("timeout occurred")
        }
    })
}
```

Use when: testing concurrent code with time-based operations, reproducing race conditions, fixing flaky timing tests.

---

## Quick Reference

```bash
go test ./...                          # all tests
go test -run TestName ./...            # specific test
go test -run TestName/subtest ./...    # subtests
go test -run 'Test(Add|Sub)' ./...     # multiple tests (regexp)
go test -race ./...                    # race detection
go test -cover ./...                   # coverage summary
go test -bench=. -benchmem ./...       # benchmarks
go test -fuzz=FuzzName ./...           # fuzzing
go test -tags=integration ./...        # integration tests
go test -count=1 ./...                 # disable caching
go test -v ./...                       # verbose output
```
