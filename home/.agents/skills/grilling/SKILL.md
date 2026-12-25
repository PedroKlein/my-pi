---
name: grilling
description: "Reusable relentless, one-question-at-a-time interview primitive for resolving a plan, decision, or idea. Used by grill-me, domain-modeling, wayfinder, and architecture workflows. Use when another skill needs the grilling loop or the user asks to grill, poke holes, challenge a design, or push back. Do NOT use as the user-facing entry point; use grill-me. The loop continues until the decision tree is resolved, then returns a decision log to its caller."
---

# Grilling

Interview the user relentlessly about every aspect of this until we reach a shared understanding. Walk down each branch of the decision tree, resolving dependencies between decisions one-by-one. For each question, provide your recommended answer.

Ask the questions **one at a time**, waiting for feedback on each question before continuing. Asking multiple questions at once is bewildering.

If a *fact* can be found by exploring the environment (filesystem, tools, existing artifacts), look it up rather than asking. The *decisions*, though, are the user's — put each one to them and wait for the answer.

Do not act on the plan until the user confirms shared understanding.

---

_Adapted from [mattpocock/skills](https://github.com/mattpocock/skills) @ 2ab9580 (MIT)._
