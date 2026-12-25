---
name: prototype
description: Build a throwaway prototype to answer a design question — either a tiny interactive terminal app for logic/state/data-shape questions, or several radically different UI variations on one route for "what should this look like" questions. Use when the user wants to sanity-check whether a state model or logic feels right, explore what a UI should look like, or push a design decision from "vibes on paper" to "press buttons and see what breaks". Triggers on "prototype this", "spike this", "throwaway prototype", "how should this look", "does this state machine work", "let me see it", "make a demo", "sketch this out in code". Do NOT use for real feature work (that's proof-of-work / tdd / building), for interface exploration without runnable code (that's design-an-interface / codebase-design DESIGN-IT-TWICE), or when the answer is already clear on paper.
disable-model-invocation: true
---

# Prototype

A prototype is **throwaway code that answers a question**. The question decides the shape.

## Pick a branch

Identify which question is being answered — from the user's prompt, the surrounding code, or by asking if the user is around:

- **"Does this logic / state model feel right?"** → [LOGIC.md](LOGIC.md). Build a tiny interactive terminal app that pushes the state machine through cases that are hard to reason about on paper.
- **"What should this look like?"** → [UI.md](UI.md). Generate several radically different UI variations on a single route, switchable via a URL search param and a floating bottom bar.

The two branches produce very different artifacts — getting this wrong wastes the whole prototype. If the question is genuinely ambiguous and the user isn't reachable, default to whichever branch better matches the surrounding code (a backend module → logic; a page or component → UI) and state the assumption at the top of the prototype.

**No web app in the repo?** For UI-shaped questions in a repo that has no plausible route to host variants (a Go CLI, a dotfiles repo, a docs repo), stop and ask the user how to proceed — the UI branch expects a runnable web surface. If none exists, sketch static HTML mockups in a temp dir instead of scaffolding one just for the prototype.

## Rules that apply to both branches

1. **Throwaway from day one, and clearly marked as such.** Locate the prototype code close to where it will actually be used (next to the module or page it's prototyping) so the surrounding context is right, but name it and comment it so no one mistakes it for real code.
2. **Match the host project's stack.** Use the project's package manager, runtime, styling system, routing — don't add a new one for the prototype. If the repo has no runtime (e.g. dotfiles or pure docs), ask.
3. **State the question in the prototype.** Write one paragraph at the top of the prototype file (or in a colocated README) stating what question this prototype is answering. A prototype that answers the wrong question is pure waste — make the question explicit so it can be checked later, whether the user is watching now or returning to it AFK.
4. **Hand it over, don't drive it yourself.** The interesting moments are when the user says "wait, that shouldn't be possible" or "huh, I assumed X would be different" — those are the bugs in the _idea_, which is the whole point.
5. **Capture the answer, then the prototype.** Once the question has been answered:
   - Record the answer where it belongs (an ADR, a spec, a CONTEXT.md entry, or a resolution comment on a wayfinder ticket).
   - Fold the winning bits into real code — the pure logic module in the LOGIC branch, the chosen variant in the UI branch.
   - Move the *throwaway shell* — the TUI, the variant switcher, the losing UI variants — onto a throwaway branch, not into main. Prototype code left in main rots fast and confuses the next reader.
6. **Never wire the prototype to real writes.** Read-only against dev data, or a stub that returns fixtures. The question is "does this feel right" or "what should this look like" — not "does the backend work".

## Anti-patterns

- **Adding tests.** A prototype that needs tests is no longer a prototype.
- **Generalising.** No "what if we wanted to support X later." The prototype answers **one** question.
- **Blurring the throwaway shell with the keepable logic.** In LOGIC, keep the reducer/state-machine/functions pure — the TUI is a thin shell over them. In UI, keep each variant self-contained — no shared `<Layout>` that constrains all three.
- **Promoting the prototype directly to production.** The code was written under prototype constraints (no tests, minimal error handling). Rewrite it properly when you fold it in.

---

_Adapted from [mattpocock/skills](https://github.com/mattpocock/skills) @ 2ab9580 (MIT)._
