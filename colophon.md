# Colophon: parkertoddbrooks.com

How every piece of this site works, so you, or your agent, can read it, talk to it, or rebuild any part of it. The website itself (code, design, layout) is MIT (see https://github.com/parkertoddbrooks/ptb-website/blob/main/LICENSE and https://parkertoddbrooks.com/#license): take what you want. Parker's work on it (imagery, art, writing, music) is copyright, all rights reserved. Paths are relative to https://parkertoddbrooks.com/.

## Make your own

1. Copy index.html, css/, js/ and scripts/ from this site.
2. Replace js/content.js with your own words, dates, links and images (same shape: it sets window.SITE).
3. Run `node scripts/build-md.mjs` to write index.md, llms.txt, colophon.md and the search data.
4. Serve the folder from any static host. For playlists: `node scripts/fetch-tracklists.mjs`, then `enrich-tracklists.mjs`, `enrich-open-data.mjs` and `build-playlist-stats.mjs`.
5. Or ask your agent: "Read https://parkertoddbrooks.com/colophon.md and build me the `<feature>` from it."

## How the Site Is Built

### One page

The whole site is one static HTML file; pages are addresses after the # (#home, #blog, #works, #tech, #playlists, #profile, #playlist-insights, #connections, #energy-grid, #terms, #privacy, #license, #credits).

How: Each page is a `<section data-page="...">`; a small router shows the one that matches location.hash.

Where: index.html (sections), js/shared.js → installRouter()

### One content file

Every word, date, link and image path lives in one file; the page draws itself from it.

How: js/content.js sets window.SITE; the render code in index.html builds every list from it.

Where: js/content.js; index.html (render code after the markup)

### Build step

One command refreshes everything generated: the Markdown copy, llms.txt, colophon.md, search data, and cache-busting stamps on script and style links.

How: Node reads content.js and writes the files; stamp-assets adds ?v= fingerprints.

Where: scripts/build-md.mjs, scripts/stamp-assets.mjs

### No framework

Plain HTML, CSS and JavaScript; no build tools beyond Node for the scripts; host it on any static server.

Where: index.html, css/tokens.css, js/

### Sizes

Phone up to 599px, tablet 600 to 833px (menu button), laptop 834 to 1023px, desktop 1024px and up; content in a centered column up to 1152px.

How: CSS media queries; the column is padding: max(64px, calc(50% - 576px)).

Where: index.html (styles)

## Moving Around

### Top bar dropdowns

Words, Works and Tech open a list of their sections from a small arrow.

How: Buttons beside the nav links toggle a panel built from each page's section headings.

Where: index.html → navDropdowns(), buildJumpsMenus

### Phone menu

A menu button opens the pages and their sections on phones and tablets.

Where: js/gestures.js → mobileMenu()

### Breadcrumbs

Not on Home; on Profile only once the photo has gone by. While you scroll yourself (finger, wheel or trackpad, scroll keys; not when a link or menu item jumps you to a section), once a page's title has gone up under the top bar, a slim strip below it says where you are, in the menu's full names (Technology & Research › WIP Computer › Software Platform; on a narrow screen the earlier parts shorten with ..., the current section never); it fades out about a second after you stop (it stays while the pointer is on it), and the page name goes back to the top.

How: Hangs from the top bar (absolutely positioned), so it never pushes the page; the current section is the last heading above the bar.

Where: index.html → breadcrumbs(); class .crumbs

### Home feed

A curated two-column index of essays, stories, mixes, art and technology excerpts in independent vertical stacks, with expandable stories and an infinity reveal (More loose notes) at the bottom. Versioned alongside the original Home layout under a site-wide Design and page-version registry.

How: Card order and metadata live in data/home-feed.json; js/home-feed.js renders the feed and manages version state.

Where: data/home-feed.json, css/home-feed.css, js/home-feed.js

### Back pill

Clicking an internal Explore link opens a floating Back pill beneath the top bar wordmark that returns you to the exact page and scroll position you left. It shifts dynamically beneath the scroll breadcrumb strip and the Previous runway divider line.

How: A history stack in js/home-feed.js records origin route and scrollY and keeps CSS top-offset variables in sync.

Where: js/home-feed.js, css/home-feed.css

### Page to page

Desktop: keep scrolling past the end and the next page slides up once you're 20% of a screen past the footer, the top bar filling as you push. Phones and tablets, like a feed: scroll on past the footer into "Next" and half a screen in the next page slides up; each page opens just past a "Previous" runway above its title, and scrolling up into it half of a screen brings the previous page down (clear of Safari's pull-to-refresh). A slower, gentler slide. The slide ends where the new page rests (under the top bar), and the rest of the trackpad swipe that turned the page is absorbed, so the page stops where it lands instead of coasting past its top and snapping back.

How: Wheel and scroll pressure is measured at the page's end; the next route's nav item shows the progress. On phones, .next-runway after the footer and .prev-runway above the page; window.PTB.pageTop() is where a page starts.

Where: js/gestures.js → snapScroll(), labelPrev(), settleTop()

### Through the years

At the foot of Profile, photos of Parker, in the order he chose, in the same grid and viewer as Photography; two icons beside the heading switch between small thumbs (the default, half size) and normal; clicking the heading opens the viewer on the first picture; each caption is the title, then the year, place and photographer on their own lines. A photo can take the museum-label caption (label: true; Dazed and Confused first): the artist, then the title in italics and the year, the place, what it is; then the note, apart and quieter; left-aligned, starting at the picture's left edge. On a phone, where the picture runs edge to edge, the label keeps 20px from both sides of the screen and takes the width between them. Every photo in Through the years takes the museum label (label: true on the section): the artist (the credit's name, "Photo by" dropped; other credits word for word; else Photographer unknown), the title in italics and the year, the place, what it is, then the note. A self-portrait is by Parker Todd Brooks, titled Untitled unless it has a title, with Self-portrait as what it is. A photo can say who is in it (who: "Parker Todd Brooks and Rory Cochrane (L-R)"), the first line of the quieter note area, the note below it. A photo of a work by someone else can name that work's artist (artist: "Unidentified artist") and the work's year on the label (labelYear: "Year Unknown"), the photo's own credit and year staying in its data. A label can carry plain words after the italic title (titleAfter: " World premiere poster") and a link inside the note (noteLink: the words to link and where; it opens in a new tab). On wider screens the label column is about 0.45 of the picture's width but at least 360px, so a tall poster's note stays readable. Each photo's label reads: who made it (artist, else the credit's name, else Photographer unknown); the title in italics and the year; where (place: City, State, Country); the format (format: 35mm film still, Digital still...); then, set apart and quieter, what it is (desc: Band photo, a venue, who it was with), who is pictured (pictured), and the note. A venue (venue: CalArts, Der Goldene Hahn...) keeps a field of its own, shown first in the quiet area, and the Network Graph keeps it as a place. The label is as wide as the picture on wider screens. Only a label with copy that is too long for the screen turns the viewer top aligned and scrolling, the dots staying pinned on top; anything that fits stays centred. A photo with no place reads Location unknown on its label. Any gallery item can carry the same museum label (label: true with its own artist or credit, title, date, place, format and what it is): the ERA Protocol cards are the first in Technology & Research. A Writing row can show the same gallery as a Technology & Research entry (galleryOf: its anchor), so the ERA Protocol cards appear in both places from one list.

How: Data in content.js → profile.years.photos (title, detail, year, place, credit, src, thumb, width, height); the grid reuses .ce-gallery / .ce-shot and data-gallery="profile-years".

Where: index.html (search: profile-years)

### Read more

A long write-up under a Works entry (e.g. Rich-in-Craft in Fashion) is folded behind "▸ Read more", like a playlist's Tracklist; the triangle turns as it opens.

How: story: on the entry in content.js; Fashion and Filmography entries fold it. press: { quote, features, mentions [name, date] }: the quote shows outside, always; feature cards and the dated list go inside Read more; no links. Press images and the entry's photos are one gallery in the viewer (photos first). A Fashion or Filmography entry with photos and no link: its title opens the photos.

Where: index.html → filmographyEntry(), pressBlock() (.ce-more, .ce-press)

### Headline pictures

A Works entry's headline can open pictures in the viewer instead of going to a link (the Marshmello DJ Mix opens its Billboard No. 1 chart and Parker's selfie with Arjan); its links stay on the right. A small image icon shows at the headline's right on hover (faintly, always, on touch screens) so it reads as pictures, not a link.

