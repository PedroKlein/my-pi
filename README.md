# my-pi

Pedro's public [Pi](https://pi.dev) configuration. Private and SAP-specific parts live in a private dotfiles repo.

## Pi Roam places

`places/` holds profiles for the [`pedroklein.places`](https://github.com/PedroKlein/pi-roam-plugins/tree/main/plugins/places) Pi Roam plugin. Each folder with a `place.json` is a place, and a subfolder with its own `place.json` is a place inside it.

| Place | What it sets |
|---|---|
| `places/work` | The coding and git rules in `instructions.md`, Claude Opus 5.5 at medium thinking, the Playwright MCP server |
| `places/quick` | Short answers, Claude Haiku 5.5 at low thinking; skills, AGENTS.md files and prompt templates off |

A place's folder holds:

- `place.json`: its `id` (an import again updates the place instead of making a new one), `kind` (`profile` or `workstream`), `name`, `repos` (a workstream's, as `host/owner/repo`), `model` (`model`, `thinking`, optional `provider` name), `mcp` servers (`url`, or `command` with `args`), and the `skills`, `agentsFiles` and `templates` switches. No secrets: sign-ins happen in Pi Roam.
- `instructions.md`: text for the prompt of every session below the place.
- `skills/<name>/SKILL.md`: skills offered to those sessions.
- `memory.md` (workstreams, optional): taken as the workstream's memory when it has none yet.

Import a place from its folder in the place's view (Overview, *Import here*) or with the agents' `import` tool. A folder inside a local repo is kept as `github.com/PedroKlein/my-pi/places/work`, so the same places work on any machine where `repos` has the repo.
