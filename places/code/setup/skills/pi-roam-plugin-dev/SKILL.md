---
name: pi-roam-plugin-dev
description: "Develop, verify, apply and live-test Pedro's Pi Roam plugins in ~/Dev/github.com/PedroKlein/pi-roam-plugins/main (pedroklein.*): npm run verify, applying to the running Pi, lab Pis and screenshots, version bumps and migrations. Not for pi CLI extensions or configuring places through place.json."
---

# Pi Roam plugin development

Repo: `~/Dev/github.com/PedroKlein/pi-roam-plugins/main`. Its `AGENTS.md` holds the conventions: layout, naming through the
plugin's maker, strict TypeScript, `messages.ts`, tests, conventional commits. Read it before the first edit;
this skill adds what it leaves out: the environment, the live loop, and the traps.

Facts the repo doesn't spell out:

- Plugins are `pedroklein.<name>` (maker in `plugins/<name>/plugin.ts`). License MIT.
- **No CI.** `npm run verify` is the only gate; nothing else runs it. Without the Mac's Pi app (Linux, a cloud
  container), set up with [`references/linux.md`](references/linux.md) first; steps 2 to 4 and the lab Pi then work there.
- An installed plugin is a folder source (`dir:~/Dev/github.com/PedroKlein/pi-roam-plugins/main/plugins/<name>`), so an
  edit there is pending until applied; `pi__control__plugins__list` says which are installed. A new plugin folder needs
  `pi__control__plugins__install({ source: "<absolute folder>" })` once.
- The tests need Pi Roam 1.12.0 or later (`/v1/testing/component`).

## Where Roam's truth lives

- **Docs**: `pi__docs__tools__read`. Start at `pi:pi-roam`, then `pi:writing-plugins`, `pi:recipes`, `pi:testing`,
  `pi:data` (migrations), `pi:target-api` (by `section` only). Read the doc before designing; Roam's API changes often
  and your priors about it are stale.
- **Source**: `<pi-roam>/src/api/` (the API) and `<pi-roam>/plugins/` (built-in plugins, the reference code), where
  `<pi-roam>` is the path in your own prompt's identity section
  (`~/Library/Application Support/Pi/runtime/<hash>/pi-roam/node_modules/@earendil-works/pi-roam`). The hash changes with
  every Roam version: take it from your prompt each time. The repo's `node_modules/@earendil-works/pi-roam` is a copy
  made by `npm run setup` and may be from an older runtime.

After Roam's docs, look at the plugin here that already does something close:

| For | Copy from |
| --- | --- |
| asking a person without blocking the agent; a card and a chip under the composer | `plugins/ask` (`src/waiting.ts`, `web.tsx`) |
| a model provider, failover, a settings page with long lists | `plugins/gateway` (`server.ts`, `src/failover.ts`, `src/page.tsx`) |
| agent tools over a CLI, a live side pane | `plugins/browser` (`src/tools.ts`, `src/live-view.ts`, `src/pane.tsx`) |
| reading and marking the transcript, a composer button | `plugins/annotate` (`src/passages.ts`, `web.tsx`) |
| following a file on disk, recolouring Pi | `plugins/themes` (`src/active-theme.ts`, `web.tsx`) |
| workspace kinds, a start page, import from a folder | `plugins/places` (`server.ts`, `src/place-screen.tsx`, `src/files.ts`) |

## Screens: mockup first

For a new screen or a redesign, show Pedro mockups and wait for a pick before building. Draw them with many items, not
two or three: the gateway's first board was rejected because it didn't scale to several providers. Done when
screenshots of the built screen sit side by side with the chosen mockup, in light, dark and phone, and every difference
is fixed or named.

**MANDATORY** before writing page code or a page test: read [`references/page-traps.md`](references/page-traps.md).

## The loop

Run every step from the repo root, in one shell (the `source` must precede the npm commands):

1. `npm run setup`: npm install, then copies/links the newest runtime under `~/Library/Application Support/Pi/runtime/`
   into `node_modules` (`scripts/link-runtime.sh`). Needed on a fresh clone **and after every Pi update**; typecheck
   errors about Roam types that the code didn't change usually mean it is stale.
2. `source scripts/env.sh`: puts the runtime's own Node (26.15+; `engines` requires it) and `node_modules/.bin` first on
   PATH. Without it the system Node runs and tests fail to load. Each new bash call is a new shell: chain it,
   `source scripts/env.sh && npm run verify`.
3. Edit, test first (vertical slices, see `AGENTS.md` "Tests").
4. `npm run verify` until it exits 0 with zero warnings: format check (Biome), lint (Biome + ESLint
   strict/stylistic type-checked, `--max-warnings 0`), `tsc`, `pi-roam plugin check` per plugin, `npm test`
   (`test/**/*.test.ts`), `npm run test:page` (`test/**/*.test.tsx`, each case in a page of a real Chromium).
   `npm run format` fixes formatting and auto-fixable lint first. `plugin check` also prints warnings about npm
   metadata (keywords, license, exports) without failing: they don't matter while the plugins aren't on npm. Tests skip
   without a Chromium, `repos` or `agent-browser`: read the skipped count, a skip is not a pass.
