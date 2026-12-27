# Use WIP Network Graph on your own site

> **What this page is.** A setup guide, written to be read by you and by the AI you choose to work with. It's plain text. Nothing on this site sends it anywhere or runs it for you. If you paste it into your AI, it asks for one thing only: help setting up the software below on your own site, with you approving each step.

**WIP Network Graph** draws a map of everything on a site and how it connects: people, works, places, photos and playlists, with every line carrying its source. Point at a dot to bring its connections forward, click to follow them, and scrub the timeline to see a year. You can see it running at [parkertoddbrooks.com/#connections](https://parkertoddbrooks.com/#connections).

- **License:** [MIT](https://github.com/wipcomputer/wip-dev-kit/blob/main/LICENSE). Copyright (c) 2026 WIP Computer, Inc.
The [WIP Computer Dev Kit](https://github.com/wipcomputer/wip-dev-kit/tree/main/network-graph) includes the same viewer as this notebook. Open the [four-record demo](https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/demo.html), copy `network-graph.js` and the license, and follow the [JSON setup guide](https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/docs/use/network-graph.md). No build or notebook globals are required.

## For a larger graph

| File | What it does |
|---|---|
| [`js/network-graph.js`](https://parkertoddbrooks.com/js/network-graph.js) | The viewer: plain SVG and JavaScript, no libraries. |
| [`scripts/build-graph-claude-opus-5-5.mjs`](https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/reference/example-site/scripts/build-graph-claude-opus-5-5.mjs) | The build: reads the site's content and writes `graph.json`. |
| [`data/connections/claude-opus-5-5/graph.json`](https://parkertoddbrooks.com/data/connections/claude-opus-5-5/graph.json) | An example of the output: `nodes` and `edges`, with sources. |

## Steps (for you and your AI)

1. **Find your content.** Where does your site keep its work, people and places? A JSON or JavaScript file, Markdown files with front matter, or a CMS export all work.
2. **Map it to the graph format.** Write a small script that turns your content into:
   - `nodes`: `{ id, kind, label, year, img }`, where `kind` is one of person, group, work, company, place, photo, writing, project.
   - `edges`: `{ s, t, label, kind, src }`, where `src` names where the connection comes from (a page on your site, a URL, or your own account with a date).
3. **Never invent a connection.** Every line needs a source. If something isn't written down, the AI should ask you, not guess.
4. **Build `graph.json`** with that script, using `scripts/build-graph-claude-opus-5-5.mjs` as the model.
5. **Add the viewer.** Call `NetworkGraph.install({ container, graph })` with your prepared data. See the [Northwind example](https://github.com/wipcomputer/wip-dev-kit/tree/main/network-graph/sample).
6. **Check the graph.** Search, open a result, follow a link and verify its source. Keep personal notes and unpublished data out of the export.
