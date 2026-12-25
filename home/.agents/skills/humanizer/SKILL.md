---
name: humanizer
version: 2.1.1
description: "Remove signs of AI-generated writing while preserving meaning and voice. Use when editing text to sound natural and human-written; catches promotional language, inflated symbolism, vague attribution, superficial -ing analysis, em-dash overuse, rule-of-three phrasing, AI vocabulary, and excessive conjunctive transitions. Do NOT use for code or precise formal technical or legal documentation. Also catches rule-of-three phrasing, AI vocabulary, negative parallelisms, and excessive conjunctive phrases. Preserve deliberate author voice."
allowed-tools:
  - Read
  - Write
  - Edit
  - Grep
  - Glob
  - AskUserQuestion
---

# Humanizer: Remove AI Writing Patterns

## Load Pattern References First

| Text contains... | Load |
|---|---|
| Inflated significance, notability, promotional language, vague attributions, -ing phrases, "Challenges" sections | **MANDATORY — read `references/content-patterns.md`** (Patterns 1–6) |
| AI vocabulary words, copula avoidance, negative parallelisms, rule of three, synonym cycling, em dashes, boldface, lists, title case, emojis, curly quotes | **MANDATORY — read `references/language-style-patterns.md`** (Patterns 7–18) |
| Chatbot artifacts, hedging, knowledge-cutoff disclaimers, sycophancy, filler phrases, generic conclusions | **MANDATORY — read `references/communication-filler-patterns.md`** (Patterns 19–24) |

> **Do NOT load** all three files for short edits. Load only the category matching the patterns you've spotted.

---

## Avoiding Soulless Writing

Removing AI patterns is half the job. Sterile, voiceless writing is just as obvious. Add voice by: having opinions, varying sentence rhythm (short. then longer ones that take their time), acknowledging complexity and mixed feelings, using "I" when honest, letting some mess in, being specific about feelings rather than vague.

---

## Process

1. Identify AI patterns (load the relevant reference file above)
2. Rewrite problematic sections — replace AI-isms with natural alternatives
3. Preserve meaning and match the intended register (formal, casual, technical)
4. Verify: sounds natural read aloud, uses specific details, varies sentence structure

---

## NEVER

- **NEVER use `serves as / stands as / marks / represents [a]`** — use `is/are`; copula substitutes signal avoidance of the simplest correct word (Pattern 8)
- **NEVER keep -ing participial phrases added for fake depth** (`highlighting, underscoring, showcasing, reflecting, symbolizing`) — delete entirely; rewriting preserves the structural tell (Pattern 3)
- **NEVER use inflated-significance vocabulary** (`testament, pivotal, underscores, vibrant, tapestry, evolving landscape, enduring`) — replace with specific concrete facts (Patterns 1/7)
- **NEVER use the em dash (—) or any character from the banned table (13b)** — the em dash is the single most reliable AI writing tell; humanized output must return 0 on `grep -c "—"`
- **NEVER use negative parallelisms** (`Not only...but...`, `It's not just..., it's...`) — cut to the direct claim (Pattern 9)
- **NEVER strip vocabulary from formal technical or legal text without checking register** — confirm intended audience before rewriting; some precise vocabulary is intentional
- **NEVER leave chatbot collaborative artifacts in prose** (`I hope this helps`, `Certainly!`, `Would you like me to expand`) — delete entirely, do not rephrase (Pattern 19)

---

*Based on [Wikipedia:Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing), maintained by WikiProject AI Cleanup.*
