---
name: writing-great-skills
description: Reference for writing and editing skills well — the vocabulary and principles that make a skill predictable. Use when authoring a new skill, editing an existing skill, evaluating a proposed skill design, or resolving a debate about skill structure. Complements `write-a-skill` (workflow for creating skills) and `skill-judge` (evaluation rubric) with the underlying vocabulary — model-invoked vs user-invoked, context load vs cognitive load, information hierarchy, leading words, completion criteria, premature completion, no-ops. Triggers on "how should this skill be structured", "review this skill", "is this skill well-designed", "why is this skill firing too much / too little", "improve skill invocation", "skill vocabulary", "predictability lever". Do NOT use as a workflow — reach for `write-a-skill` when creating from scratch, and `skill-judge` when scoring a skill against a rubric.
disable-model-invocation: true
---

A skill exists to wrangle determinism out of a stochastic system. **Predictability** — the agent taking the same _process_ every run, not producing the same output — is the root virtue; every lever below serves it.

**Bold terms** are defined in [`GLOSSARY.md`](GLOSSARY.md); look them up there for the full meaning.

## Invocation

Two choices, trading different costs:

- A **model-invoked** skill keeps a **description**, so the agent can fire it autonomously _and_ other skills can reach it (you can still type its name too). It contributes to **context load** — the description sits in the window every turn. Mechanics: omit `disable-model-invocation`, and write a model-facing description with rich trigger phrasing ("Use when the user wants…, mentions…").
- A **user-invoked** skill strips the description from the agent's reach: only you, typing its name, can invoke it — and no other skill can. Zero context load, but it spends **cognitive load**: _you_ are the index that must remember it exists. Mechanics: set `disable-model-invocation: true`; the `description` becomes human-facing — a one-line summary, trigger lists stripped.

Pick model-invocation only when the agent must reach the skill on its own without prompting. If it only ever fires when you type its name, drop the description and pay no context load.

**Description quality is the invocation.** For a model-invoked skill, the description's wording — the **leading words** it uses, the trigger phrases it lists — decides whether the agent reaches for the skill at the right moment. Use words the agent (and you) actually use in prompts. Include a "Do NOT use for…" clause when the skill sits close to another one; it prevents both from firing.

## Information Hierarchy

Skill content sits on a ladder ranked by how immediately the agent needs it:

- **Steps** — in-file, primary. The ordered actions the agent performs. Not every skill has steps: a skill can be all steps, all reference, or both.
- **Reference**, in-file — secondary. Definitions, facts, examples the agent needs while running a step.
- **Reference**, disclosed — behind a **context pointer** (`[TRACKER-PLAN-TASKS.md](TRACKER-PLAN-TASKS.md)`). Loaded on demand.

Push reference down the ladder — out of `SKILL.md` and behind a pointer — so the top stays legible. Don't inline what only one branch needs. But if a pointer fires unreliably on must-have material, sharpen its wording _first_, and only pull it back inline if that fails.

**Sprawl** is a **failure mode** — a skill simply too long, regardless of whether the content is stale or repeated. The cure is the hierarchy: push reference down, split by branch or sequence, keep each path carrying only what it needs.

## Steering

The levers that shape the agent's runtime behaviour toward predictability.

### Leading Words

A compact concept — also called a _Leitwort_ — already living in the model's pretraining, that the agent thinks with while running the skill. Repeated as a token, never as a sentence, it accumulates a distributed definition across the skill and anchors a whole region of behaviour.

Examples: _lesson_, _proximal zone of development_, _fog of war_, _tracer bullets_, _relentless_, _map_, _destination_. A leading word serves predictability twice: in the body it anchors execution (same behaviour every time the concept appears); in the description it anchors invocation (the same word in your prompts links to the skill).

Coining your own works if you define it clearly, but a made-up word recruits no priors — you pay in definition tokens what a pretrained word gives free. Reach for an existing word first.

### Completion Criteria

The condition that tells the agent a unit of work is done. Two properties make it a lever:

- **Clarity**: can the agent tell done from not-done? A vague bound ("understanding reached") lets the agent declare done and slip to the next step — this is **premature completion**, a between-steps failure. Sharp, checkable bars resist it.
- **Demand**: how much the criterion requires. "Every modified model accounted for" forces thorough **legwork** where "produce a change list" does not.

The strongest criteria are both checkable and exhaustive.

### Premature Completion

_Failure mode._ Ending the current step before it is genuinely done, because attention slips to being done rather than to the work. A tug-of-war between visible **post-completion steps** (the pull forward) and the **completion criterion**'s clarity (the resistance). Fix in order:

1. **Sharpen the bound first.** Local and cheap.
2. If the criterion is irreducibly fuzzy _and_ you observe rushing, **hide the later steps** — split the sequence across a real context boundary (a user-invoked hand-off or a subagent dispatch). Hiding only works across a real boundary; an inline model-invoked call leaves the later steps in context and clears nothing.

### Negation

_Failure mode._ Steering by prohibition — "don't do X" — drags the forbidden behaviour into context and makes it _more_ available. _Don't think of an elephant_, and the elephant is all there is. The negation is a weak modifier the strongly-activated concept overruns.

Cure: prompt the **positive**. Describe the target behaviour ("write one-line comments") so the banned one is never spoken. A prohibition earns its place only as a hard guardrail on a behaviour you cannot phrase positively; even then, pair it with the positive target so attention lands on what to do.

## Pruning

- **Single source of truth.** Each meaning lives in exactly one authoritative place. **Duplication** is its violation — costs maintenance, tokens, and inflates prominence (repeating a meaning weights it on the ladder past its real rank).
- **Relevance.** Does the line still bear on what the skill does? A line loses relevance either by never bearing on the task or by going stale. Shorter skills are easier to keep relevant.
- **Sediment.** _Failure mode._ Layers of old content that settle in a skill and are never cleared, because adding feels safe and removing feels risky. The default fate of any skill without a pruning discipline.
- **No-Op.** _Failure mode._ An instruction that changes nothing because the model already does it by default — you pay load to tell the agent what it would do anyway. The test: does the line change behaviour versus the default? A line can be perfectly relevant and still be a no-op.

## The three golden checks

Before shipping a skill, ask:

1. **Would the agent reach for this at the right moment?** (Description quality.)
2. **When the agent runs this, does it take the same _process_ every time?** (Predictability of the body.)
3. **Is every line earning its place?** (No sprawl, no duplication, no sediment, no no-ops.)

If all three pass, the skill is doing its job.

---

_Adapted from [mattpocock/skills](https://github.com/mattpocock/skills) @ 2ab9580 (MIT). See `GLOSSARY.md` for the full domain model behind these terms._
