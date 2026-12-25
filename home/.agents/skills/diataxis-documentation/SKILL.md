---
name: diataxis-documentation
description: "Write or improve user documentation with the Diataxis framework: tutorials, how-to guides, reference, and explanation. Use for READMEs, AGENTS.md, ADRs, SKILL.md files, and unclear or mixed-purpose project docs. Triggers include write docs, document this, improve docs, and Diataxis. Do NOT use for inline comments, docstrings, or changelogs. It selects the right documentation type and keeps learning, task, reference, and explanation content distinct."
companions:
  - humanizer
  - mermaid-diagrams
---

# Diataxis Documentation Skill

Write high-quality, user-focused documentation by identifying the correct documentation type and applying Diataxis framework principles.

## When to Use This Skill

- Creating new documentation (READMEs, ADRs, skill docs, project guides)
- Improving existing documentation that feels unclear or unfocused
- Organizing documentation for a project or codebase
- Writing tutorials, how-to guides, reference material, or explanations
- Unsure which type of documentation is needed
- Documentation tries to serve multiple purposes and does all poorly

## The Diataxis Framework

Diataxis organizes documentation along two dimensions:

**User Context:**
- **Study** (Skill Acquisition): User is learning
- **Work** (Skill Application): User is doing

**Content Nature:**
- **Action** (Practical Steps): How to do things
- **Cognition** (Theoretical Knowledge): Understanding concepts

This creates four distinct documentation types:

```
                Study          |          Work
           (Learning)          |         (Doing)
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━━━━━━━━
                                |
    TUTORIALS                   |    HOW-TO GUIDES
    Learning-oriented           |    Goal-oriented
    Guided lessons              |    Practical directions
    "Learn by doing"            |    "Achieve a goal"
                                |
Action ━━━━━━━━━━━━━━━━━━━━━━━━┼━━━━━━━━━━━━━━━━━━━━━━━━━━ Action
                                |
    EXPLANATION                 |    REFERENCE
    Understanding-oriented      |    Information-oriented
    Background & context        |    Technical description
    "Why & how it works"        |    "Facts about machinery"
                                |
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━━━━━━━━
Cognition                       |                    Cognition
```

## How to Use This Skill

### 1. Identify the Documentation Type Needed

**Ask two questions:**
1. **Action or Cognition?** Does the reader need to DO something or UNDERSTAND something?
2. **Study or Work?** Is the reader learning something new or applying existing knowledge?

**Decision Tree:**
- Action + Study = **Tutorial** (learning by doing)
- Action + Work = **How-to Guide** (solving a problem)
- Cognition + Work = **Reference** (looking up facts)
- Cognition + Study = **Explanation** (understanding concepts)

### 2. Load the Appropriate Reference File

Based on the documentation type identified, load the relevant reference:

**For Tutorials:** Load [Tutorials Reference](./references/tutorials.md)
- Guide a learner through a complete, practical lesson
- Teach basic skills through hands-on experience
- Create a "first steps" experience

**For How-to Guides:** Load [How-to Guides Reference](./references/how-to-guides.md)
- Step-by-step instructions to achieve a specific goal
- Solve a particular real-world problem
- Address a "How do I..." question

**For Reference Documentation:** Load [Reference Documentation](./references/reference.md)
- Document APIs, functions, configuration options
- Provide accurate technical descriptions
- Create lookup material for factual information

**For Explanations:** Load [Explanations Reference](./references/explanation.md)
- Explain concepts, design decisions, architectural choices
- Provide background and context
- Answer "why" questions

**For Framework Overview:** Load [Framework Overview](./references/framework-overview.md)
- Detailed understanding of Diataxis principles
- Guidance on maintaining distinctness between types
- The iterative improvement workflow

### 3. Follow the Iterative Improvement Process

1. **Choose**: Select a small piece of documentation
2. **Assess**: What user need does it serve? How well? Right type? Right style?
3. **Decide**: One specific improvement aligned with Diataxis
4. **Do**: Complete that single improvement

Focus on small, immediate improvements rather than large restructuring.

## Mapping to Common Doc Artifacts

| Artifact | Primary Type | Notes |
|----------|-------------|-------|
| SKILL.md | **Reference** + How-to | Describe what it does, when to use it |
| AGENTS.md | **Reference** | Facts about project structure for agents |
| ADR | **Explanation** | Why we decided X, trade-offs explored |
| README | **Tutorial** or **Reference** | Getting started = tutorial; API docs = reference |
| Workflow docs (`docs/`) | **How-to Guide** | "How to do X" for practitioners |
| Architecture docs | **Explanation** | Context, decisions, connections |
| CHANGELOG | **Reference** | Facts about what changed |
| Setup scripts comments | **Reference** | What this does, not why |

## Key Principles

### Maintain Distinctness
- Each type has one purpose — don't blur them
- Tutorials teach through doing, not explaining
- How-to guides solve problems, not teach concepts
- Reference describes facts, not guide through tasks
- Explanations provide context, not instructions

### Link Between Types
- Tutorials → link to explanations for deeper understanding
- How-to guides → reference relevant reference material
- Keep each focused; use links for cross-cutting needs

### Organic Structure
- Don't create empty documentation structures upfront
- Let structure emerge from content improvements
- Create types only when content demands it

## Quick Documentation Type Selector

**User says "How do I..."**
→ If learning: Tutorial | If working: How-to Guide

**User needs facts about something**
→ Reference

**User asks "Why..." or "What is..."**
→ Explanation

**Creating first-time user content**
→ Tutorial

## Complementary Skills

After using diataxis to structure your documentation correctly:
- Use **humanizer** to remove AI-writing patterns from the prose
- Use **edit-article** for prose quality, clarity, and tightening
- Use **write-a-skill** when the doc artifact is specifically a SKILL.md

---

## NEVER

- **NEVER mix documentation types in one artifact** — a doc that teaches AND references AND explains serves none of those purposes; readers in learning mode and reference mode have incompatible needs, so the mixed doc does all types poorly and the correct Diataxis routing becomes impossible
- **NEVER write explanatory prose in a tutorial** — tutorials teach through doing, not understanding; the impulse to explain why something works mid-tutorial kills the learning-by-doing experience; move all explanatory context to an Explanation doc and link to it
- **NEVER include procedural steps in a Reference page** — reference material is consulted by experts who want facts, not guidance; if steps are creeping in, they belong in a How-to Guide; mixing steps into reference makes the reference unreliable and slower to scan
- **NEVER start a tutorial with theory** — the learner needs to do something in the first 30 seconds; opening with background context, motivation, or conceptual framing loses the reader before the learning begins; start with the first action
- **NEVER create documentation structure before having content** — empty doc-type directories (tutorials/, how-to-guides/, etc.) create maintenance obligation without value; let structure emerge from real content needs rather than anticipating them

---

**Remember:** The goal is to serve user needs effectively. Identify the type first, then write for that type's purpose. One doc, one purpose.
