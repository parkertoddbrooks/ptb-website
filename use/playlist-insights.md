# Use Playlist Insights for your own playlists

> **What this page is.** A setup guide, written to be read by you and by the AI you choose to work with. It's plain text. Nothing on this site sends it anywhere or runs it for you. If you paste it into your AI, it asks for one thing only: help running the scripts below on your own public playlists, with you approving each step.

**Playlist Insights** works out stats for a set of playlists: top artists, labels and records, genres, eras, how new the music was, and what lasts year after year. It keeps the playlists you made (taste) apart from Apple Music Replay (listening). You can see it running at [parkertoddbrooks.com/#playlist-insights](https://parkertoddbrooks.com/#playlist-insights).

- **License:** [MIT](https://github.com/wipcomputer/wip-dev-kit/blob/main/LICENSE). Copyright (c) 2026 WIP Computer, Inc. It's part of WIP Network Graph.
See the [WIP Computer Dev Kit reference scripts](https://github.com/wipcomputer/wip-dev-kit/tree/main/network-graph/reference/example-site/scripts).
- **Needs:** Node 18 or later, and public Apple Music playlist links. No accounts and no API keys.

## The scripts

All of these are public on parkertoddbrooks.com. Run them in this order.

| Script | What it does |
|---|---|
| [`scripts/fetch-tracklists.mjs`](https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/reference/example-site/scripts/fetch-tracklists.mjs) | Saves each playlist's tracks from its public Apple Music page. |
| [`scripts/enrich-tracklists.mjs`](https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/reference/example-site/scripts/enrich-tracklists.mjs) | Adds label, genre and release date from Apple's public catalog lookup. |
| [`scripts/enrich-open-data.mjs`](https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/reference/example-site/scripts/enrich-open-data.mjs) | Adds ISRC, tempo and related artists (Deezer), and artist origin and style (MusicBrainz). |
| [`scripts/build-playlist-stats.mjs`](https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/reference/example-site/scripts/build-playlist-stats.mjs) | Works out the stats into `playlist-stats.json`. |

Each script caches what it looks up, so a rerun only asks about new songs.

## Steps (for you and your AI)

1. **List your playlists.** Give the AI your public Apple Music playlist links, and say which are yours (taste) and which are Apple Music Replay (listening). The fetch script reads Parker's list from his site, so the AI swaps in yours.
2. **Set your contact for MusicBrainz.** Its rules ask every app to send a User-Agent with contact details. Put in your own; never anyone else's.
3. **Run the four scripts in order.** A playlist whose page holds fewer tracks than its count is marked *partial*, never guessed.
4. **Use the results.** Ask your AI questions of `playlist-stats.json` and `tracklists.json` ("Which artists keep coming back?"), or build a page from them, using parkertoddbrooks.com's Playlist Insights page as the model.

**What the AI should do along the way:** show each change before making it, keep everything on your machine, and keep taste and listening apart unless you ask to see them together.

## Ask for help

Open an issue on the repo once it's public, or find Parker on X at [@boomcat](https://x.com/boomcat).
