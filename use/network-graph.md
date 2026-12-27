# Use WIP Network Graph on your own site

> **What this page is.** A setup guide, written to be read by you and by the AI you choose to work with. It's plain text. Nothing on this site sends it anywhere or runs it for you. If you paste it into your AI, it asks for one thing only: help setting up the software below on your own site, with you approving each step.

**WIP Network Graph** draws a map of everything on a site and how it connects: people, works, places, photos and playlists, with every line carrying its source. Point at a dot to bring its connections forward, click to follow them, and scrub the timeline to see a year. You can see it running at [parkertoddbrooks.com/#connections](https://parkertoddbrooks.com/#connections).

- **License:** [MIT](https://github.com/wipcomputer/wip-dev-kit/blob/main/LICENSE). Copyright (c) 2026 WIP Computer, Inc.
- **Dev Kit Network Graph guide (`wipcomputer/wip-dev-kit`):** [https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/SKILL.md](https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/SKILL.md)

The reusable viewer lives in `wipcomputer/wip-dev-kit` (`network-graph/`). Open the four-record demo, copy `network-graph.js` and `LICENSE`, and follow the JSON setup guide. No build step or notebook globals are required.

## Files and demos

Every GitHub link below points to a directly fetchable plain-text URL (`raw.githubusercontent.com`) so web-only AIs can read it without cloning.

| What | Repo and path | Direct URL |
|---|---|---|
| Dev Kit guide | `wipcomputer/wip-dev-kit`: `network-graph/SKILL.md` | [https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/SKILL.md](https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/SKILL.md) |
| Four-record demo | `wipcomputer/wip-dev-kit`: `network-graph/demo.html` | [https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/demo.html](https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/demo.html) |
| JSON setup guide | `wipcomputer/wip-dev-kit`: `network-graph/docs/use/network-graph.md` | [https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/docs/use/network-graph.md](https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/docs/use/network-graph.md) |
| Northwind example page | `wipcomputer/wip-dev-kit`: `network-graph/sample/index.html` | [https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/sample/index.html](https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/sample/index.html) |
| Northwind example data | `wipcomputer/wip-dev-kit`: `network-graph/reference/example-site/data/graph-example.json` | [https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/reference/example-site/data/graph-example.json](https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/reference/example-site/data/graph-example.json) |
| Viewer (canonical) | `wipcomputer/wip-dev-kit`: `network-graph/network-graph.js` | [https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/network-graph.js](https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/network-graph.js) |
| Viewer (live site copy) | `parkertoddbrooks.com`: `js/network-graph.js` | [https://parkertoddbrooks.com/js/network-graph.js](https://parkertoddbrooks.com/js/network-graph.js) |
| Graph build (generic reference) | `wipcomputer/wip-dev-kit`: `network-graph/reference/example-site/scripts/build-graph-claude-opus-5-5.mjs` | [https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/reference/example-site/scripts/build-graph-claude-opus-5-5.mjs](https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/reference/example-site/scripts/build-graph-claude-opus-5-5.mjs) |
| Graph build (this site's copy) | `parkertoddbrooks/ptb-website`: `scripts/build-graph-claude-opus-5-5.mjs` | [https://raw.githubusercontent.com/parkertoddbrooks/ptb-website/main/scripts/build-graph-claude-opus-5-5.mjs](https://raw.githubusercontent.com/parkertoddbrooks/ptb-website/main/scripts/build-graph-claude-opus-5-5.mjs) |
| Example output | `parkertoddbrooks.com`: `data/connections/claude-opus-5-5/graph.json` | [https://parkertoddbrooks.com/data/connections/claude-opus-5-5/graph.json](https://parkertoddbrooks.com/data/connections/claude-opus-5-5/graph.json) |

## Steps (for you and your AI)

1. **Find your content.** Where does your site keep its work, people and places? A JSON or JavaScript file, Markdown files with front matter, or a CMS export all work.
2. **Map it to the graph format.** Write a small script that turns your content into:
   - `nodes`: `{ id, kind, label, year, img }`, where `kind` is one of person, group, work, company, place, photo, writing, project.
   - `edges`: `{ s, t, label, kind, src }`, where `src` names where the connection comes from (a page on your site, a URL, or your own account with a date).
3. **Never invent a connection.** Every line needs a source. If something isn't written down, the AI should ask you, not guess.
4. **Build `graph.json`** with that script, using the generic reference build script in `wipcomputer/wip-dev-kit` (`network-graph/reference/example-site/scripts/build-graph-claude-opus-5-5.mjs`, https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/reference/example-site/scripts/build-graph-claude-opus-5-5.mjs) or this site's adapted copy in `parkertoddbrooks/ptb-website` (`scripts/build-graph-claude-opus-5-5.mjs`, https://raw.githubusercontent.com/parkertoddbrooks/ptb-website/main/scripts/build-graph-claude-opus-5-5.mjs) as the model.
5. **Add the viewer.** Call `NetworkGraph.install({ container, graph })` with your prepared data. See the Northwind example in `wipcomputer/wip-dev-kit` (page: https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/sample/index.html, data: https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/reference/example-site/data/graph-example.json).
6. **Check the graph.** Search, open a result, follow a link and verify its source. Keep personal notes and unpublished data out of the export.
