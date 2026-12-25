/**
 * pi-theme-command — register the `/theme` slash command in pi.
 *
 * The command is the primary way to switch themes from inside pi.
 * Runtime invokes the `themes` CLI from github.com/PedroKlein/tools/cmd/themes.
 * Pi's UI hot-reloads via its own file watcher on `~/.pi/<profile>/themes/current.json`.
 *
 * Slash commands:
 *
 *   /theme                       → open an in-pi picker (ctx.ui.select)
 *   /theme <name>                → apply the named theme directly
 *   /themes wallpaper             → open the wallpaper subpicker
 *   /theme cycle-wallpaper       → skip to the next wallpaper in current theme
 *   /theme random                → apply a random installed theme
 *
 * Tab-completes theme names from ~/.config/themes/*.
 *
 * The actual theme switching goes through the external `theme` CLI (from
 * github.com/PedroKlein/tools/cmd/theme). Pi's UI hot-reloads via its
 * built-in file watcher on ~/.pi/<profile>/themes/current.json (see
 * hooks/pi.sh). No file watcher in this extension, no state polling; pi's own
 * runtime handles reload.
 *
 * It reads theme names via readdirSync(~/.config/themes/*) and uses Pi's
 * bounded process runner for every CLI action.
 *
 * Placement: ~/.pi/agent/extensions/theme-live-reload.ts (auto-discovered).
 * After adding, run /reload once so the command registers.
 */

import { readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import type { AutocompleteItem } from "@earendil-works/pi-tui";

const THEMES_DIR = join(homedir(), ".config", "themes");
const THEME_COMMAND_TIMEOUT_MS = 30_000;

const SUB_COMMANDS = ["wallpaper", "cycle-wallpaper", "random"] as const;
type SubCommand = (typeof SUB_COMMANDS)[number];

function listInstalledThemes(): string[] {
	try {
		return readdirSync(THEMES_DIR)
			.filter((name) => !name.startsWith(".") && name !== "backgrounds")
			.filter((name) => {
				try {
					return statSync(join(THEMES_DIR, name)).isDirectory();
				} catch {
					return false;
				}
			})
			.sort();
	} catch {
		return [];
	}
}

export default function (pi: ExtensionAPI) {
	const runThemeCli = (args: string[]) =>
		pi.exec("themes", args, { timeout: THEME_COMMAND_TIMEOUT_MS });

	pi.registerCommand("theme", {
		description: "Switch the system-wide theme (uses the `theme` CLI)",

		getArgumentCompletions: (prefix: string): AutocompleteItem[] | null => {
			const themes = listInstalledThemes();
			const options = [...themes, ...SUB_COMMANDS];
			const lowered = prefix.toLowerCase();
			return options
				.filter((opt) => opt.toLowerCase().startsWith(lowered))
				.map((opt) => ({
					value: opt,
					label: opt,
					...(SUB_COMMANDS.includes(opt as SubCommand)
						? { description: `(${opt} sub-command)` }
						: {}),
				}));
		},

		handler: async (rawArgs, ctx) => {
			const arg = rawArgs?.trim() ?? "";

			// -- No arg: open in-pi picker
			if (arg.length === 0) {
				const themes = listInstalledThemes();
				if (themes.length === 0) {
					ctx.ui.notify("No installed themes found in ~/.config/themes", "warning");
					return;
				}
				const choice = await ctx.ui.select("Pick a theme:", themes);
				if (!choice) return;
				const result = await runThemeCli(["set", choice]);
				if (result.code !== 0) {
					ctx.ui.notify(
						`themes set ${choice} failed: ${result.stderr || result.stdout}`,
						"error",
					);
				} else {
					ctx.ui.notify(`Theme: ${choice}`, "info");
				}
				return;
			}

			// -- Sub-commands
			if (arg === "wallpaper") {
				// The `themes wallpaper` interactive TUI needs a TTY; pi child
				// processes are non-TTY, so we build the picker via ctx.ui.select
				// from `themes wallpaper list --json`, then commit via
				// `themes wallpaper set <path>`.
				const list = await runThemeCli(["wallpaper", "list", "--json"]);
				if (list.code !== 0) {
					ctx.ui.notify(
						`wallpaper list failed: ${list.stderr || list.stdout}`,
						"error",
					);
					return;
				}
				let paths: string[] = [];
				try {
					paths = JSON.parse(list.stdout || "[]");
				} catch {
					ctx.ui.notify("wallpaper list: invalid JSON", "error");
					return;
				}
				if (paths.length === 0) {
					ctx.ui.notify("No wallpapers for current theme", "warning");
					return;
				}
				const pick = await ctx.ui.select("Wallpaper", paths);
				if (!pick) return;
				const commit = await runThemeCli(["wallpaper", "set", pick]);
				ctx.ui.notify(
					commit.code === 0
						? `Wallpaper: ${pick.split("/").pop()}`
						: `set failed: ${commit.stderr || commit.stdout}`,
					commit.code === 0 ? "info" : "error",
				);
				return;
			}

			if (arg === "cycle-wallpaper") {
				const result = await runThemeCli(["wallpaper", "next"]);
				ctx.ui.notify(
					result.code === 0
						? "Wallpaper cycled"
						: `cycle failed: ${result.stderr || result.stdout}`,
					result.code === 0 ? "info" : "error",
				);
				return;
			}

			if (arg === "random") {
				const themes = listInstalledThemes();
				if (themes.length === 0) {
					ctx.ui.notify("No installed themes", "warning");
					return;
				}
				const choice = themes[Math.floor(Math.random() * themes.length)];
				const result = await runThemeCli(["set", choice]);
				ctx.ui.notify(
					result.code === 0 ? `Random: ${choice}` : `set ${choice} failed`,
					result.code === 0 ? "info" : "error",
				);
				return;
			}

			// -- Bare theme name: `/theme rose-pine`
			const themes = listInstalledThemes();
			if (!themes.includes(arg)) {
				ctx.ui.notify(
					`Unknown theme: ${arg}. Installed: ${themes.slice(0, 5).join(", ")}${themes.length > 5 ? ", …" : ""}`,
					"error",
				);
				return;
			}
			const result = await runThemeCli(["set", arg]);
			if (result.code !== 0) {
				ctx.ui.notify(
					`themes set ${arg} failed: ${result.stderr || result.stdout}`,
					"error",
				);
			} else {
				ctx.ui.notify(`Theme: ${arg}`, "info");
			}
		},
	});
}
