---
name: design-an-interface
description: "Generate multiple radically different interface designs for a module with parallel subagents. Use when designing an API or module interface, comparing designs, or exploring API shapes. Do NOT use for reviewing or critiquing an existing interface; use self-review or grill-me. Triggers include design it twice, interface design, compare designs, module interface, explore API shapes, and design this module."
---

# Design an Interface

Based on "Design It Twice" from "A Philosophy of Software Design": your first idea is unlikely to be the best. Generate multiple radically different designs, then compare.

## Workflow

### Before Designing, Ask Yourself

- **What is the primary constraint tension for this module?** (simplicity vs flexibility? typesafety vs ergonomics? static vs dynamic?) Name it explicitly — this tension is what forces genuine divergence between designs. Without naming it, sub-agents produce style variations on the same shape.
- **Am I clear on what callers need vs what the internals do?** A good interface hides maximum complexity. If you can't state what the interface conceals, the design requirements aren't clear yet.
- **How will I know the exploration is done?** You need at least 2 structurally distinct designs (different primary shape — not just naming variations) to make comparison meaningful.

Once you've named the constraint tension, proceed to Step 2 using it to assign divergent constraints.

### 2. Generate Designs (Parallel Sub-Agents)

Spawn 3+ sub-agents simultaneously using Task tool. Each must produce a **radically different** approach.

```
Prompt template for each sub-agent:

Design an interface for: [module description]

Requirements: [gathered requirements]

Constraints for this design: [assign a different constraint to each agent]
- Agent 1: "Minimize method count - aim for 1-3 methods max"
- Agent 2: "Maximize flexibility - support many use cases"
- Agent 3: "Optimize for the most common case"
- Agent 4: "Take inspiration from [specific paradigm/library]"

Output format:
1. Interface signature (types/methods)
2. Usage example (how caller uses it)
3. What this design hides internally
4. Trade-offs of this approach
```

### 2b. Divergence Gate (before presenting)

Before presenting designs to the user, verify structural divergence:

- Do any two designs share the same **primary structural shape** (both builders, both fluent chains, both flat function sets, both method-heavy structs)?
- If yes: the more derivative design is not a real alternative. **Discard it and re-spawn** that agent with a harder constraint: `"design this as a state machine with no methods"`, `"design this as a Unix pipe with no shared state"`, `"use only one exported function"`. Re-run until shapes are genuinely distinct.
- If all designs are structurally distinct: proceed.

### 3. Present Designs

Show each design with:

1. **Interface signature** - types, methods, params
2. **Usage examples** - how callers actually use it in practice
3. **What it hides** - complexity kept internal

Present designs sequentially so user can absorb each approach before comparison.

### 4. Compare Designs

After showing all designs, compare them on:

- **Interface simplicity**: fewer methods, simpler params
- **General-purpose vs specialized**: flexibility vs focus
- **Implementation efficiency**: does shape allow efficient internals?
- **Depth**: small interface hiding significant complexity (good) vs large interface with thin implementation (bad)
- **Ease of correct use** vs **ease of misuse**

Discuss trade-offs in prose, not tables. Highlight where designs diverge most.

### 5. Synthesize

Often the best design combines insights from multiple options. Ask:

- "Which design best fits your primary use case?"
- "Any elements from other designs worth incorporating?"

## Evaluation Criteria

From "A Philosophy of Software Design":

**Interface simplicity**: Fewer methods, simpler params = easier to learn and use correctly.

**General-purpose**: Can handle future use cases without changes. But beware over-generalization.

**Implementation efficiency**: Does interface shape allow efficient implementation? Or force awkward internals?

**Depth**: Small interface hiding significant complexity = deep module (good). Large interface with thin implementation = shallow module (avoid).

## Go-Specific Guidance

When designing Go interfaces, keep these idioms in mind:

- **Consumer-defined**: define interfaces where they are used, not where they are implemented
- **Private by default**: unexported interfaces are implementation details of the consumer
- **Small interfaces**: prefer 1-3 method interfaces; compose larger behaviors from small ones
- **`-er` suffix**: name interfaces after behavior (`Reader`, `Storer`, `Notifier`)
- **Accept interfaces, return concretes**: functions should take interfaces and return struct types

-> Use `grill-me` skill to stress-test the chosen design before implementing.

## NEVER

- **NEVER assign the same constraint to two sub-agents** — identical or overlapping constraints produce designs that differ only in style, not structure; if two agents both receive "minimize method count", you get two minimal interfaces instead of genuine alternatives; the constraint is what forces the structural divergence, so each agent must receive a mutually exclusive one
- **NEVER let comparison proceed without first checking structural divergence** — if two designs share the same primary shape (both builders, both fluent chains, both flat function sets), the more derivative design is not a real alternative; discard it and re-spawn that agent with a harder constraint ("design this as a state machine with no methods", "design this as a Unix pipe with no shared state") before comparing
- **NEVER evaluate designs based on implementation effort** — implementation difficulty is an internal quality; API quality is external; the hardest interface to implement is often the cleanest to use; filtering out a design because it "seems hard to build" consistently eliminates the best option
- **NEVER skip the comparison phase** — the value of parallel exploration lives entirely in the contrast; without structured comparison the agent defaults to picking the first reasonable option, making the parallel generation wasted work
- **NEVER implement during this skill** — design and implementation are separate decisions; beginning to think about internals while evaluating interface shapes biases the selection toward the interface that happens to match the first implementation idea, not the interface that is cleanest for callers
