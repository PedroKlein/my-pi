# Repo facts

Verified from each repo's README, package.json, configs and the dotfiles installer (`~/dotfiles/install/repos.sh`).

## pi-extensions — `~/Dev/github.com/PedroKlein/pi-extensions/main`

pnpm workspace (`packages/*`, pnpm 11 via corepack). Each package is published as `@pedro_klein/<name>` (directory `auto-retry` → `pi-auto-retry`, `caffeinate` → `pi-caffeinate`, else name = directory).

Package layout: `src/index.ts` (entry), `tests/**/*.test.ts` (vitest), optional `skills/` declared in `pi.skills` (e.g. pi-repos), `tsup.config.ts`, `tsconfig.json` extending `../../tsconfig.base.json`, `CHANGELOG.md` (pi shows it after updates).

| Task | Command (repo root) |
|---|---|
| Install deps | `corepack pnpm install --frozen-lockfile` |
| All packages | `pnpm build`, `pnpm typecheck`, `pnpm test` (CI runs these three, in that order, on Node 24) |
| One package | `pnpm --filter @pedro_klein/<name> typecheck` / `test` / `build` |
| Changeset | `pnpm changeset` |

Quirks:
- Most packages load `./src/index.ts` directly (no build needed for pi). **pi-gateway** declares `./dist/index.js` (and `./dist/omp.js` for oh-my-pi) and bundles TypeBox: run `pnpm --filter @pedro_klein/pi-gateway build` after each change. The dotfiles installer does the same.
- Host packages (`@earendil-works/pi-coding-agent`, `pi-ai`, `pi-tui`, `typebox`) go in `peerDependencies: "*"` plus pinned `devDependencies`, never `dependencies`, and stay `external` in tsup. Runtime deps (e.g. `gpt-tokenizer` in pi-memory) go in `dependencies`. Local path sources are not installed by pi: after adding a dependency, run `pnpm install` yourself.
- New package: copy an existing one (pi-ask is a small, typical one), rename in `package.json` (name, `repository.directory`, `homepage`), add a row to the README table and an entry to the root `package.json` `pi.extensions` (used by `pi install https://github.com/PedroKlein/pi-extensions`), then wire it in settings.
- Known drift: README links a `TEMPLATE.md` that does not exist; the root `pi.extensions` list omits pi-gateway and pi-audit; the README table omits pi-alert and pi-audit. Pedro's settings use per-package paths, so the root list doesn't affect him.

Publishing: `pnpm changeset` writes `.changeset/*.md` (pick packages + semver bump). Merging to `main` makes the Release workflow open a "chore: version packages" PR; merging that PR runs `pnpm release` (`pnpm build && changeset publish`) to npm. Switching settings from the path to `npm:@pedro_klein/<name>` only makes sense after that publish.

## pi-aicore-provider — `~/Dev/github.com/PedroKlein/pi-aicore-provider/main`

Single npm package (`package-lock.json`, no build). Provider id `sap-ai-core`. Entries: `src/pi.ts` (pi), `src/omp.ts` (oh-my-pi). Tests in `test/*.test.ts` with `node --test` (not vitest). Design: `ARCHITECTURE.md`; `docs/responses-api.md` for the Responses route. `PLAN.md` is git-ignored local notes.

| Task | Command |
|---|---|
| Install deps | `npm install` |
| Tests | `npm test` |
| Typecheck | `npm run typecheck` |
| Load local copy | `pi -e ./src/pi.ts --list-models sap-ai-core` |
| Fresh model list / debug | `PI_SAP_AICORE_REFRESH=1`, `PI_SAP_AICORE_DEBUG_LOG=/tmp/aicore.log` |

Wiring: settings (my-pi's `home/.pi/agent/settings.json` and the pia profiles) list the worktree path `~/Dev/github.com/PedroKlein/pi-aicore-provider/main` directly; edits to the worktree are live. OMP loads `src/omp.ts` through the link `~/.omp/agent/extensions/aicore-provider.ts`. It is not on npm.

Live checks against a tenant (need network + credentials, not part of `npm test`): `test/smoke/responses-live.ts` (its header gives the run command and env vars) and `scripts/list-deployments.ts`. Read the service key from the environment or `~/.config/sap/ai-core/`; never paste key values into files, logs or chat.
