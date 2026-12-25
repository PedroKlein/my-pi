# Method Matrix — Universal 2026 Verification Catalog

The universal reference for verification methods. Per-stack files under `stacks/` specialize this catalog for a language / domain. Nothing here is Pi-specific — this file is used as source for the target-repo templates.

---

## Six core principles

The methodology rests on six principles. Every method below serves at least one; every gate scaffolded into a target repo must be justifiable by at least one.

1. **Agent-as-claim, not agent-as-state.** An agent output is a *claim*. Only admitted evidence bound to source state advances the lifecycle. "I implemented it" is a claim; a passing test at the current commit SHA is evidence.
2. **Counter-metric per gate.** Every metric can be gamed. Pair each metric with a counter that becomes harder to move as the primary is gamed (coverage ↔ mutation; tests-pass ↔ no-test-modified-with-code; style ↔ complexity).
3. **Evidence binds to source state.** Every receipt carries the git SHA it was generated against. Drift = stale = invalid. This is non-cryptographic provenance by default: it prevents stale-evidence confusion, but does not prove a trusted party ran the command. Use signed commits, signed receipts, or external attestations when crossing trust boundaries.
4. **Fresh verifier, different context.** Builder ≠ verifier. Same-family judges systematically favor the builder — separation is structural, not stylistic.
5. **pass^k over pass@k.** A retry-passed test is a failing test. Flaky = fail. Publish `pass^k=k/k` (deterministic), never `pass@k=1/k` (opportunistic).
6. **Machine-checkable, adversarial criteria.** Every acceptance criterion is atomic, observable, and names its counter-metric. "Well-tested" is not a criterion; "mutation score ≥ 70% on package X" is.

---

## Tiered method catalog

Methods are ranked by cost, ascending. Cheaper tiers run more often (per keystroke → per PR → nightly). Every tier has counter-metrics.

### Tier 0 · Static gates (seconds, every change)

| Method | Purpose | Cost | When it fires | Counter-metric |
|---|---|---|---|---|
| Compile / typecheck | Rejects syntax and type errors before humans read the code | ms–s | pre-commit, IDE, CI | No new `any` / `interface{}` / `unwrap()` / `# type: ignore` introduced |
| Lint | Enforces style and catches known bug patterns | ms–s | pre-commit, IDE, CI | Cyclomatic complexity per function |
| Format check | Reduces review noise, ensures consistency | ms | pre-commit, CI | Diff size (real changes visible under formatting churn) |
| Import / dependency lint | Rejects unused, misplaced, or forbidden imports | ms–s | pre-commit, CI | Dependency count trend (bloat) |

### Tier 0 · Unit tests (seconds, every change)

| Method | Purpose | Cost | When it fires | Counter-metric |
|---|---|---|---|---|
| Unit tests | Fastest correctness signal for pure logic | ms–s | pre-commit, CI | Mutation score on tested module |
| Assertion density | At least one non-trivial assertion per test body | free | code review | Ratio of tests with only `is not None` / `is defined` |

### Tier 1 · Integration + contract (tens of seconds, every PR)

| Method | Purpose | Cost | When it fires | Counter-metric |
|---|---|---|---|---|
| Integration tests | Exercises component seams; database, filesystem, HTTP | s–min | CI, pre-merge | Realistic fixtures, not `{"id": 1}` |
| Contract tests (Pact / consumer-driven) | Prevents provider–consumer drift | s | CI on both sides | Broker sees both provider and consumer versions |
| Regression tests bound to a bug | Prevents reintroduction of a specific known bug | ms–s | every run | Test name / comment references bug ID |
| Snapshot / golden file (Verify, insta, jest snapshots) | Stabilizes deterministic outputs | ms–s | CI, refresh gated by review | Diff review discipline — snapshots not auto-accepted |

### Tier 2 · Deep behavior (seconds to minutes, PR or nightly)

