# Stack · Documentation

For docs-only repos and the docs-heavy portions of mixed repos. The tests are different from code tests — they check prose quality, link integrity, render correctness, and structural conformance to a doc taxonomy (Diataxis).

## Detection signature

Docs-heavy signal (any of):

- `README.md` > 10 KB and disproportionate `.md` / `.mdx` file count
- Site config: `mkdocs.yml`, `docusaurus.config.js` / `.ts`, `hugo.toml` / `.yaml`, `astro.config.mjs` with content collections, `_config.yml` (Jekyll), `book.toml` (mdbook), `antora.yml`
- Content directories: `docs/`, `content/`, `book/`, `site/`, `_posts/`
- Style config: `.vale.ini`, `.markdownlint.jsonc`, `.markdownlint-cli2.jsonc`, `.remarkrc`
- Diagram source: `*.mmd`, `*.puml`, `*.dot` alongside `.md`

LaTeX / academic signal (any of):

- `*.tex` file count > 3 anywhere in the tree (thesis, paper, article layout)
- Common entrypoints: `main.tex`, `thesis.tex`, `paper.tex`, `document.tex`, `manuscript.tex` at any depth
- `.latexmkrc` or `latexmkrc` in repo root
- `*.bib` files (bibliography) alongside `.tex`
- Class / template files: `*.cls`, `*.sty`
- Build outputs (usually gitignored): `*.pdf` sitting next to `main.tex`

If a repo has both code and > 500 `.md` files, treat the docs subtree as its own stack and layer on top of the code stack. If a repo has both `.md` and `.tex` and the `.tex` count exceeds 3, treat it as a **hybrid docs + LaTeX** repo and enable the LaTeX methods below in addition to the markdown ones — academic paper repos with copious markdown notes are common.

## Method table

