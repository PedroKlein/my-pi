---
name: domain-modeling
description: Build and sharpen a project's domain model — challenge terms against the glossary, stress-test with edge-case scenarios, and update CONTEXT.md and ADRs inline as decisions crystallise. Use when the user wants to pin down domain terminology or a ubiquitous language, resolve naming confusion, record an architectural decision, or when another skill needs to maintain the domain model. Triggers on "domain model", "ubiquitous language", "DDD", "domain-driven design", "CONTEXT.md", "terminology alignment", "naming confusion", "glossary", "ADR", "bounded context", "canonical term", "domain vocabulary". Do NOT use for defining technical/API schemas, database column names, or code naming conventions — those are implementation artifacts, not domain language. Do NOT use for general code review or architecture planning without a naming/vocabulary component.
disable-model-invocation: true
---

# Domain Modeling

Actively build and sharpen the project's domain model as you design. This is the *active* discipline — challenging terms, inventing edge-case scenarios, and writing the glossary and decisions down the moment they crystallise. Merely *reading* `CONTEXT.md` for vocabulary is not this skill — that's a one-line habit any skill can do. This skill is for when you're changing the model, not just consuming it.

**Compose with `grilling`** for the one-question-at-a-time interview loop this skill runs on top of.

## Before Starting, Ask Yourself

1. **Does `CONTEXT.md` exist?** If yes, load it — all term challenges must reference it. If no, you will create it lazily when the first term is resolved.
2. **Does `CONTEXT-MAP.md` exist?** If yes, multiple bounded contexts are in play — infer which applies or ask before proceeding.
3. **Does `docs/adr/` exist?** If yes, scan existing ADRs first — these are hard constraints, not suggestions to be re-litigated in this session.
4. **What is the exit condition?** A domain session ends when every ambiguous term is resolved, captured in `CONTEXT.md`, and the user can describe the domain boundary without using code concepts.

## File structure

Most repos have a single context:

```
/
├── CONTEXT.md
├── docs/
│   └── adr/
│       ├── 0001-event-sourced-orders.md
│       └── 0002-postgres-for-write-model.md
└── src/
```

If a `CONTEXT-MAP.md` exists at the root, the repo has multiple contexts. The map points to where each one lives:

```
/
├── CONTEXT-MAP.md
├── docs/
│   └── adr/                          ← system-wide decisions
├── src/
│   ├── ordering/
│   │   ├── CONTEXT.md
│   │   └── docs/adr/                 ← context-specific decisions
│   └── billing/
│       ├── CONTEXT.md
│       └── docs/adr/
```

Create files lazily — only when you have something to write. If no `CONTEXT.md` exists, create one when the first term is resolved. If no `docs/adr/` exists, create it when the first ADR is needed.

## The Extract → Challenge → Refine cycle

Domain modeling repeats a three-phase cycle until every term is unambiguous and every relationship is precise. Each pass tightens the glossary. Stop when a pass produces no changes.

```
Extract → Challenge → Refine → re-enter Extract if new terms surfaced
    ↑___________________________|  (exit when no renames needed in last pass)
```

### Phase 1 — Extract

Scan the conversation for domain-relevant nouns, verbs, and concepts. Build a candidate list.

**Exit to Phase 2 when:** you have a draft glossary with at least one ambiguity or synonym candidate, or the user has used at least 5 distinct domain terms.

### Phase 2 — Challenge

For each proposed term, ask:

- **Is this the exact word the domain expert uses?** If they said "shipment" but you wrote "delivery" — use theirs.
- **Is there an existing synonym in `CONTEXT.md` that's more precise?** Conflicting synonyms are the primary failure mode.
- **Does this term mean different things in different contexts?** If yes → split into per-context entries, do not merge.
- **Can a domain expert with no codebase access recognise this definition?** If not — the definition describes code, not the domain.

**Exit to Phase 3 when:** every term has been challenged and either confirmed or flagged for rename/split.

### Phase 3 — Refine

Apply all renames and splits identified in Phase 2. Update aliases-to-avoid. Write conflict resolutions to the Flagged Ambiguities section of `CONTEXT.md`.