5. Apply: `pi__control__plugins__apply({})`. Done only when the answer is `kind: "applied"` and
   - every `record.steps[].hosts[]` has `kind: "reloaded"` with an empty `failed` (a `failed` host, or a non-empty
     `failed[].lines`, is a build/load error with `file:line:col`),
   - `record.stopped` is `null` and `record.restartNeeded` is empty,
   - `pageErrors` has no entry for the plugin; after a page (`*.tsx`) change also read
     `pi__control__plugins__errors({ plugin: "pedroklein.<name>" })` once a page has loaded it.
   `kind: "replaced"` gives no record: check the Plugins page.
   A changed `package.json` (version, exports) shows "needs install" until the Apply that takes it. `plugin check`
   wants its version and `plugin.json`'s equal, and a `CHANGELOG.md` heading for it, so change all three together. New
   dependencies need `npm install` before the Apply. Before Roam 1.12 the plugin stays on "needs install" whatever you
   apply: update Pi, or `pi__control__plugins__remove` then `__install` the folder (data stays).
   Apply builds every changed plugin of every source in Pedro's own running Pi (the `~/Dev/pi-roam-demos/*` folders
   too), so a half-finished edit elsewhere ships with yours: check `pi__control__plugins__list` states first if
   unsure.
6. Show it working live (next section): `AGENTS.md` "Done means evidence".

## Live testing

Test in something throwaway, then delete it; Pedro's real places and data stay untouched.

- A place: `pedroklein__places__profile__make({ workspace, name: "tmp-…" })` (a workstream below it with
  `pedroklein__places__workstream__make`). A profile right below Global (and anything changed at Global, such as
  import/export) needs Editor there: ask with `pi__things__workspace__ask_elevation({ workspace: <Global>, why })`,
  naming exactly what you will make and remove, then **end your turn**; the approval arrives as a message.
- A session in it: `pi__sessions__session__make({ workspace, name: "tmp-…" })`, then drive its agent with
  `pi__agent_to_agent__messages__send({ session, message })` and read it with
  `pi__agent_to_agent__messages__answer({ session, entries: 5 })`. These are main-agent tools only: as a subagent, ask
  main to do it. A refused send says why (usually a `replies`-only inbox on a Private session: make it `shared: true`). The agent sees your plugin's prompt sections and tools; its answer is the evidence.
- Clean up: `pi__things__workspace__remove({ workspace })` on the throwaway place (removes everything in it). Done when
  `pi__things__workspace__workspaces` lists none of your `tmp-` places.

## See it

First choice, no window and repeatable: a **browser test**. `openPage({ plugins: [ROOT], as: owner, viewport: DESKTOP })`
(`/v1/testing`) starts a fresh test server with the plugin and a headless Chromium signed in as its owner; drive it
with `browser.open/click/wait/evaluate`, save `browser.screenshot(join(SHOTS, "<name>.png"))` and open the PNG from
`/tmp/pi-roam-shots/` with the read tool. A failed wait saves a screenshot there too. Example:
`plugins/places/test/look.test.ts` (Global's things show in the coding app after a click on
`button[aria-label="Show all things"]`). `npm test` runs them when `CHROMIUM_BIN` is set (`scripts/env.sh` finds
Playwright's headless shell) and skips them otherwise. End each case with `browser.errors` and `page.server.errors`
empty.

An agent end to end, no real model: `testHarness` (a session's worker on a faux model, `h.respond` scripts its tool
calls; `plugins/places/test/tools.test.ts`) or `testModelProvider` on a `testServer` (`pi:recipes`, "I want to test
against a real server, with a model"). Read `pi:testing` before writing one.

To look around by hand instead, use a **lab Pi**: a second Pi in its own folder with only this repo's plugins and
fake models, driven by the Browser tools (`pedroklein__browser__tools`: open, snapshot, click, fill, wait, read,
screenshot, close; your session's own headless browser, a screenshot comes back as an image to `image()`), or by
`agent-browser` through bash where they aren't (`agent-browser skills get core` before the first use). Never sign a
browser in to Pedro's own Pi (port 8799): it would act as its owner, and a bad apply there cuts off your own session.

1. `PI_LAB=<your session's short name> scripts/lab.sh up`: starts `/tmp/pi-<name>` on a free port, installs
   `plugins/*` and the fake model provider, prints an owner sign-in link. Use your own `PI_LAB` name: other agents run
   lab Pis too, and `down` deletes the folder. Prefix every later `lab.sh` call with the same `PI_LAB`.
2. With bash, use your own browser session on every call (`agent-browser --session <name> …`). `open <link>`, then
   `open http://127.0.0.1:<port>/?app=pi.coding.app` (home is onboarding; the port is in the link and in
   `lab.sh status`). "Show all things" lists Global's things; a plugin's tool things sit under "Agent tools".
3. `snapshot -i -c` for refs, `click @eN`, `fill @eN <text>`, `wait --text <text>`, `read` for the page's text.
4. To run a session: the model picker, "Add a model provider", `lab.faux-model.faux`, then send a message. `faux-1`
   answers "ok" to everything; a scripted agent is a `testHarness` test instead (above).
5. `screenshot /tmp/pi-roam-shots/<name>.png`, then open the PNG with the read tool.
6. After an edit: `scripts/lab.sh apply` (not `pi__control__plugins__apply`, which applies to Pedro's Pi), reload,
   look again.
7. Done: `agent-browser --session <name> close`, then `scripts/lab.sh down`.

Screenshots count as evidence for `AGENTS.md` "Done means evidence".

## Stored data: version and migrate

Any change to a stored shape (a `table`, `json(...)` column, `document`, `thingValue`, a kind's state/input) gets a
higher `version` and a migration in the same change, plus a test that opens the old store. Applying to the running Pi
migrates Pedro's real data, and there is no way back: reverting the code after a bump makes the store refuse to open
(`broken`). So get the migration right before step 5.

**MANDATORY**: read [`references/migrations.md`](references/migrations.md) whole whenever a diff touches a `version:`,
or the columns or schema of anything stored. Skip it for logic, page or prompt changes.
