---
name: ask-pedro
description: Ask which of Pedro's skills or flows fits your situation. A router over the user-invoked skills in this Pi setup — no code execution, just direction. Use when you know Pi has a skill for what you're doing but can't remember which one, or when you're at the start of a task and want the right entry point named. Triggers on "ask pedro", "which skill", "how do I", "where do I start", "route me", "what fits this". Do NOT use for autonomous skill invocation — this is a discovery tool; you still type the recommended skill's name yourself.
disable-model-invocation: true
---

# Ask Pedro

You don't remember every skill, so ask.

A **flow** is a path through the skills. Most paths run along one **main flow**, and a few **on-ramps** merge onto it. Everything else is standalone, or a vocabulary layer that runs underneath.

## The main flow: idea → ship

The route most work travels. You have an idea and want it built.

1. **`/grill-me`** — sharpen the idea by interview. If a codebase exists and you also want to build the domain vocabulary as you go, invoke `domain-modeling` mid-session — it writes to `CONTEXT.md` and ADRs inline.
2. **Branch — can you settle every question in conversation?** If a question needs a runnable answer (state, business logic, a UI you have to see), detour through a prototype, bridged by **`/handoff`** in both directions:
   - **`/handoff`** out, then open a fresh session against that file,
   - **`prototype`** to answer the question with throwaway code (LOGIC branch for state/logic, UI branch for what-should-it-look-like),
   - **`/handoff`** back what you learned, and reference it from the original idea thread.
3. **Branch — is this a multi-session build?**
   - **No** → **`plan_tasks create`** (turn the thread into a task graph) → **`building`** (execute).
   - **Yes, with a clear destination** → **`plannotator-setup-goal`** (reviewed spec package) or **`plan_tasks`** (native DAG) → **`building`**.
   - **Yes, and the way forward is foggy** → **`/wayfinder`** (chart a decision map on plan_tasks/gh/local). Wayfinder resolves the fog one ticket at a time; each ticket may invoke `/grill-me`, `prototype`, `researcher` subagent, or `domain-modeling`. When the map's decisions clear, hand off to plan_tasks / plannotator-setup-goal for the build.
4. **Build with feedback** — during implementation, `tdd` for red-green-refactor, `proof-of-work` for durable evidence, `verification-harness` for setting up quality gates in a fresh repo.
5. **Ship** — `self-review` on your own diff, `gh-pr-review` for posting inline PR reviews, `rebase` for keeping the branch current, `resolving-merge-conflicts` when a merge or rebase snags.
6. **Verify** — `/verify` runs 4 blind reviewers in parallel to check whether the work meets the frozen criteria.

## On-ramps to the main flow

- **From a bug report** → `diagnose` (reproduce → minimise → hypothesise → instrument → fix → regression-test). At the end, if the bug's root cause is architectural, hand off to `improve-codebase-architecture`.
- **From "this codebase is a mess"** → `improve-codebase-architecture` (visual HTML report of deepening candidates + grilling loop on the one you pick, informed by `codebase-design` vocabulary).
- **From "I want to see two different designs"** → `design-an-interface` (parallel subagent exploration of radically different interface shapes; uses `codebase-design` vocab).

## Standalone (no flow — invoked ad hoc)

- **`humanizer`** — strip AI-writing patterns from prose.
- **`edit-article`** — editorial revision of an article draft.
- **`writing-clearly-and-concisely`** — clear, concise prose principles.
- **`mermaid-diagrams`** — Mermaid syntax reference.
- **`html-slides`** — build an interactive HTML presentation.
- **`diataxis-documentation`** — the four-quadrant docs framework.
- **`lesson-learned`** — extract engineering lessons from git history.
- **`caveman`** — ultra-compressed communication mode.
- **`kubernetes`** — k8s debugging + operations.

## Reference vocabulary (runs underneath)

- **`codebase-design`** — deep-module vocabulary (module/interface/depth/seam/adapter/leverage/locality). Loaded by other skills that need the terms.
- **`domain-modeling`** — the *active* discipline of building CONTEXT.md and ADRs. Distinct from just reading CONTEXT.md.
- **`grilling`** — the one-question-at-a-time interview primitive that `grill-me`, `domain-modeling`, `wayfinder`, and `improve-codebase-architecture` all compose from.
- **`writing-great-skills`** — the vocabulary and levers behind skill design. Companion to `skill-judge` (rubric).

## Meta / skill-hacking

- **`skill-judge`** — evaluate a skill against a rubric.
- **`repos-dev-workflow`** — navigate `~/Dev` and manage repos + worktrees.
- **`github`** — GitHub / GHE operations.

## Domain-specific

- **`go-*` (dev, testing, safety, concurrency, wiring, sqlc)** — Go conventions.
- **`ccps-sre-opi`** — SRE ticket authoring for the CCPS OPI project.

---

_Adapted from [mattpocock/skills](https://github.com/mattpocock/skills) @ 2ab9580 (MIT) — the `ask-matt` router pattern; rewired against Pedro's Pi skill roster._
