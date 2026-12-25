# Tracker: `local` (markdown files)

Fallback tracker when neither `plan_tasks` nor `gh` fits — offline work, dotfiles-style repos, or when the map should be committed alongside the code as documentation.

Maps and tickets live as markdown files under `docs/wayfinder/<map-slug>/` (or the path set in `.wayfinder.json` under `local_map_root`).

## File layout

```
docs/wayfinder/<map-slug>/
├── MAP.md                      # the map index
├── T-001-<slug>.md             # ticket 1
├── T-002-<slug>.md             # ticket 2
├── T-003-<slug>.md             # ticket 3
└── assets/                     # optional — prototypes, research notes, screenshots
```

`<map-slug>` is a kebab-case rendering of the destination title.

## MAP.md structure

Identical to the map body defined in `SKILL.md`, with links pointing at ticket files:

```markdown
# <Destination title>

## Destination

<what reaching the end of this map looks like>

## Notes

<domain; skills every session should consult>

## Status

- Frozen: no | yes
- Created: <ISO timestamp>

## Decisions so far

- [<closed ticket title>](./T-001-<slug>.md) — <one-line gist>

## Not yet specified

- <in-scope fog you can't ticket yet>

## Out of scope

- [<oos ticket title>](./T-004-<slug>.md) — <why>
```

## Ticket file — frontmatter + body

Each `T-NNN-<slug>.md` has YAML frontmatter carrying the tracker fields, then the body.

```markdown
---
id: T-001
title: What data model does the ordering context use?
type: grilling            # research | prototype | grilling | task
status: open              # open | in-progress | resolved | out-of-scope
blocks: []                # ticket ids this one is blocked by (empty when unblocked)
owner: null               # set to a session id / user name on claim; null when unclaimed
created: 2026-08-01T12:00:00Z
resolved: null
---

## Question

<the decision or investigation this ticket resolves>

<!-- Resolution appended here on close -->
```

## Operations

### Create the map

Create `docs/wayfinder/<slug>/MAP.md` with the template above. Fill Destination, Notes; leave Decisions-so-far empty and populate Not-yet-specified from the fog.

Store `local_map_root: "docs/wayfinder/<slug>"` in `.wayfinder.json`.

### Create a ticket

Determine the next `T-NNN`: scan `docs/wayfinder/<slug>/T-*.md` for the highest existing number, add 1.

Write `T-NNN-<slug>.md` with the frontmatter template. Fill `blocks` with any known dependencies.

### Query the frontier

```
grep -l "^status: open" docs/wayfinder/<slug>/T-*.md
```

For each, parse frontmatter, filter to those where every id in `blocks` refers to a ticket file with `status: resolved`.

Filter further to `owner: null` for unclaimed.

### Claim a ticket

Set frontmatter `status: in-progress`, `owner: <session-id>`. Session id can be a git commit SHA + timestamp, or the user's git email — whatever's stable within the session.

### Resolve a ticket

Append the resolution to the ticket body after the frontmatter, under `## Resolution`. Set frontmatter `status: resolved`, `resolved: <ISO timestamp>`.

Append the gist line to MAP.md's `## Decisions so far` section.

### Rule a ticket out of scope

Set frontmatter `status: out-of-scope` with a `reason:` field.

Append the line to MAP.md's `## Out of scope` section.

### Freeze the map

Set MAP.md's `## Status` block: `Frozen: yes`.

## Concurrency

Local markdown tracking is single-writer by design — text merges are hard. If two sessions must work the same map at once, prefer `gh` instead. If you must — commit small, pull often, and treat ticket file conflicts as blockers to resolve manually.

## Portability

The whole map is version-controlled markdown, so it travels with the repo, survives Pi upgrades, and works offline. This is the tracker to reach for when the map is *documentation as much as it is coordination*.
