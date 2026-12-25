---
slash: wayfinder
description: >
  Chart a decision map on the repo's task tracker (plan_tasks, gh, or local
  markdown), then work its investigation tickets one at a time until the way
  to the destination is clear. For work too big for one session and wrapped
  in fog.
args:
  - name: mode
    optional: true
    values: [chart, work]
    description: >
      Explicit mode. Omit to infer:
      no active map → chart; active map exists → work.
  - name: --tracker
    optional: true
    values: [plan_tasks, gh, local]
    description: >
      Per-invocation tracker override. Otherwise read from `.wayfinder.json` or probe.
  - name: map
    optional: true
    description: >
      Map reference (URL, issue number, plan name, or local path). Only meaningful in `work` mode.
skills:
  - wayfinder
---

# /wayfinder

Load the `wayfinder` skill. Follow its `## Invocation` section:

- `chart` — user has a loose idea; run grilling + domain-modeling to name the destination, sketch the frontier, create the map and its first tickets, fire research subagents in parallel, then stop.
- `work` — load the map's low-res view, pick a frontier ticket (or the one the user named), claim it, resolve it, record the answer, close it, graduate any fog it exposed. **Never resolve more than one non-research ticket per session.**

Tracker adapter details live in the skill: `TRACKER-PLAN-TASKS.md`, `TRACKER-GH.md`, `TRACKER-LOCAL.md`. Read only the one matching the selected tracker.

If neither `.wayfinder.json` nor `--tracker=` is set, probe (plan_tasks → gh → local) and confirm with the user before writing `.wayfinder.json`.
