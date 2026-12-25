# Interview — greenfield harness design (ADAC 4-round)

Fired only from `design` mode when the target repo is empty or nearly empty. The
interview produces the seed acceptance-criteria list and the initial method set. Total
target: 15–25 questions across 4 rounds. Do not race — every answer feeds the seed.

Every question below shows:

- **type** — the `ask_user` shape (`single`, `multi`, `text`)
- **options** — the choices to present (adjust to the concrete project)
- **feeds** — which downstream artifact the answer shapes

---

## Round 1 · Domain & risk (5 questions)

Establishes the ADAC risk class (A/B/C/D) and the counter-metric ceiling for the harness.

### Q1.1 · What are you building? (elevator pitch)

- **type**: `text` (one sentence)
- **feeds**: harness README overview, acceptance-criteria vocabulary

### Q1.2 · Who runs it, and what does it touch?

- **type**: `multi`
- **options**:
  - `Local dev tool` — runs on my machine only
  - `Library / package` — imported by other repos
  - `CLI shipped to end users`
  - `Internal service (behind auth)`
  - `Public service (open to internet)`
  - `Batch / cron job`
  - `Infra manifests / operators`
  - `Docs site`
  - `Other` (text)
- **feeds**: risk class default; stack detection; whether visual / contract / policy gates apply

### Q1.3 · What external effects can it cause? (choose all that apply)

- **type**: `multi`
- **options**:
  - `Reads external systems only` (no mutation)
  - `Writes to a database or filesystem`
  - `Sends network requests (external APIs)`
  - `Moves money or triggers billing`
  - `Manages secrets / credentials / keys`
  - `Deploys or scales infrastructure`
  - `Sends notifications (email / SMS / push)`
  - `None of the above`
- **feeds**: risk class; whether contract / chaos / drift-detection are proposed

### Q1.4 · How reversible are its actions?

- **type**: `single`
- **options**:
  - `Fully reversible` (in-memory, no persistence)
  - `Soft-reversible` (persisted, but restorable from backup)
  - `Hard-reversible` (persisted, restoration is manual and painful)
  - `Irreversible` (money, notifications sent, deletions)
- **feeds**: risk class; whether chaos / differential / formal are proposed

### Q1.5 · Risk class (ADAC)

Present the ADAC risk table and ask the user to confirm the class inferred from Q1.2–Q1.4.

- **type**: `single`
- **options**:
  - `A — Local` — runs on developer machine, no shared state
  - `B — Shared` — team-shared, internal, reversible
  - `C — Critical-path` — user-facing, hard-reversible, revenue-adjacent
  - `D — High-impact` — money, safety, regulated, or blast-radius > single service
- **feeds**: minimum tier of gates (A → T0; B → T0+T1; C → T0+T1+T2; D → T0+T1+T2+T3 mandatory)

---

## Round 2 · Surfaces & assertions (5 questions)

Establishes what "correct" *looks like* for each user-visible surface. Every surface
produces at least one acceptance criterion.

### Q2.1 · What surfaces will this expose?

- **type**: `multi`
- **options**:
  - `HTTP / REST API`
  - `RPC / gRPC / GraphQL`
  - `Library API (public functions / methods)`
  - `CLI (flags + subcommands)`
  - `Web UI (browser)`
  - `Mobile UI`
  - `TUI (terminal UI)`
  - `Rendered manifests (Kubernetes, Crossplane)`
  - `Data pipeline outputs (files, streams)`
  - `Documentation site`
- **feeds**: per-surface criterion count; whether Playwright, contract, snapshot are proposed

### Q2.2 · For the primary surface, describe one happy-path scenario

- **type**: `text`
- **feeds**: AC-1 (happy path) — becomes the tracer bullet criterion

Prompt: *"E.g., `A user POSTs a valid order to /orders and receives 201 with the new order id.` One sentence."*

### Q2.3 · Describe one failure-path scenario

- **type**: `text`
- **feeds**: AC-2 (failure path)

Prompt: *"E.g., `A malformed JSON body returns 400 with a specific error code and no side effects.` One sentence."*

### Q2.4 · Describe one boundary or permission scenario

- **type**: `text`
- **feeds**: AC-3 (boundary path)

Prompt: *"E.g., `A user without permission gets 403 and no order is created.` Or a numeric boundary: `quantity = 0 returns 422 quantity_out_of_range.`"*

### Q2.5 · Which of these evidence types will convince a reviewer? (for the primary surface)

- **type**: `multi`
- **options**:
  - `Passing test output (with the assertion visible)`
  - `Request / response transcript`
  - `Screenshot of rendered state`
  - `Log line at ERROR / INFO level`
  - `Row / count diff in a database`
  - `Rendered manifest diff`
  - `Human read-through (soft criterion)`
- **feeds**: `evidence_type` in acceptance schema for each criterion; whether visual / snapshot gates apply

---

## Round 3 · Stack & constraints (5 questions)

Establishes the technical inventory the scaffolder will use.

### Q3.1 · Primary language(s)

- **type**: `multi`
- **options**: `Go` `Rust` `TypeScript` `JavaScript` `Python` `Java` `Kotlin` `Ruby` `C / C++` `Swift` `Other (text)`
- **feeds**: which `stacks/*.md` files are loaded; default tool set

