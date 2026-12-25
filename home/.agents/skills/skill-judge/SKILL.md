---
name: skill-judge
description: >
  Evaluate Agent Skill design quality against official specifications and best practices. Use when:
  reviewing or auditing a SKILL.md file, scoring skill quality, asking "is this a good skill?",
  improving skill design, or checking if a skill follows patterns. Triggers on: SKILL.md, skill
  review, skill audit, skill score, knowledge delta, skill judge, evaluate skill, improve skill, fix
  skill, rewrite skill. Do NOT use for general code review, bug hunting, security audits, or
  reviewing code that is not a SKILL.md — this evaluates Skill design quality, not code quality.
disable-model-invocation: true
---

# Skill Judge

Evaluate Agent Skills against official specifications and patterns derived from 17+ official
examples. 12 failure patterns codified.

---

## Core Philosophy

> **Good Skill = Expert-only Knowledge − What the LLM Already Knows**

Redundant content wastes context that is shared across system prompts, conversation history, and
other Skills. Categorize every section as **[E] Expert** (keep), **[A] Activation** (keep if brief),
or **[R] Redundant** (delete). Target: >70% Expert, <20% Activation, <10% Redundant.

---

## Evaluation Dimensions (120 points total)

Detail on each dimension's red flags, examples, and anti-pattern tests is in
[`references/dimensions.md`](references/dimensions.md) — loaded conditionally at Step 3.

### D1: Knowledge Delta (20 points) — THE CORE DIMENSION

| Score | Criteria                                                             |
| ----- | -------------------------------------------------------------------- |
| 0-5   | Explains basics the LLM knows (what is X, standard library tutorials) |
| 6-10  | Mixed: some expert knowledge diluted by obvious content              |
| 11-15 | Mostly expert knowledge with minimal redundancy                      |
| 16-20 | Pure knowledge delta — every paragraph earns its tokens              |

### D2: Mindset + Appropriate Procedures (15 points)

| Score | Criteria                                                                   |
| ----- | -------------------------------------------------------------------------- |
| 0-3   | Only generic procedures the LLM already knows                              |
| 4-7   | Has domain procedures but lacks thinking frameworks                        |
| 8-11  | Good balance: thinking patterns + domain-specific workflows                |
| 12-15 | Expert-level: shapes thinking AND provides procedures the LLM wouldn't know |

**User input pattern**: When a skill needs to collect choices from the user, it should direct the
agent to use `ask_user` with selectable options rather than asking in freeform prose. Freeform
questions produce inconsistent answers and require the agent to parse intent; `ask_user` gives
the user a structured TUI and delivers a clean value. Deduct 2-3 points from D2 when a skill solicits
choices via prose ("ask the user what X they want") without specifying `ask_user`.

### D3: Anti-Pattern Quality (15 points)

| Score | Criteria                                                               |
| ----- | ---------------------------------------------------------------------- |
| 0-3   | No anti-patterns mentioned                                             |
| 4-7   | Generic warnings ("avoid errors", "be careful", "consider edge cases") |
| 8-11  | Specific NEVER list with some reasoning                                |
| 12-15 | Expert-grade anti-patterns with WHY — things only experience teaches   |

### D4: Specification Compliance — Especially Description (15 points)

| Score | Criteria                                                                 |
| ----- | ------------------------------------------------------------------------ |
| 0-5   | Missing frontmatter or invalid format                                    |
| 6-10  | Has frontmatter but description is vague or incomplete                   |
| 11-13 | Valid frontmatter, description has WHAT but weak on WHEN                 |
| 14-15 | Perfect: comprehensive description with WHAT, WHEN, and trigger keywords |

### D5: Progressive Disclosure (15 points)

| Score | Criteria                                                             |
| ----- | -------------------------------------------------------------------- |
| 0-5   | Everything dumped in SKILL.md (>500 lines, no structure)             |
| 6-10  | Has references but unclear when to load them                         |
| 11-13 | Good layering with MANDATORY triggers present                        |
| 14-15 | Perfect: decision trees + explicit triggers + "Do NOT Load" guidance |

### D6: Freedom Calibration (15 points)

| Score | Criteria                                                                      |
| ----- | ----------------------------------------------------------------------------- |
| 0-5   | Severely mismatched (rigid scripts for creative tasks, vague for fragile ops) |
| 6-10  | Partially appropriate, some mismatches                                        |
| 11-13 | Good calibration for most scenarios                                           |
| 14-15 | Perfect freedom calibration throughout                                        |

### D7: Pattern Recognition (10 points)