| Method | Purpose | Cost | When it fires | Counter-metric |
|---|---|---|---|---|
| Property-based (Hypothesis, fast-check, proptest, rapid, quickcheck) | Explores input space beyond hand-written examples | s–min | PR on changed modules; nightly full | Shrinking finds minimal failing input, not "some big list" |
| Metamorphic testing | Verifies output relations under input transformations; strong when oracle-free (LLM-gen code, ML) | s–min | PR on relevant modules | Metamorphic relation is documented and reviewed |
| Visual regression (Playwright `toHaveScreenshot`, Percy, Chromatic) | Detects unintentional UI change | tens of s | PR on UI code | Diff threshold set per element, not global |
| LLM-vision assertion (Assrt-style) | Verifies UI semantic properties beyond pixel diff | s | PR on UI code | Prompt is versioned; verdict includes evidence quote |

### Tier 3 · Deep static + fault (minutes to hours, nightly or on-demand)

| Method | Purpose | Cost | When it fires | Counter-metric |
|---|---|---|---|---|
| Mutation testing (MuTON, mewt, Stryker, cargo-mutants, go-mutesting, mutmut, PIT) | Answers "do your tests actually catch bugs?" | min–hr | Nightly on changed modules; PR on critical modules | Surviving mutants triaged; equivalent-mutant list committed |
| Fuzz (native go/rust fuzz, jazzer, SAFuzz for AI-gen code) | Finds crashes and undefined behavior in parsers, protocols, untrusted input handlers | hours (background) | Nightly, on new parser code | Corpus grows; findings become regression tests |
| Chaos / fault injection (Khaos, faultkit, toxiproxy) | Validates resilience under partial failure | min | Pre-release, staging | Blast radius bounded; each fault has a documented recovery expectation |

### Tier 4 · State + judgment (minutes, PR or on-demand)

| Method | Purpose | Cost | When it fires | Counter-metric |
|---|---|---|---|---|
| Deterministic record/replay (AgentOps Replay, agenticstash, Crucible, rr) | Reproduces stateful runtime bugs deterministically | min | Post-incident, stateful test | Replay reproduces on new SHA before the fix; fails after |
| Session / video recording (ProofShot, Replay.io) | Human-verifiable proof of user flows | s–min | UI features, incident postmortem | Recording is bound to a test name and SHA |
| LLM-as-judge with locked rubric (RULERS, RubricEval, Autorubric) | Grades soft criteria (docs, error messages, prose) | s–min per criterion | PR, plan verification | Cohen's κ ≥ 0.6 on the rubric across humans; cross-family judge |

### Tier 5 · Comparative + formal (continuous or days, high-stakes only)

| Method | Purpose | Cost | When it fires | Counter-metric |
|---|---|---|---|---|
| Differential / shadow-traffic testing | Compares new implementation against reference on real production traffic | continuous | Critical-path refactors, framework migrations | Divergence classifier — expected vs suspicious differences |
| Formal methods (TLA+, Lean, SMT, model checking) | Proves properties at the specification level | days | Safety-critical protocols, concurrency, consensus | Model refinement matches implementation; both change together |

---

## Canonical counter-metric pairs

Every gate below is a two-metric assertion. Claiming the primary without holding the counter is gaming.

| Primary metric | Counter-metric | Attack the pair defeats |
|---|---|---|
| Line coverage % | Mutation score (surviving mutants) | Coverage padding via tests that touch lines without asserting behavior |
| Tests pass | No test modified in the same commit as the code it tests | Loosening the test to make it pass |
| Style / lint clean | Cyclomatic complexity per function | Auto-format hiding growing complexity |
| Perf benchmark green | Fixture is representative of production data | Toy fixtures that inflate performance |
| Coverage of new lines | Coverage is bound to a specific bug ID or acceptance criterion | Writing new tests that touch code without asserting anything meaningful |
| CI is green | Independent verifier ran with fresh context and locked rubric | Green CI achieved by skipped, xfailed, or trivialized tests |
| Type-checker clean | No new `any` / `interface{}` / `unwrap()` / `# type: ignore` introduced | Type escape hatches defeating the checker |
| Docs updated | Docs answer a question a new reader would ask, not restate the diff | Diff-restating docs that pass "updated" gates without teaching |
| Snapshot tests pass | Snapshot diff reviewed by a human, not auto-accepted | Blind snapshot refresh masking regressions |
| Green PR checks | Every AC has a receipt with commit SHA matching HEAD | Stale receipts from prior commits carrying the "green" |
| Mutation score ≥ threshold | Equivalent-mutant list is documented and reviewed | Marking real surviving mutants as "equivalent" to game the score |

