# GitHub Project Configuration

Add this section to your project's `AGENTS.md` so the GitHub skill uses the correct settings
without prompting. All fields are optional — omit sections your project doesn't need.

````markdown
## GitHub project configuration

### Repository

- **Repo**: `OWNER/REPO` (e.g. `acme/backend-api`)
- **Host**: `github.com` or your GHE hostname (e.g. `github.concur.com`)

### Issue tracking

- **Tracker**: GitHub Issues | Jira | Linear | None
- **Project key / board**: e.g. `PROJ` (Jira), `https://linear.app/team/...`
- GitHub Issues **enabled** / **disabled**

### Merge method

- `rebase` | `squash` | `merge commit`
- Reason: e.g. "rebase keeps history linear for git bisect"

### Branch naming

| Prefix     | Use                 | Example                          |
| ---------- | ------------------- | -------------------------------- |
| `feature/` | Feature work        | `feature/PROJ-123-add-export`    |
| `fix/`     | Bug fixes           | `fix/PROJ-124-null-pk`           |
| `docs/`    | Docs only           | `docs/update-api-reference`      |
| `ci/`      | CI/CD changes       | `ci/add-test-reporting`          |
| `toil/`    | Housekeeping        | `toil/upgrade-yaml-v3`           |

Include the issue key after the prefix when a ticket exists.

### PR body template

```markdown
## Summary

- First change
- Second change

Tracker: [PROJ-XXXX](https://your-tracker/browse/PROJ-XXXX)

## Test plan

- [ ] Tests pass locally
- [ ] Specific check
```

### CI runners

- Primary: `ubuntu-latest` | `<custom-runner-label>`
- Docker required: `<runner-with-docker>`

### Pre-commit gates

Run before opening a PR:

```bash
make test
make lint
```
````
