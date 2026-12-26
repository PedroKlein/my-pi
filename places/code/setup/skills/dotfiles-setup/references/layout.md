# Layout reference

Read when SKILL.md's placement table doesn't settle where a file goes, or you need the installer's view.

## Repos

| Repo (local worktree) | Role here |
|---|---|
| `~/dotfiles` (private) | Installer (`install.sh`, `install/`), stow packages (`packages/`), private places (`places/`), tests (`scripts/`) |
| `~/Dev/github.com/PedroKlein/my-pi/main` (public) | Stow package `home/` and places `places/code`, `places/quick` |
| `~/Dev/github.com/PedroKlein/tools/main` | Go CLIs (`q`, `pia`, `repos`, `todo`, `themes`); dotfiles holds only their config |
| `~/Dev/github.com/PedroKlein/pi-extensions/main` | pi CLI extension packages; referenced from `settings.json` `packages` |
| `~/Dev/github.com/PedroKlein/pi-roam-plugins/main` | Roam plugins; `plugins/places` is `pedroklein.places` |
| `~/Dev/github.com/PedroKlein/pi-aicore-provider/main` (public) | SAP AI Core provider; referenced from `settings.json` `packages`, `src/omp.ts` linked at `~/.omp/agent/extensions/aicore-provider.ts` |

The installer clones the companion repos with `repos` under `${REPOS_ROOT:-~/Dev}/<host>/<owner>/<repo>/main` (`install/repos.sh`). Scripts honour `MY_PI_ROOT` to point at another my-pi checkout.

## my-pi `home/` (stowed into `~`)

| Path | Read by |
|---|---|
| `home/.agents/skills/` | CLI and Roam (every session) |
| `home/.pi/agent/settings.json` | CLI: packages, model route, tools, `skills` folders |
| `home/.pi/agent/{keybindings,web-search,pi-term}.json` | CLI |
| `home/.pi/agent/extensions/` (`guardrails.json`, `theme-live-reload.ts`) | CLI |
| `home/.pi/agent/agents/` | CLI subagents |
| `home/.pi/agent/prompts/` | CLI; `home/.config/pi/prompts/*` link them for Roam — edit the originals |
| `home/.pi/agent/APPEND_SYSTEM.md` | link → `places/code/instructions.md` |
| `home/.claude/skills/`, `home/.claude-work/skills/` | Claude Code (`claude`, `claude-work`/`cw`), relative links only |

## dotfiles packages

- `packages/home/<pkg>` → `~`: `shell`, `git-base`, `git-personal`, `git-work` (macOS), `pi`, `macos` (macOS), `claude`, `claude-work` (macOS), `omp`.
- `packages/config/<pkg>` → `~/.config`: `editor`, `session`, `tools`, `appearance`, `utilities`, `fastfetch`, `terminal`, `macos`, `arch`, `tmux`, `opencode`.
- `packages/home/pi/.pi/agent/`: private `mcp.json` (SAP servers, all `exposure: "codemode"`), `prompts/theme-import.md`, legacy `profiles/<name>/` (generated into `~/.pi/agent-<name>/` by `pia sync`). `~/.pi/agent/extensions/hai.ts` is no stow file: the installer component `hai-extension` links it to the private HAI provider repo.
- Selection column of `ownership.tsv`: `common` or a comma list of `macos`, `arch`, `debian`.

## Places

| Folder | `id` | Notes |
|---|---|---|
| my-pi `places/code` | `code` | coding rules, coding skills |
| my-pi `places/quick` | `quick` | Haiku, skills/AGENTS.md/templates off |
| dotfiles `places/sap` | `code.sap` | imported inside Code; sap-jira and knowledge-sap MCP; skills `sap-cam`, `sap-jira` |
| dotfiles `places/sap/northstar` | `code.sap.northstar` | workstream inside SAP; `v1/` (`code.sap.northstar.v1`) inside it |
| dotfiles `places/sap/concur` | `code.sap.concur` | inside SAP; skills `brew`, `ccps-sre-opi`, `opi-exception` |
| dotfiles `places/sap/concur/cmk` | `code.sap.concur.cmk` | CMK/CSK workstream; `kms/`, `tenant-registry/`, `infra/` inside it |

`place.json` keys: `id`, `kind` (`profile`/`workstream`), `name`, `repos` (`host/owner/repo`), `model` (`model`, `thinking`, optional `provider`), `mcp` (`url`, or `command` + `args`), `skills`, `agentsFiles`, `templates` switches, `tools` (switches by namespace). `workstreams` (a workstream's: other workstreams to read, by `place.json` id). Workstreams may add `memory.md`. Full schema: `~/Dev/github.com/PedroKlein/pi-roam-plugins/main/plugins/places/README.md`.

Import needs Editor at Global; it imports the folder and every subfolder with a `place.json` as places inside it, and answers `{ made, updated, problems }` — check `problems` is empty. Import SAP into the Code place's workspace (`parent`), not at Global.

## Test scripts (`~/dotfiles/scripts/`)

| Script | Checks |
|---|---|
| `test-stow.sh` | ownership.tsv ↔ components.tsv plans; unique destinations; destinations = `fixtures/stow/legacy-destinations.txt`; no runtime paths tracked; simulated stow per platform keeps runtime dirs real, no dangling links |
| `test-configs.sh` | clean-HOME shell startup; Pi settings/guardrails/profiles invariants (`jq`), retired packages absent |
| `test-docs.sh` | retired files gone; active docs name no retired setup; README/INSTALL docs keep required headings and installer flags |
| `test-install.sh`, `test-bootstrap.sh` | installer and bootstrap in sandboxes with fake commands; use these, never a real install unless Pedro asks |
