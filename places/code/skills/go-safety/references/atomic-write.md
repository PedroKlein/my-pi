# Atomic File Write Pattern

Writing directly to a config/state file risks corruption if the process crashes mid-write or the disk fills up. The write-to-temp-then-rename pattern makes a file write atomic: the target either contains the complete new data or is unchanged — there is no in-between state.

## When to Use

- Writing config files (`.json`, `.yaml`, `.toml`)
- Persisting application state (SQLite WAL handles this internally — not needed there)
- Writing lock files or flag files
- Any file where a partial write would cause the reader to crash or corrupt downstream state

## Key Rules

- **Temp file MUST be on the same filesystem as the target** — `os.Rename` is atomic only within a single filesystem; cross-device rename falls back to copy+delete, which is not atomic
- **Always `Sync()` before `Close()`** — without sync, data may still be in kernel buffers when the rename succeeds, so a subsequent crash before flush leaves the target file empty
- **Clean up the temp file on any error path** — use a deferred cleanup with a sentinel string to handle the success case
- **Set appropriate permissions on the temp file** — `os.CreateTemp` creates mode 0600 by default; if the target needs broader permissions, call `tmp.Chmod(perm)` before closing

## Implementation

```go
import (
    "fmt"
    "os"
    "path/filepath"
)

// AtomicWrite writes data to path atomically using the write-to-temp-then-rename pattern.
// The file appears complete or not at all — no partial writes.
func AtomicWrite(path string, data []byte, perm os.FileMode) error {
    dir := filepath.Dir(path)

    // Temp file must be on the same filesystem as the target
    tmp, err := os.CreateTemp(dir, filepath.Base(path)+".tmp*")
    if err != nil {
        return fmt.Errorf("creating temp file: %w", err)
    }
    tmpPath := tmp.Name()

    // Deferred cleanup — cleared on success to avoid deleting the renamed file
    defer func() {
        if tmpPath != "" {
            os.Remove(tmpPath)
        }
    }()

    if err := tmp.Chmod(perm); err != nil {
        tmp.Close()
        return fmt.Errorf("setting permissions: %w", err)
    }

    if _, err := tmp.Write(data); err != nil {
        tmp.Close()
        return fmt.Errorf("writing temp file: %w", err)
    }

    // Sync before Close — ensures data is durable before rename
    if err := tmp.Sync(); err != nil {
        tmp.Close()
        return fmt.Errorf("syncing temp file: %w", err)
    }
    if err := tmp.Close(); err != nil {
        return fmt.Errorf("closing temp file: %w", err)
    }

    // POSIX guarantees os.Rename is atomic on the same filesystem
    if err := os.Rename(tmpPath, path); err != nil {
        return fmt.Errorf("renaming to target: %w", err)
    }

    tmpPath = "" // prevent deferred cleanup from removing the target
    return nil
}
```

## Common Mistake

```go
// Bad — direct write: if the process crashes after os.Create but before WriteFile completes,
// the file is empty or truncated, and the reader crashes on the next startup
os.WriteFile(path, data, 0644)

// Good — atomic: reader always sees complete data
AtomicWrite(path, data, 0644)
```