How: titlePic: { src, width, height, caption, alt } for one picture, or titleGallery: [ ... ] for a set, on the entry in content.js. A set item can be a video (video: path, src: its still): it plays muted and looping with controls; clicks on it go to the controls.

Where: index.html → titlePicLink(), titleGalleryLinks(), discographyEntry()

### Project notes

On Technology & Research, an entry can carry a Project note: paragraphs with links in the text, in-site jumps (→), and a picture whose phrase opens it (image icon). The picture also gets its own link under the note, above the other links there.

How: The note is Markdown-ish text in content.js (techGroups → items → note); image.text is the phrase that links, image.link the label of the link underneath.

Where: index.html → noteHtml(), notePicLink()

### Section links

Under each page title, a line of its sections that jump to them.

How: Built from the page's .credit-section-title headings; sections get ids from their names.

Where: index.html (search: data-jumps)

### Drifting titles

Page titles move at different speeds as you scroll.

Where: index.html → parallax()

## Pictures

### Viewer

Any picture marked with the small image icon opens full screen, on black; a sun in the top right turns it white, a moon back. Under the picture, its title, then each detail on its own line (for photos: the date, then the place). In a set, a row of dots pinned at the top of the screen, five at a time (the current one dark), with an arrow each side (none before the first photo or after the last); from the fifth to the sixth the row slides over; tap a dot to jump. The controls (arrows, dots, sun/moon) fade after about two seconds of stillness, leaving the picture and its words; any move, touch, key or new photo brings them back. A set never wraps round: pulling the first picture right or the last one left fades in a round × at that edge (white on black, black on white) and letting go past about 30% of the width closes the viewer, as do the end arrow (an × there on desktop) and ← or → at the ends, while a mode button's note keeps its arrow right over the button even when the note shifts to stay on screen. The end × sits level with the middle of the picture and is translucent, filling in from a faint wash to nearly solid as you pull.

How: One viewer element for the whole site; any a.pic-link with data-pic opens it. data-caption is "Title | details | ...": the part before the first | is the title.

Where: js/photo-viewer.js; classes .pic-view, .pic-link

### Sets

Links that share a data-gallery name become a set. Two icons beside the sun/moon pick how it steps (remembered); rolling over one shows a short dark note saying what it does, as on wip.computer (on phones a tap switches and a press and hold shows the note, above the buttons): Continuous (∞) runs through every picture on the whole site, page by page in the menu's order (Home, Words, Works, Tech, Playlists, Profile), and within a page in page order (gallery photos, single covers, playlist covers; each once), and closing leaves you where you opened it; Standard (one card, the default) keeps to the one gallery, and past its end the viewer closes and leaves you where you opened it. In a set: arrows beside the picture; click or tap the left half of the picture to go back, the right half to go forward (the cursor shows which); ← → keys; click outside or Esc to close. On phones the photo runs edge to edge and follows your finger (only the photo moves; its words fade until the next one is in, and the page underneath doesn't scroll): swipe past a fifth of the screen (or flick) and it slides to the next; the sun/moon sits at the bottom right.

How: The set is every a.pic-link[data-gallery] with that name, in page order.

Where: js/photo-viewer.js → showAt(), next()

### End of a set

On desktop, going past the last picture closes the viewer and scrolls to the next section.

Where: js/photo-viewer.js → next()

### Covers

Drawn covers open the colour original or a set of photos. A record can carry more pictures (proofs, inserts): its cover opens them, starting with the colour original.

How: data-gallery-start on the cover opens its set; otherwise data-pic points to the original.

Where: index.html → renderCover()

### Peek

On desktop, resting on some links shows a small preview card.

How: Links with data-peek show that image near the pointer.

Where: index.html → peek()

## Lists

### Rows

Works, Words and Tech list entries as rows: year, picture, title, details, credits, and links on the right; the title links to its main place. A piece that ran only in print opens a photo of the page instead. Tech › Product Work shows each project's photos as a row that opens the viewer.

How: Each entry is an object in content.js; one function draws a row from it.

Where: index.html → entry(), discographyEntry(), filmographyEntry(); js/content.js → works, blog, techGroups

### Linked hover

Rolling over a row's title lightens its main link too, and the other way round.

Where: index.html (styles: .is-default)

### Photography views

A small grid of every photo (the default, half-size thumbs), the normal grid, or rows with captions; three icons beside the heading switch.

How: Both are drawn; data-ph-view on the section shows one.

Where: index.html (search: ph-section); js/content.js → works.photography

## Playlists

### Playlist rows

Each playlist: date, cover square, title, Apple Music link, Tracklist.

Where: index.html → playlistCard; js/content.js → playlists, djPlaylists, listenPlaylists

### Tracklist

A playlist's records open under it on a click (a second click closes them); rolling over does nothing.

How: Records load from tracklists.json on first open.

Where: index.html → showTracks(), hideTracks(); data/tracklists.json

### Get any playlist's tracks

Reads a public Apple Music playlist page and saves every record: title, artists with Apple ids, album, duration. No account.

How: The page ships its data in a serialized-server-data script; the script walks it for tracks.

Where: scripts/fetch-tracklists.mjs

### Labels, genres, dates

Adds each record's label (from the album's ℗ line), genre and release date.

How: Apple's public lookup API (itunes.apple.com/lookup), batched and cached.

Where: scripts/enrich-tracklists.mjs

### Tempo and artists

Adds tempo and related artists (Deezer) and where artists are from (MusicBrainz). Free, no accounts.

Where: scripts/enrich-open-data.mjs

### Stats

Top artists, labels and records, for Parker's playlists (taste) and Apple Replay (listening) separately; genres; eras; how new the music was; year by year; what lasts; and each playlist's own numbers (shown at the top of its Tracklist).

