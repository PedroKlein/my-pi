# Stack · TypeScript / JavaScript

## Detection signature

Any of these is a positive TS/JS signal:

- `package.json` in repo root or subdirectory
- `tsconfig.json` (TypeScript)
- `pnpm-workspace.yaml` / `turbo.json` / `nx.json` (monorepo)
- Lockfiles: `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `bun.lockb`
- Runtime hints: `.node-version`, `.nvmrc`, `bun.lockb`, `deno.json`

Confirm package manager by lockfile precedence: `pnpm-lock.yaml` > `bun.lockb` > `yarn.lock` > `package-lock.json`. Use whichever is present; do not add a second one.

Framework hints (change the test tool default): `next.config.js` → Next, `vite.config.ts` → Vite/Vitest, `astro.config.mjs` → Astro, `nest-cli.json` → NestJS, `remix.config.js` → Remix.

## Method table

| Method | Tool | Command | Tier | Counter-metric |
|---|---|---|---|---|
| Typecheck | `tsc` | `tsc --noEmit --pretty false` | T0 | No new `any` / `@ts-ignore` / `@ts-expect-error` without a linked issue |
| Lint | `eslint` | `eslint . --max-warnings=0 --cache=false` | T0 | No new `// eslint-disable-*` without a comment explaining why |
| Format check | `prettier` | `prettier --check .` | T0 | Format drift ≈ 0 on well-formatted PRs |
| Unit tests | `vitest` or `jest` | `vitest run --reporter=verbose` / `jest --ci --verbose` | T0/T1 | Mutation score via Stryker on changed files |
| Coverage | Vitest / Jest built-in (V8 or Istanbul) | `vitest run --coverage --coverage.reporter=lcov` / `jest --ci --coverage` | T1 | Mutation score (Stryker) on changed files |
| Snapshot | Vitest / Jest snapshots or [`vitest-snapshot-serializer`] | `vitest run` (fail on snapshot drift); `-u` gated by reviewer | T1 | No `--updateSnapshot` / `-u` in CI |
| Property-based | [`fast-check`](https://fast-check.dev) | Test uses `fc.assert(fc.property(fc.string(), (s) => ...))` | T2 | Shrunk counter-example committed as regression seed |
| Contract (consumer-driven) | [`Pact`](https://docs.pact.io) | Provider: `pact-verifier`; consumer: `pact-mock-server` in test setup | T1 | Broker sees both provider and consumer versions |
| E2E / integration | [`Playwright`](https://playwright.dev) | `playwright test --reporter=list --workers=$(nproc)` | T1/T2 | Traces (`--trace=on-first-retry`) archived per failure |
| Visual regression | Playwright `toHaveScreenshot()` | `playwright test --update-snapshots` (dev only); CI runs read-only | T2 | Per-element `maxDiffPixels` threshold, not global tolerance |
| Visual regression (SaaS) | [Percy](https://percy.io) or [Chromatic](https://www.chromatic.com) | `npx percy exec -- playwright test` | T2 | Baseline reviewer is a human, not auto-accept |
| LLM-vision assertion (semantic) | [`assrt`](https://github.com/assrt/assrt) or custom Playwright + vision LLM helper | Assertion like `await expect(page).toMatchDescription("shows a green Save button in the top-right")` | T2 | Prompt is versioned in-repo; each verdict includes an evidence quote |
| Mutation | [`@stryker-mutator/core`](https://stryker-mutator.io) | `stryker run --mutate 'src/mypackage/**/*.ts'` | T3 | Surviving mutants triaged; equivalent list in `stryker.conf.mjs` |
| Fuzz | [`jazzer.js`](https://github.com/CodeIntelligenceTesting/jazzer.js) | `npx jazzer <fuzz-target>` | T3 | Corpus committed; crashes become unit tests |
| Vulnerability scan | `npm audit` / `pnpm audit` / `bun audit` | `npm audit --audit-level=high` | T1 | Every advisory ignore has a version-pin rationale |
| Bundle-size | [`size-limit`](https://github.com/ai/size-limit) or [`bundlesize`] | `size-limit` in CI, fails on regression | T2 | Per-entry limits configured, not global |
| Dead code | `ts-prune` / `knip` | `knip --production --no-progress` | T1 | Zero unused exports; suppressions in `knip.json` reviewed |

## Exact commands the harness scaffolds

Minimal set (any TS/JS repo):

```sh
tsc --noEmit --pretty false                             # skip if plain JS
eslint . --max-warnings=0 --cache=false
prettier --check .
vitest run --reporter=verbose                           # or `jest --ci --verbose`
```

Recommended additions (proposed via ask_user):

```sh
vitest run --coverage --coverage.reporter=lcov
knip --production --no-progress
npm audit --audit-level=high                             # or pnpm/bun equivalent
size-limit                                               # if the repo ships a bundle
```

## Visual regression — Playwright pattern

```ts
import { test, expect } from '@playwright/test'

test('checkout page renders correctly', async ({ page }) => {
  await page.goto('/checkout')
  await expect(page.getByRole('button', { name: /place order/i })).toBeVisible()
  await expect(page).toHaveScreenshot('checkout.png', {
    maxDiffPixels: 100,           // per-element threshold
    animations: 'disabled',
    caret: 'hide',
  })
})
```

Rules:

- Store screenshots under `tests/__screenshots__/<os>-<browser>/`. CI OS/browser must match the baseline OS/browser or the diff is noise.
- Refresh via `playwright test --update-snapshots` locally; commit the diff. Never let CI update.
- Font rendering differs across OSes; if CI is Linux and dev is macOS, use the same containerized browser locally: `npx playwright test --project=chromium`.

## LLM-vision assertion pattern (optional, T2)

Traditional visual regression catches "did the pixel change?". LLM-vision catches "does the UI *mean* what we want?". Useful when brand colors, copy tone, or accessibility affordances matter more than pixel equality.

Contract for an LLM-vision assertion:

```ts
await expect(page).toMatchDescription(
  'The page shows a green primary "Place order" button in the top-right of the header. ' +
  'The cart total is displayed prominently. No error messages are visible.',
  {
    model: 'openai/gpt-4.1',       // record model+version in the receipt
    tolerance: 'strict',           // one wrong description → FAIL
    evidence: 'screenshot',        // saved alongside receipt
  }
)
```

Rules (mirror the LLM-as-judge protocol from `method-matrix.md`):

- Prompt is versioned in-repo. Changing it is a review event, not a background config drift.
- Judge model is different family from the builder's; record both in receipt.
- Every verdict returns an evidence quote (the LLM must cite the visual element it inspected). No quote → treat as FAIL.
- Cost ceiling: LLM-vision runs on PR for changed pages only; nightly for the full set.

## Counter-metric pairings (summary)

| Gate | Primary claim | Counter that must also hold |
|---|---|---|
| Typecheck clean | `tsc --noEmit` exit 0 | No new `any` / `@ts-ignore` / `@ts-expect-error` |
| Lint clean | `eslint --max-warnings=0` exit 0 | No new `// eslint-disable-*` |
| Tests pass | `vitest run` / `jest --ci` exit 0 | No `.only` / `.skip` / `xit` / `xdescribe` in committed code |
| Coverage ≥ threshold | reporter shows N% | Stryker mutation ≥ M% on changed files |
| Screenshot tests pass | Playwright exit 0 | Per-element `maxDiffPixels` set; no global `threshold: 1.0` |
| No vulns | `npm audit --audit-level=high` clean | Every advisory ignore has a rationale in `audit-ignore.json` |
| Bundle within budget | `size-limit` exit 0 | Per-entry limits, not global; tree-shaken imports verified |
| Contract compatible | Pact verifier exit 0 | Both provider and consumer versions present in broker |

## Known gotchas

- **`tsc --noEmit` on monorepos**: uses each package's `tsconfig.json`. In a workspace, run `tsc -b` (build mode) instead — respects project references and cache.
- **ESLint flat config vs legacy**: v9 defaults to flat config (`eslint.config.js`); `.eslintrc` requires `ESLINT_USE_FLAT_CONFIG=false`. Pin ESLint version; do not straddle configs.
- **Prettier + editorconfig conflicts**: EditorConfig defaults can conflict with Prettier. `.prettierrc` wins for files Prettier owns; add `.editorconfig` for the rest.
- **Vitest / Jest ESM interop**: Jest CJS mode + ESM-only deps requires either `--experimental-vm-modules` or transform. Vitest handles ESM natively — prefer for new repos.
- **Playwright browser mismatch**: `npx playwright install` downloads browsers per Playwright version. CI cache must key on Playwright version, or every CI run re-downloads.
- **Snapshot serializer drift**: Vitest and Jest serialize differently. Do not port snapshots between them.
- **`npm audit` false positives on transitive dev deps**: `--audit-level=high` filters aggressively; `--production` further filters. Combine.
- **Bun / pnpm workspace protocol**: `workspace:*` in a package.json only resolves under the matching workspace manager. Do not commit `workspace:*` in a repo built by `npm ci`.
- **Stryker performance**: slow. Restrict to changed files via `stryker.conf.mjs` `mutate: [...]`. Full-repo mutation is a nightly job.
- **Coverage sourcemap inaccuracy**: V8 coverage on transpiled TS can miscount. Prefer `@vitest/coverage-istanbul` for TS-heavy projects; V8 is faster but less accurate.

## Method → tier map

```
T0: tsc, eslint --max-warnings=0, prettier --check, vitest/jest run
T1: coverage, npm audit, knip (dead-code), Pact, snapshots, integration tests
T2: fast-check (property), Playwright (E2E + visual), size-limit, LLM-vision (optional)
T3: Stryker mutation, jazzer.js fuzz
T4: Playwright trace / video, LLM-as-judge for rubric-based UI grading
T5: differential — shadow-traffic through a reverse proxy; formal — TS types alone, no external tool default
```
