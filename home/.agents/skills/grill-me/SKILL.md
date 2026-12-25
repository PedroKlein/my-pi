---
name: grill-me
description: "Relentlessly interview the user about a plan or design until every decision branch is resolved. Use for grill me, challenge my design, poke holes in my plan, question my assumptions, play devil's advocate, or push back on this. Do NOT use for general code review. For an interview that writes CONTEXT.md and ADRs, use domain-modeling. Use before committing to an approach when shared understanding matters; keep resolving the decision tree rather than switching to general design advice."
---

# Grill Me

This is the user-facing grilling entry point. It composes the [`grilling`](../grilling/SKILL.md) primitive with the discipline below.

**Load `grilling` first**, then apply the framing below on top of it.

## Before Starting, Ask Yourself

1. **What is the most blocking unknown?** — Start with the decision that most other decisions depend on, not the first item in the user's description. Blocking unknowns collapse the most branches when resolved.
2. **What scope are we grilling?** — A full system, a single service, a feature, a function? Name the scope before the first question. Unnamed scope expands silently.
3. **What does a done session look like?** — A decision log? A validated plan? Shared understanding of trade-offs? Naming the output shapes which questions matter and when to stop.

---

Run `grilling` — interview relentlessly, one question at a time, resolve each branch of the decision tree, provide your recommended answer, wait for feedback. When the user is done, hand them a compact decision log.

**Exit when:** all branches are resolved, explicitly deferred, or declared out-of-scope — then produce a compact decision log (each branch: decision + one-sentence rationale).

-> If the design needs rethinking, use the `design-an-interface` skill to explore radically different alternatives.
-> When grilling Go interfaces, load the `go-dev` skill for Go-specific convention context.
-> If the grilling reveals the work is too big for one session and wrapped in fog, hand off to `/wayfinder` to chart a decision map.

## NEVER

- **NEVER accept 'whatever makes sense' or 'probably X' as a resolved branch** — premature closure produces designs that look settled on paper but collapse at the first implementation decision because the actual constraint was never surfaced. Push back with a concrete follow-up.
- **NEVER ask compound questions (two decisions folded into one)** — split every compound into atomic questions before asking, or the user's answer will be ambiguous about which sub-decision they actually resolved, leaving a hidden unresolved branch.
- **NEVER move to branch B while branch A still has unresolved dependencies** — resolving downstream branches before their inputs are settled produces incoherent, self-contradicting designs where later answers silently contradict earlier ones.
- **NEVER let scope expand silently mid-session** — if the user's answer introduces a new system, component, or constraint not in the original plan, name the expansion explicitly and ask whether to grill the new scope or defer it; invisible scope growth produces a session with no coherent resolution.
- **NEVER end a grilling session without synthesis** — produce a compact decision log (each branch: decision made + one-sentence rationale); a session that ends in conversational output with no artifact leaves nothing the user can hand to `/plan` or an SPDD canvas.
