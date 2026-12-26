# My setup

This workstream changes my own Pi and machine setup: config, skills, places, Pi Roam plugins, pi CLI extensions and the Go CLIs behind them. Its repos and how they connect are listed below.

- **Discuss, then build.** Propose the change and its trade-offs, and wait for my decision before changing more than one repo or anything people will see. Use a proof of concept when the design isn't obvious.
- **Public or private.** my-pi, pi-roam-plugins, pi-extensions and tools are public (MIT): no credentials, internal URLs, SAP or Concur material, or customer names. Those go in dotfiles (private). Write paths in tracked files as `~/…`. Write my-pi's READMEs and descriptions in my voice ("my", "mine").
- **dotfiles lives at `~/dotfiles`,** outside `~/Dev`; `repos` knows it as a linked checkout (`repos link`). Never clone it again. Its `main` pushes to the remote it tracks (check `git -C ~/dotfiles status -sb`), not necessarily `origin`.
- **Never search all my files** (no `find /` or `find ~`). Look only in the repos here, the Pi install folders named in the skills, and paths I give you; if you don't know where something is, ask.
- **Each repo's own `AGENTS.md` rules.** Read it before changing that repo, and run its checks (`npm run verify`, the dotfiles `scripts/test-*.sh`, `go test ./...`) before saying you're done.
- **Commits:** conventional commit messages; push only what I asked for, and leave my unrelated uncommitted changes alone.
- **Changing Pi itself** (installing plugins, places at Global, tool switches): ask for elevation with `pi__things__workspace__ask_elevation`, tell me, and act as soon as it's approved; it expires quickly.
- **Skills here:** `dotfiles-setup` (what goes where, stow, places, checks), `pi-roam-plugin-dev` (Pi Roam plugins), `pi-extension-dev` (pi CLI packages). Read the matching one before starting.
