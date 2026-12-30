# my-pi

My public [Pi](https://pi.dev) configuration, for both the pi CLI and Pi Roam. My private and SAP-specific parts live in my private dotfiles repo, whose installer clones this repo and links it into `~`.

## Layout

| Path | What it is | Read by |
|---|---|---|
| `home/` | A [GNU Stow](https://www.gnu.org/software/stow/) package linked into `~` file by file (`stow --no-folding --dir . --target ~ home`) | |
| `home/.agents/skills/` | Skills for every session: writing, diagrams, interviews, skill authoring | CLI and Roam |
| `home/.pi/agent/settings.json` | CLI packages, model route, tools, retry and the extra `skills` folders below | CLI |
| `home/.pi/agent/{keybindings,web-search,pi-term}.json` | CLI settings | CLI |
| `home/.pi/agent/extensions/` | `guardrails.json` and `theme-live-reload.ts` | CLI |
| `home/.pi/agent/agents/` | Subagent definitions (reviewers, planner, scout, oracle…) | CLI |
| `home/.config/pi/AGENTS.md` | Base global instructions for how agents answer me | Roam |
| `home/.pi/agent/prompts/` | Prompt templates; `home/.config/pi/prompts/` links them for Roam | CLI and Roam |
| `home/.pi/agent/APPEND_SYSTEM.md` | A link to `places/code/instructions.md` | CLI |
| `home/.claude/skills/`, `home/.claude-work/skills/` | The subset of skills Claude Code gets, as links | Claude Code |
| `places/` | Pi Roam profiles (below) | Roam; the CLI reads `places/code/skills` through `settings.json` |

## Pi Roam places

`places/` holds profiles for the [`pedroklein.places`](https://github.com/PedroKlein/pi-roam-plugins/tree/main/plugins/places) Pi Roam plugin. Each folder with a `place.json` is a place, and a subfolder with its own `place.json` is a place inside it.

| Place | What it sets |
|---|---|
| `places/code` | Any programming. My coding and git rules in `instructions.md`, my coding skills in `skills/`, Claude Opus 5.5 at medium thinking |
| `places/code/setup` | A workstream inside Code for changing my own setup: my config, Pi Roam plugin, pi extension and CLI repos, how they connect, and skills for working on them |
| `places/quick` | Short answers, Claude Haiku 5.5 at low thinking; skills, prompt templates, and machine/working-folder AGENTS.md off (server global AGENTS.md stays on) |

My work profiles live in my dotfiles and are imported inside Code: Code › SAP › Concur, each level adding only its own instructions, skills and MCP servers. The CLI has no places, so `settings.json` lists every level's `skills` folder. Workstreams go under the deepest profile they need.

A place's folder holds:

- `place.json`: its `id` (an import again updates the place instead of making a new one), `kind` (`profile` or `workstream`), `name`, `repos` (a workstream's, as `host/owner/repo`), `model` (`model`, `thinking`, optional `provider` name), `mcp` servers (`url`, or `command` with `args`), the `skills`, `agentsFiles` and `templates` switches, and `tools`: agent tool switches by tools namespace (`"pi__tools__coding": { "bash": false }`). No secrets: sign-ins happen in Pi Roam.
- `instructions.md`: text for the prompt of every session below the place.
- `skills/<name>/SKILL.md`: skills offered to those sessions.
- `memory.md` (workstreams, optional): taken as the workstream's memory when it has none yet.

Import a place from its folder in the place's view (Overview, *Import here*) or with the agents' `import` tool. A folder inside a local repo is kept as `github.com/PedroKlein/my-pi/places/code`, so the same places work on any machine where `repos` has the repo.