| Pattern    | ~Lines | When to Use                            |
| ---------- | ------ | -------------------------------------- |
| Mindset    | ~50    | Creative tasks requiring taste         |
| Navigation | ~30    | Multiple distinct scenarios            |
| Philosophy | ~150   | Art/creation requiring originality     |
| Process    | ~200   | Complex multi-step projects            |
| Tool       | ~300   | Precise operations on specific formats |

| Score | Criteria                                                |
| ----- | ------------------------------------------------------- |
| 0-3   | No recognizable pattern, chaotic structure              |
| 4-6   | Partially follows a pattern with significant deviations |
| 7-8   | Clear pattern with minor deviations                     |
| 9-10  | Masterful application of appropriate pattern            |

**Pattern tie-breaking**: When a Skill sits between two patterns, ask:

- Tool vs Process: Does it center on a decision tree with format constraints (→ Tool) or a workflow
  with checkpoints and phase gates (→ Process)?
- Mindset vs Philosophy: Is the goal taste/judgment (→ Mindset) or originality and craft quality (→
  Philosophy)?
- Any pattern vs Navigation: Does it contain multiple distinct sub-scenarios that each need their
  own guidance file (→ Navigation)?

### D8: Practical Usability (15 points)

| Score | Criteria                                                       |
| ----- | -------------------------------------------------------------- |
| 0-5   | Confusing, incomplete, contradictory, or untested guidance     |
| 6-10  | Usable but with noticeable gaps                                |
| 11-13 | Clear guidance for common cases                                |
| 14-15 | Comprehensive coverage including edge cases and error handling |

**When evaluating an unfamiliar domain**: weight D4, D5, D7, and D8 heavily — these are
domain-agnostic. Flag D1, D2, and D3 as "domain expertise required" and note the limitation in your
report rather than guessing.

---

## NEVER Do When Evaluating

- **NEVER** give high scores because it looks professional — LLMs are trained to produce polished
  output, so surface quality is a systematically misleading signal
- **NEVER** ignore token waste — every redundant paragraph competes with user input and system
  prompts for the same fixed context window
- **NEVER** let length impress you — a 43-line Skill can outperform a 500-line Skill because density
  of expert knowledge matters more than volume
- **NEVER** skip mentally testing the decision trees — a tree that leads to the wrong choice is
  worse than no tree, because it creates false confidence
- **NEVER** forgive explaining basics with "but it provides helpful context" — the LLM already has
  that context; restating it wastes tokens and dilutes the expert signal
- **NEVER** overlook missing anti-patterns — their absence means the Skill omits half of expert
  knowledge (knowing what NOT to do)
- **NEVER** assume all procedures are valuable — generic file ops and standard patterns the LLM
  already knows add weight without adding knowledge (see Pattern 4: The Checkbox Procedure)
- **NEVER** undervalue the description field — a Skill with great content but poor description is
  never activated and therefore completely useless (see Pattern 6: The Invisible Skill)
- **NEVER** put "when to use" info only in the body — the Agent decides whether to load the Skill
  based on the description alone; body content is invisible at that decision point (see Pattern 7:
  The Wrong Location)
- **NEVER** overlook freeform user-input instructions — when a Skill tells the agent to "ask the
  user what X they want" without specifying `ask_user`, it produces inconsistent answers and poor
  UX; Skills should direct the agent to use `ask_user` with selectable options whenever the
  valid answer set is known
- **NEVER** score D5 above 10 because `references/` exists — orphan references (Pattern 3) are worse
  than no references because they create false confidence; verify each file has an explicit
  MANDATORY trigger before awarding points above 10

---

## When Blocked

| Blocker                                            | Recovery                                                                         |
| -------------------------------------------------- | -------------------------------------------------------------------------------- |
| File is not named `SKILL.md` (e.g. `skill.md`)     | Flag immediately — agents only load `SKILL.md` (exact case); score D4 at 0       |
| SKILL.md has no frontmatter                        | Score D4 at 0, note "invalid format", evaluate remaining dimensions              |
| SKILL.md is empty or missing                       | Cannot evaluate — ask user to provide the file                                   |
| Skill spans multiple files (commands/, sub-skills) | Evaluate SKILL.md as the entry point; score sub-files under D5                   |
| Domain is completely unfamiliar                    | Cap D1/D2/D3 at 10, flag "domain expertise required" in each                     |
| No `references/` directory                         | Score D5 on SKILL.md structure alone — not every skill needs references          |

---

## Evaluation Protocol

Before starting, orient your mindset:

