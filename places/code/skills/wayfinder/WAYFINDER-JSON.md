# `.wayfinder.json` schema

Per-repo wayfinder configuration. Lives at repo root. Written on first `/wayfinder` invocation; overridable per-invocation via `/wayfinder --tracker=<name>`.

## Schema

```json
{
  "tracker": "plan_tasks",
  "plan_name": "<optional — plan_tasks binding for the active map>",
  "gh_map_issue": null,
  "gh_repo": null,
  "local_map_root": null
}
```

### Fields

- **`tracker`** *(required)*: one of `"plan_tasks"`, `"gh"`, `"local"`. Selects the tracker adapter.
- **`plan_name`** *(plan_tasks only)*: the name of the plan holding the active map. Wayfinder writes this on map creation; use it to route back to the same plan across sessions.
- **`gh_map_issue`** *(gh only)*: the issue number of the map root (e.g. `42`). Wayfinder writes this on map creation.
- **`gh_repo`** *(gh only, optional)*: `<owner>/<repo>` override. Defaults to whatever `gh` resolves from the current git remote.
- **`local_map_root`** *(local only)*: path under repo root where the active map lives (e.g. `"docs/wayfinder/order-intake-migration"`). Wayfinder writes this on map creation.

## Probe algorithm

If `.wayfinder.json` is absent when `/wayfinder` is invoked:

1. Is `plan_tasks` available (pi-task extension loaded)? → propose `tracker: plan_tasks`.
2. Else, is there a GitHub remote (`git remote get-url origin` matches `github.com`) and `gh auth status` succeeds and issues are enabled? → propose `tracker: gh`.
3. Else → propose `tracker: local`.

Show the proposal to the user; on confirm, write `.wayfinder.json`.

## Override

Per-invocation override wins over `.wayfinder.json`:

```
/wayfinder --tracker=gh chart "OAuth migration"
```

Overrides do **not** update `.wayfinder.json` — they're single-invocation. To switch trackers permanently, edit `.wayfinder.json` by hand (or delete it and let wayfinder re-probe).

## Multiple concurrent maps

`.wayfinder.json` tracks the **active** map. To work multiple maps in the same repo:

- **plan_tasks**: use `plan_tasks switch-plan` to change plans; wayfinder reads `plan_name` from `.wayfinder.json` for the *currently active* map. Multi-map coordination lives at the `plan_tasks` layer.
- **gh**: each map is a separate root issue with `wayfinder:map` label. Wayfinder resolves the map from the URL/number the user passes, not `.wayfinder.json`.
- **local**: each map has its own dir under `docs/wayfinder/`. Wayfinder resolves the map from the passed slug/path.

The `.wayfinder.json` values are just cached defaults for the "no argument, resume last" case.

## Example configs

**plan_tasks (default):**

```json
{
  "tracker": "plan_tasks",
  "plan_name": "order-intake-migration"
}
```

**gh:**

```json
{
  "tracker": "gh",
  "gh_map_issue": 42,
  "gh_repo": "PedroKlein/dotfiles"
}
```

**local:**

```json
{
  "tracker": "local",
  "local_map_root": "docs/wayfinder/order-intake-migration"
}
```
