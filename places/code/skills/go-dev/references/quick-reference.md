# Go Quick Reference Tables

## Pointer vs Value Receivers

| Pointer receiver               | Value receiver                |
| ------------------------------ | ----------------------------- |
| Method modifies the receiver   | Struct is small and immutable |
| Struct is large                | Method is read-only           |
| Consistency with other methods | Allow non-addressable calls   |

Receiver type must be consistent across all methods of a type.

## Nil Safety

| Scenario                      | Approach                      |
| ----------------------------- | ----------------------------- |
| Cleanup code (defers)         | Defensive — nil check first   |
| Public API methods            | Defensive — return zero value |
| Internal code with invariants | Fail fast                     |

→ See `go-safety` skill for comprehensive nil safety, slice aliasing, numeric safety, and defer traps.

## Struct Field Tag Directives

| Directive               | Meaning                             |
| ----------------------- | ----------------------------------- |
| `json:"name"`           | Field name in JSON output           |
| `json:"name,omitempty"` | Omit field if zero value            |
| `json:"-"`              | Always exclude from JSON            |
| `db:"column"`           | Database column mapping (sqlx)      |
| `validate:"required"`   | Struct validation (go-playground)   |

## `string` vs `[]byte` vs `[]rune`

| Type     | Default for | Use when                                            |
| -------- | ----------- | --------------------------------------------------- |
| `string` | Everything  | Immutable, safe, UTF-8                              |
| `[]byte` | I/O         | Writing to `io.Writer`, building strings, mutations |
| `[]rune` | Unicode ops | `len()` must mean characters, not bytes             |

Avoid repeated conversions — each one allocates. Stay in one type until you need the other.

## Code Search vs Grep

In Go projects, prefer `code_search` over `grep` for:
- Finding interface implementations
- Finding callers of a function
- Understanding type hierarchies
- Searching across package boundaries

Use `grep` for: exact string matching, configuration values, import paths, file patterns.
