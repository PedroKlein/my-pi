# Go Task Checklist

Load this file before completing any Go task.

## Before Completing

- [ ] Errors wrapped with context (no "failed", lowercase, `%w`)
- [ ] Errors are logged OR returned, never both
- [ ] Interfaces are private, consumer-defined, and use `-er` naming
- [ ] No `utils`, `common`, or `helpers` packages
- [ ] Context is the first parameter, never stored in structs
- [ ] Domain logic is pure (no I/O in domain struct methods)
- [ ] No unnecessary comments — code reads clearly on its own
- [ ] Constructors return errors instead of panicking
- [ ] Composite literals use field names
- [ ] Enums have Unknown/Invalid sentinel at iota 0
- [ ] Zero `golangci-lint` issues (fix code, don't add exclusions)

## Build Verification

Run after each logical change (new function, refactored module, completed task) — not every keystroke:

1. `gofumpt -w .` — format
2. `go build ./...` — compiles
3. `go vet ./...` — bugs
4. `golangci-lint run ./...` — zero issues
5. `go test [-tags=integration] ./...` — behavior correct
