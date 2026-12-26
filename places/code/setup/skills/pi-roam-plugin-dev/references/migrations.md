# Stored data: versions and migrations

The full rules are `pi:data` (`pi__docs__tools__read({ doc: "pi:data" })`). Read its sections "Footguns" and
"The test every change needs" before writing a migration; this file is the short map plus how `pedroklein.places`
does it.

## What to bump, by what is stored

| Stored | Change it with |
| --- | --- |
| `<plugin>.table(...)` | keep `TableV1` as is; `export const Table = evolveTable(TableV1, (t) => t.add/rename/drop/rows/...)` (`evolveTable` from `@earendil-works/pi-roam/v1`), one `evolveTable` per version |
| `json(...)` column | `t.json(name, json(schema, { version: n, migrate }))` inside `evolveTable` |
| `<plugin>.document(...)`, `<plugin>.thingValue(...)` | higher `version` plus `migrate(old, from)` |
| a kind's state, ticks, input | `KindV1.evolve(...)` and `accepts` for older holders in `thingServer` |
| a `local`/`remote` contract | its wire `version` (or `evolve`); migrates nothing stored |

Not a stored change: branded ids (`str<ThingId>()`), wire-schema patterns and bounds. A stored change: renaming a
column, a table, a document or a kind (a new name is new, empty storage; the data does not follow).

## Rules that bite

- `migrate` is pure and total: it answers for every value any store may hold (old, odd, empty). A throw leaves the
  owner `broken`. A `rows` patch that throws leaves the table half-migrated; the only allowed fix is editing that same
  version's patch.
- Never edit a shipped version step, never reuse a version number, keep every old version in code.
- No down-migrations: once the running Pi has applied a bump, reverting the code makes the store refuse to open.
- The test: write with the old definition (an object of the store's own name serving the V1 table), close, reopen
  with the new code, read back. `pi:data` "The test every change needs" has a copyable one.

## How `pedroklein.places` did it

`plugins/places/server.ts`, commit `e2c898f`: the tool switches thing value (a stored list of switches off) went to
version 2 when `import` and `export` switches were added; `migrate` keeps only strings that are still known switches:

```ts
const ToolSwitches = placesPlugin.thingValue(ToolsKind, "switches", {
	...switchesValue(TOOL_SWITCHES),
	version: 2,
	migrate: (old) =>
		Array.isArray(old)
			? old.filter(
					(s): s is (typeof TOOL_SWITCHES)[number] =>
						typeof s === "string" && (TOOL_SWITCHES as readonly string[]).includes(s),
				)
			: [],
});
```

Note the shape: an `unknown` old value, guarded, never throwing. That change shipped **without** an old-store test
(nothing in `plugins/places/test/` opens a version-1 store); add one with the next migration rather than copying that
gap. Everything else in places (`src/store.ts` tables, `contract.ts` kinds) is still at version 1.
