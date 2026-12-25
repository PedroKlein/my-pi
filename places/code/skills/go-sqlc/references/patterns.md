# go-sqlc: Extended Patterns & Reference

Load this file when working with: JSON columns, nullable fields, custom type overrides, migrations with triggers/indexes, troubleshooting, or the full development workflow.

---

## Full Migration Example (with triggers and indexes)

```sql
-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS papers (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    doi TEXT UNIQUE,
    authors TEXT NOT NULL DEFAULT '[]',  -- JSON array
    abstract TEXT,
    claims TEXT NOT NULL DEFAULT '[]',   -- JSON array of extracted claims
    source TEXT NOT NULL,                -- "zotero", "manual", "discovery"
    created_at INTEGER NOT NULL,         -- Unix timestamp milliseconds
    updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_papers_doi ON papers (doi);
CREATE INDEX IF NOT EXISTS idx_papers_source ON papers (source);

CREATE TRIGGER IF NOT EXISTS update_papers_updated_at
AFTER UPDATE ON papers
BEGIN
    UPDATE papers SET updated_at = strftime('%s', 'now') * 1000
    WHERE id = new.id;
END;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TRIGGER IF EXISTS update_papers_updated_at;
DROP TABLE IF EXISTS papers;
-- +goose StatementEnd
```

**Pattern notes:**
- Drop triggers before tables in Down (triggers depend on the table)
- Indexes are fast to recreate; always add them in Up
- `updated_at` triggers are idiomatic — no application-layer `time.Now()` needed on updates

---

## JSON Columns

Store structured data as JSON TEXT columns:

```sql
-- Schema: JSON array stored as TEXT
claims TEXT NOT NULL DEFAULT '[]'

-- Query with JSON extraction (SQLite)
-- name: ListPapersWithClaim :many
SELECT * FROM papers
WHERE json_each.value LIKE '%' || ? || '%'
FROM papers, json_each(papers.claims);
```

In Go, marshal/unmarshal at the domain boundary:

```go
func marshalJSON(v any) string {
    b, _ := json.Marshal(v)
    return string(b)
}

func unmarshalClaims(raw string) []Claim {
    var claims []Claim
    json.Unmarshal([]byte(raw), &claims)
    return claims
}
```

**Decision rule:** Use JSON columns for arrays or embedded objects that are never queried by individual fields. If you need to filter or join on a field, use a proper column or join table instead.

---

## Nullable Columns

sqlc maps nullable columns to `sql.NullString`, `sql.NullInt64`, etc:

```go
// Reading nullable
if row.Doi.Valid {
    paper.DOI = row.Doi.String
}

// Writing nullable
Doi: sql.NullString{String: p.DOI, Valid: p.DOI != ""}
```

**Gotcha:** `NullString{}` serializes as `null` in JSON — not `""`. Ensure `emit_empty_slices: true` is set in sqlc.yaml and handle the domain-layer conversion explicitly.

---

## Custom Type Overrides

In `sqlc.yaml`, map SQL types to Go types to avoid verbose null wrappers:

```yaml
sql:
  - overrides:
      - column: "papers.authors"
        go_type: "string"           # skip NullString for NOT NULL columns
      - db_type: "text"
        nullable: true
        go_type:
          import: "database/sql"
          type: "NullString"
```

**When to use:** Only when the generated type doesn't match your domain model and you need to avoid repetitive conversion boilerplate at the call sites.

---

## Development Workflow

```bash
# 1. Write/modify migration
vim internal/db/migrations/20240627000000_add_claims.sql

# 2. Write/modify queries
vim internal/db/sql/papers.sql

# 3. Generate Go code
sqlc generate

# 4. Compile — errors guide you if query signatures changed
go build ./...

# 5. Run DB-layer tests
go test ./internal/db/...
```

**Iteration rule:** Always run `sqlc generate` before `go build`. Generated files are checked into git; a stale generation produces compile errors that look like your code is wrong.

---

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| `sqlc generate: unknown column X` | Query references a column not yet in migrations | Check schema state; add missing migration |
| `goose Up: version X already applied` | Manually deleted migration file or goose_db_version row | Never delete goose_db_version rows; use `goose fix` to repair |
| `SQLITE_BUSY` at runtime | `SetMaxOpenConns` > 1, or another process holds write lock | Confirm `SetMaxOpenConns(1)`; confirm WAL mode; check for concurrent writers |
| `NullString{}` serializes as `null` in JSON | Nullable column with zero value | Use `emit_empty_slices: true` + explicit null-check in domain layer |
| `sql.ErrNoRows` bubbling to callers | Missing error mapping in store layer | Map to domain-specific `ErrNotFound` at the store boundary |
| Generated struct has extra/missing fields | Schema and queries are out of sync | Run `sqlc generate` after every migration change |