How: Worked out once into a JSON file the pages read.

Where: scripts/build-playlist-stats.mjs → data/playlist-stats.json; index.html → renderInsights(), playlistInsight()

### Prompt playlists

A playlist that is a sentence ("every record by Kelly Lee Owens..."), rebuilt from Apple's catalog each build, with its versions kept. Built; off the page until it can search everything Apple Music can.

How: Each version stores the prompt and how it was read (artists, groups, what to skip); the script applies the reading.

Where: js/content.js → promptPlaylists; scripts/resolve-prompt-playlists.mjs → data/prompt-playlists.json

## Small Things

### Playlists title

Click it.

Where: index.html → playlistsTitle()

### Profile photo

Tap it: the next portrait, with its photographer's credit.

Where: index.html → profilePhotos()

## Reading and Talking to the Site

### Connections

A network map of the notebook at #connections (link in the footer: Network Graph). One map that holds still while the camera moves: point at a dot to bring its connections forward, click to glide there with the line you followed still lit, Back for the previous step. Each photo in Through the years is a dot with its picture, and some carry "At the time" and "What came later". Object types switch on and off, each button showing the shape that type has on the map (so the buttons are the key); Years: a button per decade (combine several) and a bar per year (tap one for just that year), with a short key to the lines below; a Profile chapter named after companies (Beats Music & Topspin Media) links to each company, and a fact that names one goes to that company's dot; scripts/graph-gaps.mjs checks every dot against every other (same thing as two dots, named together on the site but not linked, friends of friends) and lists the gaps to confirm; on phones the details come up as a sheet over the map, which slides away once you scroll past the map and comes back with it; the panel has Links, Properties and Sources. Lines come from credits, links, the writing, my own account (firsthand) and public sources (Bandcamp, profiles), each with its source. A Filter picks whose map: each AI model builds its own. Playlists are object types too: My playlists (taste) and Apple Music Replay (listening), off until chosen; their names count under Artists and Labels.

How: Built from content.js and the tracklists; relationships stated only in the writing live in story-links.json with their quotes. The site mounts the Dev Kit viewer through NetworkGraph.mount().

Where: scripts/build-graph-claude-opus-5-5.mjs → data/connections/claude-opus-5-5/graph.json, playlists.json; js/network-graph.js

### index.md

The whole site as Markdown: every entry with its date, type and links.

How: Generated by the build step.

Where: /index.md

### llms.txt

Where an AI starts: what it can read, talk to and reuse.

Where: /llms.txt

### Data files

Every playlist record, the stats, the notes, the prompt playlists, as JSON and Markdown.

Where: /data/

### Search data

Structured data (JSON-LD) in the page: the person, bands and releases.

How: Built from content.js by the build step.

Where: index.html (application/ld+json)

### MCP

Read-only Streamable HTTP MCP endpoint at /mcp (powered by WIP Computer Web MCP Kit) so assistants can search entries, read Markdown pages, and traverse the Network Graph. Paired with /api (JSON discovery), /sitemap.md, /llms.txt, /skills.md, and /rss.xml.

How: Generated deterministically from js/content.js and verified by scripts/check-site.mjs.

Where: mcp/site.config.json, mcp/build-index.mjs, mcp/entries.json, api.json, sitemap.md, skills.md, rss.xml

## Look and Rules

### Type

Instrument Serif for titles, Inter Tight for text, JetBrains Mono for labels, numbers and links. Black and white. Titles stay in Instrument Serif's own regular weight: no faked bold, which Safari draws as doubled letters on standard monitors.

Where: css/tokens.css

### Links

No underlines; lighter on hover; ↗ leaves the site or opens a file, → stays on the site.

Where: index.html (styles: .site-link, .pl-link)

### Lines

Never two lines in a row.

Where: index.html (styles)

### Aptik names

Aptik Music Player is the player you hear on this site (Tech › On This Site, Live); Aptik Music is the streaming service in design (Tech › Apps & Tools). The links on albums, mixes and playlists read Aptik Music Player too.

Where: js/content.js (tech.onThisSite, tech apps), index.html (.ce-aptik, .pl-web)

### Previews

