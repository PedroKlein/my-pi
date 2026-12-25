# AGENTS.md

My public Pi configuration. `README.md` maps every path to what reads it; read it first.

- This repo is public. Never add credentials, tokens, internal URLs or SAP/customer material: those go in the private dotfiles repo (`~/dotfiles`), which also owns installing this repo.
- Write paths in tracked files as `~/…`, never `/Users/…`.
- `home/` is a Stow package linked file by file into `~`. A new file there needs `stow --no-folding --dir . --target ~ home` (or the dotfiles installer) before it takes effect. Keep links relative and inside the repo.
- Coding skills go in `places/code/skills/`; skills for every session go in `home/.agents/skills/`. Claude's subset in `home/.claude*/skills/` is links to those.
- `home/.pi/agent/APPEND_SYSTEM.md` and `home/.config/pi/prompts/*` are links: edit `places/code/instructions.md` and `home/.pi/agent/prompts/` instead.
- The CLI rewrites some fields of `home/.pi/agent/settings.json` at runtime (`lastChangelogVersion`, `extensionChangelogVersions`); commit those changes or leave them, but don't hand-edit them.
- Check JSON with `jq empty` and links with `find -L home -type l` (no output means none dangle). The dotfiles tests (`scripts/test-stow.sh`, `scripts/test-configs.sh`) check this repo too.
