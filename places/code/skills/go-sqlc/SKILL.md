---
name: go-sqlc
description: "Type-safe SQL in Go with sqlc and goose. Use for schemas, migrations, SQLite or Postgres setup, SQL queries, generated Go code, sqlc generate, goose Up, db.Queries, Querier, and embedded migrations. Do NOT use for dynamic query construction with runtime-selected columns or WHERE clauses; use database/sql or pgx. Covers compile-time-checked query generation, database packages, Postgres setup, query generation, db.Queries, Querier interfaces, and embedded migrations."
---

# Go + sqlc: Type-Safe SQL

sqlc generates type-safe Go code from SQL queries. You write `.sql` files, sqlc produces Go — no ORM, no reflection, no magic. Combined with goose for migrations, this is the idiomatic Go approach to persistence.

-> See `go-dev` skill for general Go conventions.
-> See `go-testing` skill for integration test patterns with databases.
-> See `go-wiring` skill for wiring database connections into services.

## Why sqlc Over Alternatives

| Approach | Tradeoff |
|----------|----------|
| **sqlc** | Write SQL, get type-safe Go. Full SQL power, compile-time safety. |
| GORM/ent | Abstraction over SQL. Hides complexity but leaks on edge cases. |
| Raw `database/sql` | Maximum control but verbose, error-prone (wrong column count, types). |
| sqlx | Less boilerplate than raw but still runtime-checked. |

**Pick sqlc when:** You want full SQL control with compile-time type safety and zero runtime reflection.

**When NOT to use sqlc:**

| Scenario | Reason | Alternative |
|----------|--------|-------------|
| Dynamic query construction (variable WHERE clauses, runtime column sets) | sqlc requires static SQL at codegen time — it cannot express queries where columns or filters vary at runtime | Raw `database/sql` or `pgx` with query builders |
| Complex CTEs or recursive queries targeting Postgres-specific syntax | sqlc's SQLite and Postgres parsers handle most syntax but some advanced Postgres extensions cause codegen errors | Raw `pgx` with typed row scanning |
| Read-heavy analytical queries with GROUPING SETS / ROLLUP | Multi-dimensional aggregation syntax often fails sqlc validation | Raw SQL with `database/sql.Rows.Scan` |
| Schema-less or document-oriented access patterns | sqlc's entire value is schema-driven typing — without a schema it has nothing to generate | Use a KV store or document DB instead |

## Project Layout

```
internal/
├── db/
│   ├── migrations/           # goose migration files (numbered .sql)
│   │   ├── 20240424200000_initial.sql
│   │   ├── 20240515100000_add_todos.sql
│   │   └── 20240627000000_add_provider.sql
│   ├── sql/                  # sqlc query files
│   │   ├── sessions.sql
│   │   ├── messages.sql
│   │   └── papers.sql        # domain-specific queries
│   ├── connect.go            # Connection setup, migration runner
│   ├── db.go                 # Generated: Queries struct, prepared stmts
│   ├── models.go             # Generated: Go structs from schema
│   ├── sessions.sql.go       # Generated: typed query methods
│   ├── messages.sql.go       # Generated
│   └── querier.go            # Generated: interface for all queries
sqlc.yaml                     # Config at project root
```

## Configuration (`sqlc.yaml`)

```yaml
version: "2"
sql:
  - engine: "sqlite"          # or "postgresql"
    schema: "internal/db/migrations"
    queries: "internal/db/sql"
    gen:
      go:
        package: "db"
        out: "internal/db"
        emit_json_tags: true           # JSON tags on generated structs
        emit_prepared_queries: true     # Prepare statements once at startup
        emit_interface: true            # Generate Querier interface (testable)
        emit_exact_table_names: false   # Singularize table names
        emit_empty_slices: true         # Return [] not nil for empty results
```

**Key options:**
- `emit_prepared_queries: true` — prepared statements are created once and reused (performance)
- `emit_interface: true` — generates a `Querier` interface so you can mock the DB layer in tests
- `emit_empty_slices: true` — prevents nil slice JSON encoding issues (`[]` vs `null`)

## Migrations (goose)

Migrations are plain SQL files with goose annotations:

```sql
-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    created_at INTEGER NOT NULL
);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE IF EXISTS items;
-- +goose StatementEnd
```

**MANDATORY — load `references/patterns.md`** when adding triggers, indexes, or `updated_at` automation to a migration.