### Q3.2 · Frameworks / runtimes in play (if any)

- **type**: `multi` (with `Other (text)`)
- **options**: framework list per language (Next, Nest, Vite, Astro, Remix; Actix, Axum, Rocket; Gin, Echo, Fiber; FastAPI, Django, Flask; ...)
- **feeds**: test tool default (Vitest vs Jest, `testcontainers` availability)

### Q3.3 · CI provider

- **type**: `single`
- **options**: `GitHub Actions` `GitLab CI` `Buildkite` `CircleCI` `Jenkins` `None (yet)` `Other (text)`
- **feeds**: whether `verify-workflow.yml.tmpl` is scaffolded; where waivers live

### Q3.4 · Existing quality gates (if any)

- **type**: `multi`
- **options**:
  - `Lint`
  - `Format check`
  - `Unit tests`
  - `Integration tests`
  - `E2E / browser tests`
  - `Coverage`
  - `Mutation`
  - `Fuzz`
  - `Vuln scan`
  - `Type check`
  - `Contract tests`
  - `Nothing yet`
- **feeds**: `improve` mode gap analysis; what to layer on top of

### Q3.5 · Known dangers — "test we can never break"

- **type**: `text` (multi-line)
- **feeds**: high-priority regression tests; property-test invariants; policy rules

Prompt: *"What is one behavior of this system that, if it broke silently, would be a P0? E.g., `An order once accepted must never be lost.` We will design a regression test around it."*

---

## Round 4 · Definition of done (4 questions, including anti-gaming)

Establishes what "convince me" looks like — and pre-emptively lists the ways an agent
might satisfy the letter of the criterion while violating the spirit.

### Q4.1 · What single artifact would convince you a feature is real?

- **type**: `single`
- **options**:
  - `A passing test whose assertion I can read and understand`
  - `A screenshot of the rendered state`
  - `A curl / request-response transcript`
  - `A demo I can run locally`
  - `A production log line`
  - `A code review by a specific person`
  - `Other (text)`
- **feeds**: primary evidence type; the tracer-bullet criterion

### Q4.2 · What would need to be true for you to trust that same artifact?

- **type**: `multi`
- **options**:
  - `The test's assertion checks the specific behavior, not a proxy`
  - `The test would fail if the feature were reverted`
  - `The test runs deterministically (no retries needed)`
  - `The commit SHA it was generated against matches HEAD`
  - `The evidence would look the same to a stranger reading it cold`
  - `An independent reviewer with a locked rubric agrees`
- **feeds**: counter-metric selection; whether `verify` skill is invoked at PR time

### Q4.3 · Anti-gaming brainstorm — how could an agent satisfy the letter but violate the spirit?

- **type**: `text` (multi-line, encourage 3–5 ways)
- **feeds**: the concrete counter-metric list for this repo

Prompt (adversarial):
> *"An agent has been told: 'implement AC-1 and make the test pass.' Assume it will do
> the least work to satisfy the letter. What are the ways it might succeed on paper
> without actually delivering the feature? Examples to prime: it modifies the test
> instead of the code; it loosens the assertion; it stubs the network call; it deletes
> a fallback path 'as cleanup'. Give me 3–5 specific ways for this feature."*

Every listed way becomes a counter-metric on the corresponding AC. This is the highest-
value question in the interview.

### Q4.4 · What are you *not* trying to solve? (non-goals)

- **type**: `text`
- **feeds**: `nonGoals` in the AC schema; keeps the harness scoped

Prompt: *"Anything explicitly out of scope — features you are deliberately not building, gates you are deliberately not enforcing, environments you are deliberately not supporting."*

---

## Post-interview synthesis

The skill converts the answers into a proposed harness plan and shows it via `ask_user`
before writing anything:

1. Compile answers into `.agents/verification/runs/design-<timestamp>.md` (draft plan).
2. Extract 3+ seed acceptance criteria from Q2.2 / Q2.3 / Q2.4, each carrying its
   counter-metric from Q4.3.
3. Choose the tier ceiling from Q1.5 (risk class → maximum tier).
4. Select the initial method set from `method-matrix.md` per the risk class and Q3.1
   (stack) plus Q3.4 (existing gates minus already-present).
5. Present the plan via `ask_user` with method-level multi-select and counter-metric-per-gate visibility.
6. On confirmation, hand off to `scaffold`.

## Rules

- **No suggested tools without a counter-metric shown.** If Q4.3 produced zero gaming vectors, ask again — that answer is almost certainly incomplete.
- **No harness scaffolded without written non-goals.** Q4.4 is not optional.
- **Every seed criterion carries at least one counter.** No AC ships without a Q4.3-derived counter-metric attached.
- **The interview may end early.** If the user gives a very small answer to Q1.2 (e.g., "Local dev tool" + "None of the above" in Q1.3), skip Q3.4–Q3.5 and Q4 becomes 2 questions (Q4.1 + Q4.3). Simple project, simple interview.
- **The interview never inflates scope.** If the user says the project is A-risk local tool, propose T0 only — do not sneak T3 mutation in because "it's best practice".
