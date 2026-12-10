# Typst Composer

A DeepSeek Harness Web plugin for composing Typst slide decks from live slide previews.

Open two Typst decks side by side, preview slides and their reveal stages as SVG, drag logical
pages into a new sequence, and send that sequence to an agent to generate an editable deck.

## Features

- Two source columns for comparing decks while composing
- Live SVG previews of slides and reveal stages
- Drag-and-drop page sorter with a grid overview
- One-click dispatch to an agent that writes a new, editable Typst presentation
- Chinese and English UI

## Installation

1. Clone this repository (or unpack the release ZIP) into your workspace.
2. In the DeepSeek Harness Web UI, open **Plugins** → **Add plugin** and select the
   `typst-composer/` directory (the folder containing `package.json`).
3. Start a new session to load the plugin.

The plugin is a local DSH bundle: `cordis.patch.yml` inserts the `@local/typst-composer` row,
and `package.json` declares the Host entry, browser client, locale files, and icon.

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
| `index.js` | Host plugin entry and agent dispatch |
| `store.js` | Draft/deck state and workspace storage |
| `renderer.cjs` | Typst → SVG slide rendering |
| `assembly.cjs` | New deck assembly |
| `client/` | Browser UI sources (composer, sorter grid, thumbnails, locale) |
| `client.js` | Generated browser bundle |
| `locale/` | Chinese and English strings |
| `cordis.patch.yml` | DSH bundle patch |

## License

GPL-3.0. See [LICENSE](LICENSE).
