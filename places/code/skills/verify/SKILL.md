---
name: verify
description: "Independently verify finished work: freeze the criteria, gather evidence, and run four blind reviewers in parallel. Use for verify this, are we done, review the work, /verify, /freeze. Not during implementation (proof-of-work)."
---

# Verify: Independent Work Verification

The verification system separates the doer from the checker. The implementing agent
cannot grade its own work — a structural limitation, not a bug.

## Execution Flow

1. **Freeze** criteria if not already frozen: `plan_tasks({ action: "freeze" })`
2. **Gather** criteria: `plan_tasks({ action: "status" })` or `plan_tasks({ action: "get", taskId: "..." })`
3. **Gather** diff: `git diff --stat HEAD~5..HEAD`
4. **Build prompts** for each reviewer from criteria + diff + their focus area
5. **Execute** all 4 as a single foreground parallel group:

```
subagent({
  tasks: [
    { agent: "completeness-reviewer", task: "<prompt>" },
    { agent: "correctness-reviewer", task: "<prompt>" },
    { agent: "quality-reviewer", task: "<prompt>" },
    { agent: "safety-reviewer", task: "<prompt>" }
  ],
  context: "fresh"
})
```

6. **Synthesize** — map verdicts to failure recovery table, report unified result

In Pi Roam those four agents don't exist. Spawn four subagents with `pi__subagents__tools__spawn` in one
script, each with `once: true`, and put its focus from the table below in its `task`.

This is ONE atomic foreground run. Blocks until ALL complete. Interrupt kills all.

## The 4 Reviewers

| Agent | Focus |
|-------|-------|
| `completeness-reviewer` | All acceptance criteria addressed. Missing features, incomplete migrations, untested paths. |
| `correctness-reviewer` | Tests meaningful, exercise the change. False-green tests, mocked-away logic, assertions that pass without the feature. |
| `quality-reviewer` | Patterns, codebase fit. Naming, abstractions, error handling, consistency with existing repo conventions. |
| `safety-reviewer` | Blast radius, regressions. Breaking changes, unsafe defaults, missing backwards compat, performance. |

Each gets **fresh context** — never saw the implementation session.

## Building Reviewer Prompts

Each prompt must include:
1. The frozen criteria (numbered list)
2. The git diff
3. The reviewer's focus area
4. Adversarial framing: "Assume broken until proven correct"
5. Output format: PASS / FAIL / PARTIAL with file:line references

**Why adversarial framing matters**: Asking "is this correct?" produces confirmation. Asking "find where this breaks" produces investigation. Frame each reviewer as a skeptic:
- Completeness: "Find what's missing"
- Correctness: "Find tests that pass even without the implementation"
- Quality: "Find where this diverges from repo patterns"
- Safety: "Find what breaks downstream"

## Real, but leave it

A reviewer looks for what breaks the criteria, not for every input that could. A finding outside the criteria names who
hits it in real use, what breaks for them and roughly how many lines the fix adds. Without a person who hits it, or when
the fix adds more complexity than the problem costs, its result is LEAVE: list it in one line, don't fix it, and don't
count it as a FAIL. Data loss, security and anything that can't be undone are never LEAVE.

## Locked rubric protocol

Every reviewer receives a **frozen JSON rubric** — not free-form prose — and returns a per-criterion checklist. Free-form review is not review; it is opinion.

Rubric shape passed to each reviewer:

```json
{
  "criteria": [
    { "id": "AC-1", "text": "...", "evidence_type": "test|screenshot|log|file|manual", "counter_metric": "..." },
    ...
  ],
  "focus": "completeness|correctness|quality|safety",
  "required_output": {
    "per_criterion": ["verdict: PASS|FAIL|PARTIAL", "evidence: file:line reference", "quote: exact text from evidence"],
    "final_verdict": "PASS|FAIL|PARTIAL",
    "unaddressed_criteria": ["list of AC ids with no evidence found"]
  }
}
```

