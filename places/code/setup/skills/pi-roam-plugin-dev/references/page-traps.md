# Page code and page tests: traps

What Roam's docs don't say, checked against Pi Roam 1.12.0. After a Pi update, check an entry in the source before
relying on it.

## Page code

- **Icons come from `/v1/web`** (`import { AddIcon } from "@earendil-works/pi-roam/v1/web"`). Importing
  `@earendil-works/elanor-icons-react` passes ESLint and `plugin check`, but the Apply fails to build the page ("neither a
  host package nor in the dependencies"): the packages a page may import are the list in `src/web/web-modules.ts`.
- **A contributed theme does nothing**: the page starts with `themes: false` (`src/web/page.tsx`). `plugins/themes` sets
  the `--semantic-color-*` properties on `<html>` instead; an update can rename them, so its test compares them with
  Roam's stylesheet.
- **`RowSheet`'s `onClose` also runs when it unmounts.** Replacing one open sheet with another runs the first one's
  `onClose`, which closes both. Change the open sheet's content instead (`plugins/gateway/src/sheets.tsx`).
- **A popover opened from a drag closes at once**: the click that ends the drag counts as a click outside. Open it after
  that click (`setTimeout`), with `initialFocus={false}` and `finalFocus={false}` to keep the text selection
  (`plugins/annotate/web.tsx`).
- **Roam's `data-*` attributes are not API.** `plugins/annotate` and `plugins/places` read or style some; keep each in
  one place, with a page test that fails when it goes.

## Page tests

- **`browser.wait` takes any promise as true**: it checks `Boolean(<expression>)`. Await a promise with
  `browser.evaluate`.
- **A streamed answer stays split into spans**: look for words that lie inside one text node.
- **The transcript scrolls after its height changes**: wait until an element stands still (`browser.settled`) before
  clicking it.
- **A `*.test.tsx` runs in a page only if it imports `/v1/testing/component`**, itself or through a helper in `test/`.
  Without it Node fails with `Unknown file extension ".tsx"`. Call `componentPage()` once a case; each case gets a new
  document, so nothing needs cleaning up. `plugins/annotate/test/` has three.
- **Too many browser tests at once time out.** On a small machine add `--test-concurrency=2` to the `node --test`
  command.
- **The scripted test model gives a subagent the same turns as the main agent.**
