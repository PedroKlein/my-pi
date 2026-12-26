# Without the Mac's Pi app: Linux or a cloud container

The repo's scripts look for the desktop app's runtime folder. `PI_RUNTIME_ROOT` points them at one made from npm, and
then `npm run setup`, `scripts/env.sh`, `npm run verify` and `scripts/lab.sh` work unchanged. Applying to Pedro's own Pi
still needs the Mac. Tested on Linux x64 with Pi Roam 1.12.0 and Node 26.15.1; use the version Pedro's Pi runs.

From the repo root, once:

```sh
export PI_RUNTIME_ROOT=/tmp/pi-runtime
rt=$PI_RUNTIME_ROOT/1.12.0
mkdir -p "$rt/pi-roam" "$rt/node"
npm pack node-linux-x64@26.15.1 --silent --pack-destination "$rt"
tar xzf "$rt"/node-linux-x64-26.15.1.tgz -C "$rt/node" --strip-components=1
export PATH="$rt/node/bin:$PATH"
echo '{"private":true}' > "$rt/pi-roam/package.json"
npm install --prefix "$rt/pi-roam" --ignore-scripts --save-exact @earendil-works/pi-roam@1.12.0
npm run setup
```

Pin the version, and install it under Node 26: under Node 22 npm picks 0.0.1, an empty placeholder.

In every new shell: `export PI_RUNTIME_ROOT=/tmp/pi-runtime && source scripts/env.sh`. What the tests need besides:

- **Chromium:** `CHROMIUM_BIN=<path to chrome-headless-shell>`; `scripts/env.sh` only looks in the Mac's Playwright
  folder.
- **`repos`** for places: `go build -o <a folder on PATH>/repos ./cmd/repos` in the tools repo, and `REPOS_ROOT` set to
  an empty folder.
- **`agent-browser`** for browser: `npm i agent-browser` in a scratch folder, its `bin/agent-browser-linux-x64` linked
  onto PATH as `agent-browser`, `AGENT_BROWSER_EXECUTABLE_PATH=<path to chromium>` and `SHELL=/bin/bash`.

Not covered: the Mac app itself and file watching on macOS. Say so when you report.