Rule: **no criterion may receive a verdict without a file:line reference and a direct quote from the evidence.** "Looks correct" is not a verdict; it is a hunch.

## Cross-family judge

The reviewer's model family must differ from the builder's. Same-family judges systematically favor the builder's output — a bias measured in every published LLM-judge study since 2024.

- If the builder ran on Anthropic → route reviewers to OpenAI / Gemini / Qwen (or vice versa)
- If your default is a single family → force at least one reviewer to a different family via explicit model override
- Record the builder model and each reviewer model in the verification receipt

Calibration note: for any dimension used repeatedly (e.g., "correctness" across a whole plan), sample 10-20 verdicts against a human-graded set and check inter-rater agreement. **Cohen's κ ≥ 0.6** is the minimum acceptable ceiling; below that the rubric is too vague and must be tightened, not the model swapped.

## Evidence-anchored scoring

Every reviewer verdict must quote the evidence. The output schema forces this — free-form prose is rejected at synthesis time.

For each criterion the reviewer returns:

```
criterion: AC-3
verdict: PASS
evidence_file: internal/store/task.go:142
evidence_quote: "return ErrFrozen if graph.frozen && !opts.AllowFrozenEdit"
reasoning: quote demonstrates the frozen-write guard the AC requires.
```

Synthesis rejects any verdict where `evidence_file` or `evidence_quote` is empty. This closes the "reviewer hallucinated agreement" loophole — the reviewer cannot claim PASS without pointing to a line that carries the claim.

The five reviewer biases to watch for when synthesizing:

1. **Position bias** — first criterion often gets more scrutiny than last; randomize criterion order per reviewer
2. **Verbosity bias** — longer answers score higher regardless of content; enforce structured output
3. **Self-preference** — models rate their own family higher; cross-family required
4. **Format bias** — well-formatted wrong answers beat rough right answers; strip formatting before comparing verdicts
5. **Calibration drift** — the same reviewer scores harder on Monday than Friday of a long run; re-anchor against the rubric each session

## NEVER

- **NEVER verify without frozen criteria** — without an immutable contract, reviewers produce vague "looks good" that proves nothing
- **NEVER re-freeze to weaken criteria after a FAIL** — fix the work, not the contract. This is the #1 temptation.
- **NEVER verify subtasks individually** — verify at feature/plan level. 4x reviewer cost per subtask is waste.
- **NEVER ignore contradictions** — Completeness PASS + Correctness FAIL = gap between "addressed" and "works". Always investigate.
- **NEVER re-verify unchanged code** — same input, same output. Fix first.
- **NEVER use async** — foreground parallel is the entire point. It blocks, interrupts cleanly, completes atomically. Async spawns individual notifications that wake you prematurely.
- **NEVER let vague FAILs drive fixes** — "might have issues" is not actionable. Demand file:line references or failing inputs. Investigate vague FAILs before acting.

## Failure Recovery

| Verdict pattern | Action |
|----------------|--------|
| All PASS | Done. Ship it. |
| Completeness FAIL | Implement the missing criterion |
| Correctness FAIL | Fix tests to exercise the actual change |
| Quality FAIL | Refactor without changing behavior |
| Safety FAIL | Add safety nets (rollback, feature flag) |
| Multiple FAIL | Re-read criteria cold, find root cause before fixing |
| LEAVE | List it for the user; no fix and no new round |
| Contradictions | DON'T unfreeze — investigate which reviewer is wrong |

After 2 failed re-verifications on the same criterion → escalate to user.

## Negation Blindness

LLMs systematically underweight negation. Criteria framed as "must NOT do X" are the weakest enforcement point for reviewers. When reviewing verdicts:
- A PASS on a negation criterion is the least reliable signal
- Verify negation-PASes manually when stakes are high
- Better criteria use positive assertions: "Query uses index scan" vs "Must NOT seq scan"