- **What is the single most expensive mistake an evaluator could make here?** Inflating scores
  because the output looks polished — LLMs are trained to produce professional-looking content, so
  surface quality is a systematically misleading signal. Hold this thought through every step.
- **Do I know this domain well enough to judge knowledge delta?** If not, flag D1/D2/D3 as "domain
  expertise required" and weight D4/D5/D7/D8 more heavily.
- **What pattern does this Skill appear to be targeting?** Identify it before scoring so you can
  hold it against the right standard.
- **What would an expert in this domain already know?** This sets your baseline for D1.

### Step 1: First Pass — Knowledge Delta Scan

**Do NOT load** any reference files during this step.

For each section, ask: "If this section were deleted entirely, would the agent produce a worse
result?" If no → mark it [R]. Then read the whole file and classify:

Mark each section as:

- **[E] Expert**: The LLM genuinely doesn't know this — value-add
- **[A] Activation**: The LLM knows but brief reminder is useful — acceptable
- **[R] Redundant**: The LLM definitely knows this — should be deleted

Calculate rough ratio: E:A:R

- Good Skill: >70% Expert, <20% Activation, <10% Redundant
- Mediocre Skill: 40-70% Expert, high Activation
- Bad Skill: <40% Expert, high Redundant

### Step 2: Structure Analysis

**Do NOT load** `references/dimensions.md`, `references/failure-patterns.md`, or
`references/quick-reference.md` during this step.

If SKILL.md is near 300 lines, ask: "Which sections are activation-weight that could move to
`references/` without breaking the step-by-step flow?" Note them before scoring.

```text
[ ] Check frontmatter validity
[ ] Count total lines in SKILL.md
[ ] List all reference files and their sizes
[ ] Identify which pattern the Skill follows
[ ] Check for loading triggers (if references exist)
```

### Step 3: Score Each Dimension

**MANDATORY**: Before scoring, read
[`references/failure-patterns.md`](references/failure-patterns.md) in full — it contains the 12
failure patterns to check against each dimension.

If any dimension score falls below 12, or the domain is unfamiliar: **MANDATORY**: read
[`references/dimensions.md`](references/dimensions.md) for that dimension's failure mode examples
before finalizing the score.

**Do NOT load** `references/quick-reference.md` at this stage.

For each of the 8 dimensions:

1. Before assigning a score, ask: "Would removing this section make the Skill meaningfully worse? If
   no, it's redundant — regardless of how polished it looks."
2. Find specific evidence (quote relevant lines)
3. Assign score with one-line justification
4. Note specific improvements if score < max

### Step 4: Calculate Total & Grade

```text
Total = D1 + D2 + D3 + D4 + D5 + D6 + D7 + D8
Max = 120 points
```

**Grade Scale**:

| Grade | Score   | Meaning                                   |
| ----- | ------- | ----------------------------------------- |
| A     | 108-120 | Excellent — production-ready expert Skill |
| B     | 96-107  | Good — minor improvements needed          |
| C     | 84-95   | Adequate — clear improvement path         |
| D     | 72-83   | Below Average — significant issues        |
| F     | <72     | Poor — needs fundamental redesign         |

### Step 5: Generate Report

**MANDATORY**: Load [`references/quick-reference.md`](references/quick-reference.md). It contains
the evaluation checklist and the full report template. Write the report using that template — do not
wrap it in a code fence.

### Step 6: Re-evaluation (iterative loop)

If the user applies improvements and asks to re-evaluate, **before running Steps 1–5 again, ask
yourself:**

- **Did the total score change by ≤2 points in the last cycle?** If yes — say "Score is stable —
  remaining improvements are polish, not structure" and stop unless the user explicitly asks for
  another pass. Do not manufacture improvements to justify a re-run.
- **Is this the third or later re-evaluation cycle?** If yes — the law of diminishing returns
  applies. Flag it: "This is iteration N — further cycles are unlikely to move the grade. Confirm
  you want to continue."
- **Which dimensions actually changed in the updated SKILL.md?** Re-read only those sections.
  Unchanged sections do not need re-scoring — re-scoring them risks phantom drift from evaluation
  variance, not real quality change.
- **Did one dimension improve while another regressed?** If yes — report the trade-off explicitly
  before computing the net total. A net-positive score does not excuse a regression; the user
  should decide whether the trade-off is acceptable.

Then run Steps 1–5 scoped to changed dimensions. Update the verdict to reflect net direction:
"improved from B→A" or "D2 regressed due to X".

Do not re-read reference files that were already loaded in this session unless the Skill structure
changed significantly.