**Migration rules:**
- Always provide both Up and Down
- Use `IF NOT EXISTS` / `IF EXISTS` for idempotency
- Timestamps as Unix milliseconds (INTEGER) — portable across SQLite/Postgres
- JSON columns as TEXT with DEFAULT '[]' or '{}'
- Triggers for `updated_at` auto-maintenance
- Prefix with timestamp: `YYYYMMDDHHMMSS_description.sql`

### Running migrations in Go

```go
import (
    "database/sql"
    "embed"
    
    "github.com/pressly/goose/v3"
)

//go:embed migrations/*.sql
var migrations embed.FS

func Migrate(db *sql.DB) error {
    goose.SetBaseFS(migrations)
    if err := goose.SetDialect("sqlite3"); err != nil {
        return fmt.Errorf("setting goose dialect: %w", err)
    }
    if err := goose.Up(db, "migrations"); err != nil {
        return fmt.Errorf("running migrations: %w", err)
    }
    return nil
}
```

## Query Files

Each `.sql` file groups related queries. sqlc annotations tell it what to generate:

```sql
-- name: CreatePaper :one
INSERT INTO papers (id, title, doi, authors, abstract, source, created_at, updated_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?)
RETURNING *;

-- name: GetPaperByID :one
SELECT * FROM papers WHERE id = ? LIMIT 1;

-- name: GetPaperByDOI :one
SELECT * FROM papers WHERE doi = ? LIMIT 1;

-- name: ListPapers :many
SELECT * FROM papers ORDER BY created_at DESC;

-- name: ListPapersBySource :many
SELECT * FROM papers WHERE source = ? ORDER BY created_at DESC;

-- name: SearchPapers :many
SELECT * FROM papers
WHERE title LIKE '%' || ? || '%' OR abstract LIKE '%' || ? || '%'
ORDER BY created_at DESC
LIMIT ?;

-- name: UpdatePaperClaims :exec
UPDATE papers SET claims = ? WHERE id = ?;

-- name: DeletePaper :exec
DELETE FROM papers WHERE id = ?;

-- name: CountPapers :one
SELECT COUNT(*) FROM papers;
```

### Query annotations

| Annotation | Generated return type |
|------------|----------------------|
| `:one` | `(Model, error)` — expects exactly one row |
| `:many` | `([]Model, error)` — returns slice |
| `:exec` | `error` — no rows returned |
| `:execresult` | `(sql.Result, error)` — access RowsAffected/LastInsertId |
| `:execrows` | `(int64, error)` — returns affected row count |
| `:batchexec` | Batch insert (Postgres only) |

## Generated Code Usage

sqlc generates a `Queries` struct with methods for each named query:

```go
// In your service layer
type paperStore struct {
    q *db.Queries
}

func (s *paperStore) Get(ctx context.Context, id string) (*Paper, error) {
    row, err := s.q.GetPaperByID(ctx, id)
    if err != nil {
        if errors.Is(err, sql.ErrNoRows) {
            return nil, ErrNotFound
        }
        return nil, fmt.Errorf("querying paper %s: %w", id, err)
    }
    return toDomain(row), nil
}

func (s *paperStore) Create(ctx context.Context, p *Paper) error {
    _, err := s.q.CreatePaper(ctx, db.CreatePaperParams{
        ID:        p.ID,
        Title:     p.Title,
        Doi:       sql.NullString{String: p.DOI, Valid: p.DOI != ""},
        Authors:   marshalJSON(p.Authors),
        Abstract:  sql.NullString{String: p.Abstract, Valid: p.Abstract != ""},
        Source:    string(p.Source),
        CreatedAt: time.Now().UnixMilli(),
        UpdatedAt: time.Now().UnixMilli(),
    })
    if err != nil {
        return fmt.Errorf("creating paper: %w", err)
    }
    return nil
}
```

## Connection Setup

```go
package db

import (
    "database/sql"
    "fmt"
    "os"
    "path/filepath"

    _ "github.com/mattn/go-sqlite3" // or modernc.org/sqlite for CGO-free
)

func Connect(dataDir string) (*sql.DB, error) {
    dbPath := filepath.Join(dataDir, "guri.db")
    
    // Ensure directory exists
    if err := os.MkdirAll(filepath.Dir(dbPath), 0o755); err != nil {
        return nil, fmt.Errorf("creating data directory: %w", err)
    }

    db, err := sql.Open("sqlite3", dbPath+"?_journal_mode=WAL&_busy_timeout=5000&_foreign_keys=on")
    if err != nil {
        return nil, fmt.Errorf("opening database: %w", err)
    }

    // SQLite recommended settings
    db.SetMaxOpenConns(1) // SQLite doesn't benefit from connection pools
    
    if err := Migrate(db); err != nil {
        db.Close()
        return nil, fmt.Errorf("running migrations: %w", err)
    }

    return db, nil
}
```

