English | [简体中文](README.zh-CN.md)

# Typst Composer

A DeepSeek Harness Web plugin for composing Typst slide decks from live slide previews.

Open Typst decks side by side, preview slides and their reveal stages as SVG, arrange logical
pages into a new sequence, add your own text slides, and dispatch an agent that turns that
composition into a self-contained, editable Typst project.

![Typst Composer in DeepSeek Harness with two source decks, a target sequence, and an editable text slide](docs/composer.png)

## Features

- Two source panes with tabs, so two decks (or more) can be compared side by side
- Live SVG previews of slides and reveal stages, with an enlarged page view
- Target deck column with drag-and-drop ordering, Undo/Redo, and per-page source pinning
- Text slides: insert a page anywhere and write content as Typst markup (for example `$x^2$`)
- Thumbnail view with a responsive grid, marquee/Cmd multi-select, drag reorder, and
  Insert/Copy/Paste/Delete actions
- Draggable column widths; drafts autosave and reopen with the workspace
- Generation runs on the model you choose, or follows the current session's model
- Every generated deck ships with an independent structural verifier

## Thumbnail view

Select multiple slides and drag them together to reorder the deck.

![Thumbnail view of a seven-slide deck with two slides selected and the Insert, Copy, Paste, and Delete controls visible](docs/thumbnail-view.png)

## Installation

1. Clone this repository (or unpack a release ZIP) into your workspace.
2. In the DeepSeek Harness Web UI, open **Plugins** → **Add plugin** and select the
   `typst-composer/` directory (the folder containing `package.json`).
3. Start a new session and open **Typst Composer** from the sidebar.

The plugin is a local DSH bundle: `cordis.patch.yml` inserts the `@local/typst-composer` row,
and `package.json` declares the Host entry, browser client, locale files, and icon.

## How generation works

When you press **Generate deck**, the plugin:

1. **Freezes the inputs.** Each selected source revision is copied under
   `snapshots/source-N/` with hash-checked project files, and pinned package inputs under
   `packages/`. Later edits to the original decks cannot change the job.
2. **Composes `main.typ`.** For every source it keeps the declarations that surround the
   selected slides — theme rules, fonts, macros, page settings, counters, imports — inside
   that source's own scope. Text slides are inserted as literal, editable Typst markup.
3. **Dispatches an agent** with the frozen composition and a prompt that asks it to finish
   `main.typ`, then run the verifier instead of inspecting pages visually.
4. **Verifies structurally.** The Host runs the same verifier after the agent finishes and
   records the PDF, report, and status on the generation entry.

Text slides are not escaped or flattened: whatever you type is placed between hashed
comment markers and is compiled as Typst. Empty text yields an intentionally blank page;
long prose flows onto consecutive pages after the auto-fit sizes are exhausted.

## Generated job layout

Each job lives in `composed-slides/<deck>-<random>/`:

| Path | Purpose |
| --- | --- |
| `main.typ` | The editable composed deck; the only file the agent is asked to finish |
| `composition.json` | Frozen copy of the draft that produced the job |
| `manifest.json` | Manifest v2: source identities, file hashes, per-item stage mapping, text markers |
| `verify.cjs` | Verbatim copy of `assembly-verify.cjs`, runnable with plain Node inside the job |
| `snapshots/source-N/` | Frozen source projects referenced by scoped setup |
| `packages/` | Pinned Typst package inputs captured from the importing environment |
| `presentation.pdf` | The latest verified compilation of `main.typ` |
| `check-*/report.json` | Detailed per-page report from one verification run |
| `verification-latest.json` | Receipt pointing at the newest report, used to skip redundant re-checks |
| `.composer-baseline-*.json` | Cached text baselines from frozen sources; disposable |

`check-*/` directories and the baseline caches are scratch data: the receipt keeps the newest
valid report and its PDF, and a later run reuses it only while the manifest, `main.typ`, engine,
environment, and dependencies still match.

The agent may add files while fixing the deck, but it must preserve the frozen inputs and the
verifier. Full reference SVGs are no longer copied into new jobs; stage hashes in the manifest
remain the fingerprints used to detect a page being embedded wholesale.

## Verification

`assembly-verify.cjs` is a self-contained structural verifier (Node plus the Typst CLI, with
PDFKit on macOS or `pdftotext` elsewhere). Run it yourself in a job directory with:

```bash
cd composed-slides/<job>
node verify.cjs
```

It compiles `main.typ` once and checks:

- **Frozen inputs** — `composition.json`, manifest, source snapshots, packages, and
  `main.typ` still match their recorded hashes.
- **Compilation** — Typst builds the deck without errors, without reading files outside the
  frozen job, and without embedding whole reference-stage SVGs in the dependency graph.
- **Page structure** — the physical page count equals the sum of source stages plus the
  pages spanned by authored text slides; extra pages are reported.
- **Source stages** — for each selected original physical page, the verifier compiles a fresh
  baseline from the frozen source project and compares the text extracted from the matching
  target page. Page-size changes and text changes are reported with an offset and snippets.
  The only tolerated difference is a standalone page-number line at the page's top or bottom
  margin, because page numbers advance naturally in the new deck.
- **Authored text slides** — the literal markup must survive byte-for-byte between its
  `composer-text-begin`/`composer-text-end` markers, the labels must locate it at the expected
  physical position, and ordinary prose plus inline math must appear in the extracted PDF
  text. Markup-only pages (comments, rules, colors, spacing, `#pagebreak`) are reported as
  structure-only; pages with no extractable text are compared structurally.
- **Portability** — dependencies outside the job directory, missing source baselines, or
  external fonts are surfaced in the report.

Statuses:

- `complete` — structure, page count, and text checks all agree and the job is portable
- `review` — the deck compiled but a check needs a human decision (different text, extra page,
  unavailable baseline, embedded reference, non-portable dependency)
- `error` — the verifier could not finish, for example a Typst compile failure

From the CLI, exit codes are `0` for `complete`, `2` for `review`, and `1` for `error`; the CLI
prints a short summary, while `check-*/report.json` contains every page's result.

Verification is intentionally **structural, not visual**. Typst keeps design specifications in
per-slide structures, so preserving each source's scoped setup and confirming compile, order,
page count, and text catches realistic composition errors far more cheaply than rendering and
diffing every page. Purely visual differences (for example a substituted font) can therefore
go unreported.

## Development

The browser client lives in `client/` and is bundled into `client.js` with esbuild:

```bash
npm install
npm run build:client   # regenerates client.js from client/entry.js
```

Commit the rebuilt `client.js` when changing client sources so installs do not need a build step.

### Layout

| Path | Purpose |
| --- | --- |
| `index.js` | Host plugin entry, tool surface, and agent dispatch |
| `store.js` | Drafts, workspace storage, generation jobs |
| `renderer.cjs`, `renderer-anchors.cjs` | Typst → SVG slide import and source anchors |
| `assembly.cjs` | Job preparation: source freezing, scoped setup, text pages, manifest v2 |
| `assembly-verify.cjs` | Structural verifier, copied into each job as `verify.cjs` |
| `client/` | Browser UI sources (composer, thumbnail grid, thumbnails, locale) |
| `client.js` | Generated browser bundle |
| `locale/` | Chinese and English strings |
| `cordis.patch.yml` | DSH bundle patch |

## Requirements

- DeepSeek Harness with the Web UI
- Typst CLI available to the verifier; the engine recorded in the manifest should match the
  one that rendered the imported decks
- For verification: macOS PDFKit (via `osascript`) or `pdftotext` on other platforms

## License

GPL-3.0. See [LICENSE](LICENSE).