The players show each album's real cover: Apple's artwork at its largest (media/images/covers, saved by scripts/fetch-previews.mjs), else the entry's own cover photo, never the drawn version. Discography albums on Apple Music show their numbered track list; DJ mixes a Tracklist that opens (their tracks read from the public Apple Music page); the three films their Les Blanks song; It Ain't All Flowers its own hosted track (media/audio); Aptik Music, the first link on everything with an Apple Music album (and that track), loads the small player paused on the first track (DJ mixes keep their Tracklist closed); every playlist tracklist its tracks. Each row: number, play button, title (artist under it on playlists); the number plays too. From the first play a small player sits at the bottom: play/pause, the track and artist (the list under it), previous, next, big player, close, and a line of progress. The bar drags anywhere on desktop (kept while the page is open). Big player opens player.html as a remote for the site's player (the small player steps aside; Small player brings it back at the bottom centre), so switching big and small never stops the music; changing page doesn't either. Playlists: Aptik Music (the tracklist, and the small player paused on track one), Apple Music, Tracklist (opens on a click only; no small player until you press play). Every fold (Project notes, Use it with your AI, Tracklist, Read more) opens on a click only, never on roll-over; Use it with your AI holds Copy prompt to send to your AI and Read the guide. Connect to Apple Music on both players (one connection, full tracks in order, once there is a MusicKit token). A selected track shares a link to that track (#page/entry/tN): it lands highlighted and loaded, paused. A shared link opens everything in its entry: a 30-second preview from Apple's public catalog, one at a time, carrying on to the next track. No link out. Leaving Works stops it. Every track row shows its length on the right (Apple's timing; for songs hosted here, the stream's pieces added up). The big player is drawn like the desktop bar: the same icons (play, pause, previous, next, repeat, volume, the person for sign-in, the bar's expand arrows turned inward for Small player), a flat #fafafa deck with a hairline border and a very soft shadow, the title and artist in the bar's type, the thin line of progress with elapsed and remaining time (click or drag to seek), and the site's track rows (number, play triangle, title | artist, length); its repeat and volume work the bar's own, Space plays and pauses, and a list of one track greys out previous and next. Playlists: Aptik Music (the tracklist, and the small player paused on track one), Apple Music, Tracklist (opens on a click only; no small player until you press play). Every fold (Project notes, Use it with your AI, Tracklist, Read more) opens on a click only, never on roll-over; Use it with your AI holds Copy prompt to send to your AI and Read the guide. Connect to Apple Music on both players (one connection, full tracks in order, once there is a MusicKit token). A selected track shares a link to that track (#page/entry/tN): it lands highlighted and loaded, paused. A shared link opens everything in its entry: a 30-second preview from Apple's public catalog, one at a time, carrying on to the next track. No link out. Leaving Works stops it. On Home, the cover plays from a small player in the page, column wide (cover, title, artist, play), above the line that links to the proposal; pressing play brings up the small player at the bottom too. The big player now follows the bar's two rules: previous goes grey on the first track and next on the last (both on a list of one), after every track change, and a song hosted on the site (a list with no Apple ids) shows no sign-in pill and no Apple Music words. DJ mixes have no Aptik Music Player link or Tracklist in the entry: each has its own small player card (Apple cover, title, artist, play), the same as Home's; play brings up the player at the bottom, and the tracks stay in the page for the queue and the big player. In a player card the cover opens the big player and starts playing (the full player on phones, the pop-up on desktop); the rest of the card plays and pauses. The lock screen and Dynamic Island get the cover as a 512px copy (media/images/covers/512) with its size and type, set again when playback starts. A mix card has a list button (three lines, shown when the mix has more than one track): it opens the tracks below the card, on the page, each with its play button, and closes them again; it never starts playback. A mix set with tracklistOpen: true in js/content.js loads with its tracks showing; without it they start closed. A mix card is as wide as the paragraphs above it (58ch at the same size), not the whole column. Trying on In Country first (card: true): the album gets a player card with its tracks closed below, as the DJ mixes do; a gallery link (the photo mark and In Country Gallery) sits above the card and opens the album's pictures; the cover starts the small player; the links are just Apple Music, then Bandcamp. On phones a card entry (In Country, for now) puts its gallery link under the player card, and its Apple Music and Bandcamp links move to the foot of the track list: they show when the list opens and roll up with it. In the small and full players a 30-second preview reads Title (preview); signed in to Apple Music, or a song hosted on the site, the title alone. The whole track row plays and pauses: the number, the triangle, the name, the length and the space between (a link in a row keeps its own click).

Where: scripts/fetch-previews.mjs, data/previews.json

### iPhone player

On phones and tablets (touch, no hover) the small player is a floating flat pill (a solid fill, no frosted glass) after Apple Music: the cover, the track and the artist on two lines, play/pause and next. A tap on it slides up the full player, a solid dark sheet over the page: the cover large (it steps back when paused), track and artist, a scrubber with elapsed and remaining time that drags to seek, previous, play/pause and next, and the list it is from at the top. Swipe it down (past a third of the screen, or a flick) or the chevron and the pill is back; the music never stops, it is the same audio. The page behind does not scroll while it is open. Covers: the playlist cover, else the Works entry cover, else a dark square with a music note. Lock screen and Control Center (every platform): track, artist, list and cover, play, pause, previous, next and seeking, and the position as it plays. Desktop has its own bar (below) and the pop-up big player. The full-screen player has no list title at the top: just the down arrow and ×. Under the controls, Connect Apple Music: one tap opens Apple's Allow sheet (once per website); after that the site connects by itself on every visit and plays full songs. Until the MusicKit key exists it reads Apple Music: coming soon. A website can't see which apps are installed or whether someone has an Apple Music account, so the button is how it asks. Swipe the cover left or right for the next or previous track, as in Apple Music (a mostly downward drag still closes); the three lines at the bottom, for a list of more than one track, turn the cover into the list it plays from (a small cover with the track and artist, every track with its length, the playing one marked, a tap plays it); previous and next go grey by position on the bar, the pill and the full player (none before the first track, none after the last, only play for a single track, and a swipe that way springs back); the pill is a light grey with a hairline border so it stands out from the white page, and swiping it left, as on a message in iOS Mail, shows a red round × (swipe far or tap it to stop and close); a title too long for the pill or the full player scrolls sideways after a rest, as on the desktop bar (still, with ..., for reduced motion); and a track streamed from this site (It Ain't All Flowers, the Peggy Gou cuts) hides every Apple Music sign-in and Connect, which come back with the next Apple track. On the pill, as on Apple Music's mini player, a sideways swipe on the cover, the track and the artist changes track (left for the next, right for the previous; the cover and the words follow the finger and the new track's slide in, and a short swipe or one toward a greyed end springs back), while the swipe to close starts only from about 24px left of play to the right edge, over play and next, where a tap is still a tap. On phones the full player has a round ⋯ beside the title and artist, as in Apple Music's Now Playing, that opens a small flat dark card: Open Gallery when the entry has pictures (a playlist: its cover; the full player closes and the photo viewer opens at the first picture), then a hairline, Open in, a hairline, and the services the entry links to, Apple Music, Spotify and Bandcamp, only the ones it has, each in a new tab; with nothing to show there is no ⋯. In the full player the title and artist under the cover swipe like the cover (sideways for the next or previous track, down to close). On phones a reload keeps the pill: what is cued, its track and the position are saved as they change, and the pill comes back paused on that track at that point, never playing by itself, until a real close (the pill's swipe or ×, the full player's ×) or the end of the list. The phone player (pill and full-screen sheet) appears wherever the site shows its menu button: phones, tablets and any window narrower than 834px; wider screens get the desktop bar. The ⋯ menu follows Apple's: icons on the left, hairlines that stop short of the edges, Open Gallery, then Available on with Apple Music (its mark) and the other services (a globe), and at the foot one or the other: Connect (Apple Music) when not connected, Disconnect when connected (then in place of the connected row under the controls); a song hosted on the site shows neither. The lock screen shows previous and next track arrows, not Apple's ±10 seconds, and coming back to the page from the lock screen's player, while the music played on, opens the full player. A card entry (In Country) keeps everything in its track list: the tracks, then the gallery link, then (on phones) Apple Music and Bandcamp; its title, like its cover, plays it and opens the player. The embedded player's track list is spaced like Apple Music's album list: tall rows, no rules between them, a hairline above and below. On phones the Apple Music note sits clear of the pop-out player's pull tab, and a cancelled sign-in says so plainly. While the pop-out player is up, Safari's status bar and toolbar go dark with it every time: a dark theme colour (set only while it is up, so otherwise Safari carries the page itself into its bars), the page behind it and the top bar under it all turn dark, and the white mini player steps out of sight. The pop-out player is one page: its track list starts right under Connect Apple Music, so scroll up for the rest (no hamburger), and pull down from the top to put it away; back sits top left and a pill with share and ⋯ top right, floating as in Apple Music. Share sends the entry on the site through the phone's share sheet. At rest only share sits at the top right and the ⋯ is by the title; as the page rises that ⋯ fades out, gone halfway to the top, and share grows into share and ⋯ (no back button: pull down or swipe right to put it away). The mini player comes up at the bottom at that same moment, a quick fade at full strength (not tied to the scroll), and fades away when the page goes back down; a tap on it there plays and pauses (swipes still change track), and the page stays where it is. Swiping it there works as on the page: a short swipe shows the red ×, a long one (or a tap on the ×) closes the pop-out player, and the music carries on in the mini player on the page. The track list numbers line up with the album name; thin rules run between the tracks from the title to short of the edge, the playing track is not highlighted and shows five moving bars, as in Apple Music. For a quicker start the page connects to Apple's preview server early, a track starts loading the moment a finger touches it, the next one is fetched while one plays, and the bars wait until the song is playing before reading their copy. A swipe left to right away from the cover closes it, like the pull down; a gallery opened from ⋯ brings the player back when it closes; the lock screen keeps its play, pause and track buttons after MusicKit loads; notes sit in the middle of the cover. Scrolled past the controls, the mini player rises at the bottom, dark like the player, and a tap on it goes back to the top. (Earlier versions are kept at the tags keep/popout-queue-view-2026-12-05, the hamburger, and keep/popout-onepage-2026-12-05, the list below the first screen.) The three bars by the playing track in the pop-out player follow the music, as in Apple Music: left the bass, middle the mids, right the highs. The site reads a silent copy of the same audio (fetched again and decoded, never the audio you hear, so the lock screen and its controls are untouched) at the playing time, only while the bars are on screen; Apple previews and the songs hosted here get the real bars, Apple Music full songs (protected) keep the drawn animation, and reduced motion keeps them still. After five minutes paused with nobody touching, scrolling or moving around the site, the mini player goes away and forgets its place (a saved place older than five minutes is dropped on reload too), so the next play starts fresh; the Apple Music sign-in stays, and an open pop-out player is left alone. A song hosted on [untitled] lists it under Available on in the ⋯ menu. Signed out, the embedded player's track list opens with Connect to Apple Music (the person icon), centred in the column between the card and the tracks, and the pop-out player's button reads Connect to Apple Music, its icon level with the words. Under its track list, as on an album page in Apple Music: the release date, the number of songs and minutes and the copyright line (from Apple's catalogue), the gallery link, then More by the artist and, under a small Also in, a Discography row (albums, EPs and singles) and a Soundtracks & Scores row, each with what the player can play, in date order, newest first, whatever the release, while films and scores sit only in Soundtracks & Scores, never in More by the artist; while a DJ mix plays, only Also in DJ Mixes (A&R), the other mixes, kept apart from Parker's own music, scrolling sideways; a tap moves the page to that album and loads it there, paused (only these cards; everywhere else a tap plays). The release lines come only from Apple's catalogue, or from a copyright line an entry states itself (the Peggy Gou cut: ℗ 2019 Parker Todd Brooks, the master is Parker's); otherwise they stay blank. The album name over the track list scrolls sideways when it is longer than the column. Each album card reads three lines: the artist, the album and the year (a film or score that plays an album's songs takes that album's artist). In the pop-out player the title and the artist each scroll on their own, only when that line doesn't fit. Films and scores name their artist in the entry (Les Blanks for the three films; Parker Todd Brooks & Peggy Gou for the Starry Night cut), shown in the players and the album cards. The buttons move as in Apple Music: pressed, a soft circle fades in behind and the icon shrinks and dims, then springs back past full size; previous and next give a push their way, play and pause pop as they switch, and the cover swells or steps back with a bounce. Under the scrubber, between the times, the pop-out player says what is really playing, as Apple Music does: AAC 256 for Apple's previews, AAC 256 or AAC 64 for full tracks after sign-in (read from Apple's player), and the measured format of a song hosted here (It Ain't All Flowers AAC 112, the Starry Night cut MP3 192). Never Lossless: nothing here is. A film can carry artwork for the players only (playerArt: Dust Up uses its soundtrack cover from Apple Music), or a poster that isn't square (playerBackdrop: Take Me Home and Gutshot Straight, cropped from their IMDb posters) that fills the top of the pop-out behind the words and fades into the dark, and moves like Apple Music's album pages: it drifts up at half the scroll speed and dims as the list covers it, and a pull down at the top stretches it; neither shows on the Selected Works page. A single shows its one-row track list too, and the gap between album rows sits only between two rows that both show. A release that is not on Apple Music itself can still play in the players from the same songs on Apple Music (appleTracks: The Glassell Park EP, from Transmute and 1610), shown under its own name, cover and Bandcamp date; its ⋯ menu lists only where the release really is (Bandcamp). Over a film poster, light or dark, the top of the poster carries a soft shade, the share pill sits on dark frosted glass and the pull bar is brighter with a faint shadow, so they read on any picture. The gallery link under the release lines always carries the album's own name (In Country Gallery, Peggy Gou: Starry Night Director's Cut Gallery). With no release lines (no date, no copyright), the same room stays between the track list and the album rows. A release of Parker's own can state its date and copyright line (It Ain't All Flowers: May 3, 2025, ℗ 2025 Parker Todd Brooks), and links to pages on this site under them (playerLinks: Liner Notes, Work in Progress Music), which close the player and go to the top of that section. Copyright lines are the recording's ℗, as Apple lists it; Parker's own two (It Ain't All Flowers, the Starry Night cut) read ℗ Parker Todd Brooks. Every DJ mix shows a Liner Notes link that closes the player and goes to the top of that mix's own entry in DJ Mixes (A&R), since those notes live there and nowhere else. A small offset separates the release lines from the links under them (gallery, liner notes), and the links are spaced like the release lines. Scrolled, the pop-out has no solid band at the top, as in Apple Music: the page runs up under the status bar and the floating buttons, a soft shade keeps the status bar readable, and the buttons turn to dark glass. In the pop-out's track list a tap on the playing row plays and pauses it (a single's one row too). The pop-out's share button opens a small card like the ⋯ menu: Share, then Copy link and Open Apple share pane (the iPhone's own share sheet), both with the link to the release on this site, never Apple Music or [untitled]; the share icon is drawn here (no Apple logo). Both menus, ⋯ and Share, grow out of the button that opened them as in iOS 26 (the motion starts at that button's centre): a small blurred blob stretches into the card with a visible spring while the rows come into focus, the button stays lit while its menu is open, and the card shrinks back into the button on close. The iPhone's share sheet needs a secure (https) address; on plain http the share row copies the link instead. Copy link is a real link to the release on this site: a tap copies it, a press and hold gives the iPhone's own link menu (Open, Copy Link, Share...), like the links in the ⋯ menu. "Link copied" shows for 1.6 seconds; Apple Music messages (errors, sign-in) stay up longer. The mini player's person (Connect to Apple Music) is grey when not connected, like repeat when it's off, and a filled blue person when connected. Card entries (In Country) look the same on desktop and phones: under the embedded player card, Connect to Apple Music, the track list, the gallery link, then the outside links (Apple Music, Bandcamp), all rolling up with the track list. The release block (In Country first, then album by album): one set of an album's details and links, in this order: the date, N songs and M minutes, the ℗ line; then the gallery and notes; then the services. It shows at the bottom of the embedded track list, in the right column on desktop (never outside the embedded player on phones), and at the bottom of the pop-up and the pop-out. An entry turns it on with block: true, turns an item, a group or a place off with off: [...], and adds text of its own under the player with underPlayer; nothing outside the player is automatic. Moving to another song (a swipe on the cover, next, previous) never flips the play button: after a play it stays on pause while the next song loads, until it plays, fails or you pause. Both neighbouring songs are fetched as soon as one plays and again when you touch the cover, so a swipe either way starts at once. Full tracks after Connect to Apple Music ask for Apple's high quality, AAC 256, instead of its standard AAC 64. The format sits in a soft rounded pill (a light fill, the times' grey), a little below the times, as Apple Music shows its quality. A song change slides the title and artist in the pop-up and pop-out, as Apple Music does: the old words travel out and the new follow them in with a small gap, about a third of a second, one way for next and the other way for previous; a line that doesn't change stays still. The release block has one style everywhere it shows: the date lines in the body face, grey; its links in the site's list-of-links style, the same as the Words page's (mono 12px, the heading colour, a small faint arrow after the label: ↗ leaves the site, → stays on it); the gallery keeps its picture mark; 6px between links, 10px between groups. Only its colours change with the place. The desktop right column shows the block's links only (the gallery, notes and services), not the date, songs and ℗ lines, which stay in the track list's foot, the pop-up and the pop-out. Each link in the release block has its mark first, where the site has one: the gallery a picture, notes a page, Apple Music the site's music note (never Apple's logo), Bandcamp and other services a globe; the small arrow stays after the label. A tap on the format: with Apple Music connected and a full track playing, it switches between Apple's two qualities, AAC 256 and AAC 64, remembered on this device; on a preview or a song hosted here, which come in one quality, it says so briefly. Every play button (the mini player, the embedded player card, the row, the cover) changes on the click, together, not when the song starts; on desktop a song starts loading as the pointer reaches its row or player card, so the click plays at once. Since December 7 share and ⋯ sit together beside the title and artist as one double pill, share on the left and ⋯ on the right, like the pop-out's; the top right is empty at rest, and as the page rises the pill fades by the title and comes back in the top right, its cards opening upward by the title and downward from the top, each still growing out of its button. The pop-up sits higher: no row of hidden buttons above the cover, just the pull bar, and on a short screen a smaller cover, so on an iPhone (390 by 844) the first track of the list shows under the player without scrolling. The format pill sits exactly in the middle under the scrubber, whatever the widths of the two times, and the Connect to Apple Music pill under the controls is centred in the player's column, its two lines centred on each other. It Ain't All Flowers is the second album on the release block (its length from the entry, audio.seconds, since a song hosted here has no Apple data); a block entry keeps its Aptik Music Player link in the right column, above the block. The bottom of every pop-up and pop-out (every album, single, film and mix) is the release block, in its one style; block: true now only adds it under the embedded track list and in the right column, album by album. A mix's pictures (titleGallery) are its gallery, and a mix's story is its Liner Notes. In the embedded block, pop-up and pop-out the services sit under a small Also on; the right column has no label. A long link in the block wraps like a bullet: the icon stays on the left of the first line, the next lines start under the text, the arrow follows the last word, and nothing runs past the right margin.

How: One media query, (hover: none) and (pointer: coarse), for the styles and the script; the sheet is a transform transition (320 ms) driven by pointer events; navigator.mediaSession for the metadata, the action handlers and setPositionState.

Where: js/aptik-player.js, css/aptik-player.css (.p-sheet, .mini-player)

### Desktop player

On desktop the small player is a flat pill at the bottom centre after Apple Music on the web (#fafafa, a hairline border, a very soft shadow, 70 px tall). It starts at its full size (810 px, every control showing). Narrowed down, it becomes like Apple Music's mini player: the cover, the title and artist | list (a title too long to fit scrolls slowly sideways, faded at the edges), play/pause, next, and two diagonal arrows that open the pop-up big player. Rest near its left or right edge and the cursor turns to a sideways arrow; drag and the bar gets wider or narrower (340 px up to 1100 px, less on a narrow window; at the bottom centre both edges move, once moved the other edge stays put). As it widens the rest come in, in order: previous, repeat, the thin line of progress (from here the controls sit on the left and the words in the middle, as in Apple Music's full bar), volume and sign-in; at full width it is the whole bar. Rest on the middle and the words fade, elapsed and remaining time show and the line becomes a bar you click or drag to seek. Lists always play in order (no shuffle). Repeat: off, the list, one (a dot when on, a 1 for one). A list of one track (a single, a film's one song) greys out previous and next and repeat offers only off and one. Sign-in (a person) is always on the full bar: greyed, with a tooltip saying full tracks with an Apple Music sign-in are coming soon, until there is a MusicKit token. Volume: resting on the speaker opens an upright grey capsule above it (below if the bar is near the top), dragged up for louder; a click on the speaker mutes and a second click brings the level back; it is remembered in the browser. The close × shows at every width. Drag the bar by the cover or the words to move it. The big player's close (or its Small player) brings the bar back where it was, the same width; the bar's own close forgets both, so next time it starts at full size at the bottom centre. A spot it was dragged to lasts only while the page is open; a new visit starts at the bottom. Track rows and the Home play button use the same filled play shape at a 24 px target; resting on a playlist cover or an album cover with Aptik Music shows a white play button that plays the list from track one (the rest of the cover still opens the picture). Resting on a cover shows only the white play button, with no grey shade over the picture. Narrowed to its small size it has no expand arrows; at any size its cover and words open the full player, the same swipe-up view as the phone's; the arrows, from the size with the progress line up, open the pop-up big player. The big player shows the album or mix cover from Apple, else the entry's own cover. Since December 2026 a click on the bar's cover (at any width), on its words, or anywhere on the small bar's middle slides up the phone's full player instead: the same dark flat sheet, its content in a 440 px column centred on a wide screen, closed by the chevron, the × or Esc, Space to play and pause, a scrubber that clicks and drags, and the bar hidden until it closes, then back in the same place and width; a player card's cover and a song hosted on the site open it too, and only the expand arrows still open the pop-up big player. Volume now stands upright: resting on the speaker opens a 44 by 150 px grey capsule above the bar (below it when the bar is near the top of the screen), dragged up for louder and down for quieter, with the wheel and the Up and Down keys too; a click on the speaker mutes and a second click brings back the saved level, in the big player as well. On desktop the mix card's list button is a lighter grey (#a3a3a3), darker on hover and dark while the tracks show. The pop-up big player follows the page: play a different album, mix or playlist on the site and the open pop-up reloads with it. Signed in to Apple Music, a track in the same list just moves Apple's queue to it (the bar changes at once), a different list builds a new queue, songs hosted on the site still play from the site, and the blue person on the bar (or Apple Music connected in the phone's full player) offers Sign out. Hold previous or next, on the bar, the full player or the pop-up, to scrub back or forward through the track, faster the longer it's held; a quick press still changes track, and greyed ends can still be held. Wherever the menu button isn't showing, the cover, the words and the expand arrows open the pop-up big player, songs hosted on the site included. Apple's own error box is turned off: a track Apple can't play gets a short note of ours, and a sign-in picked up again after a reload waits, paused, for a tap (iOS won't start sound without one).

How: The desktop styles sit under not all and (hover: none) and (pointer: coarse), so phones keep the pill and sheet. One set of markup: the script measures the bar and sets width classes (w-prev at 420 px, w-rep 470, w-seek 560, w-vol 620, w-sign 680, w-close 740) that show each control and switch the grid to the full layout; two thin handles on the edges do the resizing, and a resize never counts as a click or a move. The width (ptb-bar-width-2, until its × is pressed), repeat and volume are kept in localStorage; where it was dragged lasts only while the page is open; old shuffle, width and place settings are cleared.

Where: js/aptik-player.js, css/aptik-player.css (.mini-player, .mp-rz, .art-play)

### Pop-out player

Since December 2026 the desktop pop-out (the window the mini player's expand arrows open) is the iPhone's full player in white, so everything it has comes along: the cover, or a film's poster fading into white with its parallax; the title and artist that scroll when they don't fit; the scrubber with hold to scrub and the format (AAC 256 and so on); the controls with their press and spring; the track list with the five level bars, where a click on the playing row plays or pauses; the release lines, the gallery link and Liner Notes; the album rows (More by, Also in, Discography, Soundtracks & Scores, DJ Mixes (A&R)), where a click cues the album; share and ⋯ together beside the title and artist (the pop-up's double pill, since the top right holds the Apple Music button), their cards growing out of their buttons; light glass at the top once the page scrolls under it, and the mini player rising at the bottom once the page is scrolled past the controls. It is a mouse and keyboard window: hover states, Space to play and pause, the arrow keys to skip, a scrubber that clicks and drags, no pull bar and no swipe to close; it stays resizable, its content in a column up to 560 px wide, from about 380 px to 900 px. The top row is the old pop-out's: Small player on the left hands the track back to the site's mini player at the same moment and closes the window (closing the window does the same), and on the right Connect to Apple Music, a grey person until connected, then Disconnect with a filled blue person. Apple's word is connect, so the players say Connect to Apple Music and Disconnect everywhere (the bar's person, the full player, the foot of the ⋯ menu), and the notes read Connected to Apple Music: full tracks and Disconnected from Apple Music. Previews play. Since December 7 the cover starts just under the top row, so more of the player fits in the window. Scrolled past the title, the share and ⋯ pill slides up and sticks to the top right of the window, on light glass and as tall as Small player (left of Connect to Apple Music while that shows), and its cards open downward from there, still growing out of their buttons. Connected to Apple Music, the top right button steps aside and Disconnect lives at the foot of the ⋯ menu; not connected, Connect to Apple Music stays at the top right. Small player stays at the top left.

How: The pop-out is index.html?popout in its own window: the same player code, not a copy. Opened from the site it borrows the site's audio element and its MusicKit player rather than making its own, so there is only ever one sound, nothing restarts when it opens or hands back, and no browser asks for another tap to play; the element remembers which window drives it, and each window's listeners answer only while it does. While it is open, a track played on the site goes to the pop-out. Connecting from the pop-out opens Apple's window from the pop-out's own click, then the site's player picks the connection up. player.html now forwards old links to it.

Where: js/aptik-player.js (.is-popout, popoutOpen, carryOn, window.PTB.player), player.html

### Gallery badge

Home's Art picture carries a quiet, translucent badge in its corner: its mark slowly morphs from a stack of pictures into a play button and back (the same four points, so it moves smoothly), saying the picture opens a gallery you can play through. window.PTB.galleryBadge() makes one anywhere. The picture opens the series' gallery right there on Home (closing it leaves you on Home); Explore the series goes to the series in Works without opening it. The same badge sits on the lead picture of Emerge in Selected Works › Art.

Where: js/gallery-badge.js, css/gallery-badge.css

### Infinite UI

Tech › On This Site has ∞ Infinite UI (Live) in one sentence, Also in Apps & Tools, where the fuller entry and its project note live; Home has an ∞ Infinite UI block under Art with Read more to the Apps & Tools entry. Aptik Music Player is the first card in On This Site and ∞ Infinite UI the last. The Aptik, Network Graph, Playlist Insights and Infinite UI cards link to the WIP Computer Dev Kit and copy a prompt for your agent. WIP Writer is separate. On Home every section starts 48px below the one before. Two columns: WIP Computer, Music & Rights and ∞ Infinite UI on the left, Art on the right. One column: WIP Computer, Music & Rights, Art, ∞ Infinite UI. Empty link lines take no space. A link can land with the entry opened (open: true on the link, data-open-notes on the anchor): Home's Read more for Infinite UI opens its Project note. Every tool in On This Site that has a repo appears again in Apps & Tools, and both entries link the repo. Home's Infinite UI block also carries the About This Site sentence, and its link is Explore the tools (Tech › On This Site); the On This Site intro is the longer one Parker chose.

Where: js/content.js (home.infinite, tech On This Site)

### Footer marks

Each Elsewhere link in the footer starts with a small mark in wip.computer's grey (#6b6b6b, darker on hover), centred on the line, as on wip.computer: the GitHub and X marks, the site's own music note for Apple Music (never Apple's logo), and a globe for the websites. Apple Music has its own mark, the site's music note in a rounded square (Apple's icon itself isn't allowed on other sites): in the footer, before every Apple Music link on desktop, and in the phone's ⋯ menu.

Where: index.html (footer-links, .link-mark)

### Legal line

Under the footer, as on wip.computer: © 2026 Parker Todd Brooks, then Terms of Service, Privacy Policy and Credits, small, grey and centred; links lighter on hover, never underlined. It sits right-aligned, the copyright first and its links after.

How: A .sub-footer row that spans the footer grid; its links are hash routes like any page.

Where: index.html (footer.site .sub-footer)

### Terms, Privacy and License

Three pages, #terms, #privacy and #license, for Website Terms of Use, Privacy Policy, and the site's license structure (pointing to the public GitHub repositories for code licenses). #terms and #privacy are adapted from wip.computer's legal pages. Not in the nav or the page-to-page order.

How: The text is data in content.js (legal: title, subtitle, updated, sections of paragraphs and lists, links as [text](url)); legalPages() draws each into its section.

Where: js/content.js → legal; index.html → legalPages()

### Credits

#credits says who made what on the site, where to find their work, and what you can use on your own site. WIP Computer's tools come first, each named (Network Graph, Questions and Playlist Insights; WIP Apple Kit; ∞ Infinite UI and Highlight to Share; WIP Design System), then software, fonts, data, marks and build tools (WIP Writer among them), then what is the site's own (MIT). Each credit reads its name, who made it and what it does, then its licence and its link at the foot, all left-aligned. Every credit links to the library's own repo, not back into the site (Parker: we use these libraries on these pieces, here are the repos). Every licence links to the LICENSE file in the public repo (the plain name, never the private one), the site's own MIT License included. Script and license links go to the public GitHub repositories; live data and content files (the content file, the JSON, and the Markdown notes) link directly to the files served by this site so agents and browsers get raw JSON and Markdown; links for moving around the site stay on the site.

How: Data in content.js (credits: groups of { name, by, license, licenseHref, href or links: [{ label, href }], use }); an item with check: stays hidden until its source is confirmed; legalPages() draws the list.

Where: js/content.js → credits; index.html → legalPages()

### Phones fit

On phones nothing is wider than the screen: Home links and track titles wrap, each arrow stays with its last word, and very long words break. Links to a section on the same page settle with it at the top while pictures and track lists finish loading. Moving between sections takes nine tenths of a screen past the end (or the top), on desktop the same as on phones (since Dec 5: the Next and Previous runways, the arrows, the even slide; desktop's old pull on the wheel stands down). With the runway under it, the footer also scrolls clear of the small player. Going on, a round down arrow fades up at the bottom centre, just above the small player when it's showing; the Previous runway has an up arrow; tapping either goes there at once. Photography opens on the larger grid on phones. On phones every font is 6% bigger: each font size in the CSS is multiplied by one setting, --ts (1 on desktop, 1.06 on phones), ready for a text size control; the browser's own text size is left alone. At 320px the Photography view icons tuck in and long links beside posts may wrap, so no page is wider than the screen. Below 834px (tablets too) Home is one column and the footer stacks, and the name fits the width, so nothing is cut off at the right. The footer's Elsewhere links read as handles: @boomcat, @parkertoddbrooks, @parker, wip.computer, @wipcomputer, ptb.la, bumpthetrunk.com. A page turn lands smoothly: if the new page's place after the slide differs from where the slide ended, it glides the last few pixels instead of jumping.

Where: index.html

### Highlight to share

A footer switch, on by default since Dec 5 (green dot), off (red), the choice remembered in the browser like wip.computer's Local passkeys switch. While it's on, selecting text shows a pill, Copy link to section, with where it links: the nearest entry, else its section, else the top of the page (#page/anchor). Every Works entry and every playlist has an anchor of its own (made from its title when it has none, e.g. #works/works-live-at-spaceland, #playlists/pl-ptb-earth-summer-2025), so the link lands on that entry on this site. Text selected in the footer links to the site's home. Text selected in the photo viewer links to that picture, opened: #page/entry/n is the gallery's nth picture (#works/works-emerge/3). Every block on Home names itself in the pill (WIP Computer, Music & Rights, Art, ∞ Infinite UI), never the page's opening line; the tests check each one. A white link icon in a blue circle (WIP Computer's #0033FF) comes first inside the pill, a little shorter than the pill, like the arrow circle at the end of the iPhone's own menu, so it reads as ours and as a link; the pill is 25% see-through with a light blur behind it, and a long name ends in an ellipsis. On phones the pill sits next to the iPhone's own Copy bar. The page can't ask where that bar is, so the pill follows iOS's own rule: above the bar when the bar is above the selection, below it when the bar is below (a selection near the top), and just below the selection when there's no room above; centred on the selection, clear of the mini player, and placed again when the view pans. It stays up while it's being tapped, since a phone clears the selection as the tap starts. A tap opens the share sheet on phones (on plain http, which has no share sheet, it copies the link instead); on desktop it copies the link and says Link copied. No metadata yet. The place in the pill reads as shown on the page: a title's line break becomes a space and the closing full stop is dropped (› Written & Spoken Words). The blue mark is small, like Siri's in its pill: a 16px circle (about 0.4 of the pill's height), centred in a square at the pill's left end, with a roomier gap before the words. After the hairline, the place's name stands alone, with no › before it. Every row in Written & Spoken Words has its own address (writing-... or speaking-...), so text highlighted in a piece links to that piece, not to the Writing section. The link carries the selected words (?hl=...): whoever opens it lands on the same place, and those words show in a selection-blue highlight (#C9DBFA) until they leave; the ?hl= comes out of the address as soon as it is read, so a refresh shows the page plain.

Where: js/highlight-to-share.js (from wip-dev-kit/web/highlight-to-share), index.html (install and resolve), js/shared.js (#page/anchor links)

### Photo captions

Through the years and Photography caption every photo the same way, one line each: title, what it is (if needed), credits (art by, then photo by), year or date, location, then Parker's note, set apart and quieter.

Where: js/content.js (profile.years.photos: title, detail, year, place, credit, note; works.photography: caption, date, location); index.html (setCaption, .pv-note)

### Use it with your AI

Tools on Tech that others can set up carry a fold: click (or tap) to mount the exact prompt, then Copy prompt to send to your AI or read it as Markdown. The prompt only asks for setup help with the owner approving each step, and points to a plain guide on the site (/use/*.md) that says up front what it is, so it never reads as hidden instructions. It is not in the DOM until clicked, and unmounts on close or route change.

Where: use/*.md; js/content.js (aiPrompt); js/ai-disclosure.js; index.html (.ai-use)

### On This Site

The top of Tech, under Background: what powers this notebook (Network Graph, Playlist Insights, WIP Writer), one sentence each, a link to try it, and a link to the fuller entry. Left out of the Network Graph, where the same projects already are.

Where: js/content.js (techGroups[0]), scripts/build-graph-claude-opus-5-5.mjs (skips it)

### Home columns

Under the title: WIP Computer, then Music & Rights, in the left column; Art in the right (a line, Explore the series, and one picture, The Fitting Room, that also opens the series).

Where: js/content.js (home: intro, body, art), index.html (.home-col, #home-art)

### Earlier Work

A Profile chapter can be a compact list, one line per company (company | role, as his resumes state it), with an optional arrow into the site (none in use).

Where: js/content.js (profile.chapters: lines), index.html (.ch-lines)

### Folds

Long write-ups fold away, like a playlist's Tracklist: the label and its ▸ are one button, closed by default. A click (or a tap) opens it and another closes it; rolling over does nothing. On Tech each Project note folds; an entry can start open (noteOpen: true, e.g. CLVR, where the note changes how you read the entry). Every link that belongs to a note (its picture, related entries, sources) sits below the fold; the note itself is words only. Use it with your AI folds mount their body on explicit click only (never via shared-link auto-open) and unmount on close or route change.

Where: index.html (.fold-toggle + .fold-body; the click handler shared with Read more); js/ai-disclosure.js

### Product Work credits

Each Product Work entry on Tech carries a plain credit, company | role, for what Parker did: Website design & development (artist sites; name the artist and what a fan could do there), Product design (the interaction is the design; Product design & development if he also wrote the software), Platform development (systems people use without seeing them), Product strategy & partnerships (deals, Business Development, rights holders; can be a second credit). Product lead & designer where he ran the product and did the design. No intro and no sub-heads: the projects are the headings, and each shows date, title, then company | role.

Where: js/content.js (techGroups › Product Work: creditKinds, each item's credit), index.html (.tech-credit)

### Art series

An Art entry can hold a series: the title and medium first, then a lead piece shown large, the rest in a row of pictures beneath (as in Fashion). Each piece opens in the viewer with its title, its line in serif italic, then the medium; a piece's description is its alt text.

Where: js/content.js (works.art: lead, image, gallery), index.html (entry, .is-lead, .pv-quote)

### Footnotes

The foot of a page is a Technical note: one or two sentences on what's here, a direct link to the data, and an expandable "Use this with your AI" line (a question to try with the published data, then how to rebuild it for yourself, with the MIT license beside the scripts). The link to the next page sits below the note. The expandable text is mounted only when a visitor clicks to open it, and unmounts on close or route change, so no AI instructions sit hidden in the page HTML.

How: `<details data-ai-disclosure>` empty in HTML until explicitly opened; "Calculated" dates come from playlist-stats.json → built, written in by the build.

Where: index.html (styles: .footnote, .footnote-ai, .footnote-nav); js/content.js (aiDisclosures); js/ai-disclosure.js

### Files

Every image and video is kept in the repo at its largest real size; nothing is hotlinked.

Where: /media/