| Method | Tool | Command | Tier | Counter-metric |
|---|---|---|---|---|
| Markdown lint | [`markdownlint-cli2`](https://github.com/DavidAnson/markdownlint-cli2) | `markdownlint-cli2 '**/*.md' '#node_modules'` | T0 | `.markdownlint.jsonc` versioned; suppressions require inline comment |
| Prose lint | [`vale`](https://vale.sh) | `vale --minAlertLevel=warning docs/` | T0 | Style guide committed under `.vale/`; ignore file reviewed |
| Link check | [`lychee`](https://lychee.cli.rs) | `lychee --no-progress --exclude-mail --cache --max-cache-age 1d '**/*.md'` | T1 | External-link failures categorized: transient vs broken; cache TTL documented |
| Anchor / heading check | `markdown-link-check` or `lychee --include-fragments` | `lychee --include-fragments '**/*.md'` | T1 | Internal anchor links verified against actual headings |
| Table of contents | [`markdown-toc`](https://github.com/jonschlinkert/markdown-toc) or `mdformat-toc` | `markdown-toc -i README.md` (fail if diff after) | T1 | ToC regenerated in the same commit as heading changes |
| Format check | [`mdformat`](https://mdformat.readthedocs.io) or [`markdown-cli`] | `mdformat --check .` | T0 | Zero drift; format config committed |
| Frontmatter schema | `remark-lint-frontmatter-schema` or custom `jq` + `yq` gate | `find . -name '*.md' \| xargs -I{} yq eval -f schema.yq {}` | T1 | Every content type has a schema; missing fields fail |
| Diagram render smoke | [`mermaid-cli`](https://github.com/mermaid-js/mermaid-cli) | `mmdc -i diagram.mmd -o /tmp/diagram.svg` | T1 | Rendered SVG size > 0; syntax errors surfaced |
| Diagram render smoke | [`plantuml`](https://plantuml.com) | `plantuml -tsvg -failfast diagram.puml -o /tmp` | T1 | Same |
| Diagram render smoke | Graphviz | `dot -Tsvg -o /tmp/out.svg diagram.dot` | T1 | Same |
| Code-fence syntax check | [`markdownlint`](https://github.com/DavidAnson/markdownlint) rules `MD040`/`MD048` + language-native | For each fenced block with a lang: run `<lang> -c <content>` or `<lang> --check` | T2 | Every fenced block with a language runs the language's parser |
| Snippet execution (executable docs) | `mdx`, [`carbon`](https://github.com/dwyl/carbon), or bespoke doctest runner | `pytest --doctest-glob='*.md'` (Python) / `cargo test --doc` (Rust) / repo-specific | T2 | Snippet outputs match what the docs claim they output |
| Spellcheck | [`cspell`](https://cspell.org) or `codespell` | `cspell '**/*.md' --config .cspell.json` | T0 | Custom dictionary committed; false positives added, not `//ignore`d |
| Site build smoke | site generator | `mkdocs build --strict` / `docusaurus build` / `hugo --gc --minify` | T1 | `--strict` mode; warnings fail |
| Broken-image detection | `lychee` with local scan or custom | `lychee --include-fragments '**/*.md'` (covers image links too) | T1 | Local images verified to exist; alt text present |
| Humanizer-pattern check | [`humanizer` skill](../../humanizer/SKILL.md) or a custom regex pass | Grep for AI-writing telltales (em-dash frequency, rule-of-three cadence, "It's important to note", "Certainly!") | T4 | High-value docs re-read by a human before publish; LLM-generated deltas > 30% flagged |
| Diataxis conformance | [`diataxis-documentation` skill](../../diataxis-documentation/SKILL.md) + rubric | Judge each doc: tutorial vs how-to vs reference vs explanation; misclassified docs fail | T4 | Doc directory structure reflects the four Diataxis quadrants; each file declares its type in frontmatter |
| Readability | [`hemingway-app`] / [`textstat`] | `textstat --grade-level docs/*.md` | T2 | Target grade-level range documented; long paragraphs (> 5 sentences) flagged |
| Terminology consistency | Vale custom rule + repo glossary | `vale --config .vale.ini --style Repo docs/` | T1 | Glossary is authoritative; new terms added, not silently varied |

## Exact commands the harness scaffolds

Minimal set (any docs-heavy repo):

```sh
markdownlint-cli2 '**/*.md' '#node_modules'
mdformat --check .
lychee --no-progress --exclude-mail --cache --max-cache-age 1d '**/*.md'
```

Recommended additions (proposed via ask_user):

```sh
vale --minAlertLevel=warning docs/
cspell '**/*.md' --config .cspell.json
mmdc -i docs/architecture.mmd -o /tmp/architecture.svg  # or the site's diagram set
mkdocs build --strict       # or docusaurus / hugo / astro equivalent
```

Optional prose-quality gates (T4, judgment-based):

```sh
# Humanizer pattern scan — a heuristic, not a hard gate
grep -rP '(?i)(certainly|it.?s important to note|delve|in the ever-evolving)' docs/ && echo "AI-writing patterns detected"

# Diataxis conformance — a rubric judgment applied per file
# See diataxis-documentation skill for the judgment protocol
```

## Counter-metric pairings (summary)

| Gate | Primary claim | Counter that must also hold |
|---|---|---|
| Markdown lint clean | `markdownlint-cli2` exit 0 | No new `<!-- markdownlint-disable -->` without a linked reason |
| Links green | `lychee` exit 0 | Cache TTL documented; transient failures classified before re-run |
| Site builds | `--strict` exit 0 | Warnings fail the build; navigation surfaces every intended entry point |
| Spelling clean | `cspell` exit 0 | Custom dictionary reviewed; no `.cspell-ignore` growth without discussion |
| Prose passes vale | `vale --minAlertLevel=warning` exit 0 | Style guide is repo-specific, not a generic default |
| Diagrams render | `mmdc` / `plantuml` / `dot` exit 0 | Rendered artifact size > 0 and visually inspected on first commit |
| Fenced code blocks parse | language parser exit 0 for each fence | Every fence declares its language (`MD040`) |
| Docs updated | commit touches `docs/*.md` | Docs answer a new-reader question, not restate the diff (rubric judgment) |
| AI-content clean | humanizer-scan produces no findings | Sample of pages read by a human; readability grade stays in target range |
| Doc taxonomy holds | frontmatter `type:` matches Diataxis quadrant | Directory placement matches type; cross-links go the right direction (tutorials → reference, not the reverse) |

## Known gotchas

- **`lychee` and rate limits**: hitting GitHub `readme` links unauthenticated triggers 429. Pass `GITHUB_TOKEN` env var; `lychee --github-token $GITHUB_TOKEN`.
- **Anchor drift**: `#some-heading` breaks when the heading rewords. Prefer stable anchor annotations (`{#stable-id}` in most flavors) for high-value cross-links.
- **`vale --style` selection**: default install includes no styles. Add `Vocab`, `Terms`, and at most one prose style (Microsoft, Google, Write-good). More styles fight each other.
- **`mkdocs --strict` false positives**: strict mode fails on missing nav entries. If docs are auto-generated (e.g., API refs), configure `mkdocs-awesome-pages` or generate nav pre-build.
- **`docusaurus build` slow**: full site rebuild each PR is minutes. Cache `.docusaurus/` on CI; invalidate on `docusaurus.config` or plugin changes.
- **`mermaid-cli` needs headless Chromium**: on CI, either use `MERMAID_PUPPETEER_EXECUTABLE_PATH` pointing at a preinstalled Chromium, or use the `docker.io/minlag/mermaid-cli` image.
- **`markdown-toc` and reference-style links**: reference links can trip ToC generators. Use inline links for headings that must appear in the ToC.
- **Snippet execution and stateful docs**: doctest-style runners hit shared state issues. Reset test fixtures between fenced blocks; do not chain across code fences.
- **Humanizer pattern false positives**: valid technical prose contains "certainly" (e.g., "the algorithm certainly terminates"). Treat findings as candidates for review, not automatic rejections.
- **Diataxis rubric ambiguity**: the four types have fuzzy boundaries (a how-to that teaches concepts is really a tutorial). When ambiguous, ask the doc author what the reader's task is; that determines the type.

## Method → tier map

```
T0: markdownlint-cli2, mdformat --check, cspell / codespell
T1: lychee, vale, site build (--strict), TOC generation, diagram render, frontmatter schema
T2: fenced-code parser, snippet execution / doctest, readability metrics
T3: (rare in docs — long-run link crawler for external-heavy sites)
T4: humanizer scan, LLM-as-judge for Diataxis conformance, prose-quality rubric
T5: differential (compare production docs against staging build); formal (none — docs are not amenable)
```

## LaTeX methods (fire when `.tex` count > 3)

Academic paper / thesis / manuscript repos have their own toolchain. When the LaTeX detection fires, layer these methods on top of the markdown methods above (a repo can have both).

| Method | Tool | Command | Tier | Counter-metric |
|---|---|---|---|---|
| Build compile | [`latexmk`](https://ctan.org/pkg/latexmk) | `latexmk -pdf -interaction=nonstopmode -halt-on-error main.tex` | T0 | Log contains no `Undefined control sequence`, `Overfull \hbox`, or unresolved `??` refs |
| Syntax / style | [`chktex`](https://www.nongnu.org/chktex/) | `chktex -q -n1 -n8 -n36 main.tex` | T0 | Suppressions require `% chktex ...` inline comment with reason |
| Format check | [`latexindent`](https://ctan.org/pkg/latexindent) | `latexindent -s main.tex -o /tmp/main.formatted.tex && diff main.tex /tmp/main.formatted.tex` | T0 | Format drift near zero |
| Bib lint | [`bibtool`](https://ctan.org/pkg/bibtool) or `biber --tool` | `bibtool -q -s -f '%3d(year)%2n(author)%1p(pages)' references.bib -o references-sorted.bib && diff -u references.bib references-sorted.bib` | T1 | Every entry has required fields; no duplicates |
| Unresolved refs | log parse | `latexmk -pdf ... && ! grep -E 'LaTeX Warning: (Reference|Citation).*undefined' main.log` | T0 | Zero unresolved `\ref` / `\cite` |
| Spell check (LaTeX-aware) | [`aspell`](http://aspell.net) with `--mode=tex` or [`hunspell`](https://hunspell.github.io) with LaTeX filter | `aspell --mode=tex --lang=en --check main.tex` (interactive) or CI-friendly `aspell list --mode=tex --lang=en < main.tex \| sort -u` | T1 | Custom dictionary committed; no `\ignore`-style bypasses |
| Grammar / prose | [`vale`](https://vale.sh) with `.tex` scope OR `alex` | `vale --minAlertLevel=warning main.tex` | T2 | Style guide committed; ignores reviewed |
| Figure / asset check | Custom `grep` on `\includegraphics` + filesystem probe | `grep -oE '\\includegraphics\[.*\]\{[^}]+\}' main.tex \| sed 's/.*{//;s/}//' \| xargs -I{} test -e {}` | T0 | Every referenced figure exists on disk |
| Reproducible PDF | `latexmk` in Docker or via `nix` | `nix build .#thesis` or `docker run --rm -v $PWD:/w texlive/texlive latexmk -pdf /w/main.tex` | T2 | Two builds produce byte-identical PDFs after normalizing timestamps |

### LaTeX-specific gotchas

- **`latexmk` runs `pdflatex` multiple times** to resolve cross-references. On CI, use `-interaction=nonstopmode -halt-on-error` so failures surface immediately instead of hanging on a prompt.
- **Bibliography backend split**: `bibtex` (older) vs `biber` (biblatex). Commit which one is in use; mixing causes cryptic failures.
- **`chktex` false positives on custom macros**: use inline `% chktex NN` markers with a reason, not repo-wide disables.
- **Font caching**: fresh CI runners fetch fonts on first build. Cache `~/.texlive/` or use a full-`texlive-full` container to avoid variance.
- **PDF diffs are noisy**: creation timestamp, `/ID` in `xref`. For reproducibility gates, strip these before comparing: `pdftk main.pdf output - uncompress \| grep -v '/CreationDate\|/ModDate\|/ID'`.
- **Overleaf compatibility**: repos that also compile on Overleaf must avoid `-shell-escape`-only tricks and vendor any custom `.sty` inside the repo.
