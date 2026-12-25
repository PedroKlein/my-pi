---
name: mermaid-diagrams
description: "Create Mermaid text diagrams for software: flowcharts, sequence and class diagrams, ERDs, C4 architecture, state diagrams, git graphs, gantt charts, and user or application flows. Use for Mermaid, diagram, visualize, UML, map out, show the flow, architecture diagram, database schema, or C4. Do NOT use for PNG, SVG, or other rendered image exports. Covers class and sequence diagrams, flowcharts, entity relationships, state machines, user journeys, database schemas, code execution, git graphs, pie charts, and gantt charts."
---

# Mermaid Diagramming

## Before Choosing a Diagram Type

Route with these questions in order — stop at the first definitive answer:

1. **Is the relationship temporal — ordered over time?** → Yes → **Sequence diagram**
2. **Does each node have a clear owner or identity (service, actor, class)?** → Yes → **Class diagram or C4** (code-level vs system-level)
3. **Does cardinality between entities govern the data model (foreign keys, one-to-many)?** → Yes → **ERD** not class diagram
4. **Is there a decision tree or process flow with no actor ownership?** → Yes → **Flowchart**
5. **Is the audience non-technical and the scope system/service level?** → Yes → **C4 context**

Default if none apply: flowchart.

For still-ambiguous requests, consult the Non-Obvious Type Selection table below.

## Diagram Type Routing

Before writing any syntax, identify the user's intent and load **only** the matching reference.

| Intent                                                                  | Type         | Reference                                            |
| ----------------------------------------------------------------------- | ------------ | ---------------------------------------------------- |
| Class structures, domain models, OOP relationships, entity dependencies | Class        | **MANDATORY**: `references/class-diagrams.md`        |
| Message flows, API calls, auth sequences, temporal actor interactions   | Sequence     | **MANDATORY**: `references/sequence-diagrams.md`     |
| Processes, algorithms, decision trees, user journeys, pipelines         | Flowchart    | **MANDATORY**: `references/flowcharts.md`            |
| Database schemas, table relationships, relational data modeling         | ERD          | **MANDATORY**: `references/erd-diagrams.md`          |
| System architecture at context / container / component level            | C4           | **MANDATORY**: `references/c4-diagrams.md`           |
| Cloud infrastructure, CI/CD topology, deployment architecture           | Architecture | **MANDATORY**: `references/architecture-diagrams.md` |
| Themes, custom colors, styling, layout configuration                    | (any type)   | **MANDATORY**: `references/advanced-features.md`     |

**Do NOT load** multiple reference files unless the request explicitly spans types. **Do NOT load**
`references/advanced-features.md` unless the user asks about themes, colors, styling, or layout — it
is not needed for standard diagram creation.

## When to Produce Multiple Diagrams

One diagram per concept is the default. Produce two when the request has both a _structure_
dimension and a _behavior_ dimension — never force one diagram type to carry both.

| Situation                                      | Produce these two                                           |
| ---------------------------------------------- | ----------------------------------------------------------- |
| "Document this feature" / "Explain the system" | C4 context (what exists) + sequence diagram (what happens)  |
| "Design this API"                              | Sequence diagram (request flow) + class/ERD (data model)    |
| "Show how the auth system works"               | Sequence (login flow) + class diagram (token/session model) |

**When a request spans all diagram types** (e.g., "document the whole system"):

1. Start with C4 context — establishes boundary and scope before any detail
2. Ask: "Do you want to drill into a specific service interaction (sequence), the data model (ERD),
   or internal structure (C4 component)?"
3. Do not produce all diagrams speculatively — each unsolicited diagram competes with the ones the
   user actually needs

**Stay at one diagram when** the request is scoped to a single dimension: "show the DB schema",
"trace this login flow", "model the User class".

## Non-Obvious Type Selection

When the right type is ambiguous:

| Ambiguous request    | Use this instead | Because                                                  |
| -------------------- | ---------------- | -------------------------------------------------------- |
| "Show how X works"   | Sequence         | X involves named actors exchanging messages              |
| "Show how X works"   | Flowchart        | X is a process or algorithm with no ownership boundaries |
| "Document my system" | C4               | Audience is non-technical; system/service level          |
| "Document my system" | Class diagram    | Audience is engineers; code-level relationships matter   |
| "Model my data"      | ERD              | Relational schema — cardinality and keys are the story   |
| "Model my data"      | Class diagram    | Behavior (methods) must appear alongside structure       |
| "Show the flow"      | Flowchart        | Decision tree or process with no actors                  |
| "Show the flow"      | Sequence         | Two or more actors exchanging messages with timing       |

## NEVER

- **NEVER use `flowchart` to show interactions between services or systems** — flowcharts have no
  concept of actors or message directionality; a sequence diagram with `participant` blocks
  communicates ownership, direction, and timing that flowcharts cannot express; using the wrong type
  produces a diagram that renders but teaches the wrong mental model

- **NEVER put more than ~15 entities in a single ERD** — Mermaid has no pagination or zoom; beyond
  ~15 entities labels overlap and become unreadable; split by bounded context or aggregate root and
  cross-reference with a higher-level diagram

- **NEVER use `classDiagram` when you mean `sequenceDiagram`** — class diagrams show structure (what
  exists and how it relates); sequence diagrams show behavior (what happens and when); the common
  mistake is adding method calls to a class diagram to show a flow, producing a hybrid that
  correctly describes neither structure nor behavior

- **NEVER use `erDiagram` for non-relational or event-driven data models** — ERD cardinality
  notation (`||--o{`) implies foreign-key semantics and set-based relationships; applying it to
  document stores, event streams, or graph databases misleads readers about storage guarantees and
  query patterns

- **NEVER assume Mermaid Live confirms GitHub Enterprise rendering** — Mermaid Live runs a newer
  version than most GHE instances; `architecture-beta` syntax and some C4 extensions render
  correctly in Live but produce a blank diagram in GHE with no error message; validate against the
  actual GHE instance if diagram type is new or experimental; **if a diagram renders blank with no
  error, fall back to `flowchart` or `sequenceDiagram` to isolate whether the issue is syntax or
  version support — these two types have the widest compatibility across all Mermaid versions**

- **NEVER declare sequence diagram participants in a different order than their first appearance in
  messages** — Mermaid renders participants left-to-right in declaration order, not message order;
  if `participant B` is declared before `participant A` but `A` sends the first message, the visual
  flow reads right-to-left and confuses readers; declare participants in the order they first act
