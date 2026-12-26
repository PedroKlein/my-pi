---
name: dotfiles-setup
description: Change Pedro's machine setup across his private ~/dotfiles and public my-pi repos — decide where a file, skill, Pi setting, Claude link or Roam place belongs, restow it with GNU Stow, keep packages/ownership.tsv and the Stow fixture in sync, import places into Pi Roam, and verify. Use when adding, moving or removing a skill (everywhere, coding, SAP, Concur), editing Pi CLI settings, prompts or APPEND_SYSTEM, linking skills for Claude Code, adding a stow package, changing place.json, or when scripts/test-stow.sh or a dangling ~ symlink fails. Triggers: dotfiles, my-pi, stow, restow, ownership.tsv, skills folder, place.json, import place, setup. Do NOT use for implementing Go CLIs (tools repo), pi CLI extensions (pi-extensions), Roam plugins (pi-roam-plugins) or the AI Core provider; those repos own their code, this skill only owns where their config lives.
---

# Dotfiles setup

Two repos make one `~`: **private** `~/dotfiles` (installer, stow packages, SAP places) and **public** `~/Dev/github.com/PedroKlein/my-pi/main` (Pi config, skills, Code and Quick places). Both are stowed file by file into `~`. **MANDATORY:** read [references/layout.md](references/layout.md) before adding a stow package or a place, or when the table below doesn't settle where something goes; skip it for an ordinary skill or settings edit.

## 1. Place it — public or private

| The change | Home |
|---|---|
| Anything with SAP/Concur names, internal URLs, MCP servers of work, customer data | `~/dotfiles` (private) |
| Skill for every session (CLI and Roam) | my-pi `home/.agents/skills/<name>/` |
| Coding skill | my-pi `places/code/skills/<name>/` |
| SAP skill | dotfiles `places/sap/skills/<name>/` |
| Concur skill | dotfiles `places/sap/concur/skills/<name>/` |
| Skill Claude Code should also get | relative link in **both** my-pi `home/.claude/skills/` and `home/.claude-work/skills/` (e.g. `ln -s ../../../places/code/skills/tdd`) |
| Pi CLI settings, prompts, subagents, guardrails | my-pi `home/.pi/agent/` |
| Shared prompt text (CLI + Roam Code) | my-pi `places/code/instructions.md` (`APPEND_SYSTEM.md` is a link to it) |
| Private Pi files: `mcp.json`, `hai-proxy.ts`, legacy `pia` profiles | dotfiles `packages/home/pi/.pi/agent/` |
| Other tool config | dotfiles `packages/home/<pkg>/` (→ `~`) or `packages/config/<pkg>/` (→ `~/.config`) |

Skill reach differs per runtime: the **CLI** reads `~/.agents/skills` plus the folders listed in my-pi `home/.pi/agent/settings.json` → `"skills"` (code, sap, concur); **Roam** gets place skills only through the places. So a new place with a `skills/` folder also needs a line in that `"skills"` array, written `~/…`.

Claude gets a subset only: link a skill only if it uses no Pi-only tools (`plan_tasks`, `ask_user`, `memory_search`, Pi extension APIs). Link each skill folder, never the whole skills dir. Then update the list in dotfiles `docs/CLAUDE.md`.

Done when: every new file sits in exactly one repo, and nothing private sits in my-pi.

## 2. Edit sources, then restow

Edit the file inside the repo: writing through the `~` path with a tool that replaces files turns the symlink into a detached regular file. A new or removed file under a stow package takes effect only after restow (always `--no-folding`: without it stow folds a whole dir like `~/.pi` into one symlink, and sessions, caches and auth then land inside the repo):

```bash
stow --no-folding --dir ~/dotfiles/packages/home --target ~ <pkg>          # dotfiles home packages
stow --no-folding --dir ~/dotfiles/packages/config --target ~/.config <pkg> # dotfiles config packages
stow --no-folding --dir ~/Dev/github.com/PedroKlein/my-pi/main --target ~ home  # my-pi
```

Use `stow -R …` (restow) after a removal so stale links go. Files under `places/` are not stowed: they're read in place.

**Stow fixture.** `scripts/test-stow.sh` compares every stowed destination against `~/dotfiles/scripts/fixtures/stow/legacy-destinations.txt`. Adding, renaming or removing any file in a stowed package (including my-pi `home/` skills and Claude links) means editing that fixture (sorted, `LC_ALL=C`).

**New stow package.** Add a row to `packages/ownership.tsv` (`target  package  selection`; target `home`, `config`, or `my-pi` for a package of the my-pi repo) and the matching `stow_package` (`home:<pkg>`, `config:<pkg>`, `my-pi:<pkg>`) in `install/profiles/components.tsv`; test-stow fails if the two disagree for any of arch/debian/macos. Each destination has exactly one owner.

## 3. Roam places

Places live in my-pi `places/{code,quick}` and dotfiles `places/sap` (id `code.sap`) with `places/sap/concur` (id `code.sap.concur`) inside it. After changing a `place.json`, `instructions.md` or adding a place, re-import with `pedroklein__places__tools__import({ folder, parent })` — `folder` as `~/…` or `host/owner/repo/…` (e.g. `github.com/PedroKlein/my-pi/places/code`). The same `place.json` `id` updates the existing place; a new id makes a new one. Edits to `skills/` and `instructions.md` reach Roam without re-import (the folder is the config folder); `place.json` changes need re-import or *Apply place.json*. No secrets in `place.json`: sign-ins happen in Roam.

## 4. Verify

Run all that apply and report what you skipped:

```bash
cd ~/dotfiles && git diff --check
jq empty <each changed .json>                       # incl. my-pi home/.pi/agent/settings.json
cd ~/Dev/github.com/PedroKlein/my-pi/main && find -L home -type l   # no output = no dangling links
cd ~/dotfiles && scripts/test-stow.sh && scripts/test-configs.sh
scripts/test-docs.sh                                # if docs or installer surface changed
pi -p --no-session "List the skills you have, names only."   # smoke: CLI loads, new skill shows
```

`scripts/test-stow.sh` fails **on this Mac only** with `package destinations differ from the pre-migration tracked paths` and a `+.claude-work.env` line: that's the ignored `packages/home/macos/.claude-work.env` (company credentials), not your change. Any other `+`/`-` line is yours — fix the fixture or the package. Never delete or move that env file to make the test pass.

Done when: JSON parses, `find -L` prints nothing, test-stow's only diff line is `.claude-work.env`, test-configs passes, and the smoke run lists the new skill.

## Guardrails

- Credentials go in ignored files (`~/.zshrc.local`, `~/.claude-work.env`), never in either repo; my-pi additionally gets no internal URLs or SAP material.
- Paths in tracked files are `~/…` or repo-relative, never `/Users/…`.
- `$HOME/.pi/agent-*`, `agent/npm/`, `agent/git/`, sessions and other runtime state are generated: edit sources and run `pia sync` (legacy profiles) instead.
- Leave `lastChangelogVersion` / `extensionChangelogVersions` in settings.json alone; the CLI writes them.
- Commit rules live in `~/dotfiles/AGENTS.md` (Conventional Commits, direct on `main`).
