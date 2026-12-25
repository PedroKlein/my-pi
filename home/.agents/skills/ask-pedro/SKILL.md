---
name: ask-pedro
description: Ask which of my skills, prompts or flows fits your situation. A router over the skills and slash prompts in my Pi setup (pi CLI and Pi Roam); no code execution, just direction. Use when you know there's a skill for what you're doing but can't remember which, or at the start of a task to name the right entry point. Triggers on "ask pedro", "which skill", "how do I", "where do I start", "route me", "what fits this". Do NOT use to run the recommended skill yourself; this is a discovery tool, and the user still invokes the recommendation.
disable-model-invocation: true
---

# Ask Pedro

Read the situation (from context, or ask one clarifying question), then name **one** entry point and why. Not a menu. If a skill isn't loaded where the user is (see "Where skills come from"), say so and name the place or runtime that has it.

A **flow** is a path through the skills. Most work runs along the **main flow**; a few **on-ramps** merge onto it. Everything else is standalone or vocabulary that other skills load.

## The main flow: idea → ship

1. **`grill-me`**: sharpen the idea by interview. In a codebase, bring in **`domain-modeling`** mid-session to write the vocabulary to `CONTEXT.md` and ADRs as you go.
2. **Can every question be settled in conversation?** If one needs a runnable answer (state, business logic, a UI you have to see), detour through **`prototype`** (throwaway code: a logic branch or a UI branch), then bring what you learned back to the idea's thread.
3. **How big is the build?**
   - **One session**: **`/sketch`** for a quick implementation outline, then build.
   - **Several sessions, clear destination**: the CLI's `plan_tasks create` turns the thread into a task graph, the **`planning`** and **`building`** skills drive it (CLI only, from pi-task).
   - **Several sessions, foggy way**: **`wayfinder`** (or **`/wayfinder`**) charts a decision map and works its investigation tickets one at a time; each may use `grill-me`, `prototype` or `domain-modeling`. Once the fog clears, plan the build as above.
4. **Build with feedback**: **`tdd`** (red-green-refactor), **`coding-discipline`**, **`proof-of-work`** (durable evidence the work does what it claims), **`verification-harness`** or **`/verify-harness`** (quality gates for a repo that has none).
5. **Ship**: **`/commit-msg`**, **`/describe-pr`**, **`/review-pr`** (or **`/review-pr-go`**) on your own diff, **`/eval-pr-comments`** for review comments you got, **`rebase`** to keep the branch current, **`resolving-merge-conflicts`** when a merge or rebase snags, **`github`** for everything else on GitHub.
6. **Verify**: **`verify`** runs blind reviewers in parallel against the frozen acceptance criteria.

## On-ramps

- **A bug** → **`diagnose`** (reproduce, minimise, hypothesise, instrument, fix, regression test); **`/investigate`** for a lighter pass. If the root cause is architectural, go on to `improve-codebase-architecture`.
- **"This codebase is a mess"** → **`improve-codebase-architecture`** (a report of deepening candidates, then a grilling loop on the one you pick); **`/refactor`** for one change with its blast radius.
- **"Show me two different designs"** → **`design-an-interface`** (parallel subagents exploring radically different interfaces).
- **Code you don't know** → **`/explain-pkg`** for a package, **`/git-archaeology`** for why it is the way it is.
- **Tests** → **`/test-gaps`** for untested behaviour, **`/coverage`** for uncovered code.
- **Dependencies and releases** → **`/dep-update`**, **`/changelog`**.

## Standalone

- **Writing**: `humanizer` (strip AI-writing patterns), `edit-article` (revise a draft), `diataxis-documentation` (user docs), `write-agents-md` (AGENTS.md files).
- **Showing**: `mermaid-diagrams`, `html-slides`, `demo-presentations`.
- **Operating**: `kubernetes` (debugging and operations), `repos-dev-workflow` (`~/Dev`, repos and worktrees).
- **Go**: `go-dev`, `go-testing`, `go-safety`, `go-concurrency`, `go-wiring`, `go-sqlc`.

## Vocabulary (loaded by other skills)

- **`codebase-design`**: deep-module terms (module, interface, depth, seam, adapter, leverage, locality).
- **`domain-modeling`**: building `CONTEXT.md` and ADRs, not just reading them.
- **`grilling`**: the one-question-at-a-time loop behind `grill-me`, `domain-modeling`, `wayfinder` and `improve-codebase-architecture`.
- **`writing-great-skills`** and **`skill-judge`**: designing a skill, and scoring one against a rubric.

## Where skills come from

- **Everywhere** (`~/.agents/skills`): the writing, showing, vocabulary and skill-authoring skills, and this one.
- **Code** (any programming): the coding skills above. In Pi Roam, sessions under the Code profile; in the CLI, always.
- **Work profiles inside Code** add their own skills (company tools, ticketing, compliance flows). In Pi Roam, a session gets them only below that profile; the CLI loads them all. When the user's task is about those systems, check the skills list in your prompt for them.
- **Slash prompts** (`/sketch`, `/review-pr`…) work in both the CLI and Pi Roam. The CLI's packages add a few CLI-only skills and tools (`planning`, `building`, `plan_tasks`).

---

_Adapted from [mattpocock/skills](https://github.com/mattpocock/skills) @ 2ab9580 (MIT): the `ask-matt` router pattern, rewired for my own skills._