**SQLite pragmas (via connection string or PRAGMA statements):**
- `_journal_mode=WAL` — write-ahead logging for concurrent reads
- `_busy_timeout=5000` — wait 5s instead of immediately failing on lock
- `_foreign_keys=on` — enforce foreign key constraints

## Transactions

Use `*sql.Tx` with sqlc's `WithTx` pattern:

```go
func (s *Store) TransferPaper(ctx context.Context, paperID, fromProject, toProject string) error {
    tx, err := s.db.BeginTx(ctx, nil)
    if err != nil {
        return fmt.Errorf("beginning transaction: %w", err)
    }
    defer tx.Rollback()

    q := s.queries.WithTx(tx)
    
    if err := q.RemoveFromProject(ctx, db.RemoveFromProjectParams{
        PaperID:   paperID,
        ProjectID: fromProject,
    }); err != nil {
        return fmt.Errorf("removing from source project: %w", err)
    }
    
    if err := q.AddToProject(ctx, db.AddToProjectParams{
        PaperID:   paperID,
        ProjectID: toProject,
    }); err != nil {
        return fmt.Errorf("adding to target project: %w", err)
    }

    return tx.Commit()
}
```

## Testing with sqlc

### Unit tests — mock the Querier interface

```go
// sqlc generates this interface when emit_interface: true
type Querier interface {
    CreatePaper(ctx context.Context, arg CreatePaperParams) (Paper, error)
    GetPaperByID(ctx context.Context, id string) (Paper, error)
    ListPapers(ctx context.Context) ([]Paper, error)
    // ...
}

// In tests — stub the interface
type stubQuerier struct {
    papers map[string]db.Paper
}

func (s *stubQuerier) GetPaperByID(_ context.Context, id string) (db.Paper, error) {
    p, ok := s.papers[id]
    if !ok {
        return db.Paper{}, sql.ErrNoRows
    }
    return p, nil
}
```

### Integration tests — real SQLite in-memory

```go
func testDB(t *testing.T) *db.Queries {
    t.Helper()
    conn, err := sql.Open("sqlite3", ":memory:?_foreign_keys=on")
    require.NoError(t, err)
    t.Cleanup(func() { conn.Close() })
    
    require.NoError(t, db.Migrate(conn))
    return db.New(conn)
}
```

**MANDATORY — load `references/patterns.md`** when implementing JSON columns, nullable fields, custom type overrides, or when troubleshooting sqlc/goose failures.

**Do NOT load `references/patterns.md`** for routine query writing or migration structure questions — the core guidance above is sufficient.

## Checklist

- [ ] `sqlc.yaml` at project root with `emit_interface` and `emit_prepared_queries`
- [ ] Migrations in `internal/db/migrations/` with Up + Down
- [ ] Queries in `internal/db/sql/` grouped by domain entity
- [ ] `sqlc generate` runs clean (no errors)
- [ ] Service layer wraps generated code (domain types ≠ DB types)
- [ ] `sql.ErrNoRows` mapped to domain-specific `ErrNotFound`
- [ ] Transactions use `queries.WithTx(tx)` pattern
- [ ] Integration tests use in-memory SQLite
- [ ] Connection uses WAL mode and foreign keys enabled

## NEVER

- **NEVER set `SetMaxOpenConns > 1` with SQLite** — concurrent writes bypass SQLite's lock model and silently corrupt the database under load; WAL mode enables concurrent reads but does not fix write serialization; keep it at `1`.
- **NEVER write `SELECT *` in named queries** — adding any column to the schema silently changes the generated struct shape until `sqlc generate` re-runs; callers break at runtime, not at compile time, making the failure invisible until deployment.
- **NEVER apply schema changes manually after goose has taken ownership** — hand-editing the schema diverges the `goose_db_version` table from the actual state; future `goose Up` calls fail with version conflicts that require manual journal surgery to repair.
- **NEVER skip the `-- +goose Down` block** — a migration without a rollback path locks the team out of downgrade during a production incident, exactly when a hotfix rollback is most needed.
- **NEVER expose sqlc-generated types (`db.Paper`, `db.CreatePaperParams`) in API responses or domain interfaces** — generated types are an implementation detail that changes every time the schema evolves; leaking them couples every caller to the database schema directly.
