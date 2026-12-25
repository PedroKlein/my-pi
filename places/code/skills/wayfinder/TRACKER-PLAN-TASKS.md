# Tracker: `plan_tasks` (default)

Pi's native task graph. Zero configuration, works in any repo, native blocking via `dependsOn`, first-class out-of-scope via `skip`, freezable maps.

## Concept map

| Wayfinder | plan_tasks |
|---|---|
| Map | A plan (`plan_tasks create`, `planName: "<map title>"`) |
| Destination | Plan description / scratchDir README |
| Notes | Phase defaults (`phase-create id: _root`, `defaults: {...}`) |
| Ticket | A task within the plan |
| Ticket type | Task `constraints: ["wayfinder-type: research"]` |
| Blocking | `dependsOn` (native — plan_tasks derives frontier for free) |
| Frontier | Tasks with status ≠ `in-progress`/`done` and all `dependsOn` resolved |
| Claim | `plan_tasks start` (sets task status to `in-progress`) |
| Resolution answer | `plan_tasks complete` + `plan_tasks annotate` with the answer |
| Decisions so far | Completed tasks (auto-derivable via `plan_tasks list-plans` + get) |
| Out of scope | `plan_tasks skip` with `divergence: "<why>"` |
| Freeze the map | `plan_tasks freeze` |

## Operations

### Create the map

```
plan_tasks create planName: "<destination title>"
plan_tasks annotate text: "<destination>\n\n## Notes\n<notes>"
```

Store the plan name in `.wayfinder.json` under `plan_name`.

### Create a ticket

```
plan_tasks add tasks: [{
  id: "T-<slug>",
  title: "<question>",
  description: "## Question\n\n<the decision or investigation>",
  order: <n>,
  constraints: ["wayfinder-type: research"],
  dependsOn: ["T-<parent>", ...],
  acceptanceCriteria: [
    "AC: A decision is recorded as a resolution comment. Verify: `plan_tasks get taskId: T-<slug>` shows status=done with an annotation containing the answer."
  ]
}]
```

Ticket types map to the `constraints` field verbatim: `wayfinder-type: research|prototype|grilling|task`.

### Query the frontier

```
plan_tasks get taskId: <each>  # inspect status + dependsOn
```

Filter: tasks with `status: pending` where every id in `dependsOn` has `status: done`. That's the frontier.

### Claim a ticket

```
plan_tasks start taskId: "T-<slug>"
```

Sets status to `in-progress`. Other sessions inspecting the frontier will skip it.

### Resolve a ticket

```
plan_tasks annotate taskId: "T-<slug>" category: "note" text: "## Resolution\n\n<the answer>"
plan_tasks complete taskId: "T-<slug>"
```

If the ticket was never `in-progress` (e.g. resolved trivially without a full session), `plan_tasks complete` requires a `divergence` note.

Append the one-line gist to the map's Decisions-so-far:

```
plan_tasks annotate text: "- **<ticket title>** (T-<slug>): <one-line gist>"
```

### Rule a ticket out of scope

```
plan_tasks skip taskId: "T-<slug>" divergence: "Out of scope: <why>. Sits past the destination."
```

`skip` semantically matches wayfinder's out-of-scope act — the ticket is closed-but-not-resolved, visibly off the frontier, and won't graduate.

### Freeze the map

Once charting is complete, freeze so acceptance criteria cannot be edited during resolution:

```
plan_tasks freeze
```

`plan_tasks unfreeze` if the destination is redrawn.

### List all decisions-so-far

To rebuild the Decisions-so-far index programmatically, query completed tasks in the plan and read their annotations. plan_tasks' `list-plans` + `get` combo gives you the raw data.

## When plan_tasks is *not* right

Use `gh` (see [TRACKER-GH.md](TRACKER-GH.md)) when:

- Multi-agent parallel work needs a shared UI (real-time frontier visibility across worktrees).
- The map needs to be visible to non-agent collaborators (PRs referencing it, humans triaging).
- The tracker needs to survive across `plan_tasks` migrations or Pi version bumps.

Use `local` (see [TRACKER-LOCAL.md](TRACKER-LOCAL.md)) when:

- No `gh` and no `plan_tasks` — offline or dotfiles-style repos.
- The map should be committed alongside the code as documentation.