---

## Anti-gaming patterns

The specific behaviors to watch for when verifying an agent's (or your own) claim of completion:

- **Test-with-code edit** — the same commit touches `foo.go` and `foo_test.go`. Investigate whether the test was rewritten to accept the new behavior.
- **Broadened assertion** — `assertEqual(x, 5)` becomes `assertGreater(x, 0)`. The test still passes; it no longer proves anything.
- **Skip / xfail / `.only`** — a test disabled with no follow-up ticket is a deferred bug.
- **Swallowed error** — a bare `except`, empty `catch`, or `recover()` block that discards the error. Bugs become silent data loss.
- **Removed fallback** — a retry, safety path, or default was deleted "as cleanup" without checking why it existed.
- **Coverage bump without assertions** — new coverage on lines with no meaningful `expect` / `assert`. Look for tests whose body is a single call and no assertion.
- **Retry-passed** — a test that requires `--retries 2` or `pytest-rerunfailures` to pass is a failing test.
- **Stale receipt** — verification evidence generated at a SHA that no longer matches HEAD. Reject at synthesis time.

---

## LLM-as-judge protocol

When soft criteria (prose quality, error message clarity, docs completeness) require a judgment that cannot be reduced to a machine assertion, the judge is another agent — but only under these constraints:

1. **Locked rubric.** The judge receives a frozen JSON rubric, not a free-form prompt. Each criterion is atomic, observable, and carries a counter-metric.
2. **Per-criterion verdict + evidence quote.** The judge cannot say "PASS" without pointing to a `file:line` and quoting the exact text that carries the claim. Empty quote = verdict rejected at synthesis.
3. **Cross-family judge.** The judge's model family must differ from the builder's. Same-family self-preference bias is measured in every published LLM-judge study since 2024.
4. **Rubric calibration.** For any rubric used repeatedly, sample 10–20 verdicts against a human-graded set. Cohen's κ ≥ 0.6 is the minimum acceptable inter-rater agreement — below that, tighten the rubric before swapping models.
5. **Cost ceiling.** Judge cost stays ≤ 15% of the compute cost of the work being judged. Beyond that, the gate is more expensive than the thing it verifies.

### Five biases to guard against

Every LLM judge exhibits these biases; the protocol above is designed to blunt them.

1. **Position bias** — the first criterion in a list receives more scrutiny than the last. Randomize criterion order per judge invocation.
2. **Verbosity bias** — longer answers score higher regardless of content. Enforce structured output; strip prose from candidate answers before judging.
3. **Self-preference** — models rate their own family higher. Cross-family judge is not optional.
4. **Format bias** — well-formatted wrong answers beat rough right answers. Compare verdicts on content, not presentation; normalize whitespace and markdown before scoring.
5. **Calibration drift** — the same judge scores harder at the start of a long run than at the end. Re-anchor by re-scoring the first few criteria at the end and comparing.

---

## How stacks specialize this matrix

Each `stacks/<name>.md` file:

1. Names the **detection signature** for that stack (files, config, layout).
2. Lists which tiers/methods apply and which are irrelevant (a docs-only repo skips T3 mutation; an infra-only repo skips T2 property-based).
3. Provides **exact commands with flags** for each applicable method — never tool names alone.
4. Preserves the counter-metric pairing for every gate.
5. Documents stack-specific gotchas (Go race detector overhead, Rust MIRI unsupported crates, TS ESM/CJS interop, Playwright headless font-rendering drift, kubeconform schema-version mismatches).

Stack files are the only place tool-choice enters the design. Everything above is stack-independent.
