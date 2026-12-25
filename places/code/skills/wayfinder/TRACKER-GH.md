# Tracker: `gh` (GitHub Issues)

Native GitHub tracking via the `gh` CLI. Real UI, visible to non-agent collaborators, native issue linking. Requires `gh auth status` OK and issues enabled on the remote.

## Concept map

| Wayfinder | gh CLI |
|---|---|
| Map | Issue with label `wayfinder:map` |
| Destination | Map issue body — top section |
| Notes | Map issue body — Notes section |
| Ticket | Sub-issue linked from map (task-list checkbox) or referenced via `Parent: #N` |
| Ticket type | Label `wayfinder:research` / `wayfinder:prototype` / `wayfinder:grilling` / `wayfinder:task` |
| Blocking | Task-list checkboxes in blocked issue; or `Blocks: #N` in body |
| Frontier | Open issues with map's parent label, no unchecked blockers |
| Claim | `gh issue edit --add-assignee @me` |
| Resolution answer | `gh issue comment --body "<answer>"` + `gh issue close` |
| Decisions so far | Auto-generated from closed sub-issues (see below) |
| Out of scope | `gh issue edit --add-label wayfinder:out-of-scope` + `gh issue close --reason not-planned` |
| Freeze the map | `gh issue edit --add-label wayfinder:frozen` |

## Setup once per repo

Create the labels wayfinder needs:

```
gh label create wayfinder:map        --color 6E5494 --description "Wayfinder map (root)"
gh label create wayfinder:research   --color 0E8A16 --description "Wayfinder ticket: research"
gh label create wayfinder:prototype  --color FBCA04 --description "Wayfinder ticket: prototype"
gh label create wayfinder:grilling   --color D93F0B --description "Wayfinder ticket: grilling"
gh label create wayfinder:task       --color 006B75 --description "Wayfinder ticket: task"
gh label create wayfinder:out-of-scope --color BFDADC --description "Wayfinder: out of scope"
gh label create wayfinder:frozen     --color 5319E7 --description "Wayfinder map: frozen"
```

Run once per repo. Idempotent — `gh label create` errors on duplicate; `|| true` if scripting.

## Operations

### Create the map

```
gh issue create \
  --title "<destination title>" \
  --label wayfinder:map \
  --body "<destination + notes + placeholders for Decisions-so-far / Not-yet-specified / Out-of-scope>"
```

Note the returned issue number (`#N`) as the map root. Store in `.wayfinder.json` under `gh_map_issue`.

### Create a ticket

```
gh issue create \
  --title "<question>" \
  --label wayfinder:<type> \
  --body "## Question\n\n<the decision or investigation>\n\n---\nParent: #<map-number>"
```

For blocking: after both blocker and blocked exist, edit the blocked issue's body to append `Blocks: #<blocker-number>` (or use GitHub's native "Development" / "Linked issues" if available in the target repo).

Update the map's issue body with a task-list checkbox pointing at the child (native sub-issue rendering).

### Query the frontier

```
gh issue list --label wayfinder:<type> --state open --search "no:assignee" --json number,title,body,labels
```

Filter locally: exclude any whose body has an unchecked `Blocks: #N` referencing an open issue.

### Claim a ticket

```
gh issue edit <N> --add-assignee @me
```

### Resolve a ticket

```
gh issue comment <N> --body "## Resolution\n\n<the answer>"
gh issue close <N> --reason completed
```

Append the one-line gist to the map:

```
gh issue edit <map-N> --body-file <(gh issue view <map-N> --json body -q .body | append_gist_to_decisions)
```

The append helper: find the `## Decisions so far` section, add `- **<title>** ([#<N>](url)): <one-line gist>`.

### Rule a ticket out of scope

```
gh issue edit <N> --add-label wayfinder:out-of-scope
gh issue close <N> --reason "not planned"
```

Append one line to the map's `## Out of scope` section.

### Freeze the map

```
gh issue edit <map-N> --add-label wayfinder:frozen
```

## Multi-agent coordination

The GH tracker is the winning choice when multiple sessions work the same map concurrently. Each session claims via `--add-assignee @me` before touching the ticket. `gh issue list --search "no:assignee"` reliably surfaces the true frontier because assignment is atomic in GitHub.
