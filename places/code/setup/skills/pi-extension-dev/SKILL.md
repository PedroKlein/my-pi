---
name: pi-extension-dev
description: Develop, test and wire Pedro's pi CLI extension packages — the pnpm monorepo ~/Dev/github.com/PedroKlein/pi-extensions/main (@pedro_klein/pi-* packages such as pi-gateway, pi-memory, pi-repos, pi-ask) and the SAP AI Core provider ~/Dev/github.com/PedroKlein/pi-aicore-provider/main (sap-ai-core). Use when changing, building, testing, typechecking, adding, publishing (changesets) or debugging one of these packages, when an extension change doesn't show up in pi, or when editing the "packages" list in ~/.pi/agent/settings.json (local path vs npm source). Triggers - pi extension, pi package, pi-extensions repo, pi-gateway, aicore provider, custom-provider, pi list, pi -e, /reload. Do NOT use for Pi Roam plugins (pi-roam-plugins), skills or prompts in my-pi, or the Go CLIs in tools.
---

Two repos, one wiring point. The **live copy** pi loads for Pedro's own packages is the worktree itself (a local path source), so an edit in the repo *is* the deployed change — there is no install step to repeat, only a rebuild where noted and a pi restart or `/reload`.

Repo facts (layout, scripts, quirks of each repo) are in [references/repos.md](references/repos.md). **MANDATORY: read it before running any install, build, test or publish command or adding a package** — the two repos use different package managers and test runners. Skip it for a settings-only edit (step 4).

## Steps

1. **Locate the live copy.** Run `pi list` (in `/tmp`) and find the package's source and resolved path. Done when you know whether it loads from a worktree path or `npm:`/`git:` (an installed copy under `~/.pi/agent/npm/` or `~/.pi/agent/git/`).
   - An installed copy is a build artifact of someone's release. Make the fix in the repo worktree, then point settings at the worktree (step 4) or publish (step 5). Edits under `~/.pi/agent/npm` or `~/.pi/agent/git` are overwritten by `pi update` and invisible to git.
2. **Change and verify in the repo.** Run the repo's typecheck and tests (commands in references/repos.md) for the package you touched. Done when both pass, plus a build for pi-gateway (the one package pi loads from `dist/`).
3. **Smoke-test in pi**, from `/tmp` so no project `.pi/` settings or trust prompts interfere:
   - Isolated: `cd /tmp && pi -ne -e <package-dir> -p "<prompt that exercises the change>"` (`-ne` drops every other extension; explicit `-e` still loads).
   - Provider: `cd /tmp && pi -ne -e ~/Dev/github.com/PedroKlein/pi-aicore-provider/main/src/pi.ts --list-models sap-ai-core`.
   - Full setup: `cd /tmp && pi -p "…"` with the normal settings.
   Done when the prompt's output shows the new behaviour and stderr has no extension load warnings. A running interactive pi needs `/reload` or a restart to pick up changes.
4. **Wire it into settings** only when adding, removing or switching a package. Edit the tracked file `~/Dev/github.com/PedroKlein/my-pi/main/home/.pi/agent/settings.json` (`~/.pi/agent/settings.json` is a symlink to it), entry in `"packages"`:
   - developing: `"~/Dev/github.com/PedroKlein/pi-extensions/main/packages/<dir>"` — one entry per package directory, not the monorepo root;
   - published: `"npm:@pedro_klein/<name>"`.
   Write paths as `~/…` (my-pi is public); leave `lastChangelogVersion` and `extensionChangelogVersions` to the CLI. Done when `jq empty` passes on the file and `pi list` shows the entry resolving to the intended path.
5. **Publish** (pi-extensions only) with a changeset — see references/repos.md. Leave committing and pushing to Pedro unless he asked.

## When a change doesn't show up

Check in this order:

| Symptom | Cause → fix |
|---|---|
| Edit in repo has no effect | `pi list` resolves the package to `~/.pi/agent/npm/…` or `~/.pi/agent/git/…`, not the worktree → switch the settings entry to the worktree path |
| pi-gateway runs old code | it loads `dist/` → rebuild it |
| Works in `-p`, not in the open session | the running pi loaded the old module → `/reload` or restart |
| `Cannot find module` for a new dependency | pi never installs deps of local path sources → `pnpm install` / `npm install` in the repo |
| Duplicate registries or `instanceof` failures | a host package (`@earendil-works/*`, `typebox`) sits in `dependencies` → move it to `peerDependencies: "*"` |
| sap-ai-core models missing | credentials or resource group, not code → aicore README "Troubleshooting"; `PI_SAP_AICORE_DEBUG_LOG=/tmp/aicore.log` |

## Where the pi docs are

The installed CLI's docs: `~/.pi/agent/install/releases/$(cat ~/.pi/agent/install/current-version)/node_modules/@earendil-works/pi-coding-agent/docs/`. Read the file for the question instead of guessing APIs:

| Question | File |
|---|---|
| Extension API, events, `ctx`, tools, `/reload` | `extensions.md` |
| Package manifest (`pi` key), sources, peer deps, resource filters, changelog | `packages.md` |
| `-e`, `-ne`, `-p`, `pi list/install/remove/update` | `cli.md` |
| Settings keys | `settings.md` |
| Model providers (aicore) | `custom-provider.md`, `providers.md` |
| Skills bundled in a package | `skills.md` |