**Re-enter Phase 1 if:** new terms surfaced during renaming (renaming often exposes adjacent concepts).
**Exit the cycle when:** the Phase 3 pass produces zero renames and zero new terms.

## During the session

### Challenge against the glossary

When the user uses a term that conflicts with the existing language in `CONTEXT.md`, call it out immediately. "Your glossary defines 'cancellation' as X, but you seem to mean Y — which is it?"

### Sharpen fuzzy language

When the user uses vague or overloaded terms, propose a precise canonical term. "You're saying 'account' — do you mean the Customer or the User? Those are different things."

### Discuss concrete scenarios

When domain relationships are being discussed, stress-test them with specific scenarios. Invent scenarios that probe edge cases and force the user to be precise about the boundaries between concepts.

### Cross-reference with code

When the user states how something works, check whether the code agrees. If you find a contradiction, surface it: "Your code cancels entire Orders, but you just said partial cancellation is possible — which is right?"

### Update CONTEXT.md inline

When a term is resolved, update `CONTEXT.md` right there. Don't batch these up — capture them as they happen. Use the format in [CONTEXT-FORMAT.md](./CONTEXT-FORMAT.md).

`CONTEXT.md` should be totally devoid of implementation details. Do not treat `CONTEXT.md` as a spec, a scratch pad, or a repository for implementation decisions. It is a glossary and nothing else.

### Offer ADRs sparingly

Only offer to create an ADR when all three are true:

1. **Hard to reverse** — the cost of changing your mind later is meaningful
2. **Surprising without context** — a future reader will wonder "why did they do it this way?"
3. **The result of a real trade-off** — there were genuine alternatives and you picked one for specific reasons

If any of the three is missing, skip the ADR. Use the format in [ADR-FORMAT.md](./ADR-FORMAT.md).

## NEVER

- **NEVER add implementation-level names to `CONTEXT.md`** — class names, file paths, and handler method names go stale on the next refactor and silently corrupt the shared vocabulary; `CONTEXT.md` must survive a complete internal rewrite of the codebase.
- **NEVER add module names, class names, or file paths to the glossary** — technical identifiers corrupt the shared vocabulary with implementation artifacts that change on every refactor; domain experts don't recognise them, and once they appear, developers stop consulting the glossary because it no longer speaks the domain expert's language.
- **NEVER write definitions that start with action verbs ("processes", "handles", "manages")** — verb-first definitions describe implementation, not essence; the test is: could a domain expert who has never seen the codebase recognise the term from this definition alone? If not, the definition describes code, not the domain.
- **NEVER accept synonym drift** — a second unchallenged term for the same concept takes two or three sessions to untangle once different team members have adopted different names; surface it the moment it appears.
- **NEVER create two canonical terms with partially overlapping meaning without an explicit boundary** — overlap that looks authoritative encodes a contradiction; readers will infer the distinction independently and will infer it differently, producing the exact synonym confusion the glossary was supposed to eliminate.
- **NEVER write a single glossary spanning multiple bounded contexts without per-context sections** — "Customer" in Sales is not the same concept as "Customer" in Support; unifying them into one table creates false equivalences that undermine the glossary's entire purpose.
- **NEVER offer an ADR when any of the 3 criteria is missing** — an ADR for an easily reversible decision teaches the next engineer that reversible choices are permanent, increasing friction on future changes and corrupting the ADR corpus with low-value entries.
- **NEVER resolve a term conflict by accepting the user's framing without checking the codebase first** — the codebase may already use a different canonical; accepting the user's term creates a divergence between `CONTEXT.md` and the actual code that compounds with every subsequent session.
- **NEVER batch `CONTEXT.md` updates to the end of a session** — terms resolved mid-session that aren't captured immediately are paraphrased from memory, introducing subtle semantic drift; capture each term the moment it is agreed upon.
- **NEVER reference `CONTEXT.md` as a bare filename in process steps** — in bare-repo+worktree setups two sessions write to different paths; use `$(git rev-parse --show-toplevel)/CONTEXT.md` when the exact path matters.

---

_Adapted from [mattpocock/skills](https://github.com/mattpocock/skills) @ 2ab9580 (MIT). Consolidates the previous `domain-model` and `ubiquitous-language` skills into one._
