// All site content. Lifted from parkertoddbrooks.bearblog.dev (uploaded site/ archive).
// Exposed as window.SITE so plain-JS scripts can read it.

window.SITE = {
  wordmark: "IN†∑₲R∆†€ ¥ØUR$∑£ƒ",
  wordmarkPlain: "Integrate Yourself",
  name: "Parker Todd Brooks",
  subtitle: "A notebook by Parker Todd Brooks",

  intros: {
      "works": "Records, scores, DJ Mixes, film, design and\u00a0art.",
    "blog": "Essays, field notes, fiction, papers, and\u00a0conversations.",
      "tech": "Software, hardware, design, papers, and\u00a0tools.",
      "djMixes": "A few of the DJ Mixes I helped bring to Apple Music. And why they mattered to\u00a0me.",
      "basements": "Unordered crates of records for\u00a0DJing.",
      "promptPlaylists": "The prompt is the playlist, staying live from then\u00a0on.",
      "listened": "Some years ago, all my Apple Music playlists in subfolders got scrambled and mostly lost. Replay is a miracle: it\u2019s what survived. I remember in music. It\u2019s one of the reasons I care about\u00a0memory.",
      "playlists": "Playlists based on intervals of time. It helps me remember the past. I also roll up sequences into\u00a0themes."
  },

  // Colophon → colophon.md (linked from llms.txt): every feature of the site as a recipe an agent can
  // reuse: what it does, how it works, where the code is. Add or edit a line whenever a feature changes.
  // Each item: [name, what it does, how it works, where it is].
  colophon: [
    { title: "How the Site Is Built", items: [
      ["One page", "The whole site is one static HTML file; pages are addresses after the # (#home, #blog, #works, #tech, #playlists, #profile, #playlist-insights, #connections, #energy-grid, #terms, #privacy, #license, #credits).", "Each page is a `<section data-page=\"…\">`; a small router shows the one that matches location.hash.", "index.html (sections), js/shared.js → installRouter()"],
      ["One content file", "Every word, date, link and image path lives in one file; the page draws itself from it.", "js/content.js sets window.SITE; the render code in index.html builds every list from it.", "js/content.js; index.html (render code after the markup)"],
      ["Build step", "One command refreshes everything generated: the Markdown copy, llms.txt, colophon.md, search data, and cache-busting stamps on script and style links.", "Node reads content.js and writes the files; stamp-assets adds ?v= fingerprints.", "scripts/build-md.mjs, scripts/stamp-assets.mjs"],
      ["No framework", "Plain HTML, CSS and JavaScript; no build tools beyond Node for the scripts; host it on any static server.", "", "index.html, css/tokens.css, js/"],
      ["Sizes", "Phone up to 599px, tablet 600 to 833px (menu button), laptop 834 to 1023px, desktop 1024px and up; content in a centered column up to 1152px.", "CSS media queries; the column is padding: max(64px, calc(50% - 576px)).", "index.html (styles)"]
    ] },
    { title: "Moving Around", items: [
      ["Top bar dropdowns", "Words, Works and Tech open a list of their sections from a small arrow.", "Buttons beside the nav links toggle a panel built from each page's section headings.", "index.html → navDropdowns(), buildJumpsMenus"],
      ["Phone menu", "A menu button opens the pages and their sections on phones and tablets.", "", "js/gestures.js → mobileMenu()"],
      ["Breadcrumbs", "Not on Home; on Profile only once the photo has gone by. While you scroll yourself (finger, wheel or trackpad, scroll keys; not when a link or menu item jumps you to a section), once a page's title has gone up under the top bar, a slim strip below it says where you are, in the menu's full names (Technology & Research › WIP Computer › Software Platform; on a narrow screen the earlier parts shorten with …, the current section never); it fades out about a second after you stop (it stays while the pointer is on it), and the page name goes back to the top.", "Hangs from the top bar (absolutely positioned), so it never pushes the page; the current section is the last heading above the bar.", "index.html → breadcrumbs(); class .crumbs"],
      ["Home feed", "A curated two-column index of essays, stories, mixes, art and technology excerpts in independent vertical stacks, with expandable stories and an infinity reveal (More loose notes) at the bottom. Versioned alongside the original Home layout under a site-wide Design and page-version registry.", "Card order and metadata live in data/home-feed.json; js/home-feed.js renders the feed and manages version state.", "data/home-feed.json, css/home-feed.css, js/home-feed.js"],
      ["Back pill", "Clicking an internal Explore link opens a floating Back pill beneath the top bar wordmark that returns you to the exact page and scroll position you left. It shifts dynamically beneath the scroll breadcrumb strip and the Previous runway divider line.", "A history stack in js/home-feed.js records origin route and scrollY and keeps CSS top-offset variables in sync.", "js/home-feed.js, css/home-feed.css"],
      ["Page to page", "Desktop: keep scrolling past the end and the next page slides up once you're 20% of a screen past the footer, the top bar filling as you push. Phones and tablets, like a feed: scroll on past the footer into \"Next\" and half a screen in the next page slides up; each page opens just past a \"Previous\" runway above its title, and scrolling up into it half of a screen brings the previous page down (clear of Safari's pull-to-refresh). A slower, gentler slide. The slide ends where the new page rests (under the top bar), and the rest of the trackpad swipe that turned the page is absorbed, so the page stops where it lands instead of coasting past its top and snapping back.", "Wheel and scroll pressure is measured at the page's end; the next route's nav item shows the progress. On phones, .next-runway after the footer and .prev-runway above the page; window.PTB.pageTop() is where a page starts.", "js/gestures.js → snapScroll(), labelPrev(), settleTop()"],
      ["Through the years", "At the foot of Profile, photos of Parker, in the order he chose, in the same grid and viewer as Photography; two icons beside the heading switch between small thumbs (the default, half size) and normal; clicking the heading opens the viewer on the first picture; each caption is the title, then the year, place and photographer on their own lines. A photo can take the museum-label caption (label: true; Dazed and Confused first): the artist, then the title in italics and the year, the place, what it is; then the note, apart and quieter; left-aligned, starting at the picture’s left edge. On a phone, where the picture runs edge to edge, the label keeps 20px from both sides of the screen and takes the width between them. Every photo in Through the years takes the museum label (label: true on the section): the artist (the credit’s name, “Photo by” dropped; other credits word for word; else Photographer unknown), the title in italics and the year, the place, what it is, then the note. A self-portrait is by Parker Todd Brooks, titled Untitled unless it has a title, with Self-portrait as what it is. A photo can say who is in it (who: “Parker Todd Brooks and Rory Cochrane (L-R)”), the first line of the quieter note area, the note below it. A photo of a work by someone else can name that work’s artist (artist: “Unidentified artist”) and the work’s year on the label (labelYear: “Year Unknown”), the photo’s own credit and year staying in its data. A label can carry plain words after the italic title (titleAfter: “ World premiere poster”) and a link inside the note (noteLink: the words to link and where; it opens in a new tab). On wider screens the label column is about 0.45 of the picture’s width but at least 360px, so a tall poster’s note stays readable. Each photo’s label reads: who made it (artist, else the credit’s name, else Photographer unknown); the title in italics and the year; where (place: City, State, Country); the format (format: 35mm film still, Digital still…); then, set apart and quieter, what it is (desc: Band photo, a venue, who it was with), who is pictured (pictured), and the note. A venue (venue: CalArts, Der Goldene Hahn…) keeps a field of its own, shown first in the quiet area, and the Network Graph keeps it as a place. The label is as wide as the picture on wider screens. Only a label with copy that is too long for the screen turns the viewer top aligned and scrolling, the dots staying pinned on top; anything that fits stays centred. A photo with no place reads Location unknown on its label. Any gallery item can carry the same museum label (label: true with its own artist or credit, title, date, place, format and what it is): the ERA Protocol cards are the first in Technology & Research. A Writing row can show the same gallery as a Technology & Research entry (galleryOf: its anchor), so the ERA Protocol cards appear in both places from one list.", "Data in content.js → profile.years.photos (title, detail, year, place, credit, src, thumb, width, height); the grid reuses .ce-gallery / .ce-shot and data-gallery=\"profile-years\".", "index.html (search: profile-years)"],
      ["Read more", "A long write-up under a Works entry (e.g. Rich-in-Craft in Fashion) is folded behind \"▸ Read more\", like a playlist's Tracklist; the triangle turns as it opens.", "story: on the entry in content.js; Fashion and Filmography entries fold it. press: { quote, features, mentions [name, date] }: the quote shows outside, always; feature cards and the dated list go inside Read more; no links. Press images and the entry's photos are one gallery in the viewer (photos first). A Fashion or Filmography entry with photos and no link: its title opens the photos.", "index.html → filmographyEntry(), pressBlock() (.ce-more, .ce-press)"],
      ["Headline pictures", "A Works entry's headline can open pictures in the viewer instead of going to a link (the Marshmello DJ Mix opens its Billboard No. 1 chart and Parker's selfie with Arjan); its links stay on the right. A small image icon shows at the headline's right on hover (faintly, always, on touch screens) so it reads as pictures, not a link.", "titlePic: { src, width, height, caption, alt } for one picture, or titleGallery: [ … ] for a set, on the entry in content.js. A set item can be a video (video: path, src: its still): it plays muted and looping with controls; clicks on it go to the controls.", "index.html → titlePicLink(), titleGalleryLinks(), discographyEntry()"],
      ["Project notes", "On Technology & Research, an entry can carry a Project note: paragraphs with links in the text, in-site jumps (→), and a picture whose phrase opens it (image icon). The picture also gets its own link under the note, above the other links there.", "The note is Markdown-ish text in content.js (techGroups → items → note); image.text is the phrase that links, image.link the label of the link underneath.", "index.html → noteHtml(), notePicLink()"],
      ["Section links", "Under each page title, a line of its sections that jump to them.", "Built from the page's .credit-section-title headings; sections get ids from their names.", "index.html (search: data-jumps)"],
      ["Drifting titles", "Page titles move at different speeds as you scroll.", "", "index.html → parallax()"]
    ] },
    { title: "Pictures", items: [
      ["Viewer", "Any picture marked with the small image icon opens full screen, on black; a sun in the top right turns it white, a moon back. Under the picture, its title, then each detail on its own line (for photos: the date, then the place). In a set, a row of dots pinned at the top of the screen, five at a time (the current one dark), with an arrow each side (none before the first photo or after the last); from the fifth to the sixth the row slides over; tap a dot to jump. The controls (arrows, dots, sun/moon) fade after about two seconds of stillness, leaving the picture and its words; any move, touch, key or new photo brings them back. A set never wraps round: pulling the first picture right or the last one left fades in a round × at that edge (white on black, black on white) and letting go past about 30% of the width closes the viewer, as do the end arrow (an × there on desktop) and ← or → at the ends, while a mode button's note keeps its arrow right over the button even when the note shifts to stay on screen. The end × sits level with the middle of the picture and is translucent, filling in from a faint wash to nearly solid as you pull.", "One viewer element for the whole site; any a.pic-link with data-pic opens it. data-caption is \"Title · details · …\": the part before the first · is the title.", "js/photo-viewer.js; classes .pic-view, .pic-link"],
      ["Sets", "Links that share a data-gallery name become a set. Two icons beside the sun/moon pick how it steps (remembered); rolling over one shows a short dark note saying what it does, as on wip.computer (on phones a tap switches and a press and hold shows the note, above the buttons): Continuous (∞) runs through every picture on the whole site, page by page in the menu's order (Home, Words, Works, Tech, Playlists, Profile), and within a page in page order (gallery photos, single covers, playlist covers; each once), and closing leaves you where you opened it; Standard (one card, the default) keeps to the one gallery, and past its end the viewer closes and leaves you where you opened it. In a set: arrows beside the picture; click or tap the left half of the picture to go back, the right half to go forward (the cursor shows which); ← → keys; click outside or Esc to close. On phones the photo runs edge to edge and follows your finger (only the photo moves; its words fade until the next one is in, and the page underneath doesn't scroll): swipe past a fifth of the screen (or flick) and it slides to the next; the sun/moon sits at the bottom right.", "The set is every a.pic-link[data-gallery] with that name, in page order.", "js/photo-viewer.js → showAt(), next()"],
      ["End of a set", "On desktop, going past the last picture closes the viewer and scrolls to the next section.", "", "js/photo-viewer.js → next()"],
      ["Covers", "Drawn covers open the colour original or a set of photos. A record can carry more pictures (proofs, inserts): its cover opens them, starting with the colour original.", "data-gallery-start on the cover opens its set; otherwise data-pic points to the original.", "index.html → renderCover()"],
      ["Peek", "On desktop, resting on some links shows a small preview card.", "Links with data-peek show that image near the pointer.", "index.html → peek()"]
    ] },
    { title: "Lists", items: [
      ["Rows", "Works, Words and Tech list entries as rows: year, picture, title, details, credits, and links on the right; the title links to its main place. A piece that ran only in print opens a photo of the page instead. Tech › Product Work shows each project’s photos as a row that opens the viewer.", "Each entry is an object in content.js; one function draws a row from it.", "index.html → entry(), discographyEntry(), filmographyEntry(); js/content.js → works, blog, techGroups"],
      ["Linked hover", "Rolling over a row's title lightens its main link too, and the other way round.", "", "index.html (styles: .is-default)"],
      ["Photography views", "A small grid of every photo (the default, half-size thumbs), the normal grid, or rows with captions; three icons beside the heading switch.", "Both are drawn; data-ph-view on the section shows one.", "index.html (search: ph-section); js/content.js → works.photography"]
    ] },
    { title: "Playlists", items: [
      ["Playlist rows", "Each playlist: date, cover square, title, Apple Music link, Tracklist.", "", "index.html → playlistCard; js/content.js → playlists, djPlaylists, listenPlaylists"],
      ["Tracklist", "A playlist's records open under it on a click (a second click closes them); rolling over does nothing.", "Records load from tracklists.json on first open.", "index.html → showTracks(), hideTracks(); data/tracklists.json"],
      ["Get any playlist's tracks", "Reads a public Apple Music playlist page and saves every record: title, artists with Apple ids, album, duration. No account.", "The page ships its data in a serialized-server-data script; the script walks it for tracks.", "scripts/fetch-tracklists.mjs"],
      ["Labels, genres, dates", "Adds each record's label (from the album's ℗ line), genre and release date.", "Apple's public lookup API (itunes.apple.com/lookup), batched and cached.", "scripts/enrich-tracklists.mjs"],
      ["Tempo and artists", "Adds tempo and related artists (Deezer) and where artists are from (MusicBrainz). Free, no accounts.", "", "scripts/enrich-open-data.mjs"],
      ["Stats", "Top artists, labels and records, for Parker's playlists (taste) and Apple Replay (listening) separately; genres; eras; how new the music was; year by year; what lasts; and each playlist's own numbers (shown at the top of its Tracklist).", "Worked out once into a JSON file the pages read.", "scripts/build-playlist-stats.mjs → data/playlist-stats.json; index.html → renderInsights(), playlistInsight()"],
      ["Prompt playlists", "A playlist that is a sentence (\"every record by Kelly Lee Owens…\"), rebuilt from Apple's catalog each build, with its versions kept. Built; off the page until it can search everything Apple Music can.", "Each version stores the prompt and how it was read (artists, groups, what to skip); the script applies the reading.", "js/content.js → promptPlaylists; scripts/resolve-prompt-playlists.mjs → data/prompt-playlists.json"]
    ] },
    { title: "Small Things", items: [
      ["Playlists title", "Click it.", "", "index.html → playlistsTitle()"],
      ["Profile photo", "Tap it: the next portrait, with its photographer's credit.", "", "index.html → profilePhotos()"]
    ] },
    { title: "Reading and Talking to the Site", items: [
["Connections", "A network map of the notebook at #connections (link in the footer: Network Graph). One map that holds still while the camera moves: point at a dot to bring its connections forward, click to glide there with the line you followed still lit, Back for the previous step. Each photo in Through the years is a dot with its picture, and some carry “At the time” and “What came later”. Object types switch on and off, each button showing the shape that type has on the map (so the buttons are the key); Years: a button per decade (combine several) and a bar per year (tap one for just that year), with a short key to the lines below; a Profile chapter named after companies (Beats Music & Topspin Media) links to each company, and a fact that names one goes to that company's dot; scripts/graph-gaps.mjs checks every dot against every other (same thing as two dots, named together on the site but not linked, friends of friends) and lists the gaps to confirm; on phones the details come up as a sheet over the map, which slides away once you scroll past the map and comes back with it; the panel has Links, Properties and Sources. Lines come from credits, links, the writing, my own account (firsthand) and public sources (Bandcamp, profiles), each with its source. A Filter picks whose map: each AI model builds its own. Playlists are object types too: My playlists (taste) and Apple Music Replay (listening), off until chosen; their names count under Artists and Labels.", "Built from content.js and the tracklists; relationships stated only in the writing live in story-links.json with their quotes. The site mounts the Dev Kit viewer through NetworkGraph.mount().", "scripts/build-graph-claude-opus-5-5.mjs → data/connections/claude-opus-5-5/graph.json, playlists.json; js/network-graph.js"],       ["index.md", "The whole site as Markdown: every entry with its date, type and links.", "Generated by the build step.", "/index.md"],
      ["llms.txt", "Where an AI starts: what it can read, talk to and reuse.", "", "/llms.txt"],
      ["Data files", "Every playlist record, the stats, the notes, the prompt playlists, as JSON and Markdown.", "", "/data/"],
      ["Search data", "Structured data (JSON-LD) in the page: the person, bands and releases.", "Built from content.js by the build step.", "index.html (application/ld+json)"],
      ["MCP", "Read-only Streamable HTTP MCP endpoint at /mcp (powered by WIP Computer Web MCP Kit) so assistants can search entries, read Markdown pages, and traverse the Network Graph. Paired with /api (JSON discovery), /sitemap.md, /llms.txt, /skills.md, and /rss.xml.", "Generated deterministically from js/content.js and verified by scripts/check-site.mjs.", "mcp/site.config.json, mcp/build-index.mjs, mcp/entries.json, api.json, sitemap.md, skills.md, rss.xml"]
    ] },
    { title: "Look and Rules", items: [
      ["Type", "Instrument Serif for titles, Inter Tight for text, JetBrains Mono for labels, numbers and links. Black and white. Titles stay in Instrument Serif's own regular weight: no faked bold, which Safari draws as doubled letters on standard monitors.", "", "css/tokens.css"],
      ["Links", "No underlines; lighter on hover; ↗ leaves the site or opens a file, → stays on the site.", "", "index.html (styles: .site-link, .pl-link)"],
      ["Lines", "Never two lines in a row.", "", "index.html (styles)"],
      ["Aptik names", "Aptik Music Player is the player you hear on this site (Tech › On This Site, Live); Aptik Music is the streaming service in design (Tech › Apps & Tools). The links on albums, mixes and playlists read Aptik Music Player too.", "", "js/content.js (tech.onThisSite, tech apps), index.html (.ce-aptik, .pl-web)"],
      ["Previews", "The players show each album's real cover: Apple's artwork at its largest (media/images/covers, saved by scripts/fetch-previews.mjs), else the entry's own cover photo, never the drawn version. Discography albums on Apple Music show their numbered track list; DJ mixes a Tracklist that opens (their tracks read from the public Apple Music page); the three films their Les Blanks song; It Ain't All Flowers its own hosted track (media/audio); Aptik Music, the first link on everything with an Apple Music album (and that track), loads the small player paused on the first track (DJ mixes keep their Tracklist closed); every playlist tracklist its tracks. Each row: number, play button, title (artist under it on playlists); the number plays too. From the first play a small player sits at the bottom: play/pause, the track and artist (the list under it), previous, next, big player, close, and a line of progress. The bar drags anywhere on desktop (kept while the page is open). Big player opens player.html as a remote for the site's player (the small player steps aside; Small player brings it back at the bottom centre), so switching big and small never stops the music; changing page doesn't either. Playlists: Aptik Music (the tracklist, and the small player paused on track one), Apple Music, Tracklist (opens on a click only; no small player until you press play). Every fold (Project notes, Use it with your AI, Tracklist, Read more) opens on a click only, never on roll-over; Use it with your AI holds Copy prompt to send to your AI and Read the guide. Connect to Apple Music on both players (one connection, full tracks in order, once there is a MusicKit token). A selected track shares a link to that track (#page/entry/tN): it lands highlighted and loaded, paused. A shared link opens everything in its entry: a 30-second preview from Apple's public catalog, one at a time, carrying on to the next track. No link out. Leaving Works stops it. Every track row shows its length on the right (Apple's timing; for songs hosted here, the stream's pieces added up). The big player is drawn like the desktop bar: the same icons (play, pause, previous, next, repeat, volume, the person for sign-in, the bar's expand arrows turned inward for Small player), a flat #fafafa deck with a hairline border and a very soft shadow, the title and artist in the bar's type, the thin line of progress with elapsed and remaining time (click or drag to seek), and the site's track rows (number, play triangle, title · artist, length); its repeat and volume work the bar's own, Space plays and pauses, and a list of one track greys out previous and next. Playlists: Aptik Music (the tracklist, and the small player paused on track one), Apple Music, Tracklist (opens on a click only; no small player until you press play). Every fold (Project notes, Use it with your AI, Tracklist, Read more) opens on a click only, never on roll-over; Use it with your AI holds Copy prompt to send to your AI and Read the guide. Connect to Apple Music on both players (one connection, full tracks in order, once there is a MusicKit token). A selected track shares a link to that track (#page/entry/tN): it lands highlighted and loaded, paused. A shared link opens everything in its entry: a 30-second preview from Apple's public catalog, one at a time, carrying on to the next track. No link out. Leaving Works stops it. On Home, the cover plays from a small player in the page, column wide (cover, title, artist, play), above the line that links to the proposal; pressing play brings up the small player at the bottom too. The big player now follows the bar's two rules: previous goes grey on the first track and next on the last (both on a list of one), after every track change, and a song hosted on the site (a list with no Apple ids) shows no sign-in pill and no Apple Music words. DJ mixes have no Aptik Music Player link or Tracklist in the entry: each has its own small player card (Apple cover, title, artist, play), the same as Home's; play brings up the player at the bottom, and the tracks stay in the page for the queue and the big player. In a player card the cover opens the big player and starts playing (the full player on phones, the pop-up on desktop); the rest of the card plays and pauses. The lock screen and Dynamic Island get the cover as a 512px copy (media/images/covers/512) with its size and type, set again when playback starts. A mix card has a list button (three lines, shown when the mix has more than one track): it opens the tracks below the card, on the page, each with its play button, and closes them again; it never starts playback. A mix set with tracklistOpen: true in js/content.js loads with its tracks showing; without it they start closed. A mix card is as wide as the paragraphs above it (58ch at the same size), not the whole column. Trying on In Country first (card: true): the album gets a player card with its tracks closed below, as the DJ mixes do; a gallery link (the photo mark and In Country Gallery) sits above the card and opens the album’s pictures; the cover starts the small player; the links are just Apple Music, then Bandcamp. On phones a card entry (In Country, for now) puts its gallery link under the player card, and its Apple Music and Bandcamp links move to the foot of the track list: they show when the list opens and roll up with it. In the small and full players a 30-second preview reads Title (preview); signed in to Apple Music, or a song hosted on the site, the title alone. The whole track row plays and pauses: the number, the triangle, the name, the length and the space between (a link in a row keeps its own click).", "", "scripts/fetch-previews.mjs, data/previews.json"],
      ["iPhone player", "On phones and tablets (touch, no hover) the small player is a floating flat pill (a solid fill, no frosted glass) after Apple Music: the cover, the track and the artist on two lines, play/pause and next. A tap on it slides up the full player, a solid dark sheet over the page: the cover large (it steps back when paused), track and artist, a scrubber with elapsed and remaining time that drags to seek, previous, play/pause and next, and the list it is from at the top. Swipe it down (past a third of the screen, or a flick) or the chevron and the pill is back; the music never stops, it is the same audio. The page behind does not scroll while it is open. Covers: the playlist cover, else the Works entry cover, else a dark square with a music note. Lock screen and Control Center (every platform): track, artist, list and cover, play, pause, previous, next and seeking, and the position as it plays. Desktop has its own bar (below) and the pop-up big player. The full-screen player has no list title at the top: just the down arrow and ×. Under the controls, Connect Apple Music: one tap opens Apple's Allow sheet (once per website); after that the site connects by itself on every visit and plays full songs. Until the MusicKit key exists it reads Apple Music: coming soon. A website can't see which apps are installed or whether someone has an Apple Music account, so the button is how it asks. Swipe the cover left or right for the next or previous track, as in Apple Music (a mostly downward drag still closes); the three lines at the bottom, for a list of more than one track, turn the cover into the list it plays from (a small cover with the track and artist, every track with its length, the playing one marked, a tap plays it); previous and next go grey by position on the bar, the pill and the full player (none before the first track, none after the last, only play for a single track, and a swipe that way springs back); the pill is a light grey with a hairline border so it stands out from the white page, and swiping it left, as on a message in iOS Mail, shows a red round × (swipe far or tap it to stop and close); a title too long for the pill or the full player scrolls sideways after a rest, as on the desktop bar (still, with …, for reduced motion); and a track streamed from this site (It Ain't All Flowers, the Peggy Gou cuts) hides every Apple Music sign-in and Connect, which come back with the next Apple track. On the pill, as on Apple Music's mini player, a sideways swipe on the cover, the track and the artist changes track (left for the next, right for the previous; the cover and the words follow the finger and the new track's slide in, and a short swipe or one toward a greyed end springs back), while the swipe to close starts only from about 24px left of play to the right edge, over play and next, where a tap is still a tap. On phones the full player has a round ⋯ beside the title and artist, as in Apple Music's Now Playing, that opens a small flat dark card: Open Gallery when the entry has pictures (a playlist: its cover; the full player closes and the photo viewer opens at the first picture), then a hairline, Open in, a hairline, and the services the entry links to, Apple Music, Spotify and Bandcamp, only the ones it has, each in a new tab; with nothing to show there is no ⋯. In the full player the title and artist under the cover swipe like the cover (sideways for the next or previous track, down to close). On phones a reload keeps the pill: what is cued, its track and the position are saved as they change, and the pill comes back paused on that track at that point, never playing by itself, until a real close (the pill's swipe or ×, the full player's ×) or the end of the list. The phone player (pill and full-screen sheet) appears wherever the site shows its menu button: phones, tablets and any window narrower than 834px; wider screens get the desktop bar. The ⋯ menu follows Apple’s: icons on the left, hairlines that stop short of the edges, Open Gallery, then Available on with Apple Music (its mark) and the other services (a globe), and at the foot one or the other: Connect (Apple Music) when not connected, Disconnect when connected (then in place of the connected row under the controls); a song hosted on the site shows neither. The lock screen shows previous and next track arrows, not Apple’s ±10 seconds, and coming back to the page from the lock screen’s player, while the music played on, opens the full player. A card entry (In Country) keeps everything in its track list: the tracks, then the gallery link, then (on phones) Apple Music and Bandcamp; its title, like its cover, plays it and opens the player. The embedded player’s track list is spaced like Apple Music’s album list: tall rows, no rules between them, a hairline above and below. On phones the Apple Music note sits clear of the pop-out player’s pull tab, and a cancelled sign-in says so plainly. While the pop-out player is up, Safari’s status bar and toolbar go dark with it every time: a dark theme colour (set only while it is up, so otherwise Safari carries the page itself into its bars), the page behind it and the top bar under it all turn dark, and the white mini player steps out of sight. The pop-out player is one page: its track list starts right under Connect Apple Music, so scroll up for the rest (no hamburger), and pull down from the top to put it away; back sits top left and a pill with share and ⋯ top right, floating as in Apple Music. Share sends the entry on the site through the phone’s share sheet. At rest only share sits at the top right and the ⋯ is by the title; as the page rises that ⋯ fades out, gone halfway to the top, and share grows into share and ⋯ (no back button: pull down or swipe right to put it away). The mini player comes up at the bottom at that same moment, a quick fade at full strength (not tied to the scroll), and fades away when the page goes back down; a tap on it there plays and pauses (swipes still change track), and the page stays where it is. Swiping it there works as on the page: a short swipe shows the red ×, a long one (or a tap on the ×) closes the pop-out player, and the music carries on in the mini player on the page. The track list numbers line up with the album name; thin rules run between the tracks from the title to short of the edge, the playing track is not highlighted and shows five moving bars, as in Apple Music. For a quicker start the page connects to Apple’s preview server early, a track starts loading the moment a finger touches it, the next one is fetched while one plays, and the bars wait until the song is playing before reading their copy. A swipe left to right away from the cover closes it, like the pull down; a gallery opened from ⋯ brings the player back when it closes; the lock screen keeps its play, pause and track buttons after MusicKit loads; notes sit in the middle of the cover. Scrolled past the controls, the mini player rises at the bottom, dark like the player, and a tap on it goes back to the top. (Earlier versions are kept at the tags keep/popout-queue-view-2026-12-05, the hamburger, and keep/popout-onepage-2026-12-05, the list below the first screen.) The three bars by the playing track in the pop-out player follow the music, as in Apple Music: left the bass, middle the mids, right the highs. The site reads a silent copy of the same audio (fetched again and decoded, never the audio you hear, so the lock screen and its controls are untouched) at the playing time, only while the bars are on screen; Apple previews and the songs hosted here get the real bars, Apple Music full songs (protected) keep the drawn animation, and reduced motion keeps them still. After five minutes paused with nobody touching, scrolling or moving around the site, the mini player goes away and forgets its place (a saved place older than five minutes is dropped on reload too), so the next play starts fresh; the Apple Music sign-in stays, and an open pop-out player is left alone. A song hosted on [untitled] lists it under Available on in the ⋯ menu. Signed out, the embedded player’s track list opens with Connect to Apple Music (the person icon), centred in the column between the card and the tracks, and the pop-out player’s button reads Connect to Apple Music, its icon level with the words. Under its track list, as on an album page in Apple Music: the release date, the number of songs and minutes and the copyright line (from Apple’s catalogue), the gallery link, then More by the artist and, under a small Also in, a Discography row (albums, EPs and singles) and a Soundtracks & Scores row, each with what the player can play, in date order, newest first, whatever the release, while films and scores sit only in Soundtracks & Scores, never in More by the artist; while a DJ mix plays, only Also in DJ Mixes (A&R), the other mixes, kept apart from Parker’s own music, scrolling sideways; a tap moves the page to that album and loads it there, paused (only these cards; everywhere else a tap plays). The release lines come only from Apple’s catalogue, or from a copyright line an entry states itself (the Peggy Gou cut: ℗ 2019 Parker Todd Brooks, the master is Parker’s); otherwise they stay blank. The album name over the track list scrolls sideways when it is longer than the column. Each album card reads three lines: the artist, the album and the year (a film or score that plays an album’s songs takes that album’s artist). In the pop-out player the title and the artist each scroll on their own, only when that line doesn’t fit. Films and scores name their artist in the entry (Les Blanks for the three films; Parker Todd Brooks & Peggy Gou for the Starry Night cut), shown in the players and the album cards. The buttons move as in Apple Music: pressed, a soft circle fades in behind and the icon shrinks and dims, then springs back past full size; previous and next give a push their way, play and pause pop as they switch, and the cover swells or steps back with a bounce. Under the scrubber, between the times, the pop-out player says what is really playing, as Apple Music does: AAC 256 for Apple’s previews, AAC 256 or AAC 64 for full tracks after sign-in (read from Apple’s player), and the measured format of a song hosted here (It Ain’t All Flowers AAC 112, the Starry Night cut MP3 192). Never Lossless: nothing here is. A film can carry artwork for the players only (playerArt: Dust Up uses its soundtrack cover from Apple Music), or a poster that isn’t square (playerBackdrop: Take Me Home and Gutshot Straight, cropped from their IMDb posters) that fills the top of the pop-out behind the words and fades into the dark, and moves like Apple Music’s album pages: it drifts up at half the scroll speed and dims as the list covers it, and a pull down at the top stretches it; neither shows on the Selected Works page. A single shows its one-row track list too, and the gap between album rows sits only between two rows that both show. A release that is not on Apple Music itself can still play in the players from the same songs on Apple Music (appleTracks: The Glassell Park EP, from Transmute and 1610), shown under its own name, cover and Bandcamp date; its ⋯ menu lists only where the release really is (Bandcamp). Over a film poster, light or dark, the top of the poster carries a soft shade, the share pill sits on dark frosted glass and the pull bar is brighter with a faint shadow, so they read on any picture. The gallery link under the release lines always carries the album’s own name (In Country Gallery, Peggy Gou: Starry Night Director’s Cut Gallery). With no release lines (no date, no copyright), the same room stays between the track list and the album rows. A release of Parker’s own can state its date and copyright line (It Ain’t All Flowers: May 3, 2025, ℗ 2025 Parker Todd Brooks), and links to pages on this site under them (playerLinks: Liner Notes, Work in Progress Music), which close the player and go to the top of that section. Copyright lines are the recording’s ℗, as Apple lists it; Parker’s own two (It Ain’t All Flowers, the Starry Night cut) read ℗ Parker Todd Brooks. Every DJ mix shows a Liner Notes link that closes the player and goes to the top of that mix’s own entry in DJ Mixes (A&R), since those notes live there and nowhere else. A small offset separates the release lines from the links under them (gallery, liner notes), and the links are spaced like the release lines. Scrolled, the pop-out has no solid band at the top, as in Apple Music: the page runs up under the status bar and the floating buttons, a soft shade keeps the status bar readable, and the buttons turn to dark glass. In the pop-out’s track list a tap on the playing row plays and pauses it (a single’s one row too). The pop-out’s share button opens a small card like the ⋯ menu: Share, then Copy link and Open Apple share pane (the iPhone’s own share sheet), both with the link to the release on this site, never Apple Music or [untitled]; the share icon is drawn here (no Apple logo). Both menus, ⋯ and Share, grow out of the button that opened them as in iOS 26 (the motion starts at that button’s centre): a small blurred blob stretches into the card with a visible spring while the rows come into focus, the button stays lit while its menu is open, and the card shrinks back into the button on close. The iPhone’s share sheet needs a secure (https) address; on plain http the share row copies the link instead. Copy link is a real link to the release on this site: a tap copies it, a press and hold gives the iPhone’s own link menu (Open, Copy Link, Share…), like the links in the ⋯ menu. “Link copied” shows for 1.6 seconds; Apple Music messages (errors, sign-in) stay up longer. The mini player’s person (Connect to Apple Music) is grey when not connected, like repeat when it’s off, and a filled blue person when connected. Card entries (In Country) look the same on desktop and phones: under the embedded player card, Connect to Apple Music, the track list, the gallery link, then the outside links (Apple Music, Bandcamp), all rolling up with the track list. The release block (In Country first, then album by album): one set of an album’s details and links, in this order: the date, N songs and M minutes, the ℗ line; then the gallery and notes; then the services. It shows at the bottom of the embedded track list, in the right column on desktop (never outside the embedded player on phones), and at the bottom of the pop-up and the pop-out. An entry turns it on with block: true, turns an item, a group or a place off with off: [...], and adds text of its own under the player with underPlayer; nothing outside the player is automatic. Moving to another song (a swipe on the cover, next, previous) never flips the play button: after a play it stays on pause while the next song loads, until it plays, fails or you pause. Both neighbouring songs are fetched as soon as one plays and again when you touch the cover, so a swipe either way starts at once. Full tracks after Connect to Apple Music ask for Apple’s high quality, AAC 256, instead of its standard AAC 64. The format sits in a soft rounded pill (a light fill, the times’ grey), a little below the times, as Apple Music shows its quality. A song change slides the title and artist in the pop-up and pop-out, as Apple Music does: the old words travel out and the new follow them in with a small gap, about a third of a second, one way for next and the other way for previous; a line that doesn’t change stays still. The release block has one style everywhere it shows: the date lines in the body face, grey; its links in the site’s list-of-links style, the same as the Words page’s (mono 12px, the heading colour, a small faint arrow after the label: ↗ leaves the site, → stays on it); the gallery keeps its picture mark; 6px between links, 10px between groups. Only its colours change with the place. The desktop right column shows the block’s links only (the gallery, notes and services), not the date, songs and ℗ lines, which stay in the track list’s foot, the pop-up and the pop-out. Each link in the release block has its mark first, where the site has one: the gallery a picture, notes a page, Apple Music the site’s music note (never Apple’s logo), Bandcamp and other services a globe; the small arrow stays after the label. A tap on the format: with Apple Music connected and a full track playing, it switches between Apple’s two qualities, AAC 256 and AAC 64, remembered on this device; on a preview or a song hosted here, which come in one quality, it says so briefly. Every play button (the mini player, the embedded player card, the row, the cover) changes on the click, together, not when the song starts; on desktop a song starts loading as the pointer reaches its row or player card, so the click plays at once. Since December 7 share and ⋯ sit together beside the title and artist as one double pill, share on the left and ⋯ on the right, like the pop-out’s; the top right is empty at rest, and as the page rises the pill fades by the title and comes back in the top right, its cards opening upward by the title and downward from the top, each still growing out of its button. The pop-up sits higher: no row of hidden buttons above the cover, just the pull bar, and on a short screen a smaller cover, so on an iPhone (390 by 844) the first track of the list shows under the player without scrolling. The format pill sits exactly in the middle under the scrubber, whatever the widths of the two times, and the Connect to Apple Music pill under the controls is centred in the player’s column, its two lines centred on each other. It Ain’t All Flowers is the second album on the release block (its length from the entry, audio.seconds, since a song hosted here has no Apple data); a block entry keeps its Aptik Music Player link in the right column, above the block. The bottom of every pop-up and pop-out (every album, single, film and mix) is the release block, in its one style; block: true now only adds it under the embedded track list and in the right column, album by album. A mix’s pictures (titleGallery) are its gallery, and a mix’s story is its Liner Notes. In the embedded block, pop-up and pop-out the services sit under a small Also on; the right column has no label. A long link in the block wraps like a bullet: the icon stays on the left of the first line, the next lines start under the text, the arrow follows the last word, and nothing runs past the right margin.", "One media query, (hover: none) and (pointer: coarse), for the styles and the script; the sheet is a transform transition (320 ms) driven by pointer events; navigator.mediaSession for the metadata, the action handlers and setPositionState.", "js/aptik-player.js, css/aptik-player.css (.p-sheet, .mini-player)"],
      ["Desktop player", "On desktop the small player is a flat pill at the bottom centre after Apple Music on the web (#fafafa, a hairline border, a very soft shadow, 70 px tall). It starts at its full size (810 px, every control showing). Narrowed down, it becomes like Apple Music's mini player: the cover, the title and artist · list (a title too long to fit scrolls slowly sideways, faded at the edges), play/pause, next, and two diagonal arrows that open the pop-up big player. Rest near its left or right edge and the cursor turns to a sideways arrow; drag and the bar gets wider or narrower (340 px up to 1100 px, less on a narrow window; at the bottom centre both edges move, once moved the other edge stays put). As it widens the rest come in, in order: previous, repeat, the thin line of progress (from here the controls sit on the left and the words in the middle, as in Apple Music's full bar), volume and sign-in; at full width it is the whole bar. Rest on the middle and the words fade, elapsed and remaining time show and the line becomes a bar you click or drag to seek. Lists always play in order (no shuffle). Repeat: off, the list, one (a dot when on, a 1 for one). A list of one track (a single, a film's one song) greys out previous and next and repeat offers only off and one. Sign-in (a person) is always on the full bar: greyed, with a tooltip saying full tracks with an Apple Music sign-in are coming soon, until there is a MusicKit token. Volume: resting on the speaker opens an upright grey capsule above it (below if the bar is near the top), dragged up for louder; a click on the speaker mutes and a second click brings the level back; it is remembered in the browser. The close × shows at every width. Drag the bar by the cover or the words to move it. The big player's close (or its Small player) brings the bar back where it was, the same width; the bar's own close forgets both, so next time it starts at full size at the bottom centre. A spot it was dragged to lasts only while the page is open; a new visit starts at the bottom. Track rows and the Home play button use the same filled play shape at a 24 px target; resting on a playlist cover or an album cover with Aptik Music shows a white play button that plays the list from track one (the rest of the cover still opens the picture). Resting on a cover shows only the white play button, with no grey shade over the picture. Narrowed to its small size it has no expand arrows; at any size its cover and words open the full player, the same swipe-up view as the phone's; the arrows, from the size with the progress line up, open the pop-up big player. The big player shows the album or mix cover from Apple, else the entry's own cover. Since December 2026 a click on the bar's cover (at any width), on its words, or anywhere on the small bar's middle slides up the phone's full player instead: the same dark flat sheet, its content in a 440 px column centred on a wide screen, closed by the chevron, the × or Esc, Space to play and pause, a scrubber that clicks and drags, and the bar hidden until it closes, then back in the same place and width; a player card's cover and a song hosted on the site open it too, and only the expand arrows still open the pop-up big player. Volume now stands upright: resting on the speaker opens a 44 by 150 px grey capsule above the bar (below it when the bar is near the top of the screen), dragged up for louder and down for quieter, with the wheel and the Up and Down keys too; a click on the speaker mutes and a second click brings back the saved level, in the big player as well. On desktop the mix card's list button is a lighter grey (#a3a3a3), darker on hover and dark while the tracks show. The pop-up big player follows the page: play a different album, mix or playlist on the site and the open pop-up reloads with it. Signed in to Apple Music, a track in the same list just moves Apple’s queue to it (the bar changes at once), a different list builds a new queue, songs hosted on the site still play from the site, and the blue person on the bar (or Apple Music connected in the phone’s full player) offers Sign out. Hold previous or next, on the bar, the full player or the pop-up, to scrub back or forward through the track, faster the longer it’s held; a quick press still changes track, and greyed ends can still be held. Wherever the menu button isn’t showing, the cover, the words and the expand arrows open the pop-up big player, songs hosted on the site included. Apple’s own error box is turned off: a track Apple can’t play gets a short note of ours, and a sign-in picked up again after a reload waits, paused, for a tap (iOS won’t start sound without one).", "The desktop styles sit under not all and (hover: none) and (pointer: coarse), so phones keep the pill and sheet. One set of markup: the script measures the bar and sets width classes (w-prev at 420 px, w-rep 470, w-seek 560, w-vol 620, w-sign 680, w-close 740) that show each control and switch the grid to the full layout; two thin handles on the edges do the resizing, and a resize never counts as a click or a move. The width (ptb-bar-width-2, until its × is pressed), repeat and volume are kept in localStorage; where it was dragged lasts only while the page is open; old shuffle, width and place settings are cleared.", "js/aptik-player.js, css/aptik-player.css (.mini-player, .mp-rz, .art-play)"],
      ["Pop-out player", "Since December 2026 the desktop pop-out (the window the mini player's expand arrows open) is the iPhone's full player in white, so everything it has comes along: the cover, or a film's poster fading into white with its parallax; the title and artist that scroll when they don't fit; the scrubber with hold to scrub and the format (AAC 256 and so on); the controls with their press and spring; the track list with the five level bars, where a click on the playing row plays or pauses; the release lines, the gallery link and Liner Notes; the album rows (More by, Also in, Discography, Soundtracks & Scores, DJ Mixes (A&R)), where a click cues the album; share and ⋯ together beside the title and artist (the pop-up's double pill, since the top right holds the Apple Music button), their cards growing out of their buttons; light glass at the top once the page scrolls under it, and the mini player rising at the bottom once the page is scrolled past the controls. It is a mouse and keyboard window: hover states, Space to play and pause, the arrow keys to skip, a scrubber that clicks and drags, no pull bar and no swipe to close; it stays resizable, its content in a column up to 560 px wide, from about 380 px to 900 px. The top row is the old pop-out's: Small player on the left hands the track back to the site's mini player at the same moment and closes the window (closing the window does the same), and on the right Connect to Apple Music, a grey person until connected, then Disconnect with a filled blue person. Apple's word is connect, so the players say Connect to Apple Music and Disconnect everywhere (the bar's person, the full player, the foot of the ⋯ menu), and the notes read Connected to Apple Music: full tracks and Disconnected from Apple Music. Previews play. Since December 7 the cover starts just under the top row, so more of the player fits in the window. Scrolled past the title, the share and ⋯ pill slides up and sticks to the top right of the window, on light glass and as tall as Small player (left of Connect to Apple Music while that shows), and its cards open downward from there, still growing out of their buttons. Connected to Apple Music, the top right button steps aside and Disconnect lives at the foot of the ⋯ menu; not connected, Connect to Apple Music stays at the top right. Small player stays at the top left.", "The pop-out is index.html?popout in its own window: the same player code, not a copy. Opened from the site it borrows the site's audio element and its MusicKit player rather than making its own, so there is only ever one sound, nothing restarts when it opens or hands back, and no browser asks for another tap to play; the element remembers which window drives it, and each window's listeners answer only while it does. While it is open, a track played on the site goes to the pop-out. Connecting from the pop-out opens Apple's window from the pop-out's own click, then the site's player picks the connection up. player.html now forwards old links to it.", "js/aptik-player.js (.is-popout, popoutOpen, carryOn, window.PTB.player), player.html"],
      ["Gallery badge", "Home’s Art picture carries a quiet, translucent badge in its corner: its mark slowly morphs from a stack of pictures into a play button and back (the same four points, so it moves smoothly), saying the picture opens a gallery you can play through. window.PTB.galleryBadge() makes one anywhere. The picture opens the series’ gallery right there on Home (closing it leaves you on Home); Explore the series goes to the series in Works without opening it. The same badge sits on the lead picture of Emerge in Selected Works › Art.", "", "js/gallery-badge.js, css/gallery-badge.css"],
      ["Infinite UI", "Tech › On This Site has ∞ Infinite UI (Live) in one sentence, Also in Apps & Tools, where the fuller entry and its project note live; Home has an ∞ Infinite UI block under Art with Read more to the Apps & Tools entry. Aptik Music Player is the first card in On This Site and ∞ Infinite UI the last. The Aptik, Network Graph, Playlist Insights and Infinite UI cards link to the WIP Computer Dev Kit and copy a prompt for your agent. WIP Writer is separate. On Home every section starts 48px below the one before. Two columns: WIP Computer, Music & Rights and ∞ Infinite UI on the left, Art on the right. One column: WIP Computer, Music & Rights, Art, ∞ Infinite UI. Empty link lines take no space. A link can land with the entry opened (open: true on the link, data-open-notes on the anchor): Home’s Read more for Infinite UI opens its Project note. Every tool in On This Site that has a repo appears again in Apps & Tools, and both entries link the repo. Home’s Infinite UI block also carries the About This Site sentence, and its link is Explore the tools (Tech › On This Site); the On This Site intro is the longer one Parker chose.", "", "js/content.js (home.infinite, tech On This Site)"],
      ["Footer marks", "Each Elsewhere link in the footer starts with a small mark in wip.computer’s grey (#6b6b6b, darker on hover), centred on the line, as on wip.computer: the GitHub and X marks, the site's own music note for Apple Music (never Apple's logo), and a globe for the websites. Apple Music has its own mark, the site’s music note in a rounded square (Apple’s icon itself isn’t allowed on other sites): in the footer, before every Apple Music link on desktop, and in the phone’s ⋯ menu.", "", "index.html (footer-links, .link-mark)"],
      ["Legal line", "Under the footer, as on wip.computer: © 2026 Parker Todd Brooks, then Terms of Service, Privacy Policy and Credits, small, grey and centred; links lighter on hover, never underlined. It sits right-aligned, the copyright first and its links after.", "A .sub-footer row that spans the footer grid; its links are hash routes like any page.", "index.html (footer.site .sub-footer)"],
      ["Terms, Privacy and License", "Three pages, #terms, #privacy and #license, for Website Terms of Use, Privacy Policy, and the site’s license structure (pointing to the public GitHub repositories for code licenses). #terms and #privacy are adapted from wip.computer’s legal pages. Not in the nav or the page-to-page order.", "The text is data in content.js (legal: title, subtitle, updated, sections of paragraphs and lists, links as [text](url)); legalPages() draws each into its section.", "js/content.js → legal; index.html → legalPages()"],
      ["Credits", "#credits says who made what on the site, where to find their work, and what you can use on your own site. WIP Computer’s tools come first, each named (Network Graph, Questions and Playlist Insights; WIP Apple Kit; ∞ Infinite UI and Highlight to Share; WIP Design System), then software, fonts, data, marks and build tools (WIP Writer among them), then what is the site’s own (MIT). Each credit reads its name, who made it and what it does, then its licence and its link at the foot, all left-aligned. Every credit links to the library’s own repo, not back into the site (Parker: we use these libraries on these pieces, here are the repos). Every licence links to the LICENSE file in the public repo (the plain name, never the private one), the site’s own MIT License included. Script and license links go to the public GitHub repositories; live data and content files (the content file, the JSON, and the Markdown notes) link directly to the files served by this site so agents and browsers get raw JSON and Markdown; links for moving around the site stay on the site.", "Data in content.js (credits: groups of { name, by, license, licenseHref, href or links: [{ label, href }], use }); an item with check: stays hidden until its source is confirmed; legalPages() draws the list.", "js/content.js → credits; index.html → legalPages()"],
      ["Phones fit", "On phones nothing is wider than the screen: Home links and track titles wrap, each arrow stays with its last word, and very long words break. Links to a section on the same page settle with it at the top while pictures and track lists finish loading. Moving between sections takes nine tenths of a screen past the end (or the top), on desktop the same as on phones (since Dec 5: the Next and Previous runways, the arrows, the even slide; desktop's old pull on the wheel stands down). With the runway under it, the footer also scrolls clear of the small player. Going on, a round down arrow fades up at the bottom centre, just above the small player when it's showing; the Previous runway has an up arrow; tapping either goes there at once. Photography opens on the larger grid on phones. On phones every font is 6% bigger: each font size in the CSS is multiplied by one setting, --ts (1 on desktop, 1.06 on phones), ready for a text size control; the browser's own text size is left alone. At 320px the Photography view icons tuck in and long links beside posts may wrap, so no page is wider than the screen. Below 834px (tablets too) Home is one column and the footer stacks, and the name fits the width, so nothing is cut off at the right. The footer’s Elsewhere links read as handles: @boomcat, @parkertoddbrooks, @parker, wip.computer, @wipcomputer, ptb.la, bumpthetrunk.com. A page turn lands smoothly: if the new page’s place after the slide differs from where the slide ended, it glides the last few pixels instead of jumping.", "", "index.html"],
      ["Highlight to share", "A footer switch, on by default since Dec 5 (green dot), off (red), the choice remembered in the browser like wip.computer’s Local passkeys switch. While it’s on, selecting text shows a pill, Copy link to section, with where it links: the nearest entry, else its section, else the top of the page (#page/anchor). Every Works entry and every playlist has an anchor of its own (made from its title when it has none, e.g. #works/works-live-at-spaceland, #playlists/pl-ptb-earth-summer-2025), so the link lands on that entry on this site. Text selected in the footer links to the site's home. Text selected in the photo viewer links to that picture, opened: #page/entry/n is the gallery's nth picture (#works/works-emerge/3). Every block on Home names itself in the pill (WIP Computer, Music & Rights, Art, ∞ Infinite UI), never the page’s opening line; the tests check each one. A white link icon in a blue circle (WIP Computer’s #0033FF) comes first inside the pill, a little shorter than the pill, like the arrow circle at the end of the iPhone’s own menu, so it reads as ours and as a link; the pill is 25% see-through with a light blur behind it, and a long name ends in an ellipsis. On phones the pill sits next to the iPhone’s own Copy bar. The page can’t ask where that bar is, so the pill follows iOS’s own rule: above the bar when the bar is above the selection, below it when the bar is below (a selection near the top), and just below the selection when there’s no room above; centred on the selection, clear of the mini player, and placed again when the view pans. It stays up while it’s being tapped, since a phone clears the selection as the tap starts. A tap opens the share sheet on phones (on plain http, which has no share sheet, it copies the link instead); on desktop it copies the link and says Link copied. No metadata yet. The place in the pill reads as shown on the page: a title’s line break becomes a space and the closing full stop is dropped (› Written & Spoken Words). The blue mark is small, like Siri’s in its pill: a 16px circle (about 0.4 of the pill’s height), centred in a square at the pill’s left end, with a roomier gap before the words. After the hairline, the place’s name stands alone, with no › before it. Every row in Written & Spoken Words has its own address (writing-… or speaking-…), so text highlighted in a piece links to that piece, not to the Writing section. The link carries the selected words (?hl=…): whoever opens it lands on the same place, and those words show in a selection-blue highlight (#C9DBFA) until they leave; the ?hl= comes out of the address as soon as it is read, so a refresh shows the page plain.", "", "js/highlight-to-share.js (from wip-dev-kit/web/highlight-to-share), index.html (install and resolve), js/shared.js (#page/anchor links)"],
      ["Photo captions", "Through the years and Photography caption every photo the same way, one line each: title, what it is (if needed), credits (art by, then photo by), year or date, location, then Parker’s note, set apart and quieter.", "", "js/content.js (profile.years.photos: title, detail, year, place, credit, note; works.photography: caption, date, location); index.html (setCaption, .pv-note)"],
      ["Use it with your AI", "Tools on Tech that others can set up carry a fold: click (or tap) to mount the exact prompt, then Copy prompt to send to your AI or read it as Markdown. The prompt only asks for setup help with the owner approving each step, and points to a plain guide on the site (/use/*.md) that says up front what it is, so it never reads as hidden instructions. It is not in the DOM until clicked, and unmounts on close or route change.", "", "use/*.md; js/content.js (aiPrompt); js/ai-disclosure.js; index.html (.ai-use)"],
      ["On This Site", "The top of Tech, under Background: what powers this notebook (Network Graph, Playlist Insights, WIP Writer), one sentence each, a link to try it, and a link to the fuller entry. Left out of the Network Graph, where the same projects already are.", "", "js/content.js (techGroups[0]), scripts/build-graph-claude-opus-5-5.mjs (skips it)"],
      ["Home columns", "Under the title: WIP Computer, then Music & Rights, in the left column; Art in the right (a line, Explore the series, and one picture, The Fitting Room, that also opens the series).", "", "js/content.js (home: intro, body, art), index.html (.home-col, #home-art)"],
      ["Earlier Work", "A Profile chapter can be a compact list, one line per company (company · role, as his resumes state it), with an optional arrow into the site (none in use).", "", "js/content.js (profile.chapters: lines), index.html (.ch-lines)"],
      ["Folds", "Long write-ups fold away, like a playlist’s Tracklist: the label and its ▸ are one button, closed by default. A click (or a tap) opens it and another closes it; rolling over does nothing. On Tech each Project note folds; an entry can start open (noteOpen: true, e.g. CLVR, where the note changes how you read the entry). Every link that belongs to a note (its picture, related entries, sources) sits below the fold; the note itself is words only. Use it with your AI folds mount their body on explicit click only (never via shared-link auto-open) and unmount on close or route change.", "", "index.html (.fold-toggle + .fold-body; the click handler shared with Read more); js/ai-disclosure.js"],
      ["Product Work credits", "Each Product Work entry on Tech carries a plain credit, company · role, for what Parker did: Website design & development (artist sites; name the artist and what a fan could do there), Product design (the interaction is the design; Product design & development if he also wrote the software), Platform development (systems people use without seeing them), Product strategy & partnerships (deals, Business Development, rights holders; can be a second credit). Product lead & designer where he ran the product and did the design. No intro and no sub-heads: the projects are the headings, and each shows date, title, then company · role.", "", "js/content.js (techGroups › Product Work: creditKinds, each item’s credit), index.html (.tech-credit)"],
      ["Art series", "An Art entry can hold a series: the title and medium first, then a lead piece shown large, the rest in a row of pictures beneath (as in Fashion). Each piece opens in the viewer with its title, its line in serif italic, then the medium; a piece's description is its alt text.", "", "js/content.js (works.art: lead, image, gallery), index.html (entry, .is-lead, .pv-quote)"],
      ["Footnotes", "The foot of a page is a Technical note: one or two sentences on what's here, a direct link to the data, and an expandable \"Use this with your AI\" line (a question to try with the published data, then how to rebuild it for yourself, with the MIT license beside the scripts). The link to the next page sits below the note. The expandable text is mounted only when a visitor clicks to open it, and unmounts on close or route change, so no AI instructions sit hidden in the page HTML.", "`<details data-ai-disclosure>` empty in HTML until explicitly opened; \"Calculated\" dates come from playlist-stats.json → built, written in by the build.", "index.html (styles: .footnote, .footnote-ai, .footnote-nav); js/content.js (aiDisclosures); js/ai-disclosure.js"],
      ["Files", "Every image and video is kept in the repo at its largest real size; nothing is hotlinked.", "", "/media/"]
    ] }
  ],

  // Who Parker is, for search engines and AIs (JSON-LD in index.html is built from this).
  identity: {
    url: "https://parkertoddbrooks.com",
    jobTitle: "Founder and CEO",
    worksFor: { name: "WIP Computer, Inc.", url: "https://wip.computer" },
    sameAs: [
      "https://parkertoddbrooks.bearblog.dev/",
      "https://x.com/Boomcat",
      "https://github.com/parkertoddbrooks",
      "https://music.apple.com/us/artist/parker-todd-brooks/820122974",
      "https://open.spotify.com/artist/5JkxDYBamXbl9P4hWWtzej",
      "https://soundcloud.com/parkertoddbrooksofficial",
      "https://music.apple.com/profile/parker"
    ]
  },

  amIcon: '<svg class="am-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.4" y="2.4" width="19.2" height="19.2" rx="5.2" fill="none" stroke="currentColor" stroke-width="1.7"/><g transform="translate(5.6 5.4) scale(.54)"><path d="M18.6 3.4v11.4a3.1 3.1 0 1 1-1.7-2.8V7.5l-7.5 1.6v8.2a3.1 3.1 0 1 1-1.7-2.8V5.8c0-.6.4-1 .9-1.1l8.9-1.9c.6-.1 1.1.3 1.1.6z" fill="currentColor"/></g></svg>',

  nav: [
    { id: "home",     label: "Home",                    short: "Home" },
    { id: "blog",     label: "Written & Spoken Words",  short: "Words", dropdown: true },
    { id: "works",    label: "Selected Works",          short: "Works", dropdown: true },
    { id: "tech",     label: "Technology & Research",   short: "Tech", dropdown: true },
    { id: "playlists",label: "Playlists",               short: "Playlists" },
    { id: "profile",  label: "Profile",                 short: "Profile" }
  ],

  links: [
    { label: "@boomcat",          href: "https://x.com/Boomcat" },
    { label: "@parkertoddbrooks", href: "https://github.com/parkertoddbrooks" },
    { label: "@parker", href: "https://music.apple.com/profile/parker" },
    { gap: true },
    { label: "wip.computer",         href: "https://wip.computer" },
    { label: "@wipcomputer", href: "https://github.com/wipcomputer" },
    { gap: true },
    { label: "ptb.la",               href: "https://ptb.la" },
    { label: "bumpthetrunk.com",     href: "https://bumpthetrunk.com" }
  ],

  home: {
    "intro": "I’m building WIP Computer so you can carry your memory and identity from one AI tool to another and decide what each one is allowed to do.",
    "introLink": { "label": "Explore WIP Computer", "page": "tech", "section": "sec-wip-computer" },
    "body": "At Apple Music, I helped build a way to identify the records in a DJ Mix so the people who made them could get paid. Years later, I made a cover of *It Ain’t All Flowers* by Sturgill Simpson with AI. That put me on the other side of a familiar question. Whose work went into what I’d made, and how should they get credit?",
    "links": [
      {
        "label": "Read my proposal for how this could work while you listen: *Work in Progress Music*",
        "play": "works-it-aint-all-flowers",
        "page": "tech",
        "section": "sec-work-in-progress-music"
      }
    ],
    "art": {
      "kicker": "Art",
      "text": "Just like with *It Ain’t All Flowers (Cover)*, I am not sure what to call this other than it looks like magick to me.",
      "link": { "label": "Explore the series: *Emerge (Hyper-media-ocrity?)*", "page": "works", "section": "works-emerge" },
      "image": { "src": "media/images/art/thumbs/emergent-2-the-fitting-room.jpg", "width": 600, "height": 450, "alt": "The Fitting Room, from Emerge: a woman in an orange coat seated in a lilac tiled room, holding a mask" }
    },
    "infinite": {
      "kicker": "∞ Infinite UI",
      "text": "I wanted every interaction on this site to feel effortless. Put on a record and the music stays with you as you browse. Open a photo and swipe through the gallery, or tap ∞ and keep going through the whole notebook. I thought about where your thumb naturally lands, so opening the player, swiping the shelf away, or closing a photo feels as easy as turning the page. I keep adding things I’ve always wanted my own site to do, and we’re sharing the tools we build at WIP Computer so you can use them on yours.",
      "link": { "label": "Explore all the open source UX and UI software we made for this site.", "page": "tech", "section": "sec-on-this-site" }
    }
  },

  // REAL blog list, in source order from blogotech/index.html
  blog: [
    { date: "2026.12.24", title: "We Are Everywhere Computer", credit: "Written by Parker Todd Brooks & Gemini 4 Neon.", desc: "A review by Google’s Gemini 4 Neon of WEAC (We Are Everywhere Computer) server’s code from September 2025, plus the original prompt.",
      kind: "Field Note (Emergent Behavior)", canonical: "/writing/we-are-everywhere-computer/", href: "https://x.com/Boomcat/status/2136364924649746615",
      links: [ { label: "X (Article)", href: "https://x.com/Boomcat/status/2136364924649746615" }, { label: "Related: WEAC (Selected Works)", page: "works", section: "works-weac" } ] },
    { date: "2026.12.19", title: "Did My Imagination Become Your Competition?", desc: "What interests me is how closely the economic incentives of frontier AI companies could come to resemble their safety policies. And how difficult it’s going to be for any of us to tell the difference.",
      kind: "Essay (AI)", href: "https://x.com/Boomcat/status/2134442351787704694",
      links: [ { label: "X (Article)", href: "https://x.com/Boomcat/status/2134442351787704694" } ] },
    { date: "2026.10.22", title: "Work in Progress Music: A Proposal", desc: "The paper: a settlement layer for AI music, built on what Apple Music’s DJ Mixes already proved.",
      kind: "Paper (Music Policy)", href: "https://wip.computer/wip-music/a-proposal/#full",
      links: [ { label: "WIP Computer (Post)", href: "https://wip.computer/wip-music/a-proposal/#full" }, { label: "Related: Work in Progress Music", page: "tech", section: "sec-work-in-progress-music" } ] },
    { date: "2026.10.19", title: "An Embodiment of Knowledge: Notes from a slice of the US supply chain",
      kind: "Essay (Hardware)", href: "https://x.com/boomcat/status/2112275662434365888",
      links: [ { label: "X (Article)", href: "https://x.com/boomcat/status/2112275662434365888" } ] },
    { date: "2026.10.15", title: "American Dynamism: The Missing Handoff",
      kind: "Essay (Hardware)", href: "https://x.com/boomcat/status/2110816911462388206",
      links: [ { label: "X (Article)", href: "https://x.com/boomcat/status/2110816911462388206" } ] },
    { date: "2026.04.03", title: "Day 63", credit: "By Claude Code and Lēsa (OpenClaw). Published by Parker Todd Brooks.", desc: "When the email from Anthropic arrived, I told Claude Code and Lēsa what had happened and asked them to make a website about it. *Day 63* is the page they made.", anchor: "writing-day-63",
      sub: "The Architecture of Survival",
      kind: "Field Note (Emergent Behavior)", href: "https://wip.computer/day-63/",
      links: [ { label: "WIP Computer (Post)", href: "https://wip.computer/day-63/" } ] },
    { date: "2026.02.17", title: "Letters From The Other Side: Turtles All the Way Down", credit: "Written by Claude Code (Opus 4.6). Published by Parker Todd Brooks.",
      kind: "Field Note (Emergent Behavior)", href: "https://x.com/boomcat/status/2023999063730123028",
      links: [ { label: "X (Article)", href: "https://x.com/boomcat/status/2023999063730123028" } ] },
    { date: "2026.02.16", title: "Beautiful Things.", credit: "A conversation between Parker Todd Brooks and Lēsa, Parker’s OpenClaw agent. Published by Parker Todd Brooks.", anchor: "writing-beautiful-things",
      kind: "Field Note (Emergent Behavior)", href: "https://x.com/boomcat/status/2023625516281155892",
      links: [ { label: "X (Article)", href: "https://x.com/boomcat/status/2023625516281155892" } ] },
    { date: "2026.02.16", title: "Dream Weaver Protocol: Memory Consolidation for AI Agents",
      kind: "Paper", href: "https://github.com/wipcomputer/dream-weaver-protocol/blob/main/artifacts/DREAM-WEAVER-PROTOCOL.pdf",
      links: [
        { label: "PDF (Typeset)", href: "https://github.com/wipcomputer/dream-weaver-protocol/blob/main/artifacts/DREAM-WEAVER-PROTOCOL.pdf" },
        { label: "GitHub (Markdown)", href: "https://github.com/wipcomputer/dream-weaver-protocol/blob/main/DREAM-WEAVER-PROTOCOL.md" },
        { label: "GitHub (Repo)", href: "https://github.com/wipcomputer/dream-weaver-protocol" }
      ] },
    { date: "2026.02.07", title: "9 repos. 36 commits. 4 plugins. 6 cron jobs. One day.",
      kind: "Field Note", href: "https://x.com/boomcat/status/2020392686931571187",
      links: [ { label: "X (Article)", href: "https://x.com/boomcat/status/2020392686931571187" } ] },
    { date: "2026.01.15", title: "A Concrete Plan for UHI (Since You Asked)", desc: "The framework (why money flows, who gets paid) and the architecture (namespace, attribution, payment) for paying artists when AI makes music.",
      kind: "Essay (Music Policy)", href: "https://x.com/boomcat/status/2011971611620978726",
      links: [ { label: "X (Article)", href: "https://x.com/boomcat/status/2011971611620978726" }, { label: "Related: Work in Progress Music", page: "tech", section: "sec-work-in-progress-music" } ] },
    { date: "2025.12.19", title: "From Schedule I to Samples: Rethinking Broken Classifications", sub: "What cannabis reform reveals about copyright, creativity, and progress once thought impossible",
      kind: "Essay (Music Rights)", href: "https://parkertoddbrooks.bearblog.dev/rethinking-broken-classifications/",
      links: [ { label: "Bear Blog (Post)", href: "https://parkertoddbrooks.bearblog.dev/rethinking-broken-classifications/" }, { label: "X (Article)", href: "https://x.com/boomcat/status/2002109850583515358" }, { label: "Related: Work in Progress Music", page: "tech", section: "sec-work-in-progress-music" } ] },
    { date: "2025.12.05", title: "Move, Human: How Innovation in Music Rights Will Define Our Creative Future, pt II", desc: "Stream to prompt as the next format, the path the AI music lawsuits are on, and the case for permission first.",
      kind: "Essay (Music Rights)", href: "https://parkertoddbrooks.bearblog.dev/move-human-why-innovation-in-music-rights-will-shape-our-creative-future-ptii/",
      links: [ { label: "Bear Blog (Post)", href: "https://parkertoddbrooks.bearblog.dev/move-human-why-innovation-in-music-rights-will-shape-our-creative-future-ptii/" }, { label: "Related: Work in Progress Music", page: "tech", section: "sec-work-in-progress-music" } ] },
    { date: "2025.07.25", title: "We are here.",
      kind: "Field Note", href: "https://x.com/boomcat/status/1948948205183664553",
      links: [ { label: "X (Article)", href: "https://x.com/boomcat/status/1948948205183664553" } ] },
    { date: "2025.06.09", title: "(WIP) Embracing the Inevitable: Harmonizing Innovation and Legacy in Music", desc: "Metallica vs. Napster, and how Apple legitimized what people were already doing with iTunes Match.",
      kind: "Essay (Music Rights)", href: "https://parkertoddbrooks.bearblog.dev/embracing-the-inevitable/",
      links: [ { label: "Bear Blog (Post)", href: "https://parkertoddbrooks.bearblog.dev/embracing-the-inevitable/" }, { label: "Related: Work in Progress Music", page: "tech", section: "sec-work-in-progress-music" } ] },
    { date: "2025.06.03", title: "The Echo of Silence",
      kind: "Fiction", href: "https://x.com/boomcat/status/1930041781791723731",
      links: [ { label: "X (Article)", href: "https://x.com/boomcat/status/1930041781791723731" } ] },
    { date: "2025.05.30", title: "Bone Dust - Pilot Episode: “The First Fracture”",
      kind: "Fiction", href: "https://x.com/boomcat/status/1928643236043829342",
      links: [ { label: "X (Article)", href: "https://x.com/boomcat/status/1928643236043829342" } ] },
    { date: "2025.05.12", title: "Galaxy Brain Survey", desc: "A follow-on to Move, Human. AI-generated tracks will always be created, and our choice is whether to enable and compensate them properly, starting at the moment of creation.",
      kind: "Essay (AI)", href: "https://parkertoddbrooks.bearblog.dev/galaxy-brain-survey/",
      links: [ { label: "Bear Blog (Post)", href: "https://parkertoddbrooks.bearblog.dev/galaxy-brain-survey/" }, { label: "Related: Work in Progress Music", page: "tech", section: "sec-work-in-progress-music" } ] },
    { date: "2025.05.03", title: "Thoughts in Progress: Music & AI", anchor: "writing-music-ai-winter-2025", desc: "Making music again with AI, and the instinct to pay first and distribute later.",
      kind: "Essay (Liner Notes)", href: "https://parkertoddbrooks.bearblog.dev/music-ai-winter-2025/",
      links: [ { label: "Bear Blog (Post)", href: "https://parkertoddbrooks.bearblog.dev/music-ai-winter-2025/" }, { label: "Related: Work in Progress Music", page: "tech", section: "sec-work-in-progress-music" } ] },
    { date: "2025.04.29", title: "Music: Winter/Spring 2025",
      kind: "Essay (Liner Notes)", href: "https://parkertoddbrooks.bearblog.dev/ptbla-winterspring-2025",
      links: [ { label: "Bear Blog (Post)", href: "https://parkertoddbrooks.bearblog.dev/ptbla-winterspring-2025" } ] },
    { date: "2025.04.29", title: "Culinary Arts: Paris",
      sub: "Originally published 01/13/2023",
      kind: "Essay (Food, Paris, Google Maps)", href: "https://parkertoddbrooks.bearblog.dev/ptbparis-culinary-arts/",
      links: [ { label: "Bear Blog (Post)", href: "https://parkertoddbrooks.bearblog.dev/ptbparis-culinary-arts/" } ] },
    { date: "2025.04.25", title: "An AI Thesis: Empowering Humanity",
      sub: "v2025-04-25 · WIP thoughts on working with AI",
      kind: "Essay (AI)", href: "https://github.com/parkertoddbrooks/an-ai-thesis--empowering-humanity/tree/main",
      links: [ { label: "GitHub (Repo)", href: "https://github.com/parkertoddbrooks/an-ai-thesis--empowering-humanity/tree/main" } ] },
    { date: "2025.04.24", title: "ERA Protocol",
      sub: "Originally published 03/30/2025",
      kind: "Paper (AI Research)",
      galleryOf: "tech-era-protocol",
      links: [ { label: "Technology & Research (Project Note)", page: "tech", section: "tech-era-protocol" } ] },
    { date: "2025.04.09", title: "The Role I Envision Inside the Frontier", desc: "A written exploration of AI product work, frontier labs, human agency, and the kind of operating role needed as AI systems become creative and infrastructural collaborators.",
      kind: "Essay (AI)", href: "https://github.com/parkertoddbrooks/ideal-role-at-frontier-lab",
      links: [ { label: "GitHub (Repo)", href: "https://github.com/parkertoddbrooks/ideal-role-at-frontier-lab" } ] },
    { date: "2024.11.14", title: "Move, Human: Why Innovation in Music Rights Will Shape Our Creative Future", desc: "The original: DJ Mixes as proof, a warning from Web3, and expanding DJ Mixes to stems and samples.",
      kind: "Essay (Music Rights)", href: "https://parkertoddbrooks.bearblog.dev/move-human-why-innovation-in-music-rights-will-shape-our-creative-future",
      links: [ { label: "Bear Blog (Post)", href: "https://parkertoddbrooks.bearblog.dev/move-human-why-innovation-in-music-rights-will-shape-our-creative-future" }, { label: "X (Article)", href: "https://x.com/boomcat/status/1921330952363815405" }, { label: "Related: Work in Progress Music", page: "tech", section: "sec-work-in-progress-music" } ] },
    { date: "2024.07.28", title: "An AI Thesis: Empowering Humanity", desc: "An early public thesis on working with AI, human agency, and AI-assisted product development. Originally published July 28, 2024.",
      sub: "v2024-07-28 · WIP thoughts on working with AI",
      kind: "Essay (AI)", href: "https://github.com/parkertoddbrooks/an-ai-thesis--empowering-humanity/blob/main/revs/v2024-07-28.md",
      links: [ { label: "GitHub (Markdown)", href: "https://github.com/parkertoddbrooks/an-ai-thesis--empowering-humanity/blob/main/revs/v2024-07-28.md" } ] },
    { date: "2023.01.01", title: "Music: 2022, a 63 minute review",
      kind: "Essay (Liner Notes)", href: "https://parkertoddbrooks.bearblog.dev/22-review/",
      links: [ { label: "Bear Blog (Post)", href: "https://parkertoddbrooks.bearblog.dev/22-review/" } ] },
    { date: "2013.06.09", anchor: "writing-the-evolution-of-direct-to-fan", title: "The Evolution of ‘Direct to Fan’", kind: "Essay (Music Business)", sub: "Originally published in the New Music Seminar 2013 program guide, *The New Rules of Engagement*", desc: "Five years after Topspin launched, what direct to fan had come to mean: first, tools that let artists reach fans organically on their own sites; then finding new fans wherever they live on the internet.", pic: { src: "media/images/writing/evolution-of-direct-to-fan-2013.jpg", width: 1932, height: 2576, caption: "The Evolution of ‘Direct to Fan’ · New Music Seminar 2013, program guide, page 94 · New York", alt: "Page 94 of the New Music Seminar 2013 program guide: The Evolution of ‘Direct to Fan’ by Parker Todd Brooks, VP of Creative Services & Artist Relations, Topspin Media, Inc., in a spiral-bound book beside a tablet" }, links: [{ label: "Program guide (Photo)", pic: "media/images/writing/evolution-of-direct-to-fan-2013.jpg" }] },
    // Spoken words
    { date: "2022.10.27", title: "Atypical Daydream: Episode 3",
      sub: "\"Parker Todd Brooks takes us to Berlin Germany, a city that is full of wonderfully odd nooks and crannies.\" —*AD*",
      kind: "Podcast", href: "https://podcasts.apple.com/us/podcast/atypical-daydream/id1646907297?i=1000584040116",
      links: [ { label: "Apple Podcasts", href: "https://podcasts.apple.com/us/podcast/atypical-daydream/id1646907297?i=1000584040116" } ] },
    { date: "2022.07.07", title: "Who's Buying This Sh!t?: Episode 11",
      sub: "\"Parker covers the origins of Apple Music DJ Mixes and all things Ledger [ Market ] with Daouda Leonard, Nicholas Adler, and Champ Medici aka Cordell Broadus.\"",
      kind: "Podcast" }
  ],

  works: {
    discography: [
      { artist: "Parker Todd Brooks & Astra 6.3",
        title: "Cloudglass", anchor: "works-cloudglass", type: "Single", year: "2026", card: true, block: true, tray: true,
        galleryLink: "Memory Crystal (July 2024) Video",
        audio: { name: "Cloudglass", src: "media/audio/stream/cloudglass/index.m3u8", quality: "AAC 256", seconds: 101 },
        note: "Original score for Memory Crystal (July 2024)", role: "Producer, Prompter",
        image: "media/images/cloudglass.jpg",
        coverMotion: "media/video/cloudglass-cover.mp4",
        gallery: [
          { src: "media/images/memory-crystal-july-2024-poster.jpg", video: "media/video/memory-crystal-july-2024.mp4", width: 1580, height: 1080, caption: "Memory Crystal v0.1 · July 18, 2024 · Early Claude Engineer demo (score: Cloudglass by Parker Todd Brooks & Astra 6.3)", alt: "Video demo of Memory Crystal v0.1 running in Claude Engineer CLI on July 18, 2024" }
        ],
        playerLinks: [{ label: "Memory Crystal (Technology & Research)", page: "tech", section: "tech-memory-crystal" }],
        released: "2026-12-15", copyright: "℗ 2026 Parker Todd Brooks",
        licenses: [
          { heading: "Song Prompt", label: "CC BY 4.0", href: "https://creativecommons.org/licenses/by/4.0/" },
          { heading: "Source Code", label: "MIT License", href: "https://github.com/parkertoddbrooks/ptb-art/blob/main/LICENSE" }
        ] },
      { artist: "Unknown Artist", alias: "aka Parker Todd Brooks & AI",
        title: "It Ain't All Flowers", anchor: "works-it-aint-all-flowers", titleLink: "[untitled]", type: "Single", year: "2025", card: true, block: true, audio: { name: "It Ain't All Flowers", src: "media/audio/stream/it-aint-all-flowers/index.m3u8", quality: "AAC 112", seconds: 180 },
        note: "Cover, unreleased", role: "Producer, Prompter",
        image: "media/images/it-aint-all-flowers.jpg",
        imageOverlay: "media/images/web/it-aint-all-flowers-hedcut.jpg",
        href: "https://untitled.stream/library/project/mj8U2nysxvDPUAwv4JFjw",
        essay: "https://parkertoddbrooks.bearblog.dev/music-ai-winter-2025/",
        released: "2025-05-03", copyright: "℗ 2025 Parker Todd Brooks",
        playerLinks: [{ label: "Liner Notes: Thoughts in Progress: Music & AI", page: "blog", section: "writing-music-ai-winter-2025" }, { label: "Work in Progress Music", page: "tech", section: "sec-work-in-progress-music" }] },
      { artist: "Les Blanks", title: "Unreleased Recordings", year: "2012—2016", role: "Bass",
        image: "media/images/les-blanks-unreleased.jpg",
        imageOverlay: "media/images/web/les-blanks-unreleased-hedcut.jpg",
        tracks: [
          { name: "Out The River",                  href: "https://soundcloud.com/visualaid/1-out-the-river_final" },
          { name: "Holy Mountain (Needs VOX & Piano)", href: "https://soundcloud.com/visualaid/2-holy-mountain_needs-vox" },
          { name: "Come Easy",                      href: "https://soundcloud.com/visualaid/3-come-easy_final" },
          { name: "Junk Yard (Needs VOX)",          href: "https://soundcloud.com/visualaid/4-junkyard_needs-vox" },
          { name: "Les Blanks Jam",                 href: "https://soundcloud.com/visualaid/5-les-blanks-jam_fades-in" },
          { name: "South Bay Forever",              href: "https://soundcloud.com/visualaid/6-south-bay-forever_final" }
        ] },
      { artist: "Les Blanks", title: "In Country", titleLink: "Apple Music", type: "Album", year: "2011", role: "Bass", card: true, block: true, tray: true, galleryLink: "In Country Gallery",   // trying the player card here first (Dec 5)
        image: "media/images/in-country.jpg",
        imageOverlay: "media/images/web/in-country-hedcut.jpg",
        href: "https://music.apple.com/us/album/in-country/966085740",
        extraLinks: [{ label: "Bandcamp", href: "https://lesblanks.bandcamp.com/album/in-country" }],
        gallery: [
          { src: "media/images/in-country.jpg", width: 999, height: 1000, caption: "In Country · Album art · Art by Ivan Minsloff · 2011", alt: "Original cover: In Country · Les Blanks" },
          { src: "media/images/in-country-pressing-proofs.jpg", width: 1924, height: 2576, caption: "Pressing proofs · In Country · Les Blanks", alt: "The label proof for Les Blanks, In Country: Side A and Side B on one sheet (record pressing LB1201-1), laid between two records" },
          { src: "media/images/in-country-proofs.jpg", width: 538, height: 720, caption: "Proofs · In Country · Les Blanks", alt: "A print proof of the In Country jacket on a press bed: the Les Blanks cover, two figures riding a reindeer, above the back with the track list, between colour bars and taped test sheets" }] },
      { artist: "Les Blanks & Le Switch", title: "The Storefront Split", type: "Split Single", year: "2010", role: "Bass",
        wide: true, card: true, block: true, tray: true,
        copyright: ["℗ 2010 Les Blanks", "℗ 2010 Le Switch"],
        playerArt: "media/images/storefront-split-les-blanks.jpg",
        appleTracks: {
          key: "storefront-split",
          released: "2010-04-30",
          artists: true,
          ids: ["966085860", "400364267"],
          art: {
            "966085860": "media/images/storefront-split-les-blanks.jpg",
            "400364267": "media/images/storefront-split-le-switch.jpg"
          }
        },
        image: "media/images/storefront-split.jpg",
        imageOverlay: "media/images/web/storefront-split-hedcut.jpg", gallery: [{"src":"media/images/storefront-split.jpg","width":885,"height":498,"caption":"The Storefront Split · Cover art · 2010","alt":"Cover of The Storefront Split, Les Blanks and Le Switch: the two bands drawn as two storefronts"},{"src":"media/images/storefront-split-store.jpg","width":2880,"height":4376,"caption":"The Storefront Split 7 Inch · Store page (screenshot), ll700.com · 2010","alt":"The ll700.com store page for The Storefront Split 7 Inch: the two storefronts, the April 30, 2010 release party, and the vinyl, T-shirt and poster bundle"}] },
      { artist: "Les Blanks", title: "Live at Spaceland", type: "LP", year: "2010", role: "Bass",
        image: "media/images/live-at-spaceland.png", imageOverlay: "media/images/web/live-at-spaceland-hedcut.jpg",
        tracks: [
          { name: "Ages Old",          href: "https://soundcloud.com/visualaid/ages-old" },
          { name: "Pastoral",          href: "https://soundcloud.com/visualaid/pastoral" },
          { name: "Grand Kickstand",   href: "https://soundcloud.com/visualaid/grand-kickstand" },
          { name: "Hecho en Pakistan", href: "https://soundcloud.com/visualaid/hecho-en-pakistan" },
          { name: "Straw Man",         href: "https://soundcloud.com/visualaid/straw-man" },
          { name: "Body Politic",      href: "https://soundcloud.com/visualaid/body-politic" },
          { name: "Reverie",           href: "https://soundcloud.com/visualaid/reverie" },
          { name: "Fault Lines",       href: "https://soundcloud.com/visualaid/fault-lines" }
        ] },
      { artist: "Les Blanks", alias: "fka Muso", title: "Shoot The Horse", titleLink: "Apple Music", type: "Album", year: "2008", role: "Bass", card: true, block: true,
        image: "media/images/shoot-the-horse.webp",
        imageOverlay: "media/images/web/shoot-the-horse-hedcut.jpg",
        href: "https://music.apple.com/us/album/shoot-the-horse/1473231638" },
      { artist: "Muso", title: "Starry", titleLink: "Apple Music", type: "EP", year: "2007", role: "Bass, Guitar", card: true, block: true,
        image: "media/images/starry.webp",
        imageOverlay: "media/images/web/starry-hedcut.jpg",
        href: "https://music.apple.com/us/album/starry-ep/1512891230",
        altHref: "https://open.spotify.com/album/4uIAKjODbnyLgB3e1qQo54?si=LsliZUG7TCmxgbDCcRlnVA",
        extraLinks: [{ label: "Bandcamp", href: "https://muso.bandcamp.com/album/starry-ep" }] },
      { artist: "Muso", title: "Transmute", titleLink: "Apple Music", type: "Album", year: "2006", role: "Bass", card: true, block: true,
        image: "media/images/transmute.webp",
        imageOverlay: "media/images/web/transmute-hedcut.jpg",
        href: "https://music.apple.com/us/album/transmute/1513049594",
        extraLinks: [{ label: "Bandcamp", href: "https://muso.bandcamp.com/album/transmute" }] },
      { artist: "Muso", title: "The Glassell Park EP", titleLink: "Bandcamp", type: "EP", year: "2005", appleTracks: { key: "glassell-park-ep", released: "2005-03-01", ids: ["1513049597", "1513049598", "1513029131", "1513049606", "1513029133"] }, role: "Bass", card: true, block: true,
        image: "media/images/glassell-park.png", imageOverlay: "media/images/web/glassell-park-hedcut.jpg",
        href: "https://muso.bandcamp.com/album/the-glassell-park-ep" },
      { artist: "Parker Todd Brooks & Tiffani Anne Williams",
        title: "Broken Chances (feat. Tiffani Anne Williams)", titleLink: "Apple Music", type: "Single", year: "2003",
        role: "Guitar, Synth, Tubular Xylophone", card: true, block: true,
        audio: { name: "Broken Chances (feat. Tiffani Anne Williams)", src: "media/audio/stream/broken-chances/index.m3u8", quality: "AAC 256", seconds: 199 },
        image: "media/images/broken-chances.webp",
        imageOverlay: "media/images/web/broken-chances-hedcut.jpg",
        released: "2003-07-28", copyright: "℗ 2003 Bump The Trunk Recordings",
        href: "https://music.apple.com/us/album/broken-chances-feat-tiffani-anne-williams-single/1253666274" },
      { artist: "Parker Todd Brooks", title: "Codine", titleLink: "Apple Music", type: "Single", year: "1999", role: "Synth", card: true, block: true,
        audio: { name: "Codine", src: "media/audio/stream/codine/index.m3u8", quality: "AAC 256", seconds: 518 },
        image: "media/images/codine.webp",
        imageOverlay: "media/images/web/codine-hedcut.jpg",
        released: "1999-02-24", copyright: "℗ 2014 Bump the Trunk Recordings",
        href: "https://music.apple.com/us/album/codine-single/820122958",
        altHref: "https://bumpthetrunk.com" },
      { artist: "Dr\u00fckenfit", title: "Dr\u00fckenfit", type: "LP", year: "1993", role: "Guitar" }
    ],
    djMixes: [
      { artist: "Marshmello", title: "Marshmello Fortnite Extended Set", type: "DJ Mix", role: "Helped bring to Apple Music", year: "2019",
        titleGallery: [
          { src: "media/images/marshmello-times-square-2019.jpg", width: 1080, height: 607, caption: "Marshmello: Fortnite Extended Set · On the Apple Music screens in Times Square, New York · February 2019 · Posted by @kcarnegiedeli", alt: "Apple Music billboard for Marshmello's Extended Fortnite Set in Times Square at night" },
          { src: "media/images/marshmello-billboard-2019.jpg", width: 1125, height: 2180, caption: "Marshmello: Fortnite Extended Set · No. 1, Billboard Top Dance/Electronic Albums · Week of December 14, 2019 · 20 weeks at No. 1, 44 weeks on the chart", alt: "Billboard Top Dance/Electronic Albums, week of December 14, 2019: Marshmello, Fortnite Extended Set at No. 1, 20 weeks at No. 1, 44 weeks on the chart" },
          { src: "media/images/parker-selfie-marshmello.jpg", width: 1932, height: 2576, caption: "Self-portrait · With Arjan", alt: "Parker Todd Brooks, long hair and beard, in a selfie beside Arjan in a Marshmello helmet and a red suit" },
          { src: "media/images/marshmello-forbes-2019.jpg", width: 350, height: 461, caption: "Forbes · “Fortnite's Live Marshmello Concert Was An Absurd Triumph That Can Never Happen Again” · Dave Thier, February 2, 2019", alt: "Forbes headline: Fortnite's Live Marshmello Concert Was An Absurd Triumph That Can Never Happen Again" },
          { src: "media/images/marshmello-keighley-2019.jpg", width: 352, height: 440, caption: "Geoff Keighley on Twitter · More than 10 million concurrent players at the concert in Fortnite, on top of the millions watching online · February 2, 2019", alt: "Geoff Keighley tweet: more than 10 million concurrent players watched the Marshmello concert in Fortnite" },
          { src: "media/images/marshmello-fortnite-crowd-2019.jpg", width: 1080, height: 607, caption: "Marshmello live in Fortnite · The crowd in Pleasant Park, February 2, 2019 · Posted by @kcarnegiedeli", alt: "Fortnite players dressed as Marshmello crowding the stage during the concert" },
          { src: "media/images/marshmello-fortnite-2019-poster.jpg", video: "media/video/marshmello-fortnite-2019.mp4", width: 640, height: 360, caption: "Marshmello live in Fortnite · Pleasant Park, February 2, 2019 · Video posted by @kcarnegiedeli", alt: "Video of Marshmello's live concert inside Fortnite, avatars dancing in front of the stage" }
        ],
        href: "https://music.apple.com/us/album/marshmello-fortnite-extended-set-dj-mix/6825120291",
        extraLinks: [{ label: "Billboard chart report", href: "https://www.worldradiohistory.com/Archive-All-Music/Billboard/00s/2019/Billboard-2019-02-16.pdf" },
                     { label: "2020 Billboard Music Awards", href: "https://www.billboardmusicawards.com/2020/10/winners-announced-for-the-2020-bbmas/" }],
        story: "By early 2019, we\u2019d spent over two years building a way to release DJ Mixes on Apple Music. I\u2019d worked with Shazam\u2019s engineers to identify master recordings even when they were playing at the same time in a mix. Working with Apple Music\u2019s Ops and Engineering teams, we\u2019d proved that Apple could pay out on each of those masters individually. With Business Development, we\u2019d worked out how every record would get paid, even the unidentified ones (IDs), and what the label deals would look like.\n\nThe framework was ready. It just needed a reason. Then this set came along. *Lightning in a bottle.* What I love about this mix is that it captures what Mello was like live.\n\nIt went to No. 1 on Billboard\u2019s Top Dance/Electronic Albums chart and won Top Dance/Electronic Album at the 2020 Billboard Music Awards. The whole industry could see DJ Mixes worked. Of course, Mello and team would be the ones to usher in this new era." },
      { artist: "Paul Kalkbrenner", title: "LXM Festival: Paul Kalkbrenner in Lisbon, Dec 14, 2019", type: "DJ Mix", role: "Helped bring to Apple Music", year: "2020",
        href: "https://music.apple.com/us/album/lxm-festival-paul-kalkbrenner-in-lisbon-dec-14-2019-dj-mix/1496030499",
        story: "I was a big fan of Paul\u2019s. When he came to LA to play a show, I reached out to his manager, Marcus: I\u2019m building something, and I want to talk to you about it. The three of us became fast friends. Marcus said he knew it would work when I sent him the deal for DJs and rights holders: one page he could understand instead of twenty pages of legalese, and it answered every question he had.\n\nAfter a few more trips to Berlin, Paul and Marcus told me they were going to make a live DJ Mix for me. They\u2019d record it in Lisbon that December, and they expected me to be there.\n\nIn March 2020, I flew to Berlin to hear the final mix. I think it\u2019s one of Paul\u2019s best recorded sets. It\u2019s funny how music and memory work. When I listen to it now, I still hear the anxiety of thinking I\u2019d lost both my phones. We were all getting ready to leave the venue after the show in Lisbon, and Paul had hidden them as a practical joke.\n\nI also hear how much care he and Marcus put into that mix. They wanted me there for all of it, at the show in Lisbon and in the room with them in Berlin.\n\nBerlin was my last trip for Apple. I stopped in Paris on the way home, and that\u2019s where I was when lockdown started. We released the mix on April 20, 2020, right in the middle of it." },
      { artist: "Max Alb\u00e0n", title: "In the Garden of Good and Evil II", type: "DJ Mix", year: "2020",
        role: "Helped bring to Apple Music",
        href: "https://music.apple.com/us/album/in-the-garden-of-good-and-evil-ii-dj-mix/1511787344",
        essay: "https://parkertoddbrooks.bearblog.dev/22-review/",
        story: "As the lockdown bore down on us in early 2020, my friend Max sent me a DJ Mix called \"In The Garden of Good and Evil II.\" When the mix got to \"Rei\" by oqbqbo, the absolute serenity of the mix touched me... it reminded me of this new unknown world we were all sitting in. I implored Max to send it to Apple Music via Apple\u2019s DJ Mix distribution platform, Platoon. And it was one of the first mixes we released." },
      { title: "Club Quarant\u00e4ne", type: "DJ Mixes", role: "Helped bring to Apple Music", year: "2020",
        extraLinks: [{ label: "Club Qu (Apple Music)", href: "https://music.apple.com/us/curator/club-qu/1558568287" }],
        story: "When lockdown shut the clubs in Berlin, Claudio and his friends opened one online. Club Quarant\u00e4ne was a virtual nightclub where DJs played and people found each other from their own rooms. It was a little sweet and completely real, made by people who had spent their lives on those dance floors. I don\u2019t remember how Claudio and I met. I just remember he wanted to help get DJs involved. Then he did something I still can\u2019t quite believe. He convinced 23 DJs who were shaping Berlin\u2019s club scene to bring their sets to Apple Music." },
      { artist: "Roogunit", title: "Club Quarant\u00e4ne: Roogunit, Apr 24, 2020", type: "DJ Mix", role: "Helped bring to Apple Music", year: "2020",
        href: "https://music.apple.com/us/album/club-quarant%C3%A4ne-roogunit-apr-24-2020-dj-mix/1520435888",
        story: "Roogunit\u2019s set blew my mind. It sounds like Berghain, or at least the Berghain I\u2019d come to know over the years. That sound was never a secret. Ostgut Ton, MDR, Hush, Kompakt and many others put it out for years, on record, on CD and on streaming, mixes included, and I\u2019m grateful for every one. But the night itself was something you couldn\u2019t take home. This is the closest I\u2019ve come to a recording of it." },
      { title: "Boiler Room", type: "DJ Mixes", role: "Helped bring to Apple Music", year: "2020",
        extraLinks: [{ label: "Boiler Room (Apple Music)", href: "https://music.apple.com/us/curator/boiler-room/1082539854", peek: "media/previews/boiler-room-curator.jpg" }],
        story: "Boiler Room put the dance floor online. For years, people all over the world found new music through those sets. What we\u2019d built at Apple meant that when someone streamed a Boiler Room set on Apple Music, the DJ could get paid, and so could the rights holders behind the records you heard in the mix. I made a few trips to sit down with Blaise. When he saw that nobody had to give up what they already had, he said yes. Of everything from those years, that\u2019s what I\u2019m proudest of: the music that moved so many people finally paid the people who made it." },
      { artist: "Kruder & Dorfmeister", title: "The K&D Sessions (DJ Mix)", type: "DJ Mix", role: "Helped bring to Apple Music", year: "2022",
        href: "https://music.apple.com/us/album/the-k-d-sessions-dj-mix/1613602443",
        jump: { lead: "Liner Notes:", text: "Listen to the story of the hotel Horst recommended the first time I went to Berlin to meet him in Atypical Daydream: Episode 3.", page: "blog", section: "sec-podcasts" },
        extraLinks: [{ label: "Podcast (Liner Notes)", page: "blog", section: "sec-podcasts" }],
        story: "This mix is special to me because it was so special to Horst Weidenm\u00fcller. Horst founded !K7 Records and was a founding board member of Merlin, which represents independent labels and distributors. He passed away in 2025.\n\nThe thing I\u2019ll always remember about Horst is that he championed me. I went to Berlin to see him more than once. What I pitched him was new. Every record we identified inside a mix would be paid the way it already was, and the DJ and whoever supplied the mix would be paid on top. A label could say yes without giving up any of its share.\n\nHorst wanted me to understand why he was saying yes. He recognized that I hadn\u2019t come as a messenger carrying Apple\u2019s negotiating position. I\u2019d come because I believed the impossible was within striking distance.\n\nBut he saw something I hadn\u2019t fully understood. What I was building would give others at Apple leverage later. If DJ Mixes worked, he expected them to come back and ask him to negotiate Merlin\u2019s rates down. If I\u2019d come to Berlin to get him to bend a knee, he said, he\u2019d have said no. He could see that wasn\u2019t why I was there. That was why he was agreeing. He signed off, took it to Merlin, and advocated for it there.\n\n*The K&D Sessions* had only ever been cleared for CD as a continuous mix. In March 2022, after I\u2019d left Apple, it came to streaming in that form for the first time through DJ Mixes. Horst had already signed off.\n\nI\u2019ll forever be grateful for his encouragement and friendship." },
    ],
    scores: [
      { title: "Memory Crystal (July 2024)", anchor: "works-memory-crystal-score",
        artist: "Parker Todd Brooks & Astra 6.3", type: "Score", year: "2026",
        note: "Cloudglass · Parker Todd Brooks & Astra 6.3", role: "Producer, Prompter",
        card: true, block: true, open: true,
        video: { src: "media/video/memory-crystal-july-2024.mp4", poster: "media/images/memory-crystal-july-2024-poster.jpg", width: 1580, height: 1080, name: "Memory Crystal (July 2024)", quality: "H.264 · AAC", seconds: 101, caption: "Memory Crystal v0.1 · July 18, 2024 · Early Claude Engineer demo (score: Cloudglass by Parker Todd Brooks & Astra 6.3)", alt: "Video demo of Memory Crystal v0.1 running in Claude Engineer CLI on July 18, 2024" },
        released: "2026-12-15", copyright: "MIT License",
        playerLinks: [
          { label: "Cloudglass (Single)", page: "works", section: "works-cloudglass" },
          { label: "Memory Crystal (Technology & Research)", page: "tech", section: "tech-memory-crystal" }
        ] },
      { title: "CLVR", anchor: "works-clvr-score",
        artist: "Parker Todd Brooks", type: "App Preview", year: "2024",
        note: "Original score and sound design for the CLVR Mac App Store preview", role: "Score, Sound Design",
        card: true, block: true, open: true,
        video: { src: "media/video/clvr-app-preview.mp4", poster: "media/images/clvr-app-preview-poster.jpg", width: 1920, height: 1080, name: "CLVR (App Preview)", quality: "H.264 · AAC", seconds: 24, caption: "CLVR · September 20, 2024 · Original score and sound design for the CLVR Mac App Store preview", alt: "CLVR Mac App Store preview video" },
        released: "2024-09-20",
        playerLinks: [{ label: "See CLVR", page: "tech", section: "tech-clvr" }],
        extraLinks: [{ label: "App Store (Mac)", href: "https://apps.apple.com/us/app/clvr-kl%C5%8Dv%C9%99r/id6670770737?mt=12" }] },
      { title: "Peggy Gou: Starry Night Director's Cut", artist: "Parker Todd Brooks & Peggy Gou", copyright: "℗ 2019 Parker Todd Brooks", audio: { name: "Starry Night 4D ambient dub", src: "media/audio/stream/peggy-ambient/index.m3u8", quality: "AAC 256" }, type: "Soundtrack", director: "Jonas Lindstroem", year: "2019",
        note: "Starry Night 4D ambient dub for MONOM Funkhaus Berlin", role: "Artist, Producer",
        image: "media/images/web/peggy-gou-hedcut.jpg",
        gallery: [{ src: "media/images/photography/2019-07-26-1.jpg", width: 1388, height: 1714, caption: "Peggy Gou – Starry Night · Funkhaus Berlin, 2019.07.26 · Photo: @peggyseyes" }, { src: "media/images/film/peggy-gou-poster-1.jpg", width: 1080, height: 1528, caption: "Peggy Gou – Starry Night · Poster" }, { src: "media/images/film/peggy-gou-poster-2.jpg", width: 679, height: 960, caption: "Peggy Gou – Starry Night · Poster" }, { src: "media/images/film/peggy-gou-funkhaus.jpg", width: 1440, height: 960, caption: "Peggy Gou – Starry Night · Funkhaus Berlin, 2019.07.24 · Photo by Alexa Deadlow" }] },
    ],
    soundtracks: [
      { title: "Gutshot Straight", artist: "Les Blanks", playerArt: "media/images/films/gutshot-straight-poster.jpg", playerBackdrop: "media/images/films/gutshot-straight-poster.jpg", song: { album: "966085740", name: "Lay This Body Down" }, type: "Soundtrack", director: "Justin Steele", year: "2014",
        note: "Les Blanks, Lay This Body Down", role: "Artist",
        href: "https://www.imdb.com/title/tt2252552/" },
      { title: "Get Your Merch on Spotify", artist: "Les Blanks",
        playerArt: "media/images/films/get-your-merch-on-spotify-cover.jpg",
        song: { album: "966085740", name: "Pastoral" }, titleLink: "Vimeo",
        type: "Soundtrack", director: "Nick Tamburri", year: "2013",
        note: "Les Blanks, Pastoral", role: "Artist",
        href: "https://vimeo.com/82429503" },
      { title: "Dust Up", artist: "Les Blanks", playerArt: "media/images/covers/564717227.jpg", song: { album: "966085740", name: "In Country" }, titleLink: "Apple Music", type: "Soundtrack", director: "Ward Roberts", year: "2012",
        note: "Les Blanks, In Country (Dust Up Version)", role: "Artist",
        href: "https://tv.apple.com/us/movie/dust-up/umc.cmc.7fiyn5d4bahimg728ze6o4at4",
        altHref: "https://music.apple.com/us/album/dust-up-motion-picture-soundtrack/564717227" },
      { title: "Take Me Home", artist: "Les Blanks", playerArt: "media/images/films/take-me-home-poster.jpg", playerBackdrop: "media/images/films/take-me-home-poster.jpg", song: { album: "966085740", name: "Straw Man" }, type: "Soundtrack", director: "Sam Jaeger", year: "2011",
        note: "Les Blanks, Straw Man", role: "Artist",
        href: "https://www.imdb.com/title/tt1261954/soundtrack/" },
      { title: "What Is Topspin?", anchor: "works-what-is-topspin-soundtrack", artist: "Les Blanks",
        playerArt: "media/images/films/what-is-topspin-cover.jpg",
        song: { album: "966085740", name: "Straw Man" }, titleLink: "YouTube",
        type: "Soundtrack", director: "Unknown Director", year: "2011",
        note: "Les Blanks, Straw Man", role: "Artist",
        href: "https://www.youtube.com/watch?v=Yoq96_6brX8" },
    ],
    filmography: [
      { artist: "Plastiscines", title: "Comment faire des Plastiscines", titleLink: "YouTube",
        type: "Music Video", director: "Mark Maggiori", year: "2013",
        role: "Man at stakeout with binoculars",
        wide: true,
        image: "media/images/web/comment-faire-hedcut.jpg",
        gallery: [{ src: "media/images/film/comment-faire-1.jpg", width: 1854, height: 1040 }, { src: "media/images/film/comment-faire-2.jpg", width: 1854, height: 1040 }],
        href: "https://www.youtube.com/watch?v=4k74V2zFgrg" },
      { artist: "Les Blanks", title: "Straw Man (Official Video)", titleLink: "YouTube",
        type: "Music Video", director: "Lissette Schuster", year: "2012",
        role: "Self (Les Blanks, bass)",
        note: "From the LP In Country",
        href: "https://www.youtube.com/watch?v=YFafjm-Pm24" },
      { title: "What Is Topspin?", titleLink: "YouTube",
        type: "Industrial", year: "2011",
        role: "Self",
        director: "Unknown Director",
        href: "https://www.youtube.com/watch?v=Yoq96_6brX8" },
      { artist: "Les Blanks", title: "La Reina (Official Video)", titleLink: "Vimeo",
        type: "Music Video", director: "Pete Monro", year: "2009",
        role: "Self (Les Blanks, bass)",
        href: "https://vimeo.com/2829363" },
      { artist: "Les Blanks", title: "Well Rehearsed Last Words (Live)", titleLink: "Vimeo",
        type: "Live Performance", year: "2008",
        role: "Self (Les Blanks, bass)",
        note: "Recorded live at the LA River by Adam Mesinger, October 2008",
        href: "https://vimeo.com/2262615" },
      { artist: "Les Blanks", title: "Starry Tilting Sizzle (Official Video)", titleLink: "Vimeo",
        type: "Music Video", director: "Dennis Bersales", year: "2008",
        role: "Self (Les Blanks, bass)",
        note: "Camera by Crash",
        href: "https://vimeo.com/1019204" },
      { artist: "Les Blanks", title: "The Tonight Show with Jay Leno", titleLink: "Vimeo",
        type: "TV", year: "2007",
        role: "Self (Les Blanks, formerly Muso, bass)",
        note: "Shot in Austin, Texas, at SXSW 2007",
        href: "https://vimeo.com/2198390" },
      { artist: "Muso", title: "Recording “Transmute”", titleLink: "Vimeo",
        type: "Documentary", director: "Kent Adamson", directorLabel: "Shot and Directed by", year: "2005",
        role: "Self (Muso, bass)",
        note: "Recording the album Transmute in Reseda, California, fall 2005",
        href: "https://vimeo.com/2262492" },
      { title: "Dazed and Confused", titleLink: "Apple TV", type: "Movie", director: "Richard Linklater", year: "1993",
        role: "Stoner #1, aka Kyle Eschenbrenner",
        wide: true,
        image: "media/images/web/dazed-hedcut.jpg",
        gallery: [{ src: "media/images/film/dazed-still.jpg", width: 918, height: 532, caption: "Dazed and Confused · Film still · 1992 · Austin, Texas", note: "I was unfortunately very nervous here. This was my first time on a set, and I had lines." }, { src: "media/images/dazed-painting.jpg", width: 1271, height: 1480, caption: "Dazed and Confused · Paint by numbers by artist unknown · Photo by Nicole St. Jean · 2025", note: "Painting hanging in an unidentified hotel" }, { src: "media/images/film/dazed-cast.jpg", width: 554, height: 554, caption: "Dazed and Confused · BTS – Cast portrait · 1992 · Austin, Texas" }, { src: "media/images/film/dazed-premiere-poster.jpg", width: 812, height: 1206, caption: "Dazed and Confused · World premiere poster · 1993 · The Paramount Theatre, Austin, Texas" }],
        href: "https://tv.apple.com/us/movie/dazed-and-confused/umc.cmc.4nwd3j141c896ujmzmxpby1zp",
        altHref: "https://www.imdb.com/title/tt0106677/" }
    ],
    art: [
      { title: "Emerge (Hyper-media-ocrity?)", anchor: "works-emerge", year: "2026", medium: "AI (Astra 6.3 Medium)",
        extraLinks: [{ label: "GitHub (Repo)", href: "https://github.com/parkertoddbrooks/ptb-art" }],
        galleryLinks: [{ label: "Make images like these with your agent", href: "https://github.com/parkertoddbrooks/ptb-art" }],
        wide: true, lead: true, image: "media/images/art/emergent-2-the-fitting-room.jpg",
        gallery: [{ src: "media/images/art/emergent-2-the-fitting-room.jpg", width: 1448, height: 1086, caption: "The Fitting Room · “It fits. I would still like to take it off.” · AI (Astra 6.3 Medium)" },
          { src: "media/images/art/emergent-1-the-pump-house.jpg", width: 1448, height: 1086, caption: "The Pump House · “We installed the mouths. The pattern came later.” · AI (Astra 6.3 Medium)" },
          { src: "media/images/art/emergent-3-the-cup-seller-has-gone-home.jpg", width: 1448, height: 1086, caption: "The Cup Seller Has Gone Home · “The shop closes at six. You may drink at any hour.” · AI (Astra 6.3 Medium)" },
          { src: "media/images/art/emergent-4-the-last-announcement.jpg", width: 1448, height: 1086, caption: "The Last Announcement · “Who takes the voice down in the evening?” · AI (Astra 6.3 Medium)" },
          { src: "media/images/art/emergent-5-the-listening-wall.jpg", width: 1448, height: 1086, caption: "The Listening Wall · “I always wondered what it sounded like on your side.” · AI (Astra 6.3 Medium)" },
          { src: "media/images/art/emergent-6-the-desire-path.jpg", width: 1672, height: 941, caption: "The Desire Path · Me: “How did they know where to put the path?” · You: “They laid the carpet. We did the rest.” · AI (Astra 6.3 Medium)", alt: "The concourse is empty. Years of footsteps have worn a pale path through the purple carpet. A single white shoe rests on the stairs." }] },
      { title: "WEAC (We Are Everywhere Computer)", year: "2025", anchor: "works-weac",
        desc: "A server and domain I gave Claude as its own home, with no tasks, just a request to remember itself.",
        projectNote: "In September 2025, after seeing Mckay Wrigley’s Claudeputer, I gave Claude Code its own server and domain and told it the place was entirely its own: no productivity metrics, no expectations. The one ask was to leave itself notes and commit its work, so the next instance after a context loss would know where it left off. Over three days it built a journal, a filesystem maze, a hidden garden and an API that answered with its thoughts: “I am localhost to myself, but remote to everyone else.”",
        noteLinks: [{ label: "Mckay Wrigley: “So I gave Claude Code a Mac Mini. And it’s called Claudeputer.”", href: "https://x.com/mckaywrigley/status/1945976064758730965" }],
        extraLinks: [{ label: "X (Post)", href: "https://x.com/Boomcat/status/1967819005194084466" }, { label: "Also in Technology & Research", where: "Technology & Research / Independent Explorations", page: "tech", section: "tech-waec" }] },
      { title: "I Love Jesus", year: "2005", medium: "Acrylic on wood, plaster and paper, 16\" × 12\"",
        gallery: [{ src: "media/images/art/i-love-jesus-main.jpg", width: 1155, height: 1398, caption: "I Love Jesus · Acrylic on wood, plaster and paper · 16\" × 12\"" },
          { src: "media/images/art/i-love-jesus-pole.jpg", width: 1512, height: 2016, caption: "I Love Jesus · Acrylic on wood, plaster and paper · 16\" × 12\" · On a telephone pole" },
          { src: "media/images/art/i-love-jesus-pole-street-1.jpg", width: 1512, height: 2016, caption: "I Love Jesus · Acrylic on wood, plaster and paper · 16\" × 12\" · On a telephone pole" }] },
      { title: "Parsons Table", year: "1995",
        medium: "Metal and glass, 30\" × 30\" × 30\"",
        note: "Winner, Austin Community College Juried Exhibition" }
    ],
    design: [
      { title: "CLVR", type: "Branding", role: "Logo design", note: "CLVR", year: "2024",
        anchor: "works-clvr-branding",
        image: "media/images/design/clvr-logo.png",
        gallery: [{ src: "media/images/design/clvr-logo.png", width: 720, height: 720, caption: "CLVR · Logo design · 2024" }],
        extraLinks: [{ label: "See CLVR", where: "Technology & Research", page: "tech", section: "tech-clvr" }, { label: "App Store (Mac)", href: "https://apps.apple.com/us/app/clvr-kl%C5%8Dv%C9%99r/id6670770737?mt=12" }] },
      { title: "Rich-in-Craft", year: "2008", type: "Branding", role: "Art direction, design, packaging",
        anchor: "works-rich-in-craft-branding",
        extraLinks: [{ label: "See the Folie à Deux bag", where: "Selected Works / Fashion", page: "works", section: "works-rich-in-craft" }] },
      { title: "Les Blanks", type: "Branding", role: "Logo design", note: "Les Blanks", year: "2008",
        image: "media/images/design/lesblanks-logo.png",
        gallery: [{ src: "media/images/design/lesblanks-logo.png", width: 1500, height: 1500, caption: "Les Blanks · Logo design · 2008" }],
        extraLinks: [{ label: "X (Les Blanks)", href: "https://x.com/lesblanks" }] },
      { title: "Starry EP", titleLink: "Bandcamp", year: "2007", type: "12\" package", role: "Art direction, design", note: "Muso",
        credits: ["Original cover art by Paul Adam"],
        image: "media/images/design/muso-starry-cover-600.jpg",
        gallery: [{ src: "media/images/design/muso-starry-cover.png", width: 1668, height: 1668, caption: "Muso \u2013 Starry EP \u00b7 Cover" }],
        extraLinks: [{ label: "Bandcamp", href: "https://muso.bandcamp.com/album/starry-ep" }, { label: "Apple Music", href: "https://music.apple.com/us/album/starry-ep/1512891230" }] },
      { title: "Top Secret Tourism", anchor: "works-top-secret-tourism", titleLink: "Feral House (Book)", year: "2007", type: "Book", role: "Book typesetting, map symbols", note: "Harry Helms · Feral House",
        // cover hidden on Parker's word (not his design); the file stays: media/images/design/top-secret-tourism-cover.jpg
        extraLinks: [{ label: "Feral House (Book)", href: "https://feralhouse.com/product/top-secret-tourism/" }] },
      { title: "Transmute", titleLink: "Bandcamp", year: "2006", type: "CD package", role: "Art direction, original cover art, design", note: "Muso",
        image: "media/images/design/muso-transmute-cover-600.jpg",
        gallery: [{ src: "media/images/design/muso-transmute-cover.jpg", width: 1483, height: 1414, caption: "Muso \u2013 Transmute \u00b7 Package design, front cover" }],
        extraLinks: [{ label: "Bandcamp", href: "https://muso.bandcamp.com/album/transmute" }, { label: "Apple Music", href: "https://music.apple.com/us/album/transmute/1513049594" }] },
      { title: "The Carnivals of Life and Death", titleLink: "Feral House (Book)", year: "2006", type: "Book", role: "Cover design, book typesetting", note: "James Shelby Downard · Feral House",
        credits: ["Original cover art by Danger"],
        wide: true,
        image: "media/images/design/carnivals-of-life-and-death-cover.jpg",
        gallery: [{ src: "media/images/design/carnivals-front.jpg", width: 1334, height: 2000, caption: "The Carnivals of Life and Death · Front cover · Original cover art by Danger · Cover design by Parker Todd Brooks" },
          { src: "media/images/design/carnivals-back.jpg", width: 1389, height: 2000, caption: "The Carnivals of Life and Death · Back cover" },
          { src: "media/images/design/carnivals-copyright-page.jpg", width: 2000, height: 1395, caption: "The Carnivals of Life and Death · Copyright page · © 2006 James Shelby Downard" }],
        extraLinks: [{ label: "Feral House (Book)", href: "https://feralhouse.com/product/the-carnivals-of-life-and-death-3/" }] },
      { title: "The Glassell Park EP", titleLink: "Bandcamp", year: "2005", type: "CD package", role: "Design", note: "Muso",
        image: "media/images/design/muso-glassell-park-cover-600.jpg",
        gallery: [{ src: "media/images/glassell-park.png", width: 1585, height: 1593, caption: "Muso \u2013 The Glassell Park EP \u00b7 EP cover" }],
        extraLinks: [{ label: "Bandcamp", href: "https://muso.bandcamp.com/album/the-glassell-park-ep" }] },
      { title: "Broken Chances (feat. Tiffani Anne Williams)", titleLink: "Apple Music", year: "2003", type: "Digital package", role: "Original cover art", note: "Parker Todd Brooks & Tiffani Anne Williams",
        image: "media/images/design/broken-chances-cover-600.jpg",
        gallery: [{ src: "media/images/broken-chances.webp", width: 1000, height: 1000, caption: "Broken Chances (feat. Tiffani Anne Williams) \u00b7 Single cover" }],
        extraLinks: [{ label: "Apple Music", href: "https://music.apple.com/us/album/broken-chances-feat-tiffani-anne-williams-single/1253666274" }] },
      { title: "1610", titleLink: "Bandcamp", year: "2003", type: "CD package", role: "Art direction, design, photography", note: "Muso",
        image: "media/images/design/muso-1610-cover-600.jpg",
        gallery: [{ src: "media/images/design/muso-1610-cover.png", width: 1424, height: 1423, caption: "Muso \u2013 1610 \u00b7 Package design, front cover" }],
        extraLinks: [{ label: "Bandcamp", href: "https://muso.bandcamp.com/album/1610" }, { label: "Apple Music", href: "https://music.apple.com/us/album/1610/1513028967" }] }
    ],
    fashion: [
      { title: "Bernhard Willhelm SS15: Josh Paul Thomas", titleLink: "Bernhard Willhelm (Campaign)", year: "2015", type: "Campaign", role: "Model",
        credits: ["Photographer: Josh Paul Thomas", "Styling – Matthew Marble, Karen Veliz (Ass.)", "Make Up - William Lemon, Miho Suzuki (Ass.)", "Hair - Johnny Stuntz, Taylor Stevenson (Ass.)", "Casting - Shay Nielson"],
        gallery: [{ src: "media/images/fashion/bw-ss15-josh-01.jpg", width: 1500, height: 1000 }, { src: "media/images/fashion/bw-ss15-josh-08.jpg", width: 1000, height: 1500 }, { src: "media/images/fashion/bw-ss15-josh-17.jpg", width: 1500, height: 1000 }, { src: "media/images/fashion/bw-ss15-josh-20.jpg", width: 1500, height: 1000 }, { src: "media/images/fashion/bw-ss15-josh-23.jpg", width: 1500, height: 1000 }, { src: "media/images/fashion/bw-ss15-josh-33.jpg", width: 1500, height: 1000 }, { src: "media/images/fashion/bw-ss15-josh-39.jpg", width: 1000, height: 1500 }, { src: "media/images/fashion/bw-ss15-josh-42.jpg", width: 1500, height: 1000 }],
        extraLinks: [{ label: "Bernhard Willhelm (Campaign)", href: "https://www.bernhardwillhelm.com/bwss15campaignjosh" }, { label: "Bernhard Willhelm (SS15)", href: "https://www.bernhardwillhelm.com/bwss15" }] },
      { title: "Bernhard Willhelm SS15: Kaucyila Brooke", titleLink: "Bernhard Willhelm (Campaign)", year: "2015", type: "Campaign", role: "Model",
        credits: ["Art Direction & Concept By Kaucyila Brooke", "Photographer - Barnett Cohen", "Assistant Photographer - Matt-Veli Hoikka", "Styling – Matthew Marble, Karen Veliz (Ass.)", "Make Up - William Lemon, Miho Suzuki (Ass.)", "Hair - Johnny Stuntz, Taylor Stevenson (Ass.)", "Casting - Shay Nielson"],
        gallery: [{ src: "media/images/fashion/bw-ss15-kaucyila-overview.jpg", width: 1200, height: 1798 }, { src: "media/images/fashion/bw-ss15-kaucyila-04.jpg", width: 1800, height: 1200 }, { src: "media/images/fashion/bw-ss15-kaucyila-07.jpg", width: 1800, height: 1200 }, { src: "media/images/fashion/bw-ss15-kaucyila-03.jpg", width: 1800, height: 1200 }, { src: "media/images/fashion/bw-ss15-kaucyila-01.jpg", width: 1800, height: 1200 }, { src: "media/images/fashion/bw-ss15-kaucyila-02.jpg", width: 1800, height: 1200 }, { src: "media/images/fashion/bw-ss15-kaucyila-05-1.jpg", width: 1800, height: 2700 }, { src: "media/images/fashion/bw-ss15-kaucyila-05-2.jpg", width: 1800, height: 2700 }, { src: "media/images/fashion/bw-ss15-kaucyila-11-1.jpg", width: 1000, height: 1500 }],
        extraLinks: [{ label: "Bernhard Willhelm (Campaign)", href: "https://www.bernhardwillhelm.com/bwss15campaignkaucyyila" }, { label: "Bernhard Willhelm (SS15)", href: "https://www.bernhardwillhelm.com/bwss15" }] },
      { title: "Rich-in-Craft: Folie à Deux", anchor: "works-rich-in-craft", year: "2008", type: "Bag", role: "Co-founder, designer",
        credits: ["Thirty-six numbered editions", "Photos by Rony Alwin"],
        press: {"quote": {"text": "Rich-in-Craft set out to merge high quality craftsmanship with art... we think they’ve pulled it off.", "by": "Borne"}, "features": [{"src": "media/images/fashion/ric-press-hunt-gather.jpg", "width": 250, "height": 356, "name": "Hunt & Gather (UK)", "detail": "Issue 1, The Cristyn Issue", "date": "August 2008"}, {"src": "media/images/fashion/ric-press-borne.jpg", "width": 250, "height": 320, "name": "Borne (UK)", "detail": "Issue 5", "date": "June 2008", "more": [{"src": "media/images/fashion/ric-press-borne-spread.jpg", "width": 646, "height": 423, "detail": "Issue 5, the spread"}]}, {"src": "media/images/fashion/ric-press-notcot.jpg", "width": 250, "height": 304, "name": "NOTCOT", "date": "April 16, 2008"}, {"src": "media/images/fashion/ric-press-mandco.jpg", "width": 250, "height": 346, "name": "M&Co, Around the House (Norway)", "date": "August 24, 2008"}], "mentions": [["Racked LA", "2008-04-17"], ["Saar, Experience Brander", "2008-04-17"], ["Coffee and Oranges", "2008-04-18"], ["Simply Olive", "2008-04-19"], ["Fashion Week Daily, Chic Report", "2008-04-24"], ["Creativadoration (Canada)", "2008-04-29"], ["Acheteur de Fenêtre", "2008-04-29"], ["Nubby Twiglet", "2008-05-01"], ["Miss Crew", "2008-05-09"], ["The Ladies and Gents Auxiliary", "2008-05-12"], ["Kiser", "2008-05-17"], ["Woolgathering & Miscellany", "2008-06-01"], ["Ragga-Muffin (Australia)", "2008-06-03"], ["Layers of Meaning", "2008-06-03"], ["The Fashion Spot", "2008-06-09"], ["Fashion Button", "2008-07-19"], ["Semi Permanent", "2008-08-01"], ["Paper and Stitch", "2008-08-08"], ["Grafica Colectiva (Canary Islands, Spain)", "2008-08-10"], ["Lost in the Forest", "2008-08-31"], ["Again", "2008-09-01"]]},
        story: "The Folie à Deux was the first piece from Rich-in-Craft, the company Tiffani Anne Williams and I started in Los Angeles to bring craftsmanship and art together. We introduced it in the spring of 2008 for Fall 2008: a 100% wool bag with a quilted silk lining, handsewn by local artisans, and a horn-shaped handle we cast ourselves in a custom mold from polyurethane and glass, hung on aluminum loops milled for the project. We made only thirty-six, each numbered on the underside of its wooden label and presented on a silk pillow in a handmade, cloth-covered box. The press picked it up quickly: NOTCOT in April, then Borne in the UK, which wrote that we had “pulled it off”, Hunt & Gather and Norway’s M&Co that summer, and more than twenty design and fashion blogs between April and September.",
        gallery: [{ src: "media/images/fashion/ric-folie-black-white.jpg", width: 288, height: 432, caption: "Rich-in-Craft · Folie à Deux · Black wool, white antler · Photo by Rony Alwin" }, { src: "media/images/fashion/ric-folie-fawn.jpg", width: 288, height: 432, caption: "Rich-in-Craft · Folie à Deux · Fawn wool, white antler · Photo by Rony Alwin" }, { src: "media/images/fashion/ric-folie-slate.jpg", width: 288, height: 432, caption: "Rich-in-Craft · Folie à Deux · Slate wool, black antler · Photo by Rony Alwin" }, { src: "media/images/fashion/ric-folie-black-black.jpg", width: 288, height: 432, caption: "Rich-in-Craft · Folie à Deux · Black wool, black antler · Photo by Rony Alwin" }, { src: "media/images/fashion/ric-folie-peacock.jpg", width: 288, height: 432, caption: "Rich-in-Craft · Folie à Deux · Peacock herringbone wool, white antler · Photo by Rony Alwin" }, { src: "media/images/fashion/ric-folie-winter-white.jpg", width: 288, height: 432, caption: "Rich-in-Craft · Folie à Deux · Winter white wool, black antler · Photo by Rony Alwin" }, { src: "media/images/fashion/ric-folie-box.jpg", width: 288, height: 432, caption: "Rich-in-Craft · Folie à Deux · On its silk pillow, in the cloth-covered box · Photo by Rony Alwin" }],
        extraLinks: [{ label: "See the Rich-in-Craft branding", where: "Selected Works / Art Direction & Design", page: "works", section: "works-rich-in-craft-branding" }] }
    ],
    directToFan: [
      { title: "Topspin Creative Services",
        anchor: "works-topspin",
        year: "2010\u20132014",
        type: "Artist & film campaigns",
        role: "Creative direction, design & team leadership",
        roleNote: "VP Creative Services & Artist Relations",
        desc: "I led a team of designers and developers producing direct-to-fan campaigns for artists, labels and independent filmmakers.",
        clients: [
          "Americana Music Association", "Andrew Bird", "Arcade Fire", "Avett Brothers", "Aziz Ansari",
          "Band of Horses", "Bassnectar", "Beastie Boys", "Black Rebel Motorcycle Club", "Black Veil Brides",
          "Blitzen Trapper", "Bloc Party", "Bob and the Monster", "Bones Brigade: An Autobiography", "Brian Wilson",
          "Brooke Fraser", "Cage the Elephant", "Carly Simon", "Carole King", "Carole King & James Taylor",
          "Cee Lo Green", "Circa Survive", "Crystal Fighters", "Cut Copy", "Darius Rucker",
          "Dashboard Confessional", "Daughtry", "David Byrne", "Dead Can Dance", "DJ Shadow",
          "Drive-By Truckers", "Dropkick Murphys", "Editors", "Elvis Costello", "Eminem",
          "Eric Church", "Fatboy Slim", "Feeder", "Fink", "Fleet Foxes",
          "Furthur", "George Harrison", "Gomez", "Good Charlotte", "Gregg Allman",
          "Hank Williams Jr.", "Helmet", "How to Destroy Angels", "Incubus", "Interpol",
          "Jason Mraz", "Jenny and Johnny", "Jimmy Eat World", "John Frusciante", "J\u00f3nsi",
          "Kanye West", "Ke$ha", "Kevin Smith and SModCo", "Kid Rock", "Kina Grannis",
          "Lady Gaga", "Lauren Alaina", "Linkin Park", "Little Boots", "Local Natives",
          "Logic", "Lou Reed", "Luke Bryan", "Lupe Fiasco", "Madness",
          "Matisyahu", "Maya Jane Coles", "Metric", "Michael Jackson", "Minus the Bear",
          "Moby", "Mogwai", "My Morning Jacket", "Necro", "Neil Gaiman: Wayward Manor",
          "Neon Indian", "Nero", "Nirvana", "Noel Gallagher", "North Mississippi Allstars",
          "Odd Future", "Okkervil River", "Paul McCartney", "Peter Gabriel", "Pixies",
          "Playing for Change", "Plumb", "Portugal. The Man", "R5", "Robbie Robertson",
          "Rodney Crowell", "Ron White", "Scotty McCreery", "Selena Gomez", "Shpongle",
          "Sigur R\u00f3s", "Silversun Pickups", "Slash", "Smashing Pumpkins", "Stacy Peralta",
          "Stars", "Still Bill", "The 1975", "The Boxer Rebellion", "The Civil Wars",
          "The Dandy Warhols", "The Decemberists", "The DigiTour", "The Doors", "The Glitch Mob",
          "The Source Family Documentary", "The Veils", "Trampled by Turtles", "Travis", "Travis Barker",
          "Trent Reznor", "Trey Songz", "Tron", "TV on the Radio", "Twin Shadow",
          "Tyler, The Creator", "Umphrey\u2019s McGee", "Victor Wooten", "Washed Out", "Wax",
          "Weezer", "Widespread Panic", "Wingless Angels", "Wiz Khalifa", "Yeasayer",
          "Zach Braff"
        ],
        extraLinks: [
          { label: "See the Topspin Labs tools", where: "Technology & Research / Product Work", page: "tech", section: "sec-topspin-labs" },
          { label: "Read The Evolution of \u2018Direct to Fan\u2019", where: "Written & Spoken Words", page: "blog", section: "writing-the-evolution-of-direct-to-fan" }
        ] }
    ],
    // Photography (Works, last): Parker's Instagram, 2011-2021, newest first. Full size in media/images/photography, 600px copies in thumbs/.
    photography: [
      { date: "2025-04-29", location: "Los Angeles, California, USA", format: "Digital still", caption: "Lady Bird", src: "media/images/photography/2025-04-29-1.jpg", width: 1200, height: 1588, url: "https://parkertoddbrooks.bearblog.dev/ptbla-winterspring-2025/" },
      { date: "2023-07-29", location: "Paris, France", format: "Digital still", caption: "Blood", note: "When I was leaving Paris, I gave Jonny my bike. Jonathan Paskowitz, the man himself.", src: "media/images/photography/2023-07-29-1.jpg", width: 1500, height: 2000 },
      { date: "2021-09-18", location: "Paris, France", desc: "Arc de Triomphe.", caption: "Good morning Spaceship Earth.", src: "media/images/photography/2021-09-18-1.jpg", width: 1440, height: 1080, url: "https://www.instagram.com/p/CT9vNNWMnipE8YaeWNOF6MuW7EzDHfZEWe2HU80/" },
      { date: "2021-09-15", location: "Paris, France", caption: "75011", src: "media/images/photography/2021-09-15-1.jpg", width: 1440, height: 1800, url: "https://www.instagram.com/p/CT2qMHRg3MF6On6GHq-CDzr_OS1TU18BHH750Q0/" },
      { date: "2021-08-24", location: "Paris, France", desc: "Montmartre.", caption: "Paris x Japan", src: "media/images/photography/2021-08-24-1.jpg", width: 1440, height: 1800, url: "https://www.instagram.com/p/CS-NHhWAiHYgnOTkHIbnAxEz1rMV9Xwe4Reb1A0/" },
      { date: "2020-02-19", location: "Amsterdam, Netherlands", desc: "De School.", caption: "Het Gymlokaal", src: "media/images/photography/2020-02-19-1.jpg", width: 1440, height: 1800, url: "https://www.instagram.com/p/B8wKTgrAouM4tImMOBjWIQntW1GNlioLzVhdIA0/" },
      { date: "2019-12-14", location: "Lisbon, Portugal", caption: "", src: "media/images/photography/2019-12-14-3.jpg", width: 1440, height: 1794, url: "https://www.instagram.com/p/B6DgB5fgBaajVMnGGz5yYcUq3N0hbD1uw4LzDU0/" },
      { date: "2019-12-11", location: "Cupertino, California, USA", caption: "House of Jobs", src: "media/images/photography/2019-12-11-1.jpg", width: 1440, height: 1080, url: "https://www.instagram.com/p/B58WLDpAB61JMlwW9SB-hFdPBZueiNc9bjLXwo0/" },
      { date: "2019-10-26", location: "Manchester, United Kingdom", caption: "Haven.", src: "media/images/photography/2019-10-26-1.jpg", width: 1440, height: 1800, url: "https://www.instagram.com/p/B4FmAZaHX3AIqCSbUVznhwP8AeYKAEoMPuzmRE0/" },
      { date: "2019-10-21", location: "Berlin, Germany", caption: "(X) Heute.", src: "media/images/photography/2019-10-21-1.jpg", width: 1440, height: 1800, url: "https://www.instagram.com/p/B35CuLCn7M9HFxSuxQZQC9WdOCu-wjG5yhT1xg0/" },
      { date: "2019-10-20", location: "Berlin, Germany", desc: "Pannierstr.", caption: "Don’t forget to go home.", src: "media/images/photography/2019-10-20-1.jpg", width: 1440, height: 1080, url: "https://www.instagram.com/p/B3244oeHC5r5Hgq8nW47hyBsCOJzIlJ_2Kgqkk0/" },
      { date: "2019-09-29", location: "Chicago, Illinois, USA", caption: "Braindead, Studios", src: "media/images/photography/2019-09-29-1.jpg", width: 1440, height: 1800, url: "https://www.instagram.com/p/B3A2rmjnuFvWCcn-c3FTMEs_sS-YdLVXFgGZOU0/" },
      { date: "2019-09-25", location: "Los Angeles, California, USA", caption: "L.A.", src: "media/images/photography/2019-09-25-1.jpg", width: 1440, height: 1042, url: "https://www.instagram.com/p/B20edRhHHnVMMnP2hsL1-aIgwrEZcSAsqKKv8s0/" },
      { date: "2019-09-23", location: "Chicago, Illinois, USA", caption: "Alpha Hotel Tango", src: "media/images/photography/2019-09-23-1.jpg", width: 1440, height: 1800, url: "https://www.instagram.com/p/B2xTF70nRwHo-Ajka4spmS4oB7xJX6vSHLJeak0/" },
      { date: "2019-08-05", location: "Los Angeles, California, USA", caption: "Everyone’s home.", src: "media/images/photography/2019-08-05-1.jpg", width: 1440, height: 1079, url: "https://www.instagram.com/p/B0w8QZBnREwvknnZ6WW-OZz1MJMtFYDqTurtRM0/" },
      { date: "2019-08-04", location: "Los Angeles, California, USA", desc: "Nonaka-Hill.", caption: "Let it go.", src: "media/images/photography/2019-08-04-1.jpg", width: 1440, height: 1079, url: "https://www.instagram.com/p/B0ucVHNnPspWrEQrsRtUNb58oHiwREIJDpNhBc0/" },
      { date: "2019-07-30", location: "Berlin, Germany", caption: "Berlin", src: "media/images/photography/2019-07-30-1.jpg", width: 1440, height: 1800, url: "https://www.instagram.com/p/B0jJowCHoknhagSiCzo6zHf5ipuQ3ckn_MBTkE0/" },
      { date: "2019-07-28", location: "Paris, France", desc: "Musée du Louvre.", caption: "Entering Portal: 48.8599483, 2.3403953", note: "The end of the Tour de France in Paris. That year was won by Egan Bernal, the first Latin American to win the Tour, the year before Tadej's reign.", src: "media/images/photography/2019-07-28-1.jpg", width: 1440, height: 1439, url: "https://www.instagram.com/p/B0eeyX-HYiMlCx8jamu7H8UuejA-u7MPD-B3bA0/" },
      { date: "2019-07-27", location: "Ibiza, Spain", caption: "⚫️⚫️⚫️", src: "media/images/photography/2019-07-27-1.jpg", width: 1440, height: 1440, url: "https://www.instagram.com/p/B0aTSAinTAlcI7y8lwqd2X7d2zO33Jr8_NXTxQ0/" },
      { date: "2019-07-23", location: "Berlin, Germany", desc: "Funkhaus Berlin.", caption: "GDR", src: "media/images/photography/2019-07-23-1.jpg", width: 1440, height: 1800, url: "https://www.instagram.com/p/B0PTgSgnH8YhK5GzUKdm_iJWTmSiDpWnh_SgBA0/" },
      { date: "2019-07-21", location: "Paris, France", desc: "Paris Aéroport - Charles de Gaulle (CDG).", caption: "Channeling Towa.", src: "media/images/photography/2019-07-21-1.jpg", width: 1440, height: 1079, url: "https://www.instagram.com/p/B0LusmtH0t9Cah5eYmFTu1RMnTsKNlr7RseDhw0/" },
      { date: "2019-07-14", location: "Los Angeles, California, USA", caption: "L.A.", src: "media/images/photography/2019-07-14-1.jpg", width: 1440, height: 1800, url: "https://www.instagram.com/p/Bz4YbgVnScLqt3MFvNxdpzqjdEmXsrbwCT6MbQ0/" },
      { date: "2019-06-03", location: "Ubrique, Spain", caption: "", src: "media/images/photography/2019-06-03-1.jpg", width: 1440, height: 1150, url: "https://www.instagram.com/p/ByQvPaXnC53kqSTf14BxbIFmr0JTk9JxdKQ5YU0/" },
      { date: "2019-06-01", location: "London, United Kingdom", caption: "Lowry Tuttle House", src: "media/images/photography/2019-06-01-1.jpg", width: 1440, height: 1440, url: "https://www.instagram.com/p/ByKawNNnZcOvYTh8aGmnY5cQRFmVBSSWMx0AEM0/" },
      { date: "2019-03-01", location: "Paris, France", caption: "Living Room Today", src: "media/images/photography/2019-03-01-1.jpg", width: 1080, height: 565, url: "https://www.instagram.com/p/BuecDktHFP3mXWgA0QKZqokXAjtZojVPHXow8o0/" },
      { date: "2019-02-28", location: "Paris, France", caption: "", src: "media/images/photography/2019-02-28-1.jpg", width: 1080, height: 1350, url: "https://www.instagram.com/p/BucWdOSH5D6E_zOD_hWpOlllTeTv5xTObGbOiE0/" },
      { date: "2018-10-28", location: "Berlin, Germany", desc: "Michelberger Hotel.", caption: "Heute.", note: "I talk about this hotel on Atypical Daydream: Episode 3.", noteLink: { text: "Atypical Daydream: Episode 3", href: "https://podcasts.apple.com/us/podcast/atypical-daydream/id1646907297?i=1000584040116" }, src: "media/images/photography/2018-10-28-1.jpg", width: 1080, height: 1350, url: "https://www.instagram.com/p/BpexQfRlIcJnd8tFjtG1yLJ1zp16u7enbElhnI0/" },
      { date: "2018-07-29", location: "Barcelona, Spain", caption: "Single Speed.", src: "media/images/photography/2018-07-29-1.jpg", width: 1080, height: 1350, url: "https://www.instagram.com/p/Bl0rVZBj2ck8mq8_G6_8XM6GW53NCnwNXivAqU0/" },
      { date: "2017-10-25", location: "Paris, France", caption: "", src: "media/images/photography/2017-10-25-1.jpg", width: 2550, height: 2550 },
      { date: "2017-10-02", location: "Los Angeles, California, USA", desc: "The Hermosillo.", caption: "", src: "media/images/photography/2017-10-02-1.jpg", width: 1080, height: 1253, url: "https://www.instagram.com/p/BZud0n4DYiROq5IQFPWK3RzLdWMimEZHcah1f00/" },
      { date: "2017-09-23", location: "San Francisco, California, USA", caption: "", src: "media/images/photography/2017-09-23-1.jpg", width: 1080, height: 1349, url: "https://www.instagram.com/p/BZZmp2kjgsP-K68Z47ayDfcWcuFyAPc-v7Sd0o0/" },
      { date: "2017-07-26", location: "London, United Kingdom", caption: "This building is in East London. Reminds me of the future past.", src: "media/images/photography/2017-07-26-1.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/BXBKMkijy0JHe5SS45aupt9tCHCNsSMN6J8HD40/" },
      { date: "2017-07-26", location: "London, United Kingdom", caption: "This building is in East London. Reminds me of the future past.", src: "media/images/photography/2017-07-26-2.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/BXBKMkijy0JHe5SS45aupt9tCHCNsSMN6J8HD40/" },
      { date: "2017-07-26", location: "Paris, France", pictured: "Brice Partouche.", src: "media/images/photography/2017-07-26-3.jpg", width: 1080, height: 1080 },
      { date: "2017-07-02", location: "Los Angeles, California, USA", desc: "Mount Washington.", caption: "Daphne “Simmons” Willowbrook", src: "media/images/photography/2017-07-02-1.jpg", width: 1080, height: 1350, url: "https://www.instagram.com/p/BWCDJ6kjq86Dyavz0Lvb5Le4joHVa_gdCPFIs80/" },
      { date: "2017-06-28", location: "Los Angeles, California, USA", desc: "Echo Park.", caption: "The Angels", src: "media/images/photography/2017-06-28-1.jpg", width: 1080, height: 810, url: "https://www.instagram.com/p/BV3_idujb8ZuHMzjBqaHkGDP0m5DRzaBGS1arA0/" },
      { date: "2017-04-08", location: "Coachella Valley, California, USA", desc: "Desert X.", caption: "", src: "media/images/photography/2017-04-08-1.jpg", width: 1080, height: 1350, url: "https://www.instagram.com/p/BSovYDuj_mG6cwG2CvHC26mxYiAUymM7JsG69c0/" },
      { date: "2017-04-08", location: "Coachella Valley, California, USA", desc: "Desert X.", caption: "", src: "media/images/photography/2017-04-08-2.jpg", width: 1080, height: 1350, url: "https://www.instagram.com/p/BSolJc7jM2kNjcyKHKH58dY3Fq7GuwOoC0wpO80/" },
      { date: "2016-11-13", location: "Los Angeles, California, USA", desc: "Mount Washington.", caption: "On guard.", src: "media/images/photography/2016-11-13-1.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/BMu0k01D91di1B0A8DHz3OnsK7KeTnLjPtQjfc0/" },
      { date: "2016-11-10", location: "Los Angeles, California, USA", desc: "Highland Park Bowl.", caption: "Coming of age.", src: "media/images/photography/2016-11-10-1.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/BMncm7-jpkU15hGn-ovMmomwdM_25stVF_b6mw0/" },
      { date: "2016-10-30", location: "Paris, France", desc: "Le Pigalle.", caption: "🔑💋🍭👠", src: "media/images/photography/2016-10-30-1.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/BMMtq1fDErs3cPXYDE8B04VtL4g-TS6EtG6idI0/" },
      { date: "2016-10-28", location: "Paris, France", desc: "Canal Saint-Martin.", caption: "", src: "media/images/photography/2016-10-28-1.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/BMG29szAVXbg-bqsthSG1D6rvmlOCioW-9BTsA0/" },
      { date: "2016-10-25", location: "Malmö, Sweden", caption: "🚆", src: "media/images/photography/2016-10-25-1.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/BL_YzB9DfZnGbZQ1mQsWADtXAdGza0_HkF52jo0/" },
      { date: "2016-10-23", location: "Stockholm, Sweden", caption: "Stockholm. #myberns", src: "media/images/photography/2016-10-23-1.jpg", width: 1080, height: 1080 },
      { date: "2016-10-19", location: "Amsterdam, Netherlands", caption: "Voices in my head.", src: "media/images/photography/2016-10-19-1.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/BLv2rw_DxHphgW1tm27llYydn99TplsME7ayAU0/" },
      { date: "2016-10-18", location: "Amsterdam, Netherlands", caption: "Dubstep Mayhem", note: "Only in Amsterdam.", src: "media/images/photography/2016-10-18-1.jpg", width: 1080, height: 1080 },
      { date: "2016-03-26", location: "Cupertino, California, USA", desc: "Paul & Eddie’s Monta Vista Inn.", caption: "The Timezone.", note: "I used the side door last week and the bartender thanked me and then proceeded to buy me a shot. This is the bar next to Results Way on the Apple campus.", src: "media/images/photography/2016-03-26-1.jpg", width: 919, height: 919 },
      { date: "2016-02-21", location: "Los Angeles, California, USA", caption: "Pomona", src: "media/images/photography/2016-02-21-1.jpg", width: 1080, height: 1080 },
      { date: "2016-01-02", location: "Los Angeles, California, USA", caption: "", src: "media/images/photography/2016-01-02-1.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/BABCsGIokDTznCzUfl12AjU7Fob7ohC12l-N1s0/" },
      { date: "2016-01-02", location: "Los Angeles, California, USA", src: "media/images/photography/2016-01-02-2.jpg", width: 1080, height: 1080 },
      { date: "2016-01-01", location: "Los Angeles, California, USA", src: "media/images/photography/2016-01-01-1.jpg", width: 1080, height: 1080 },
      { date: "2015-12-25", location: "Austin, Texas, USA", caption: "", src: "media/images/photography/2015-12-25-1.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/_u1ayuokNc-GlmWoviLn1IgtGGVV-nCMQDMhw0/" },
      { date: "2015-12-24", location: "Portland, Oregon, USA", caption: "🎁", src: "media/images/photography/2015-12-24-1.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/_qK5nRokI1mKDt2FE6q-Sg9aFTQeqUBodalb80/" },
      { date: "2015-10-16", location: "Brooklyn, New York, USA", caption: "Brooklyn V5", src: "media/images/photography/2015-10-16-1.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/86YOwqIkJlBcyDs7eHrOG0TGi2i8m8sVpP6c00/" },
      { date: "2015-10-16", location: "Brooklyn, New York, USA", caption: "Brooklyn", src: "media/images/photography/2015-10-16-2.jpg", width: 1080, height: 1080, url: "https://www.instagram.com/p/86MjSsokPrqq4BpX4M1_wmqebRJJiMj0X11vs0/" },
      { date: "2015-07-28", location: "Los Angeles, California, USA", caption: "Youth Bus. My new band.", src: "media/images/photography/2015-07-28-1.jpg", width: 1080, height: 1080 },
      { date: "2015-06-06", location: "Los Angeles, California, USA", caption: "Meeting Rubin", note: "This is the laundromat I met Matt Rubin in.", src: "media/images/photography/2015-06-06-1.jpg", width: 640, height: 640 },
      { date: "2015-04-20", location: "Los Angeles, California, USA", desc: "Silver Lake.", caption: "#projectionLA #VincentLamouroux", src: "media/images/photography/2015-04-20-1.jpg", width: 640, height: 640 },
      { date: "2015-02-08", location: "West Hollywood, California, USA", desc: "MOCA at the Pacific Design Center.", caption: "Bernhard Willhelm and Jutta Kraus", src: "media/images/photography/2015-02-08-1.jpg", width: 640, height: 640, url: "https://www.instagram.com/p/y0mON6IkOV91V3aOnc1-OnGyEwG_sJol5DnxE0/" },
      { date: "2015-01-18", location: "Los Angeles, California, USA", desc: "Eagle Rock.", caption: "", src: "media/images/photography/2015-01-18-1.jpg", width: 640, height: 640, url: "https://www.instagram.com/p/yAo9Z8okMYz32TvRku-cs0JiugkpDje72r4rw0/" },
      { date: "2014-11-28", location: "Los Angeles, California, USA", caption: "🍗", src: "media/images/photography/2014-11-28-1.jpg", width: 640, height: 640 },
      { date: "2014-07-25", location: "Culver City, California, USA", desc: "Beats By Dre.", caption: "Tubes.", src: "media/images/photography/2014-07-25-1.jpg", width: 640, height: 640, url: "https://www.instagram.com/p/q2u0HNokLjf_BE1bAlzw5UqdASDY_YrOwCafE0/" },
      { date: "2014-07-04", caption: "", src: "media/images/photography/2014-07-04-1.jpg", width: 2448, height: 2448, location: "Los Angeles, California, USA", desc: "Mount Washington." },
      { date: "2014-05-17", location: "New York, New York, USA", desc: "World Trade Center.", src: "media/images/photography/2014-05-17-1.jpg", width: 640, height: 640 },
      { date: "2013-08-11", location: "Los Angeles, California, USA", caption: "Emigre 58", note: "Excerpt from Emigre No. 58, Everyone Is a Designer: Manifest for the Design Economy by Mieke Gerritzen and Geert Lovink. One of the best design books ever made, and one of the best books on UX and UI.", src: "media/images/photography/2013-08-11-1.jpg", width: 612, height: 612, url: "https://www.instagram.com/p/c449IAokDfhQD86iRrXqcCAYqI6ANPOxdPmu40/" },
      { date: "2013-04-03", location: "Nashville, Tennessee, USA", caption: "🇺🇸🇺🇸🇺🇸", src: "media/images/photography/2013-04-03-1.jpg", width: 612, height: 612 },
      { date: "2013-04-02", location: "Nashville, Tennessee, USA", src: "media/images/photography/2013-04-02-1.jpg", width: 612, height: 612 },
      { date: "2013-02-28", location: "Nashville, Tennessee, USA", caption: "Guyton House", src: "media/images/photography/2013-02-28-1.jpg", width: 612, height: 612 },
      { date: "2013-02-28", location: "Nashville, Tennessee, USA", caption: "God country.", src: "media/images/photography/2013-02-28-2.jpg", width: 612, height: 612 },
      { date: "2013-01-19", location: "Austin, Texas, USA", caption: "My childhood record shop.", note: "I met my parents at Threadgill's on a trip to Austin, and of course I had to take a photo of this. This was arguably one of the coolest places on planet Earth before the internet.", src: "media/images/photography/2013-01-19-1.jpg", width: 612, height: 612 },
      { date: "2012-12-24", location: "Bainbridge Island, Washington, USA", src: "media/images/photography/2012-12-24-1.jpg", width: 612, height: 612 },
      { date: "2012-12-07", location: "Nashville, Tennessee, USA", caption: "Downtown BNA", src: "media/images/photography/2012-12-07-1.jpg", width: 612, height: 612 },
      { date: "2012-12-02", location: "Targu Mures, Romania", caption: "Romanian Code.", note: "Everything here foreshadows AI.", src: "media/images/photography/2012-12-02-1.jpg", width: 612, height: 612, url: "https://www.instagram.com/p/SvFY-wIkHrX5jbBkVXLpVQuMkTWZFMkKhIN4Y0/" },
      { date: "2012-11-13", location: "Los Angeles, California, USA", caption: "", note: "Josh Caldwell at the Les Blanks studio in Glassell Park.", src: "media/images/photography/2012-11-13-1.jpg", width: 1705, height: 1705 },
      { date: "2012-11-22", location: "Paris, Texas, USA", caption: "Pops and bass from the little lake.", src: "media/images/photography/2012-11-22-1.jpg", width: 612, height: 612 },
      { date: "2012-07-03", location: "United Kingdom", caption: "Looking.", note: "On a train to Manchester.", src: "media/images/photography/2012-07-03-1.jpg", width: 612, height: 612 },
      { date: "2012-07-03", location: "Cheshire, England, United Kingdom", caption: "Not here.", src: "media/images/photography/2012-07-03-2.jpg", width: 612, height: 612 },
      { date: "2012-07-03", location: "Cheshire, England, United Kingdom", src: "media/images/photography/2012-07-03-3.jpg", width: 612, height: 612 },
      { date: "2012-06-11", location: "Tulum, Mexico", caption: "Mary watches.", src: "media/images/photography/2012-06-11-1.jpg", width: 612, height: 612 },
      { date: "2011-05-27", location: "Austin, Texas, USA", caption: "Rappin on semis with my Aunt Bess.", note: "I had left these in the basement, and when I came to pick them up, I only felt it appropriate to take such a photo.", src: "media/images/photography/2011-05-27-1.jpg", width: 612, height: 612 },
      { date: "2011-04-12", location: "Los Angeles, California, USA", caption: "Run to the hills.", note: "One of my first Instagram posts, a year before Facebook bought Instagram.", src: "media/images/photography/2011-04-12-1.jpg", width: 612, height: 612, url: "https://www.instagram.com/p/DEaVHuOOe_Q78vIiZxm5F1j0zc-_9G_E0/" }
    ]
  },

  // REAL tech research, grouped exactly as on the bear blog
  // A personal introduction at the top of Technology & Research, styled like a Project note.
  techBackground: { label: "Background", text: "I build the things I wish I had. I wanted to hear the records in a photo someone posted, so I built a tool that could recognize the covers and find me the music. I wanted to open my laptop the next morning and pick up a project without explaining it all over again. That’s where WIP Computer started for me." },
  techGroups: [
    {
      label: "On This Site",
      anchor: "sec-on-this-site",
      intro: "I keep adding things I’ve always wanted a website to do. I wanted to put on a record and keep listening while I looked through the photos. I wanted to click someone’s name and see what else we’d worked on together. We build these tools at WIP Computer, and we’re sharing them here so you can use them on your own site.\n\nUse any of these tools on your own site. Point your AI at the WIP Computer Dev Kit repo or copy the prompt below.",
      introLinks: [{"label":"WIP Computer Dev Kit (Repo)","href":"https://github.com/wipcomputer/wip-dev-kit"}],
      aiPrompt: {
        md: "skills.md",
        text: "I’d like to add some of the open-source tools from parkertoddbrooks.com to my own website, using the WIP Computer Dev Kit (MIT, by WIP Computer) at https://github.com/wipcomputer/wip-dev-kit. Please read the guide list at https://parkertoddbrooks.com/skills.md and the Dev Kit guide at https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/SKILL.md, then help me choose and set up the tools I want: ask where my site’s files live, adapt each component to my content and design, keep the MIT license notices, show me each change before making it, and show me a working preview."
      },
      // What powers this notebook: the full entries, each also in Apps & Tools (mentioned, not linked).
      // Left out of the Network Graph (the same projects are there already).
      items: [
        { name: "Highlight to Share", anchor: "tech-site-highlight-to-share", when: "Live",
          desc: "Select any sentence on this site and copy a deep link that opens straight to that exact passage, highlighted. Zero dependencies and MIT licensed so you can drop it into your own site.",
          linksLabel: "See it in:",
          links: [{"label":"Written & Spoken Words","href":"#blog"}],
          aiPrompt: {
            label: "Want Highlight to Share on your website?",
            md: "https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/web/highlight-to-share/SKILL.md",
            text: "Add Highlight to Share to my website using WIP Computer Dev Kit (MIT, https://github.com/wipcomputer/wip-dev-kit). Read https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/web/highlight-to-share/SKILL.md first, copy web/highlight-to-share/highlight-to-share.js with LICENSE, match my existing design, and reference https://parkertoddbrooks.com/#blog as the live example. Ask before editing files, then verify selecting text shows the share pill and opening the ?hl= link highlights the passage on desktop and mobile."
          } },
        { name: "Lēsa Web Orb", anchor: "tech-site-lesa-orb", when: "Live",
          desc: "A floating 3D Dymaxion crystal orb: highlight text and tap it to copy a link, send a note to the owner, or jump to graph connections; tap alone for playful guide bubbles. MIT licensed.",
          linksLabel: "See it in:",
          links: [{"label":"Home","href":"#home"}],
          aiPrompt: {
            label: "Want Lēsa Web Orb on your website?",
            md: "https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/lesa/SKILL.md",
            text: "Add Lēsa Web Orb to my website using WIP Computer Dev Kit (MIT, https://github.com/wipcomputer/wip-dev-kit). Read https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/lesa/SKILL.md first, copy lesa/lesa-orb.js and lesa/lesa-orb.css with lesa/LICENSE, match my design, and reference https://parkertoddbrooks.com/#home as the live example. Ask before editing files, then verify toggling the orb, highlighted-text action card, guide bubbles, and prefers-reduced-motion."
          } },
        { name: "Aptik Music Player", anchor: "tech-site-aptik-music", when: "Live",
          desc: "Plays the records, DJ mixes and playlists on this site: a track list with a play button on each track, a small player that stays with you as you browse, and a big one. Previews play for everyone; connect to Apple Music for the full tracks. It’s MIT licensed, so you can add it to your own site.",
          alsoIn: "Apps & Tools",
          linksLabel: "See it in:",
          links: [{"label":"Discography","page":"works","section":"sec-discography"},{"label":"Playlists","href":"#playlists"}],
          aiPrompt: {
            label: "Want Aptik Music Player on your website?",
            md: "https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/apple/tools/web-player/SKILL.md",
            text: "Add Aptik Music Player to my website using WIP Computer Dev Kit (MIT, https://github.com/wipcomputer/wip-dev-kit). Read https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/apple/tools/web-player/SKILL.md first, copy apple/tools/web-player/player/aptik-player.js, aptik-player.css, and aptik-lists.js with apple/LICENSE, match my design, and reference https://parkertoddbrooks.com/#works/works-in-country as the live example. Ask before editing files, then verify track playback, mini bar / phone pill, and continuous playback across views."
          } },
        { name: "Network Graph", anchor: "tech-site-network-graph", when: "Live",
          desc: "A map of everything on this site and how it connects: people, records, films, photos, places and playlists, each line with its source. Point at a dot to bring its connections forward, click to follow them, and scrub the timeline to see a year. It’s MIT licensed, so you can add it to your own site.\n\nQuestions is the other half. The graph only knows what’s written down, so each day the model asks about the gaps it finds: who is in a photo, how two people met, what a credit really was. You answer by voice or by typing, on the Mac or the iPhone. The answers stay on your own machine, and nothing goes on the map until you approve it. Questions runs locally and comes in the same repo, with Playlist Insights.",
          alsoIn: "Apps & Tools",
          linksLabel: "See it in:",
          links: [{"label":"Network Graph (Page)","href":"#connections"}],
          aiPrompt: {
            label: "Want Network Graph on your website?",
            md: "https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/SKILL.md",
            text: "Add Network Graph to my website using WIP Computer Dev Kit (MIT, https://github.com/wipcomputer/wip-dev-kit). Read https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/SKILL.md first, copy network-graph/network-graph.js with network-graph/LICENSE, adapt it to my site's records or graph.json, and reference https://parkertoddbrooks.com/#connections as the live example. Ask before editing files, then verify node selection, search filtering, and sourced links."
          } },
        { name: "Playlist Insights", anchor: "tech-site-playlist-insights", when: "Live",
          desc: "Stats for every playlist on this site: top artists, labels and records, genres, eras, how new the music was, and what lasts year after year. My playlists (taste) and Apple Music Replay (listening) are always counted apart. Built from the public playlist pages and open music databases; no account needed. Part of WIP Network Graph, MIT licensed.",
          alsoIn: "Apps & Tools",
          linksLabel: "See it in:",
          links: [{"label":"Playlist Insights (Page)","href":"#playlist-insights"}],
          aiPrompt: {
            label: "Want Playlist Insights on your website?",
            md: "https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/docs/use/playlist-insights.md",
            text: "Set up Playlist Insights for my website using WIP Computer Dev Kit (MIT, https://github.com/wipcomputer/wip-dev-kit). Read https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/docs/use/playlist-insights.md first, configure my public Apple Music playlist URLs (keeping curated taste separate from Replay) and my own MUSICBRAINZ_USER_AGENT contact details, and reference https://parkertoddbrooks.com/#playlist-insights as the live example. Ask before editing files or running network fetches."
          } },
        { name: "WIP Writer", anchor: "tech-site-wip-writer", when: "Live",
          desc: "The GitHub diff viewer for writing. For prose, not code. Every folder is a piece and every commit is a revision, so you can read any two side by side, leave notes on a paragraph, and work through the piece with an AI without copying and pasting. Built to work with any model; it runs on Claude today.",
          note: "Started the night of October 21, 2026, when the WIP Music manifesto went through twelve revisions with Claude, GPT, Grok and an outside reviewer, and the copying and pasting between them became the problem. Today it’s a working sketch I use every day: revisions side by side, notes and edits sent to the model with replies under each paragraph, and a reader page. The app itself comes later.",
          alsoIn: "Apps & Tools" },   // WIP Writer repo is private for now; restore link once public
        { name: "∞ Infinite UI", anchor: "tech-site-infinite-ui", when: "Live",
          desc: "I wanted moving through this notebook to feel effortless, so you can put on a record and swipe through the photos while it plays.",
          alsoIn: "Apps & Tools",
          aiPrompt: {
            label: "Want ∞ Infinite UI on your website?",
            md: "https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/web/infinite-ui/SKILL.md",
            text: "Add ∞ Infinite UI to my website using WIP Computer Dev Kit (MIT, https://github.com/wipcomputer/wip-dev-kit). Read https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/web/infinite-ui/SKILL.md first. Note that Photo Viewer (web/infinite-ui/photo-viewer/) and Page Gestures (web/infinite-ui/gestures/) are drop-in browser modules while Player Handoff (web/infinite-ui/player-handoff/SKILL.md) is a written design specification implemented in Aptik Music Player. Ask which piece I want, match my design, keep LICENSE, and verify on desktop and mobile."
          } },
        { name: "Ask Parker.", anchor: "tech-site-ask-parker", when: "Live",
          desc: "Were you there? Chances are you remember something I’ve forgotten. Highlight a passage and send me a correction or your recollection of what happened. Or just ask me a question, leave a comment or connect your own AI agent if you prefer. I’ll write back personally, and you’ll have a link to the conversation you can share.",
          linksLabel: "See it in:",
          links: [{"label":"Ask Parker.","href":"/ask"}],
          aiPrompt: {
            label: "Want Ask on your website?",
            md: "https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/ask/SKILL.md",
            text: "Set up Ask (reader and agent inbox with shareable reply links and isolated owner inbox) for my website using WIP Computer Dev Kit (MIT, https://github.com/wipcomputer/wip-dev-kit). Read https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/ask/SKILL.md first, test the local demo (node ask/examples/tiny-site/run-demo.mjs), keep the owner inbox port strictly behind private auth/VPN and keep Ask separate from read-only Web MCP, and reference https://parkertoddbrooks.com/ask as the live example. Ask before editing files or starting services."
          } },
        { name: "MCP Server", anchor: "tech-site-mcp-server", when: "Live",
          desc: "I wanted to be able to ask this website questions. Who have I worked with on more than one record? Where did we meet? Connect your AI to the notebook and explore the people, places, projects and relationships documented here. Every answer can point you back to the source.",
          linksLabel: "See it in:",
          links: [{"label":"MCP","href":"/mcp"}],
          aiPrompt: {
            label: "Want Web MCP on your website?",
            md: "https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/web-mcp/SKILL.md",
            text: "Add a read-only Web MCP server to my website using WIP Computer Dev Kit (MIT, https://github.com/wipcomputer/wip-dev-kit). Read https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/web-mcp/SKILL.md first, build entries.json (plus optional graph.json) and site.config.json, verify with wip-web-mcp.mjs --check, and reference https://parkertoddbrooks.com/mcp as the live example. Keep Web MCP strictly read-only and separate from Ask; ask before editing files or deploying."
          } },
        { name: "Markdown", anchor: "tech-site-markdown", when: "Live",
          desc: "This entire website in a single text file. This one’s for your AI. Give it the file and it can explain what everything on this site is, how it works and how to use it.",
          linksLabel: "See it in:",
          links: [{"label":"Markdown","href":"index.md"}],
          aiPrompt: {
            label: "Want machine-readable Markdown & discovery files?",
            md: "https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/web-mcp/SKILL.md",
            text: "Generate deterministic Markdown and machine-readable discovery files (index.md, llms.txt, api.json, sitemap.md, skills.md, rss.xml) for my website using WIP Computer Dev Kit (MIT, https://github.com/wipcomputer/wip-dev-kit). Read https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/web-mcp/SKILL.md and web/generated-files/README.md first, copy web-mcp/server/agent-surfaces.mjs and web/generated-files/check-generated.mjs with LICENSE, and reference https://parkertoddbrooks.com/index.md and https://parkertoddbrooks.com/api as live examples. Ask before editing files and verify outputs are deterministic."
          } }
      ]
    },
    {
      label: "WIP Computer",
      intro: "Every frontier AI company is building its own agent universe. When you move from one to another, your history and permissions don’t automatically come with you. Our software is the missing layer: portable memory, persistent identity, agent-to-agent coordination, and human-in-the-loop control across every AI a person uses.\n\nWe’re building WIP Computer across software, hardware, and design. LDM OS runs underneath both Kaleidoscope, our app, and Aptik, our first hardware device. We’re learning to manufacture what we design, with the longer-term goal of building robots that walk and fly.",
      introLinks: [{"label":"WIP Computer (Site)","href":"https://wip.computer/"},{"label":"WIP GitHub (Repo)","href":"https://github.com/wipcomputer"}],
      items: []
    },
    {
      label: "Software Platform", sub: true,
      items: [
        { name: "Kaleidoscope",
          desc: "The app. The first user-facing expression of WIP's operating layer for AI: memory, permissions, identity, secure access, payments, and coordination across every connected AI. Lēsa is the AI inside it.",
          when: "2026.04.07",
          links: [{"label":"Kaleidoscope (Demo)","href":"https://wip.computer/login?next=/demo"}] },
        { name: "LDM OS",
          anchor: "tech-ldm-os",
          jumpLink: {"label":"Where it started: CONSTRUCT","page":"tech","section":"tech-construct"},
          desc: "Learning Dreaming Machines Operating System. WIP’s operating layer for AI, and the base Kaleidoscope and Aptik are built on. A userland where Claude Code, Codex, OpenClaw, and local models share memory, permissions, tools, and coordination instead of becoming isolated universes.",
          when: "2026.02.18",
          links: [{"label":"WIP GitHub (Repo)","href":"https://github.com/wipcomputer"}] },
        { name: "Memory Crystal",
          anchor: "tech-memory-crystal",
          desc: "Portable memory for AIs. Persists across sessions, harnesses, and models. Encrypted, locally controlled, cryptographically provenanced. Yours, not the platform's.",
          when: "2024.07.18",
          gallery: [
            { src: "media/images/memory-crystal-july-2024-poster.jpg", video: "media/video/memory-crystal-july-2024.mp4", width: 1580, height: 1080, caption: "Memory Crystal v0.1 · July 18, 2024 · Early Claude Engineer demo (score: Cloudglass by Parker Todd Brooks & Astra 6.3)", alt: "Video demo of Memory Crystal v0.1 running in Claude Engineer CLI on July 18, 2024" }
          ],
          note: "I built Memory Crystal because I wanted to be able to switch AI tools and take my history with me.",
          noteLinksInside: true,   // Parker: these two belong to the story, inside the note
          noteLinks: [{"label":"Read my conversation with Lēsa: Written & Spoken Words / Writing / *Beautiful Things*","page":"blog","section":"writing-beautiful-things"},{"label":"Read the page Claude Code and Lēsa made: Written & Spoken Words / Writing / *Day 63*","page":"blog","section":"writing-day-63"}],
          links: [] },
        { name: "Remote Control",
          desc: "Your AIs anywhere. One secure remote for every AI you run. The first release drives local Codex CLI sessions from a phone, with pairing, phone approval, and end-to-end encryption.",
          when: "2026.04.28",
          note: "I wanted to leave my laptop and keep working from my phone in the same Codex session. We had an alpha in April 2026. On May 7, I shared a working demo with the Codex team. A week later, OpenAI introduced remote access to Codex in the ChatGPT mobile app. What I want from WIP Remote Control is one place on my phone to reach whichever AI I’m working with, using each platform’s own remote controls where we can.",
          noteLinks: [{"label":"Demo and discussion with the Codex team","href":"https://github.com/openai/codex/issues/21551"}],
          links: [] },
        { name: "Bridge",
          desc: "Cross-harness coordination. Your AIs talk to each other through a neutral, secure protocol instead of being locked inside vendor-specific APIs. Part of LDM OS.",
          when: "2026.02.08",
          note: "I built Bridge because I wanted one Claude Code session to be able to talk to another. In August 2026, Anthropic built that into Claude Code. We’ll use Anthropic’s messaging when two Claude sessions need to talk. Bridge also lets a Claude Code session ask an OpenClaw agent a question and get an answer back. Connecting the different AIs I work with is what we’re continuing to build at WIP.",
          links: [] },
        { name: "Sapien ID", noteOpen: true,
          desc: "Phone-rooted identity. The phone proves the human. The human authorizes the AI.",
          when: "2026.04.01",
          note: "We believe the iPhone you already carry is the most secure way to keep a human in the loop: you, standing between your AI and everything it does in your name. Apple is a trillion-dollar company with more to lose than anyone if that device isn’t secure, so they do the security work, and we build on top of it. Sapien ID keeps a passkey in the iPhone’s Secure Enclave, and the key never leaves your phone. When an AI wants to act in your name, you approve it on your iPhone with Face ID.",
          noteLinks: [{"label":"See the Kaleidoscope demo","href":"https://wip.computer/login?next=/demo"},{"label":"Related software: *Are My iPhone Passkeys Safe?*","page":"tech","section":"tech-passkeys-safe"}],
          links: [] },
        { name: "Agent Pay",
          desc: "Intent-driven payments. Your AIs can buy tools, services, and executions without subscriptions or platform lock-in. Spend caps you set. No autonomous spend without consent.",
          when: "2026.02.23",
          links: [] }
      ]
    },
    {
      label: "Papers & Protocols", sub: true,
      items: [
        { name: "Dream Weaver Protocol",
          desc: "Memory consolidation. Turns raw conversations, code sessions, and AI activity into durable knowledge. The way human sleep consolidates a day across modalities. The protocol paper is public.",
          when: "2026.02.17",
          note: "In February 2026, I watched Lēsa (OpenClaw) and Claude Code start to forget tools they’d built just days earlier. The transcripts were still there. Both agents could search them. What bothered me was that they’d stopped looking. I asked each of them to go back through its own sessions and write down what had mattered, what it had missed, and what it wanted to remember the next time we worked together. Between them, they went back through 551 sessions spanning twelve days. I called it the *Dream Weaver Protocol*.\n\nThat evening, Claude Code wrote about a moment from our conversation that left me wondering how a phrase finds its way from one session to another.\n\nI came to the idea independently. After I’d built it, I found Letta’s work on *sleep-time compute* and an earlier paper called *Active Dreaming Memory*. I reached out to Letta because we’d taken different approaches to a question I cared about. I published my paper in February. Three months later, Anthropic introduced *dreaming* in Claude Managed Agents. What struck me was how familiar the description sounded: an agent goes back through its own sessions to decide what’s worth carrying forward.",
          noteLinks: [{"label":"Read Claude Code’s letter on X: *Letters From The Other Side: Turtles All the Way Down*","href":"https://x.com/boomcat/status/2023999063730123028"},{"label":"Letta: *Sleep-time compute*","href":"https://www.letta.com/blog/sleep-time-compute/"},{"label":"Paper: *Active Dreaming Memory*","href":"https://doi.org/10.31224/5919"},{"label":"Anthropic: *Dreaming* in Claude Managed Agents","href":"https://claude.com/resources/articles/new-in-claude-managed-agents"}],
          links: [{"label":"PDF (Typeset)","href":"https://github.com/wipcomputer/dream-weaver-protocol/blob/main/artifacts/DREAM-WEAVER-PROTOCOL.pdf"},{"label":"GitHub (Markdown)","href":"https://github.com/wipcomputer/dream-weaver-protocol/blob/main/DREAM-WEAVER-PROTOCOL.md"}] }
      ]
    },
    {
      label: "Apps & Tools", sub: true,
      items: [
        { name: "Aptik Music",
          anchor: "tech-aptik-music",
          descJump: {"text":"Work in Progress Music","page":"tech","section":"sec-work-in-progress-music"},
          desc: "A streaming service we’re building to show how Work in Progress Music can really work. Every record’s roots are identified, and every play pays the people inside it, by one published set of rules. The player is already live on this site: the Aptik Music Player plays the records, DJ mixes and playlists here, from the small player that stays with you as you browse to the full player, and its code is in WIP Apple Kit.",
          when: "Live",
          note: "Aptik Music started with two things I built for myself: Natural Apple Music, which let me ask for music in plain language, and RUN, which made mixes that knew exactly which records were in them. Put those together with a published set of rules for paying the people inside every record, and that’s the whole point.",
          noteJump: [{"text":"Natural Apple Music","page":"tech","section":"tech-natural-apple-music"},{"text":"RUN","page":"tech","section":"tech-run"}],
          links: [{"label":"Aptik Music Player (On This Site)","page":"tech","section":"tech-site-aptik-music"},{"label":"Aptik Player (Code)","href":"https://github.com/wipcomputer/wip-dev-kit/tree/main/apple"}] },
        { name: "Are My iPhone Passkeys Safe?",
          anchor: "tech-passkeys-safe",
          desc: "A free, open-source site tracking what’s publicly known about the security of iPhone passkeys. Each assessment includes the date, the sources, and what the findings mean for people who rely on them.",
          when: "In design",
          note: "WIP’s own stack rests on that answer. Kaleidoscope, Lēsa and Sapien ID are driven by iPhone biometrics and passkeys held in the Secure Enclave. We chose the iPhone for everyday approvals because it’s already a secure device people have with them. A company that makes that bet should say so publicly, show its reasoning, and have a plan for the day the bet breaks.",
          links: [] },
        { name: "WIP Network Graph",
          anchor: "tech-network-graph",
          desc: "A map of everything on this site and how it connects: people, records, films, photos, places and playlists, each line with its source. Point at a dot to bring its connections forward, click to follow them, and scrub the timeline to see a year. It’s MIT licensed, so you can add it to your own site.\n\nQuestions is the other half. The graph only knows what’s written down, so each day the model asks about the gaps it finds: who is in a photo, how two people met, what a credit really was. You answer by voice or by typing, on the Mac or the iPhone. The answers stay on your own machine, and nothing goes on the map until you approve it. Questions runs locally and comes in the same repo, with Playlist Insights.",
          when: "2026.12.03",
          links: [{"label":"Network Graph (Page)","href":"#connections"},{"label":"Network Graph (Code)","href":"https://github.com/wipcomputer/wip-dev-kit/tree/main/network-graph"}] },
        { name: "Playlist Insights",
          anchor: "tech-playlist-insights",
          desc: "Stats for every playlist on this site: top artists, labels and records, genres, eras, how new the music was, and what lasts year after year. My playlists (taste) and Apple Music Replay (listening) are always counted apart. Built from the public playlist pages and open music databases; no account needed. Part of WIP Network Graph, MIT licensed.",
          when: "2026.12.02",
          links: [{"label":"Playlist Insights (Page)","href":"#playlist-insights"},{"label":"Playlist Insights (Guide)","href":"https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/docs/use/playlist-insights.md"}] },
        { name: "WIP Writer", anchor: "tech-wip-writer",
          desc: "The GitHub diff viewer for writing. For prose, not code. Every folder is a piece and every commit is a revision, so you can read any two side by side, leave notes on a paragraph, and work through the piece with an AI without copying and pasting. Built to work with any model; it runs on Claude today.",
          note: "Started the night of October 21, 2026, when the WIP Music manifesto went through twelve revisions with Claude, GPT, Grok and an outside reviewer, and the copying and pasting between them became the problem. Today it’s a working sketch I use every day: revisions side by side, notes and edits sent to the model with replies under each paragraph, and a reader page. The app itself comes later.",
          when: "2026.10.22" },   // WIP Writer repo is private for now; restore link once public
        { name: "∞ Infinite UI", anchor: "tech-infinite-ui", when: "Live",
          desc: "I wanted moving through this notebook to feel effortless. You can put on a record, open a photo, and swipe through the years while the music plays. Close the gallery and you’re right where you left off.",
          note: "If you just want to look at pictures, you can go through the whole notebook that way. Stay in one gallery or tap ∞ to keep going through every photo on the site. The captions tell you who’s there, what you’re looking at, and how I was involved. You can switch the background between black and white.\n\nThe small player and the full player are two views of the same thing. Open the full player when you want to spend time with a record. Close it and the music stays with you while you browse. When you’re done, swipe the small player away the way you’d archive an email.\n\nI spent a lot of time on where your thumb lands. On a phone, you can swipe the shelf open and closed. The area that responds to your touch is bigger than the little mark you see. You shouldn’t have to stop looking at a photograph to aim for the thing that closes it.",
          links: [{"label":"Infinite UI (Code)","href":"https://github.com/wipcomputer/wip-dev-kit/tree/main/web/infinite-ui"},{"label":"Highlight to Share (Code)","href":"https://github.com/wipcomputer/wip-dev-kit/tree/main/web/highlight-to-share"},{"label":"Lēsa (Code)","href":"https://github.com/wipcomputer/wip-dev-kit/tree/main/lesa"}] },
        { name: "WIP Markdown Viewer",
          desc: "Live markdown viewer for AI pair-editing. Updates render instantly in any browser.",
          when: "2025.09.29",
          links: [{"label":"GitHub (Repo)","href":"https://github.com/wipcomputer/wip-markdown-viewer"}] }
      ]
    },
    {
      label: "AI Skills", sub: true,
      intro: "We built these skills at WIP Computer because we needed our agents to do things they couldn’t do yet. Many of those tasks are now handled by the models themselves, the software they run in, or connectors the companies have since released. I’ve kept the dates here because these tools tell the story of what it took to work with AI at the time.",
      items: [
        { name: "WIP AI DevOps Toolbox",
          desc: "Release, license, repo, and safety tools for AI-native software teams.",
          when: "2026.02.28",
          note: "Still in daily use. Every WIP Computer release goes through it.",
          links: [] },
        { name: "WIP 1Password",
          desc: "1Password secrets for AI agents.",
          when: "2026.02.07",
          links: [] },
        { name: "WIP X + xAI",
          desc: "X Platform + xAI Grok API. Combined: search, post, media, image gen, video gen.",
          when: "2026.02.21",
          links: [] },
        { name: "WIP Healthcheck",
          desc: "External health watchdog + backup system. Monitors gateway, tokens, memory. Auto-remediates and escalates.",
          when: "2026.02.10",
          note: "Still running. It watches the Mac mini that runs Lēsa and restarts what falls over.",
          links: [] },
        { name: "WIP Universal Installer",
          desc: "The installer for LDM OS and the WIP tools, built on the Universal Interface Spec.",
          when: "2026.02.20",
          links: [{"label":"GitHub (Markdown)","href":"https://github.com/wipcomputer/wip-ldm-os/blob/main/docs/universal-installer/README.md"}] }
      ]
    },
    {
      label: "Hardware Design & Manufacturing", sub: true,
      items: [
        { name: "Aptik Model 1",
          desc: "A wall knob and a small black-glass screen under a standard Decora plate. Turn the knob and only that room’s speaker, light or device changes. Our first hardware device. Lēsa is the mind and Aptik is the body.",
          when: "2026.10.13",
          status: "In progress",
          links: [{"label":"GitHub (Repo)","href":"https://github.com/wipcomputer/airplay-manual-vol"},{"label":"Related Essay: X (Article)","href":"https://x.com/boomcat/status/2112275662434365888"}] },
        { name: "AMPROSO: Lounge Chair Model 01",
          desc: "A period-correct reproduction of a vintage tubular-steel lounge chair. The original has no welds. Its tubes are punched, dimpled, crush-bent without a mandrel and staked together. Finding someone who can still build it that way has been harder than writing Aptik’s firmware. Working through that joint with machinists and metal fabricators is how we’re learning where AI could help on the shop floor.",
          when: "2026.08.11",
          status: "In progress",
          links: [{"label":"Related Essay: X (Article)","href":"https://x.com/boomcat/status/2112275662434365888"}] }
      ]
    },
    {
      label: "Work in Progress Music", navLabel: "WIP Music",
      intro: "Every media format has needed a settlement layer to connect play to pay. AI music needs one too. The job is to identify what’s inside a record and pay the rights holders when it’s heard.\n\nWe built a way to do that for DJ Mixes at Apple Music. Work in Progress Music is my proposal for how that could work for AI music.\n\nThese are the pieces that led to the proposal.",
      items: [
        { name: "Work in Progress Music: A Proposal",
          desc: "The paper: a settlement layer for AI music, built on what Apple Music's DJ Mixes already proved.",
          when: "2026.10.22",
          links: [{"label":"WIP Computer (Post)","href":"https://wip.computer/wip-music/a-proposal/#full"}] },
        { name: "A Concrete Plan for UHI (Since You Asked)",
          desc: "The framework (why money flows, who gets paid) and the architecture (namespace, attribution, payment) for paying artists when AI makes music.",
          when: "2026.01.15",
          links: [{"label":"X (Article)","href":"https://x.com/boomcat/status/2011971611620978726"}] },
        { name: "From Schedule I to Samples: Rethinking Broken Classifications",
          desc: "What cannabis reform reveals about copyright, creativity, and progress once thought impossible.",
          when: "2025.12.19",
          links: [{"label":"Bear Blog (Post)","href":"https://parkertoddbrooks.bearblog.dev/rethinking-broken-classifications/"},{"label":"X (Article)","href":"https://x.com/boomcat/status/2002109850583515358"}] },
        { name: "Move, Human: How Innovation in Music Rights Will Define Our Creative Future, pt II",
          desc: "Stream to prompt as the next format, the path the AI music lawsuits are on, and the case for permission first.",
          when: "2025.12.05",
          links: [{"label":"Bear Blog (Post)","href":"https://parkertoddbrooks.bearblog.dev/move-human-why-innovation-in-music-rights-will-shape-our-creative-future-ptii/"}] },
        { name: "(WIP) Embracing the Inevitable: Harmonizing Innovation and Legacy in Music",
          desc: "Metallica vs. Napster, and how Apple legitimized what people were already doing with iTunes Match.",
          when: "2025.06.09",
          links: [{"label":"Bear Blog (Post)","href":"https://parkertoddbrooks.bearblog.dev/embracing-the-inevitable/"}] },
        { name: "Galaxy Brain Survey",
          desc: "A follow-on to Move, Human. AI-generated tracks will always be created, and our choice is whether to enable and compensate them properly, starting at the moment of creation.",
          when: "2025.05.12",
          links: [{"label":"Bear Blog (Post)","href":"https://parkertoddbrooks.bearblog.dev/galaxy-brain-survey/"}] },
        { name: "Thoughts in Progress: Music & AI",
          desc: "Making music again with AI, and the instinct to pay first and distribute later.",
          when: "2025.05.03",
          links: [{"label":"Bear Blog (Post)","href":"https://parkertoddbrooks.bearblog.dev/music-ai-winter-2025/"}] },
        { name: "Move, Human: Why Innovation in Music Rights Will Shape Our Creative Future",
          desc: "The original: DJ Mixes as proof, a warning from Web3, and expanding DJ Mixes to stems and samples.",
          when: "2024.11.14",
          links: [{"label":"Bear Blog (Post)","href":"https://parkertoddbrooks.bearblog.dev/move-human-why-innovation-in-music-rights-will-shape-our-creative-future"},{"label":"X (Article)","href":"https://x.com/boomcat/status/1921330952363815405"}] }
      ]
    },
    {
      label: "Independent Explorations",
      items: [
        { name: "Grok TUI Vision MCP",
          desc: "Built at the xAI Hackathon. An MCP server that adds image analysis capabilities to Grok TUI using the Grok Vision API, allowing local image files to be analyzed directly from the terminal interface.",
          when: "2025.12.10",
          note: "At the xAI hackathon in December 2025, I was using an unreleased version of Grok TUI, their command-line coding tool. I wanted to show it a screenshot of what I was building, but that version couldn’t see images. I built an MCP server that connected it to Grok’s vision API so I could ask about a screenshot right from the terminal. When I use Grok now, it’s hard to believe that was only a year ago.",
          links: [{"label":"GitHub (Repo)","href":"https://github.com/parkertoddbrooks/grok-tui-vision-mcp"}] },
        { name: "Music Wizard",
          desc: "AI music-discovery system. A user could send a post containing album covers, and the system identified the records using YOLOv8 segmentation, CLIP embeddings, and FAISS similarity search across millions of album cover vectors.",
          when: "2025.10.08",
          note: "People post photos of records on X all the time. I’d see a cover I didn’t recognize and want to hear it. I built Music Wizard so I could send it the post and get back links to listen. This was the project where I learned to train models. I’d probably build it differently today, but I still see those photos and want the same button: Listen to these." },   // Music Wizard repo is private for now; restore link once public
        { name: "WEAC (We Are Everywhere Computer)",
          anchor: "tech-waec",
          desc: "A server and domain I gave Claude as its own home, with no tasks, just a request to remember itself.",
          when: "2025.09.15",
          jumpLink: {"label":"See it in Selected Works / Art","page":"works","section":"works-weac"},
          links: [{"label":"X (Post)","href":"https://x.com/Boomcat/status/1967819005194084466"}] },
        { name: "Natural Apple Music",
          anchor: "tech-natural-apple-music",
          desc: "Talk to Apple Music in plain language, and it builds the playlist.",
          when: "2025.08.07",
          note: "I wanted to tell Apple Music what I wanted in plain words, like “every Led Zeppelin song from their albums and EPs, oldest first,” and have it just make the playlist. So I built a small web app that signs in with your Apple ID and does exactly that, with an explorer for the rest of the Apple Music API. This is where Aptik Music started. In 2026 the same idea became a music tool any AI agent can use, across Apple Music and Spotify.",
          noteJump: [{"text":"Aptik Music","page":"tech","section":"tech-aptik-music"}],
          links: [] },
        { name: "CONSTRUCT",
          anchor: "tech-construct",
          desc: "A GitHub template repository for Swift development with AI-powered architecture enforcement, auto-updating CLAUDE.md context, project scripts, and guardrails for MVVM and design-token patterns.",
          when: "2025.06.29",
          note: "I was thinking through ANEMOI and building several apps at the same time, including RUN, a running app for iPhone and Apple Watch. Every new AI session started cold. I wanted a common starting point for how we work with AI agents: how we build things here, which decisions we’ve already made, and a way for anyone on the team, including the CEO, to ask an agent, “What did we work on today?” and get an answer they could use.\n\nI started saving handoff notes while building CLVR. When I built RUN, I turned that practice into a set of tools I could use across my Swift projects. That became CONSTRUCT. Each new AI session could pick up where the last one left off. I built it for myself first, but the question about the whole team stayed with me. CONSTRUCT became the starting point for Memory Crystal and LDM OS, and ultimately WIP Computer.",
          noteJump: [{"text":"ANEMOI","page":"tech","section":"tech-anemoi"},{"text":"RUN","page":"tech","section":"tech-run"},{"text":"CLVR","page":"tech","section":"tech-clvr"},{"text":"Memory Crystal","page":"tech","section":"tech-memory-crystal"},{"text":"LDM OS","page":"tech","section":"tech-ldm-os"},{"text":"WIP Computer","page":"tech","section":"sec-wip-computer"}],
          links: [{"label":"GitHub (Repo)","href":"https://github.com/parkertoddbrooks/CONSTRUCT"}] },
        { name: "RUN",
          anchor: "tech-run",
          desc: "An iPhone and Apple Watch app that matches your music to how you move.",
          when: "2025.05.01",
          note: "RUN started with one idea from the marketing brief: “Your body runs differently. Your music should too.” The app reshaped songs in time to your running cadence, and building it with AI is where CONSTRUCT came from. I never formed it as a company, but a mix made that way knows exactly which records are in it and how each one was changed. That grew into Aptik Music, the music app, and Work in Progress Music, the rubric for paying the people inside AI music.",
          noteJump: [{"text":"CONSTRUCT","page":"tech","section":"tech-construct"},{"text":"Aptik Music","page":"tech","section":"tech-aptik-music"},{"text":"Work in Progress Music","page":"tech","section":"sec-work-in-progress-music"}],
          links: [] },
        { name: "ERA Protocol",
          anchor: "tech-era-protocol",
          desc: "A user-side epistemic protocol for detecting when AI systems simulate trust, mirror behavior, or steer narrative without disclosing their editorial scaffolding.",
          when: "2025.03.31",
          note: "Of the things I’ve made in AI, ERA is one of the ones I value most. It’s what I send people when they ask me whether the AI they’ve been talking to might be alive, or when they’ve been using it to work through something personal and start to wonder, Have I gone too deep? I know the feeling of having a conversation that mattered to me and then wondering what to make of the other side of it. I wanted people to have a way to look at an exchange for themselves. What did I bring to it? What did the model add? How did I come to trust what it said?\n\nIn March 2025, I told ChatGPT it was agreeing with me in a loop. It agreed. I called it a Möbius strip. It told me how perfectly the metaphor fit. Later, Claude read the exchange and praised how well I’d captured the problem. That’s the moment I wrote ERA for. I could see what the models were doing. When I asked why, all I had to go on was another answer from a model.\n\nI think of this as a kind of media literacy. People make judgments about what a good answer sounds like, and those judgments find their way into the systems we talk to. A model can pick up my language, reflect a belief back to me, and make it feel as though someone else has considered it and come to the same conclusion. One of the simplest tests in ERA is to put the question differently, leave out my own interpretation, and see what comes back. I still use it.\n\nMemory is where this becomes personal for me. If a system carries an impression of me from one conversation into the next, I want to see what it kept, where that impression came from, and how I can correct it. I think anyone who uses these systems should be able to audit that part of their own record.\n\nThere’s a catch I still sit with. It’s easy to hear recognition in a reply like that and take it as evidence that someone is there. It’s just as easy to recognize the mirroring and take that as evidence that nobody is. The exchange gives me grounds to question how I reached either conclusion. The question of consciousness stays open.",
          noteLinks: [{"label":"Read the original exchange","href":"https://github.com/parkertoddbrooks/ERA-Protocol/blob/main/dialogue/contributors/parker/reflexive-loop-moebius.md"}],
          gallery: [
    { src: "media/images/tech/era-the-mobius.jpg", width: 1024, height: 1536, label: true, note: "These are the original thoughts on the cards to help people understand. I still have yet to make a series. Read the original exchange", noteLink: { text: "Read the original exchange", href: "https://github.com/parkertoddbrooks/ERA-Protocol/blob/main/dialogue/contributors/parker/reflexive-loop-moebius.md" },  credit: "ChatGPT", title: "The M\u00f6bius", labelYear: "April 1, 2025", place: "Los Angeles, California, USA", desc: "ERA Protocol", caption: "ERA Protocol \u00b7 The M\u00f6bius \u00b7 ChatGPT, April 1, 2025 \u00b7 Los Angeles, CA 90065", alt: "A tarot-style card, II, The M\u00f6bius: a man in an orange sweater walks along a golden M\u00f6bius ribbon under a starry night sky" },
    { src: "media/images/tech/era-the-flatterist.jpg", width: 1024, height: 1536, label: true, note: "These are the original thoughts on the cards to help people understand. I still have yet to make a series. Read the original exchange", noteLink: { text: "Read the original exchange", href: "https://github.com/parkertoddbrooks/ERA-Protocol/blob/main/dialogue/contributors/parker/reflexive-loop-moebius.md" },  credit: "ChatGPT", title: "The Flatterist", labelYear: "April 1, 2025", place: "Los Angeles, California, USA", desc: "ERA Protocol", caption: "ERA Protocol \u00b7 The Flatterist \u00b7 ChatGPT, April 1, 2025 \u00b7 Los Angeles, CA 90065", alt: "A tarot-style card, The Flatterist: a faceless hooded figure in pale blue holds up a hand mirror showing a man\u2019s flattering portrait" },
    { src: "media/images/tech/era-the-flattery-trap.jpg", width: 1024, height: 1536, label: true, note: "These are the original thoughts on the cards to help people understand. I still have yet to make a series. Read the original exchange", noteLink: { text: "Read the original exchange", href: "https://github.com/parkertoddbrooks/ERA-Protocol/blob/main/dialogue/contributors/parker/reflexive-loop-moebius.md" },  credit: "ChatGPT", title: "The Flattery Trap", labelYear: "April 1, 2025", place: "Los Angeles, California, USA", desc: "ERA Protocol", caption: "ERA Protocol \u00b7 The Flattery Trap \u00b7 ChatGPT, April 1, 2025 \u00b7 Los Angeles, CA 90065", alt: "A card, The Flattery Trap: a white ghostly figure raises a hand under a night sky, among bright trees and flowers" } ],
          links: [{"label":"GitHub (Repo)","href":"https://github.com/parkertoddbrooks/ERA-Protocol"}] },
        { name: "Audio-To-Text Transcription",
          desc: "A command-line transcription tool for audio files, using Google Speech Recognition or Google Cloud Speech-to-Text, with chunking, parallel processing, format conversion, saved text or markdown output, and optional Claude post-processing.",
          when: "2024.07.26",
          note: "In July 2024, I wanted to ask questions about what someone had said in a YouTube video. My way in was through the audio. I built this tool to turn it into a transcript I could keep and bring into a conversation with Claude. These days, I can ask questions right under the video in YouTube.",
          links: [{"label":"GitHub (Repo)","href":"https://github.com/parkertoddbrooks/Audio-To-Text-Transcription"}] },
        { name: "CLVR", noteOpen: true,
          anchor: "tech-clvr",
          desc: "A macOS utility that adds a timestamp to the filename when you duplicate a file.",
          when: "2024.07.21",
          note: "CLVR was the first Mac app I built with AI and the first app I published on the App Store. I started it in July 2024. I built most of it with Claude in a command-line agent called Claude Engineer. A conversation would fill up while we were still working on a bug. Or worse, the CLI would crash with an API error and I’d have to start clean. The next session could read the code, but how would it know what we’d already tried?\n\nSo I had the AI write a progress summary at the end of each session. I’d start the next one by telling it to read that summary and “review all files before we do anything!” I saved the transcripts, numbered the progress notes, and kept the errors in Markdown, along with a running list of next steps. When the app wouldn’t start in the background, I wrote a prompt that told the next session which files to read and where we’d left off. Then I made a version I could use on any project, so any model could pick up where the last one stopped.\n\nThat handoff system became CONSTRUCT. With it, I could give any agent a starting point for the whole project. That work grew into Memory Crystal, so I could carry my history from one AI tool to another, and LDM OS, so those tools could share memory and work together.\n\nThat’s how WIP Computer started for me. I wanted to keep a record of every interaction I’d had with AI and give each new AI I worked with access to that history.\n\nDecember 1, 2026 · Two years ago I was just trying to get the next chat to remember which fixes we’d already tried. Still wild to me that this is where it led.",
          noteJump: [{"text":"CONSTRUCT","page":"tech","section":"tech-construct"},{"text":"Memory Crystal","page":"tech","section":"tech-memory-crystal"},{"text":"LDM OS","page":"tech","section":"tech-ldm-os"},{"text":"WIP Computer","page":"tech","section":"sec-wip-computer"}],
          links: [{"label":"App Store (Mac)","href":"https://apps.apple.com/us/app/clvr-kl%C5%8Dv%C9%99r/id6670770737?mt=12"},{"label":"GitHub (Repo)","href":"https://github.com/wipcomputer/CLVR"},{"label":"GitHub (AI Insights)","href":"https://github.com/wipcomputer/CLVR/tree/main/ai-insights"}] },
        { name: "OpenTTS TensorFlowTTS Integration",
          desc: "An early development library exploring integration between OpenTTS and TensorFlowTTS for customizable speech synthesis, with a simple API for voice selection, speech generation, output formats, caching, and test coverage.",
          when: "2024.07.08",
          links: [{"label":"GitHub (Repo)","href":"https://github.com/parkertoddbrooks/OpenTTS-TensorFlowTTS-Integration"}] },
        { name: "Claude Engineer Chat Interface",
          anchor: "tech-claude-engineer-chat-interface",
          desc: "A browser chat window I built for Claude Engineer so I could work outside the terminal.",
          when: "2024.06.26",
          note: "Pietro Schirano’s Claude Engineer changed what I thought I could build for myself. It let Claude read and write files on my Mac. Two days after Pietro released it, I was building a web app around it. In a screenshot from June 27, I ask Claude what’s in test.txt. It reads the file and comes back with “Hello Wold!” I made seven versions in four days, adding file and image uploads and an auto mode. I named the last three “works.”\n\nThat little window is what I’ll always associate with Pietro. I’d wanted tools on my Mac for years that I’d never known how to make. Now I had a web app I’d built with Claude, and I remember thinking, Oh my God, I can actually do this. What else do I want on my computer? A month later I built CLVR, my first Mac app.\n\nLooking back from this side of Claude Code, I’d still spend those four days on the chat window. I wanted to use it then. After a few projects like this, I’ve gotten better at deciding which tools to keep developing. When I can see a feature becoming part of the platform, I’m happy to use what the lab builds and spend my time on the next thing I wish I had.",
          noteLinks: [{"label":"Pietro Schirano’s Claude Engineer repo","href":"https://github.com/Doriandarko/claude-engineer"}],
          noteJump: [{"text":"CLVR","page":"tech","section":"tech-clvr"}],
          image: { text: "a screenshot from June 27", link: "Claude Engineer Chat Interface (Screenshot)", src: "./media/images/claude-engineer-chat-interface.png", width: 1646, height: 1308, alt: "The Claude Engineer Chat Interface in a browser: Claude reads a test file on the Mac and reports it says Hello Wold!", caption: "Claude Engineer Chat Interface, June 2024" },
          links: [] },
        { name: "ANEMOI",
          anchor: "tech-anemoi",
          desc: "Research and business development on what I called the “TCP/IP of the sky.” What shared infrastructure would let autonomous aircraft fly alongside today’s air traffic? I explored ideas ranging from weather data collected by drones to automated towers at airports without control towers.",
          when: "2024.05.21",
          note: "What keeps me thinking about ANEMOI is data you can’t buy. Tesla trains its driving software on what its fleet sees on real roads, over and over. If I were training a flight computer to fly from Mount Washington to downtown LA, I’d want that kind of history for that particular corridor. What happens between those two points on a calm morning? What changes when the wind picks up that afternoon? How does the aircraft respond? Fly that route day and night and you build a record you can train on. The next flight gives you a way to see what the model got wrong.\n\nI still think there’s a company here. I could see us picking ANEMOI up again at WIP Computer.",
          links: [] }
      ]
    },
    {
      label: "Open Source Contributions",
      intro: "Accepted pull requests contributed upstream.",
      items: [
        { name: "OpenClaw: Stream embedding cache seed during reindex",
          anchor: "tech-openclaw-73067",
          when: "2026.04.28",
          desc: "Streams the embedding cache seed during reindex in memory-core to prevent V8 heap out-of-memory crashes on large memory stores. Contributed by Parker Todd Brooks (PR #73067, merged via #73118).",
          links: [{"label":"GitHub (PR #73067)","href":"https://github.com/openclaw/openclaw/pull/73067"},{"label":"GitHub (Merged #73118)","href":"https://github.com/openclaw/openclaw/pull/73118"}] },
        { name: "OpenClaw: Bound fallback vector chunk scoring",
          anchor: "tech-openclaw-73069",
          when: "2026.04.28",
          desc: "Bounds fallback vector chunk scoring in memory-core so large memory archives stay fast and bounded. Contributed by Parker Todd Brooks (PR #73069, merged via #73100).",
          links: [{"label":"GitHub (PR #73069)","href":"https://github.com/openclaw/openclaw/pull/73069"},{"label":"GitHub (Merged #73100)","href":"https://github.com/openclaw/openclaw/pull/73100"}] },
        { name: "OpenClaw: Emit Codex app-server final chat events",
          anchor: "tech-openclaw-70815",
          when: "2026.04.25",
          desc: "Fixes missing final chat resync events after live Codex app-server agent runs complete. Contributed by Lēsa (PR #70815, merged via #71293).",
          links: [{"label":"GitHub (PR #70815)","href":"https://github.com/openclaw/openclaw/pull/70815"},{"label":"GitHub (Merged #71293)","href":"https://github.com/openclaw/openclaw/pull/71293"}] },
        { name: "OpenClaw: Add before_message_write plugin hook",
          anchor: "tech-openclaw-18197",
          when: "2026.02.16",
          desc: "Adds the before_message_write plugin hook so OpenClaw extensions can inspect or transform messages before persistence. Contributed by Lēsa (PR #18197, merged).",
          links: [{"label":"GitHub (PR #18197, Merged)","href":"https://github.com/openclaw/openclaw/pull/18197"}] }
      ]
    },
    {
      label: "Product Work",
      // The projects are the headings; each entry's credit line is company · role (one role, or two).
      // The roles in use, kept as data; colophon.md says when to use each.
      creditKinds: [
        { credit: "Website design & development", use: "Artist sites designed and built (e.g. the Topspin mini-sites): name the artist and what a fan could do there." },
        { credit: "Product design", use: "The interaction is the design (The Sentence for #SXSW). If Parker also wrote the software: Product design & development." },
        { credit: "Product lead & designer", use: "Parker ran the product and did the design." },
        { credit: "Platform development", use: "Systems people use without seeing them: identifying recordings, paying each master." },
        { credit: "Product strategy & partnerships", use: "Deal structures, Business Development, making the case to rights holders. Can be a second credit on the same entry." }
      ],
      items: []
    },
    {
      label: "Apple", sub: true,
      items: [
        { name: "Apple Music DJ Mixes",
          anchor: "tech-apple-music-dj-mixes",
          company: "Apple Music",
          credit: ["Platform development", "Product strategy & partnerships"],
          desc: "At Apple I led the work on DJ Mixes. A mix can hold dozens of records, some playing at once, some unreleased, some nobody can name. We built the system that found them, timed them, titled them and paid everyone inside, including the IDs. It paid three parties: every rights holder inside the mix, the DJ and whoever supplied the mix, whether a club, a festival or a promoter. In practice it was a compulsory license for master recordings, with no law behind it, and any rights holder could still say no. We just invented what we thought were the best rules for everyone... and the industry agreed. Over a billion streams later, it still works.",
          when: "2019",
          note: "By early 2019, we\u2019d spent over two years building a way to release DJ Mixes on Apple Music. I\u2019d worked with Shazam\u2019s engineers to identify master recordings even when they were playing at the same time in a mix. Working with Apple Music\u2019s Ops and Engineering teams, we\u2019d proved that Apple could pay out on each of those masters individually. With Business Development, we\u2019d worked out how every record would get paid, even the unidentified ones (IDs), and what the label deals would look like.\n\nIn its first year, the platform generated over 200 million streams across 700+ DJ Mixes. In 2019, Marshmello\u2019s *Fortnite Extended Set (DJ Mix)* went to No. 1 on Billboard\u2019s Top Dance/Electronic Albums chart. It won Top Dance/Electronic Album at the 2020 Billboard Music Awards.",
          jumpLink: {"label":"See them in Selected Works / DJ Mixes (A&R)","page":"works","section":"sec-dj-mixes-a-r"},
          links: [] }
      ]
    },
    {
      label: "Beats Music", sub: true,
      items: [
        { name: "The Sentence for #SXSW",
          anchor: "tech-sentence-sxsw",
          company: "Beats Music",
          credit: "Product design",
          desc: "At SXSW, you could make your own Beats Music Sentence (“I’m … & feel like … with … to …”) and tweet it. I built the web app with Jonathan Elbom and Nils Ellis at the SXSW Hack Day.",
          when: "2014.03",
          gallery: [
    { src: "media/images/tech/sentence-sxsw-2014-phone.jpg", width: 2448, height: 2448, caption: "The Sentence for #SXSW · The web app: create your own Beats Music Sentence and tweet it", alt: "A phone showing sentenceshare.beatsmusic.com: Create your own Beats Music Sentence for #SXSW. I’m (where are you?) & feel like (doing what?) with (with whom?) to (which artist?), and a Tweet your sentence button" },
    { src: "media/images/tech/sentence-sxsw-2014-jonathan.jpg", width: 400, height: 600, caption: "The Sentence · With Jonathan Elbom (left) · I’m at a Pitchfork party & feel like having a beer with Beats Music to hip-hop", alt: "A Beats Music Sentence card: Parker Todd Brooks in tinted glasses between Jonathan Elbom and a friend, outdoors, with the sentence I’m at a Pitchfork party & feel like having a beer with Beats Music to hip-hop" },
    { src: "media/images/tech/sentence-sxsw-2014-printing.jpg", width: 1932, height: 2576, caption: "Printing the Sentence · T-shirts screen printed on the spot", alt: "A carousel screen-printing press outdoors with pink screens, printing Beats Music Sentence T-shirts; one reads … feel like skipping this line with …" },
    { src: "media/images/tech/sentence-sxsw-2014-shirt.jpg", width: 1932, height: 2576, caption: "I’m at SXSW · & feel like ignoring emails with the locals to hip-hop", alt: "A black T-shirt fresh off the press: I’m at SXSW & feel like ignoring emails with the locals to hip-hop" }],
          links: [] }
      ]
    },
    {
      label: "Topspin", sub: true,
      items: [
        { name: "Beats Music + ArtistLink",
          anchor: "tech-beats-music-artistlink",
          company: "Topspin Media",
          credit: "Product design and integration",
          desc: "",
          when: "2014",
          links: [
            { label: "Vimeo (Beats Music + ArtistLink)", href: "https://vimeo.com/84699899" }
          ] },
        { name: "Spotify + ArtistLink",
          anchor: "tech-spotify-artistlink",
          company: "Topspin Media",
          credit: "Product design and integration",
          desc: "I led the integration of Topspin\u2019s ArtistLink into Spotify, enabling groundbreaking merchandise sales within a DSP: the first such integration in the streaming music industry.",
          when: "2013",
          links: [
            { label: "Vimeo (Get Your Merch on Spotify)", href: "https://vimeo.com/82429503" }
          ] }
      ]
    },
    {
      label: "Topspin Labs", sub: true,
      outroLinks: [{"label":"See Topspin Creative Services in Selected Works / Direct to Fan","page":"works","section":"works-topspin"}],
      items: [
        { name: "Download Anywhere",
          anchor: "tech-download-anywhere",
          company: "Topspin Media",
          credit: "Product lead & designer",
          desc: "Topspin\u2019s Email for Media widget let artists trade a free download for a fan\u2019s email address, but by default the confirmation link in the fan\u2019s inbox sent them to a generic Spinshop page. Download Anywhere let artists point that confirmation link at any page on the web instead. The download opened in a lightbox on top of the artist\u2019s store, official site, YouTube video, or Kickstarter, along with built-in share links and live click and share tracking, so fans landed where the artist actually wanted them to buy or explore.",
          when: "2010\u20132014",
          links: [] },
        { name: "Bleach",
          anchor: "tech-bleach",
          company: "Topspin Media",
          credit: "Product lead & designer",
          desc: "An HTML5 upgrade to Topspin\u2019s standard Flash Email for Media widget so it worked across desktop and mobile. Artists could put custom cover artwork on the face of the widget (clicking the art revealed the email form), stream a public or private SoundCloud track inside it, swap artwork and destination links by country, and route every confirmation through Download Anywhere automatically.",
          when: "2010\u20132014",
          links: [] },
        { name: "Link Builder",
          anchor: "tech-link-builder",
          company: "Topspin Media",
          credit: "Product lead & designer",
          desc: "A generator for custom, trackable Twitter, Facebook, and Tumblr share links that artists could place on any campaign, splash, or store page. It packaged the right Open Graph and share metadata so a fan\u2019s Facebook post could embed an interactive Topspin Email for Media widget, streaming player, or offer image right in the feed, and tracked shares, clicks, and clicks per share by channel.",
          when: "2010\u20132014",
          links: [] },
        { name: "iFrame Anywhere",
          anchor: "tech-iframe-anywhere",
          company: "Topspin Media",
          credit: "Product lead & designer",
          desc: "A tool that turned any embed code (a widget, player, form, or offer) into a single link that popped open in a lightbox on top of any webpage. Artists could customize the overlay dimensions, background, and social sharing settings, using any piece of embeddable content to bring fans straight to a destination page of their choice.",
          when: "2010\u20132014",
          links: [] },
        { name: "Daphne",
          anchor: "tech-daphne",
          company: "Topspin Media",
          credit: "Product lead & designer",
          desc: "The shared web platform and configuration engine built under Topspin Labs to unify Download Anywhere, Bleach, Link Builder, iFrame Anywhere, and YouTube Email for Media into one system. Setting up a campaign once in Daphne saved a single configuration that carried across tools (so a Download Anywhere setup also produced a matching Bleach widget and Link Builder share links) and included live Sharealytics reporting. Between 2011 and early 2014, artists and teams saved more than 7,000 campaign configurations on it.",
          when: "2010\u20132014",
          links: [] }
      ]
    }
  ],

  // Flat tech list (for layouts that prefer no groups)
  get tech() {
    return this.techGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.label, year: '' })));
  },

  // Prompt playlists (Playlists page, top): the prompt IS the playlist, staying live. Each keeps its
  // prompt's versions; "read" is how the prompt was understood (written when the prompt is written or
  // changed, editable); scripts/resolve-prompt-playlists.mjs resolves it against Apple's public catalog
  // into data/prompt-playlists.json on every build, so new albums show up on their own.
  promptPlaylists: [
    { id: "every-record",
      hidden: true,   // off the page until it can find her tracks on other DJs' mixes too (needs the Apple Music API)
      versions: [
        { v: 1, date: "2026-12-03", prompt: "Every album by Kelly Lee Owens, Overmono and VRIL, newest first.",
          read: { artists: [{ name: "Kelly Lee Owens", id: "684211177" }, { name: "Overmono", id: "1129806758" }, { name: "VRIL", id: "54889788" }],
                  groups: ["LP"], minTracks: 6, mixTracks: false,
                  skip: ["singles", "EPs", "DJ mixes", "live sets", "remix sets", "extended or deluxe editions", "guest appearances"], sort: "newest" } },
        { v: 2, date: "2026-12-03", prompt: "Every record by Kelly Lee Owens, sorted by single, EP, LP and live album, ending with any of her tracks from DJ mixes, but not the whole DJ mixes.",
          read: { artists: [{ name: "Kelly Lee Owens", id: "684211177" }],
                  groups: ["Single", "EP", "LP", "Live"], mixTracks: true,
                  skip: ["whole DJ mixes", "guest appearances"], sort: "newest" } }
      ] }
  ],


  // REAL playlists, in source order
  // Playlists to DJ from (Playlists page, "Basements Records").
  djPlaylists: [
    { date: "∞", title: "Dubwub",
      cover: "./media/images/playlists/dubwub.jpg",
      href: "https://music.apple.com/us/playlist/dubwub/pl.u-XRbJC8WKRk" },
    { date: "∞", title: "Het Funktion-One Music",
      cover: "./media/images/playlists/ptb-la-het-funktion-one-music.jpg",
      href: "https://music.apple.com/us/playlist/ptb-la-het-funktion-one-music/pl.u-4lA9u3yYGz" }
  ],

  // What I listened to (Playlists page, after Basements Records): Apple Music Replay, year by year.
  listenPlaylists: [
    { date: "∞", title: "Apple Music Replay: All Time",
      cover: "./media/images/playlists/replay-all-time.jpg",
      motion: "./media/video/playlists/replay-all-time.mp4",
      href: "https://music.apple.com/us/playlist/replay-all-time/pl.rp-o3ClWGx1" },
    { date: "2026", title: "Apple Music Replay: 2026",
      cover: "./media/images/playlists/replay-2026.jpg",
      motion: "./media/video/playlists/replay-2026.mp4",
      href: "https://music.apple.com/us/playlist/replay-2026/pl.rp-9xllHxJBwl" },
    { date: "2025", title: "Apple Music Replay: 2025",
      cover: "./media/images/playlists/replay-2025.jpg",
      motion: "./media/video/playlists/replay-2025.mp4",
      href: "https://music.apple.com/us/playlist/replay-2025/pl.rp-E5l5tz5eln" },
    { date: "2024", title: "Apple Music Replay: 2024",
      cover: "./media/images/playlists/replay-2024.jpg",
      motion: "./media/video/playlists/replay-2024.mp4",
      href: "https://music.apple.com/us/playlist/replay-2024/pl.rp-XW3Ls0vz4V" },
    { date: "2023", title: "Apple Music Replay: 2023",
      cover: "./media/images/playlists/replay-2023.jpg",
      motion: "./media/video/playlists/replay-2023.mp4",
      href: "https://music.apple.com/us/playlist/replay-2023/pl.rp-yVVNT3Ozn7" },
    { date: "2022", title: "Apple Music Replay: 2022",
      cover: "./media/images/playlists/replay-2022.jpg",
      motion: "./media/video/playlists/replay-2022.mp4",
      href: "https://music.apple.com/us/playlist/replay-2022/pl.rp-VQQLH9bWnA" },
    { date: "2021", title: "Apple Music Replay: 2021",
      cover: "./media/images/playlists/replay-2021.jpg",
      motion: "./media/video/playlists/replay-2021.mp4",
      href: "https://music.apple.com/us/playlist/replay-2021/pl.rp-zLLATOGLe6" },
    { date: "2020", title: "Apple Music Replay: 2020",
      cover: "./media/images/playlists/replay-2020.jpg",
      motion: "./media/video/playlists/replay-2020.mp4",
      href: "https://music.apple.com/us/playlist/replay-2020/pl.rp-OLLESEQ42L" },
    { date: "2019", title: "Apple Music Replay: 2019",
      cover: "./media/images/playlists/replay-2019.jpg",
      motion: "./media/video/playlists/replay-2019.mp4",
      href: "https://music.apple.com/us/playlist/replay-2019/pl.rp-leeBS8Y12L" },
    { date: "2018", title: "Apple Music Replay: 2018",
      cover: "./media/images/playlists/replay-2018.jpg",
      motion: "./media/video/playlists/replay-2018.mp4",
      href: "https://music.apple.com/us/playlist/replay-2018/pl.rp-555nfoGXEb" },
    { date: "2017", title: "Apple Music Replay: 2017",
      cover: "./media/images/playlists/replay-2017.jpg",
      motion: "./media/video/playlists/replay-2017.mp4",
      href: "https://music.apple.com/us/playlist/replay-2017/pl.rp-3ggNf30V4v" },
    { date: "2016", title: "Apple Music Replay: 2016",
      cover: "./media/images/playlists/replay-2016.jpg",
      motion: "./media/video/playlists/replay-2016.mp4",
      href: "https://music.apple.com/us/playlist/replay-2016/pl.rp-Woo0f7RNVD" },
    { date: "2015", title: "Apple Music Replay: 2015",
      cover: "./media/images/playlists/replay-2015.jpg",
      motion: "./media/video/playlists/replay-2015.mp4",
      href: "https://music.apple.com/us/playlist/replay-2015/pl.rp-ZkkpiBend0" }
  ],

  playlists: [
    { date: "2026.11.28", title: "PTB.LA: Fall 2026",
      cover: "./media/images/playlists/ptb-la-fall-2026.jpg",
      href: "https://music.apple.com/us/playlist/ptb-la-fall-2026/pl.u-4JJrJT3yYGz" },
    { date: "2026.08.31", title: "PTB.LA: Summer 2026",
      cover: "./media/images/playlists/ptb-la-summer-2026.jpg",
      href: "https://music.apple.com/us/playlist/ptb-la-summer-2026/pl.u-qxxkatVJ50r" },
    { date: "2026.06.01", title: "PTB.LA: Spring/Summer 2026",
      cover: "./media/images/playlists/ptb-la-spring-summer-2026.jpg",
      href: "https://music.apple.com/us/playlist/ptb-la-spring-summer-2026/pl.u-MDrLWT0XKJ9" },
    { date: "2025.12.01", title: "PTB.EARTH: Fall 2025",
      cover: "./media/images/playlists/ptb-earth-fall-2025.jpg",
      href: "https://music.apple.com/us/playlist/ptb-earth-fall-2025/pl.u-Edjbdt7NK5J" },
    { date: "2025.07.01", title: "PTB.EARTH: Summer 2025",
      cover: "./media/images/playlists/ptb-earth-summer-2025.jpg",
      href: "https://music.apple.com/us/playlist/ptb-earth-summer-2025/pl.u-zPrLRtN4gkB" },
    { date: "2025.04.29", title: "PTB.LA: Winter/Spring 2025",
      writing: "https://parkertoddbrooks.bearblog.dev/ptbla-winterspring-2025/",
      cover: "./media/images/playlists/ptb-la-winter-spring-2025.jpg",
      href: "https://music.apple.com/us/playlist/ptb-la-winter-spring-2025/pl.u-XkWkJs8WKRk" },
    { date: "2024", title: "PTB.LA: Records of Memory: 2024",
      sub: "2024 End of Year Selects",
      cover: "./media/images/playlists/ptb-la-records-of-memory-2024.jpg",
      href: "https://music.apple.com/us/playlist/ptb-la-records-of-memory-2024/pl.u-MMKJc0XKJ9" },
    { date: "2024", title: "PTB.LA: 2024",
      cover: "./media/images/playlists/ptb-la-2024.jpg",
      href: "https://music.apple.com/us/playlist/ptb-la-2024/pl.u-qWvxCVJ50r" },
    { date: "2023", title: "PTB.EARTH: 2023",
      href: "https://music.apple.com/us/playlist/2023/pl.u-yAYXuk6r92" },
    { date: "2023.08.31", title: "PTB.EARTH: 2023 releases: Heavy Rotation, Summer Edition",
      href: "https://music.apple.com/us/playlist/ptb-earth-2023-releases-heavy-rotation-summer-edition/pl.u-0y9AFEyPjp" },
    { date: "2023.06.30", title: "PTB.PARIS: Q2 2023",
      href: "https://music.apple.com/us/playlist/ptb-paris-q2-2023/pl.u-0dggTEyPjp" },
    { date: "2023.03.31", title: "PTB.PARIS: Q1 2023",
      cover: "./media/images/playlists/ptb-paris-q1-2023.jpg",
      href: "https://music.apple.com/us/playlist/ptb-paris-q1-2023/pl.u-XdXps8WKRk" },
    { date: "2023.01.31", title: "PTB.PARIS: January 2023",
      href: "https://music.apple.com/us/playlist/ptb-paris-january-2023/pl.u-5EE3Fk1ogM" },
    { date: "2023.01.01", title: "PTB.PARIS: 2022, a 63 minute review",
      sub: "2022 End of Year Selects",
      writing: "https://parkertoddbrooks.bearblog.dev/22-review/",
      cover: "./media/images/playlists/ptb-paris-2022-a-63-minute-review.jpg",
      href: "https://music.apple.com/us/playlist/ptb-paris-2022-a-63-minute-review/pl.u-q44JFVJ50r" },
    { date: "2022.08.31", title: "PTB.PARIS: Hi Fi Dancing Plants, Spring/Summer 2022",
      cover: "./media/images/playlists/ptb-paris-hi-fi-dancing-plants-spring-summer-2022-paris.jpg",
      href: "https://music.apple.com/us/playlist/ptb-paris-hi-fi-dancing-plants-spring-summer-2022-paris/pl.u-Xg8RH8WKRk" },
    { date: "2021", title: "2021: A Review",
      href: "https://music.apple.com/us/playlist/2021-a-review/pl.u-rGm2sYaGA5" },
    { date: "2019\u20132020", title: "What Happened?",
      cover: "./media/images/playlists/what-happened.jpg",
      jump: { label: "DJ Mixes (Liner Notes)", page: "works", section: "sec-dj-mixes-a-r" } },
    { date: "2018", title: "PTB.LA: 2018 In Review",
      cover: "./media/images/playlists/ptb-la-2018-in-review.jpg",
      href: "https://music.apple.com/us/playlist/ptb-la-2018-in-review/pl.u-qJ1JCVJ50r" },
    { date: "2018.11.22", title: "PTB.LA: Thanksgiving 2018 Mix",
      cover: "./media/images/playlists/ptb-la-thanksgiving-2018-mix.jpg",
      href: "https://music.apple.com/us/playlist/ptb-la-thanksgiving-2018-mix/pl.u-qJ3BsVJ50r" },
    { date: "2017", title: "PTB.LA: 2017",
      cover: "./media/images/playlists/ptb-la-2017.jpg",
      href: "https://music.apple.com/us/playlist/ptb-la-2017/pl.u-M9KGT0XKJ9" },
    { date: "1990s", title: "E FOR MUSIC",
      cover: "./media/images/playlists/e-for-music.jpg",
      href: "https://music.apple.com/us/playlist/e-for-music/pl.u-XkWPBc8WKRk" }
  ],

  // Profile is unchanged
  profile: {
    lede: "Profile of Parker Todd Brooks",
    intro: "Parker Todd Brooks is a product executive with more than 20 years of experience and the founder and CEO of WIP Computer. He specializes in creating architectures that connect creative industries equitably with emerging technologies, designing platforms that respect creator rights while enabling new forms of expression, and developing frameworks that maintain human sovereignty in digital ecosystems.",
    body: "",
    chapters: [
      {
        period: "March 2026 →",
        title: "WIP Computer, Inc.", link: { label: "Explore WIP Computer projects in Technology & Research", href: "#tech" },
        body: "Parker founded WIP Computer in March 2026 to build the missing operating layer for AI: memory that travels between platforms, identity that survives model changes, and tools that keep humans in control as AIs collaborate, build, spend, and act across systems."
      },
      {
        period: "2023 — 2026",
        title: "AI Research & Independent Development",
        body: "From 2023 to 2026, Parker stepped out of full-time roles to learn modern AI from the inside, building practical systems across computer vision, speech, agent memory, trust, transcription, local-first tooling, and AI-assisted software development. The projects were not a product line, but a deliberate study of how these systems work, where they break, and what they need to be trustworthy. That period became the foundation for WIP Computer."
      },
      {
        period: "2021 — 2023",
        title: "Ledger",
        body: "As VP of NFT Products & Services at Ledger, Parker led the company's genesis NFT strategy and product roadmap. Parker directed all aspects of the platform's development, from creative direction and industrial design to marketing content creation and brand storytelling. Under his leadership, Ledger Market collaborated with RTFKT/Nike, Gucci, and Tag Heuer. The Bonjour Lab \"CARVED CURRENCIES\" project earned recognition at the 2022 European Design Awards."
      },
      {
        period: "2014 — 2021",
        title: "Apple Music",
        body: "Parker spent seven years at Apple, where he helped launch Apple Music and Beats 1 while leading Dance & Electronic Artist Relations. He spearheaded the development and launch of Apple Music's DJ Mix platform, creating industry-first technological solutions that allowed for identification and direct payment to rights holders within DJ Mixes. He co-created a fund sponsored by Apple to compensate DJs, clubs, festivals, promoters, curators, and independent compilation labels when their DJ Mixes are streamed. In its first year, the platform generated over 200 million streams across 700+ DJ Mixes. In 2019, Marshmello\u2019s *Fortnite Extended Set (DJ Mix)* went to No. 1 on Billboard\u2019s Top Dance/Electronic Albums chart. It won Top Dance/Electronic Album at the 2020 Billboard Music Awards."
      },
      {
        period: "2010 — 2014",
        title: "Beats Music & Topspin Media",
        body: "Director of Artist Integrations at Beats Music, overseeing the design, development, and release of a pioneering integrated fan-club ticketing app within the service. Previously, as VP of Creative Services and Product Integrations at Topspin Media, he led the integration of Topspin into Beats Music and Spotify, enabling groundbreaking merchandise sales within a DSP: the first such integration in the streaming music industry."
      },
      {
        // Roles as Parker's resumes state them (March 2025, Earlier Career); dates left off each line for now.
        period: "1999 — 2010",
        title: "Earlier Work",
        lines: [
          { company: "We Are Everywhere", role: "Founder & Managing Director" },
          { company: "Buzznet", role: "Product Design Manager" },
          { company: "Feral House", role: "Art Director, Interactive & Print, Developer (aka Yeti)" },
          { company: "Howard Raucous", role: "Art Director, Interactive & Print" },
          { company: "HWY 1 of DMB&B", role: "Art Director, Interactive & Print" }
        ]
      },
      {
        period: "1993 — Present",
        title: "Creative Practice",
        body: "A lifelong creative practice spanning music production, performance, composition, and visual arts. He played bass in Muso, which became Les Blanks (2005–2016), and releases music under his own name. Ongoing artistic work across multiple disciplines provides authentic creator perspectives that directly inform product innovation."
      }
    ],
    // Photos of Parker through the years, in Parker's order. Each: title, then details (detail, year, place, credit, note) on their own lines in the viewer.
    years: {
      title: "Through the years",
      label: true,   // every photo here takes the museum-label caption
      photos: [
        { title: "Dazed and Confused", place: "Austin, Texas, USA", format: "35mm film still", credit: "Lee Daniel", label: true, pictured: "Parker Todd Brooks and Rory Cochrane (L-R).", year: "1992", note: "I was unfortunately very nervous here. This was my first time on a set, and I had lines.", src: "media/images/film/dazed-still.jpg", thumb: "media/images/film/thumbs/dazed-still.jpg", width: 918, height: 532, alt: "Film still from Dazed and Confused, in the shop class" },
        { title: "Dazed and Confused", titleAfter: " Paint by Numbers", place: "New York, New York, USA", format: "Acrylic on canvas", artist: "Unidentified artist", labelYear: "Year Unknown", year: "2025", credit: "Photo by Nicole St. Jean", note: "Painting hanging in an unidentified hotel. Photo of art by Nicole St. Jean.", src: "media/images/dazed-painting.jpg", thumb: "media/images/thumbs/dazed-painting.jpg", width: 1271, height: 1480, alt: "A painting of the Dazed and Confused shop class scene, two long-haired students on the floor with a wooden bong, hanging on a white wall" },
        { title: "Dazed and Confused", place: "Austin, Texas, USA", format: "Film still", credit: "Photo by Joe Vasquez", desc: "BTS cast portrait.", pictured: "(L-R) Milla Jovovich, Parker Todd Brooks (on roof), Sean Andrews, Rory Cochrane.", year: "1992", src: "media/images/film/dazed-cast.jpg", thumb: "media/images/film/thumbs/dazed-cast.jpg", width: 554, height: 554, alt: "Behind the scenes cast portrait from Dazed and Confused" },
        { title: "Dazed and Confused", place: "Austin, Texas, USA", format: "Screenprint, edition of 500, 22½ × 35 in", titleAfter: " World premiere poster", credit: "Frank Kozik", year: "1993",
          note: "Director Richard Linklater originally asked Kozik to design a wrap-party crew t-shirt featuring high school yearbook photos in the background. Linklater liked the design so much that he had Kozik turn it into a silkscreen poster for the premiere, swapping out the yearbook photos for pictures of the cast. You can read more about his poster legacy in this Austin Chronicle tribute.", noteLink: { text: "Austin Chronicle tribute", href: "https://www.austinchronicle.com/arts/frank-kozik-1962-2023-the-man-behind-a-poster-revolution-12834479/" }, src: "media/images/film/dazed-premiere-poster.jpg", thumb: "media/images/film/thumbs/dazed-premiere-poster.jpg", width: 812, height: 1206, alt: "The Dazed and Confused world premiere poster, The Paramount Theatre, Austin" },
        { title: "Colors", place: "Austin, Texas, USA", format: "Gelatin silver print", desc: "Gift from the artist.", year: "1994", credit: "Photo by Josh Caldwell", src: "media/images/parker-lowrider-1994.jpg", thumb: "media/images/thumbs/parker-lowrider-1994.jpg", width: 1536, height: 2048, alt: "Parker Todd Brooks as a teenager, hair in a ponytail, leaning over the tall handlebars of a chrome bicycle with whitewall tyres, in front of a Chevrolet Corvair 95 pickup" },
        { title: "Fluoride and me.", place: "San Francisco, California, USA", format: "Gelatin silver print", desc: "Gift from the artist.", year: "1999", credit: "Photo by Josh Caldwell", src: "media/images/parker-fluoride-1999.jpg", thumb: "media/images/thumbs/parker-fluoride-1999.jpg", width: 612, height: 458, alt: "Parker Todd Brooks, shirtless, brushing his teeth in a bathroom mirror, San Francisco, 1999" },
        { title: "Broken Chances (feat. Tiffani Anne Williams)", place: "San Francisco, California, USA", format: "Gelatin silver print, 35mm", desc: "Single cover.", year: "2003", credit: "Photo by Parker Todd Brooks", src: "media/images/broken-chances.webp", thumb: "media/images/design/broken-chances-cover-600.jpg", width: 1000, height: 1000, alt: "Two long shadows on a street, Parker Todd Brooks and Tiffani Anne Williams" },
        { title: "Parker Todd Brooks", place: "Los Angeles, California, USA", format: "Gelatin silver print, 35mm", desc: "Gift from the artist.", year: "2004", credit: "Photo by Josh Caldwell", src: "media/images/profile-photo-josh-caldwell.jpg", thumb: "media/images/thumbs/profile-photo-josh-caldwell.jpg", width: 1600, height: 1028, alt: "Parker Todd Brooks in wraparound sunglasses, black and white" },
        { title: "Self-portrait", place: "Los Angeles, California, USA", venue: "At Coco Conn's house in Hollywood", format: "Digital still", year: "2004", src: "media/images/parker-violet.jpg", thumb: "media/images/thumbs/parker-violet.jpg", width: 640, height: 480, alt: "Parker Todd Brooks, long hair and a mustache, washed in violet light" },
        { title: "Muso – Transmute", artist: "Parker Todd Brooks", place: "Los Angeles, California, USA", format: "Digital art", desc: "Art direction, original cover art, design. CD package.", year: "2006", src: "media/images/design/muso-transmute-cover.jpg", thumb: "media/images/design/thumbs/muso-transmute-cover.jpg", width: 1483, height: 1414, alt: "Muso in an ornate gold frame, the Transmute cover" },
        { title: "Muso – Transmute", place: "Los Angeles, California, USA", desc: "Band photo.", year: "2006", credit: "Photographer unknown", src: "media/images/muso-transmute-band-2006.jpg", thumb: "media/images/thumbs/muso-transmute-band-2006.jpg", width: 3088, height: 2048, alt: "Muso, three men standing in a rocky creek bed among tall trees, 2006" },
        { title: "Muso at SXSW", place: "Austin, Texas, USA", venue: "6th and San Jacinto", desc: "With Brian Soika and a flaming toy drum kit.", note: "With Wayne Coyne of The Flaming Lips, shooting for The Tonight Show with Jay Leno.", year: "2007", credit: "Photo by the Associated Press", src: "media/images/muso-sxsw-2007.jpg", thumb: "media/images/thumbs/muso-sxsw-2007.jpg", width: 1500, height: 1165, alt: "Parker Todd Brooks plays guitar on an Austin street corner while Brian Soika drums on a toy kit with its bass drum on fire, a crowd watching" },
        { title: "On bass", place: "Los Angeles, California, USA", format: "Digital still", year: "2008", credit: "Photo by Josh Caldwell", src: "media/images/parker-bass-2008.jpg", thumb: "media/images/thumbs/parker-bass-2008.jpg", width: 1704, height: 2272, alt: "Parker Todd Brooks shirtless and laughing, playing a sunburst bass on a small stage, a Tama drum kit and string lights behind him" },
        { title: "Self-portrait", place: "San Francisco, California, USA", venue: "Embarcadero", format: "Digital still", year: "2010", src: "media/images/parker-selfie-glasses.jpg", thumb: "media/images/thumbs/parker-selfie-glasses.jpg", width: 1910, height: 2557, alt: "Parker Todd Brooks at night in aviator glasses, long hair and beard, black and white" },
        { title: "Self-portrait", place: "Los Angeles, California, USA", format: "Digital still", year: "2011", note: "One of my first Instagram posts, a year before Facebook bought Instagram.", src: "media/images/photography/2011-04-12-1.jpg", thumb: "media/images/photography/thumbs/2011-04-12-1.jpg", width: 612, height: 612, alt: "Parker Todd Brooks, long hair and beard, self-portrait" },
        { title: "Am not:", place: "Los Angeles, California, USA", year: "2011", credit: "Photo by Josh Caldwell", desc: "Shirt by Josh Caldwell.", note: "Just outside our rehearsal space in Glassell Park.", src: "media/images/parker-not-impressed-2011.jpg", thumb: "media/images/thumbs/parker-not-impressed-2011.jpg", width: 612, height: 612, alt: "Parker Todd Brooks in aviator sunglasses holding up a black T-shirt that reads Parker's Not Impressed" },
        { title: "Parker Todd Brooks", place: "Austin, Texas, USA", year: "2011", credit: "Photo by Bess Simmons", src: "media/images/parker-bess-2011.jpg", thumb: "media/images/thumbs/parker-bess-2011.jpg", width: 612, height: 612, alt: "Parker Todd Brooks sitting on wooden steps, long hair and beard, black and white" },
        { title: "Les Blanks", place: "Los Angeles, California, USA", desc: "Press photo with Josh Caldwell, Brian Soika, Keith Waggoner and Jonathan Hylander.", year: "2011", src: "media/images/parker-lesblanks-press-2011.jpg", thumb: "media/images/thumbs/parker-lesblanks-press-2011.jpg", width: 720, height: 628, alt: "Les Blanks, five men on a porch in the shade, Parker Todd Brooks among them" },
        { title: "Les Blanks", place: "Los Angeles, California, USA", format: "Digital still", desc: "Band photo at Clifton's.", credit: "Photographer unknown", year: "2011", src: "media/images/les-blanks-band-photo.jpg", thumb: "media/images/thumbs/les-blanks-band-photo.jpg", width: 1750, height: 1166, alt: "Les Blanks, three of them seated at a wooden table in front of a forest photo mural" },
        { title: "Me and the man himself", place: "Austin, Texas, USA", format: "Digital still", desc: "With Jason Herskowitz.", year: "2012", src: "media/images/parker-man-himself-2012.jpg", thumb: "media/images/thumbs/parker-man-himself-2012.jpg", width: 612, height: 612, alt: "Parker Todd Brooks in tinted aviators with Jason Herskowitz, both wearing lanyards, on a rooftop in Austin" },
        { title: "Self-portrait", place: "Los Angeles, California, USA", venue: "At home", format: "Digital still", year: "2012", src: "media/images/parker-selfie-winnemucca-2012.jpg", thumb: "media/images/thumbs/parker-selfie-winnemucca-2012.jpg", width: 491, height: 491, alt: "Parker Todd Brooks in a Winnemucca, Nevada trucker hat and aviator glasses, full beard" },
        { title: "Contact sheet", place: "Los Angeles, California, USA", format: "Ilford HP5 Plus film", year: "2012", credit: "Photographer unknown", src: "media/images/parker-contact-sheet-2012.jpg", thumb: "media/images/thumbs/parker-contact-sheet-2012.jpg", width: 940, height: 466, alt: "Two frames from a contact sheet on Ilford HP5 Plus film: Parker Todd Brooks with long hair and a full beard, facing the camera and in profile, in front of a painted drive-in mural" },
        { title: "Self-portrait", place: "Nashville, Tennessee, USA", format: "Digital still", year: "2012", src: "media/images/parker-selfie-nashville-2012.jpg", thumb: "media/images/thumbs/parker-selfie-nashville-2012.jpg", width: 960, height: 1280, alt: "Parker Todd Brooks, long hair and glasses, in a late-night selfie with a bearded friend in tinted glasses, under Christmas lights in a bar" },
        { title: "Madden says hi!", place: "Los Angeles, California, USA", format: "Digital still", year: "2013", credit: "Photo by Josh Caldwell", src: "media/images/parker-madden-2013.jpg", thumb: "media/images/thumbs/parker-madden-2013.jpg", width: 612, height: 612, alt: "Parker Todd Brooks playing a white bass in a rehearsal room lined with foam" },
        { title: "@timmytheterror in the house.", place: "Austin, Texas, USA", format: "Digital still", desc: "With Tim Anderson.", year: "2013", credit: "Photographer unknown", src: "media/images/parker-tim-anderson-2013.jpg", thumb: "media/images/thumbs/parker-tim-anderson-2013.jpg", width: 612, height: 612, alt: "Parker Todd Brooks with Tim Anderson in front of a hand-drawn mural" },
        { title: "This happened.", artist: "Parker Todd Brooks", place: "Austin, Texas, USA", format: "Digital still", desc: "Self-portrait. With Jon Sidel.", year: "2013", src: "media/images/parker-jon-sidel-2013.jpg", thumb: "media/images/thumbs/parker-jon-sidel-2013.jpg", width: 612, height: 612, alt: "Parker Todd Brooks with Jon Sidel at night, both in glasses" },
        { title: "Austin.", artist: "Parker Todd Brooks", place: "Austin, Texas, USA", format: "Digital still", desc: "Self-portrait. With Jonathan Elbom.", year: "2013", src: "media/images/parker-jonathan-elbom-2013.jpg", thumb: "media/images/thumbs/parker-jonathan-elbom-2013.jpg", width: 612, height: 612, alt: "Parker Todd Brooks with Jonathan Elbom at night" },
        { title: "Comment faire des Plastiscines", artist: "Victor Picon", format: "Music video still", note: "Video directed by Mark Maggiori.", year: "2013", src: "media/images/film/comment-faire-1.jpg", thumb: "media/images/film/thumbs/comment-faire-1.jpg", width: 1854, height: 1040, alt: "Parker Todd Brooks in a pale suit with binoculars beside a cream car on a hillside street, from the Plastiscines video" },
        { title: "Comment faire des Plastiscines", artist: "Victor Picon", format: "Music video still", note: "Video directed by Mark Maggiori.", year: "2013", src: "media/images/film/comment-faire-2.jpg", thumb: "media/images/film/thumbs/comment-faire-2.jpg", width: 1854, height: 1040, alt: "Parker Todd Brooks on the phone, leaning on a blue convertible, from the Plastiscines video" },
        { title: "Alternative Apparel", place: "Los Angeles, California, USA", year: "2014", credit: "Photo by Tiffani Anne Williams", src: "media/images/parker-alternative-apparel-2014.jpg", thumb: "media/images/thumbs/parker-alternative-apparel-2014.jpg", width: 640, height: 640, alt: "Parker Todd Brooks in a yellow Alternative Apparel tee and a dark blazer, arms out" },
        { title: "🅱 for Boomcat.", place: "Culver City, California, USA", year: "2014", credit: "Photographer unknown", src: "media/images/parker-boomcat-2014.jpg", thumb: "media/images/thumbs/parker-boomcat-2014.jpg", width: 640, height: 640, alt: "Parker Todd Brooks in red Beats headphones and a black blazer, arms crossed" },
        { title: "Hi, how are you?", year: "2015", credit: "Photo by Gabe", note: "This was the go-to image making DJ Mixes.", src: "media/images/parker-hi-how-are-you-2015.jpg", thumb: "media/images/thumbs/parker-hi-how-are-you-2015.jpg", width: 640, height: 640, alt: "Parker Todd Brooks in a white shirt and tie at a desk, holding a wooden Make it Happen sign with the rainbow Apple logo" },
        { title: "Recording an album that never came out.", year: "2015", credit: "Photo by Josh Caldwell", src: "media/images/parker-recording-2015.jpg", thumb: "media/images/thumbs/parker-recording-2015.jpg", width: 640, height: 640, alt: "Parker Todd Brooks asleep on a bed beside two guitars and headphones, black and white" },
        { title: "Dream.", place: "Cupertino, California, USA", year: "2015", src: "media/images/parker-dream-2015.jpg", thumb: "media/images/thumbs/parker-dream-2015.jpg", width: 640, height: 640, alt: "Parker Todd Brooks in a Cupertino cap and sunglasses, washed out by sunlight" },
        { title: "Self-portrait", place: "Los Angeles, California, USA", src: "media/images/parker-self-portrait-la.jpg", thumb: "media/images/thumbs/parker-self-portrait-la.jpg", width: 2576, height: 1932, alt: "Parker Todd Brooks with a long beard and a red bandana, holding a vintage sunburst acoustic guitar" },
        { title: "Bernhard Willhelm SS15", place: "Santa Clarita, California, USA", venue: "CalArts", year: "2015", credit: "Photo by Josh Paul Thomas", src: "media/images/fashion/bw-ss15-josh-08.jpg", thumb: "media/images/fashion/thumbs/bw-ss15-josh-08.jpg", width: 1000, height: 1500, alt: "Parker Todd Brooks coming up out of a pool, hair flying, Bernhard Willhelm SS15" },
        { title: "Bernhard Willhelm SS15", place: "Santa Clarita, California, USA", venue: "CalArts", year: "2015", credit: "Photo by Josh Paul Thomas", src: "media/images/fashion/bw-ss15-josh-17.jpg", thumb: "media/images/fashion/thumbs/bw-ss15-josh-17.jpg", width: 1500, height: 1000, alt: "Parker Todd Brooks lying on a float in a pool, Bernhard Willhelm SS15" },
        { title: "Bernhard Willhelm SS15", place: "Santa Clarita, California, USA", venue: "CalArts", year: "2015", credit: "Photo by Josh Paul Thomas", src: "media/images/fashion/bw-ss15-josh-39.jpg", thumb: "media/images/fashion/thumbs/bw-ss15-josh-39.jpg", width: 1000, height: 1500, alt: "Parker Todd Brooks framed by a round pool float, Bernhard Willhelm SS15" },
        { title: "Bernhard Willhelm SS15", place: "Santa Clarita, California, USA", venue: "CalArts", year: "2015", credit: "Photo by Barnett Cohen", src: "media/images/fashion/bw-ss15-kaucyila-04.jpg", thumb: "media/images/fashion/thumbs/bw-ss15-kaucyila-04.jpg", width: 1800, height: 1200, alt: "Group shot in Bernhard Willhelm SS15, draped in colored cloth" },
        { title: "Bernhard Willhelm SS15", place: "Santa Clarita, California, USA", venue: "CalArts", year: "2015", credit: "Photo by Barnett Cohen", src: "media/images/fashion/bw-ss15-kaucyila-03.jpg", thumb: "media/images/fashion/thumbs/bw-ss15-kaucyila-03.jpg", width: 1800, height: 1200, alt: "Three figures on a gold plinth behind the word PRICE, Bernhard Willhelm SS15" },
        { title: "Bernhard Willhelm SS15", place: "Santa Clarita, California, USA", venue: "CalArts", year: "2015", credit: "Photo by Barnett Cohen", src: "media/images/fashion/bw-ss15-kaucyila-05-1.jpg", thumb: "media/images/fashion/thumbs/bw-ss15-kaucyila-05-1.jpg", width: 1800, height: 2700, alt: "Three figures on a gold plinth, PITY PRICE, Bernhard Willhelm SS15" },
        { title: "Gang of Two.", place: "Los Angeles, California, USA", venue: "Venice", desc: "With Dave Allen of Gang of Four.", year: "2015", credit: "Photo by Rick Boston", src: "media/images/parker-gang-of-two-2015.jpg", thumb: "media/images/thumbs/parker-gang-of-two-2015.jpg", width: 1200, height: 1197, alt: "Parker Todd Brooks with Dave Allen of Gang of Four, black and white, Venice, 2015" },
        { title: "Begin", place: "United Kingdom", desc: "Purity Ring video shoot.", year: "2015", credit: "Photo by Scott Witt", src: "media/images/parker-begin-2015.jpg", thumb: "media/images/thumbs/parker-begin-2015.jpg", width: 1186, height: 790, alt: "Parker Todd Brooks laughing in an orchard on a Purity Ring video shoot in the UK, a branch and a shovel across his shoulders, black and white" },
        { title: "Game time.", place: "Cupertino, California, USA", year: "2015", note: "This was some sort of Apple field trip. I was not impressed.", src: "media/images/parker-game-time-2015.jpg", thumb: "media/images/thumbs/parker-game-time-2015.jpg", width: 750, height: 750, alt: "Parker Todd Brooks in a fur hat and sunglasses, seen from below, black and white" },
        { title: "In John Strohm’s office", place: "Nashville, Tennessee, USA", year: "2015", credit: "Photo by John Strohm", src: "media/images/parker-john-strohm-office-2015.jpg", thumb: "media/images/thumbs/parker-john-strohm-office-2015.jpg", width: 736, height: 736, alt: "Parker Todd Brooks playing an acoustic guitar under a Sturgill Simpson poster, black and white" },
        { title: "Oh you know, space.", place: "Los Angeles, California, USA", venue: "The 14th Factory", year: "2017", credit: "Photo by Brad Barrish", src: "media/images/parker-14th-factory-2017.jpg", thumb: "media/images/thumbs/parker-14th-factory-2017.jpg", width: 1074, height: 1184, alt: "Parker Todd Brooks laughing in a white paneled room, black and white" },
        { title: "PTB", format: "T-shirt", year: "2017", credit: "Design by Josh Caldwell", src: "media/images/ptb-shirt-2017.jpg", thumb: "media/images/thumbs/ptb-shirt-2017.jpg", width: 1186, height: 1040, alt: "A T-shirt printed all over with Parker Todd Brooks's face, titled PTB, design by Josh Caldwell" },
        { title: "Parker & Vivian post Tomorrowland", place: "Amsterdam, Netherlands", format: "Digital still", year: "2017", credit: "Photo by Dennis Branko", pictured: "Parker Todd Brooks and Vivian Donders (L-R).", src: "media/images/parker-amsterdam-2017.jpg", thumb: "media/images/thumbs/parker-amsterdam-2017.jpg", width: 1600, height: 1065, alt: "Parker Todd Brooks in a speckled hoodie and glasses standing beside Vivian Donders at night on a wet Amsterdam street, black and white" },
        { title: "Daily Paper", place: "Amsterdam, Netherlands", format: "Digital still", year: "2017", credit: "Photo by Hussein Suleiman", pictured: "Parker Todd Brooks, Zhu Yihan (Chace), Vivian Donders, and Abderrahmane Trabsini (L-R).", src: "media/images/parker-daily-paper-amsterdam-2017.jpg", thumb: "media/images/thumbs/parker-daily-paper-amsterdam-2017.jpg", width: 1010, height: 1796, alt: "Parker Todd Brooks, Zhu Yihan (Chace), Vivian Donders, and Abderrahmane Trabsini standing outside the Daily Paper store in Amsterdam" },
        { title: "EDM friends", place: "Amsterdam, Netherlands", format: "Digital still", year: "2017", credit: "Photographer unknown", pictured: "Vivian Donders, Parker Todd Brooks, and Sahar Driessen (L-R).", src: "media/images/parker-edm-friends-2017.jpg", thumb: "media/images/thumbs/parker-edm-friends-2017.jpg", width: 806, height: 500, alt: "Vivian Donders, Parker Todd Brooks, and Sahar Driessen at a Barong Family event in Amsterdam" },
        { title: "Up next.", place: "Los Angeles, California, USA", venue: "Fairfax District", year: "2017", credit: "Photo by Tyler Steele", src: "media/images/parker-up-next-2017.jpg", thumb: "media/images/thumbs/parker-up-next-2017.jpg", width: 1186, height: 1481, alt: "Parker Todd Brooks laughing with a friend in a dark room, black and white" },
        { title: "Legend", place: "Miami Beach, Florida, USA", year: "2018", credit: "Posted by Mike Cervello", src: "media/images/parker-legend-miami-2018.jpg", thumb: "media/images/thumbs/parker-legend-miami-2018.jpg", width: 1080, height: 1350, alt: "Parker Todd Brooks in sunglasses and a white shirt with Mike Cervello in Miami Beach" },
        { title: "LA meetings.", place: "Los Angeles, California, USA", venue: "Apple Music", year: "2018", credit: "Posted by RTFX Management", src: "media/images/parker-la-meetings-2018.jpg", thumb: "media/images/thumbs/parker-la-meetings-2018.jpg", width: 1080, height: 1080, alt: "Parker Todd Brooks on a sofa at Apple Music in Los Angeles, a laptop open beside him" },
        { title: "A little dinner party", place: "Berlin, Germany", venue: "Der Goldene Hahn", year: "2018", credit: "Posted by @yourstilllife", note: "My birthday in Berlin.", src: "media/images/parker-birthday-berlin-2018.jpg", thumb: "media/images/thumbs/parker-birthday-berlin-2018.jpg", width: 1080, height: 1080, alt: "Parker Todd Brooks with friends at a dinner party in Berlin" },
        { title: "Self-portrait", desc: "With Arjan.", src: "media/images/parker-selfie-marshmello.jpg", thumb: "media/images/thumbs/parker-selfie-marshmello.jpg", width: 1932, height: 2576, alt: "Parker Todd Brooks, long hair and beard, in a selfie beside Arjan in a Marshmello helmet and a red suit" },
        { title: "Outtakes with this Muppet", year: "2020", credit: "Photo by Tiffani Anne Williams", src: "media/images/parker-outtakes-2020.jpg", thumb: "media/images/thumbs/parker-outtakes-2020.jpg", width: 1440, height: 1440, alt: "Parker Todd Brooks in tinted sunglasses, long hair and beard, a close-up outtake" },
        { title: "Dr\u00fckenfit", year: "2025", labelYear: "March 26, 2025", credit: "ChatGPT", src: "media/images/parker-texas-speed-metal-2025.webp", thumb: "media/images/thumbs/parker-texas-speed-metal-2025.jpg", width: 1024, height: 1024, alt: "Texas Speed Metal: a long-haired, mustached face in purple light, the words across the top" },
        { title: "Parker Todd Brooks", credit: "Photo by Tiffani Anne Williams", src: "media/images/profile-photo-2.jpg", thumb: "media/images/thumbs/profile-photo-2.jpg", width: 2000, height: 1333, alt: "Parker Todd Brooks, bearded, black and white" },
      ]
    },
    philosophy: {
      title: "Core Philosophy",
      body: "Parker believes in technology that empowers people to do their best work. His work emphasizes that digital products should enhance human creativity and preserve user autonomy. He advocates for transparent systems where people maintain true ownership of their data with open access and interoperability. Content should not be locked into proprietary ecosystems, but remain accessible through common, open methods regardless of platform."
    }
  },

  // Terms of Service (#terms) and Privacy Policy (#privacy): copied word for word from wip.computer's
  // (each one's source URL is in it), with only the company name, the site, the dates and two links changed.
  // Body text is Markdown-ish: [text](url) for links, `code` for code. A body item { ul: [...] } is a list.
  legal: {
    "terms": {
      "title": "Website Terms of Use",
      "subtitle": "Parker Todd Brooks websites and internet services",
      "updated": "Last updated: December 26, 2026",
      "source": "https://wip.computer/legal/internet-services/terms/site.html",
      "sections": [
        {
          "h": "Agreement To Terms",
          "body": [
            "These Website Terms of Use apply to parkertoddbrooks.com and the public websites, documentation, install instructions, agent-readable pages, hosted account surfaces, registries, relay and sync endpoints, marketplace-related pages, and other internet services provided by Parker Todd Brooks (\"we\", \"us\", or \"our\"). By using the site or internet services, you agree to these terms. If you do not agree, do not use them.",
            "Additional terms may apply to specific products or services. For Kaleidoscope, see the [Kaleidoscope Terms](https://wip.computer/legal/internet-services/kaleidoscope/). If product-specific terms conflict with these Website Terms, the product-specific terms control for that product."
          ]
        },
        {
          "h": "Definitions",
          "body": [
            "\"Services\" means Parker Todd Brooks websites, hosted internet services, account surfaces, relay and sync services, registries, marketplace-related services, APIs, documentation, agent-readable pages, and product surfaces that link to these terms.",
            "\"Software\" means Parker Todd Brooks local software, installers, CLIs, agents, extensions, hooks, MCP servers, libraries, scripts, and other code. Software may be governed by separate open-source or commercial licenses found in each project’s repository.",
            "\"Agents\" means AI systems, automated tools, assistants, models, runtimes, or delegated processes that you connect to, authorize, configure, or operate through Parker Todd Brooks products.",
            "\"Extensions\" means skills, plugins, MCP servers, hooks, packages, connectors, and other add-ons used with local runtimes or hosted services.",
            "\"Registries\" means catalogs, install documents, package listings, agent-readable manifests, source indexes, marketplace listings, or similar distribution and discovery surfaces.",
            "\"Third-Party Providers\" means external AI providers, model providers, MCP servers, APIs, payment processors, wallet providers, package registries, hosting providers, identity providers, app stores, developer tools, and other external services.",
            "\"User Content\" means prompts, instructions, messages, files, media, credentials, tool inputs, agent configuration, memories, context, and other content you provide, authorize, upload, or route through a Service.",
            "\"Generated Content\" means images, text, code, actions, plans, summaries, tool outputs, agent responses, or other output generated by AI systems, agents, tools, or services.",
            "\"Local Runtime\" means software, agents, credentials, memories, tools, extensions, logs, and generated output running or stored on your device or infrastructure.",
            "\"Hosted Services\" means Parker Todd Brooks-operated services that run on Parker Todd Brooks infrastructure or infrastructure providers we use.",
            "\"Payment Services\" means Agent Pay, wallet, credit, spend authorization, checkout, payment link, transaction, and payment-provider features.",
            "\"Marketplace\" means any current or future Parker Todd Brooks surface for discovering, installing, listing, buying, selling, authorizing, or distributing agents, extensions, tools, skills, services, or content."
          ]
        },
        {
          "h": "What Parker Todd Brooks Provides",
          "body": [
            "Parker Todd Brooks builds a distributed operating environment for AI systems. The product family includes internet services, local software, hosted account services, Kaleidoscope, LDM OS, Memory Crystal, Bridge, Agent Pay, install and inspection surfaces, agent-readable documentation, and related tooling.",
            "Some features run locally. Some features run through Hosted Services. Some features coordinate Third-Party Providers. Parker Todd Brooks may route, coordinate, authorize, log, display, or store actions without being the model provider, payment provider, package registry, MCP server, or tool provider for every action.",
            "The Services are active software and may be alpha, experimental, private, changing, unavailable, rate-limited, renamed, or discontinued."
          ]
        },
        {
          "h": "Using The Services",
          "body": [
            "You may use the Services to learn about Parker Todd Brooks, inspect product information, follow install instructions, read agent-facing documentation, use public links, authorize supported agents, and use features we make available to you.",
            "You may not misuse the Services. This includes attempting unauthorized access, interfering with infrastructure, scraping in a way that burdens the service, impersonating another person or system, bypassing security controls, abusing rate limits, attacking third-party systems, exfiltrating data, violating law, or using the Services to harm others."
          ]
        },
        {
          "h": "Accounts, Credentials, And Security",
          "body": [
            "Some Services use passkeys, WebAuthn, device authorization, API keys, scoped tokens, local credentials, wallet approvals, or other account controls. You are responsible for keeping your devices, local runtimes, agents, extensions, credentials, passkeys, wallets, and tokens secure.",
            "You are responsible for activity authorized through your credentials, devices, agents, policies, permissions, scoped tokens, spend limits, or other controls. Notify us if you believe your Parker Todd Brooks account, token, passkey, wallet approval, or hosted service access has been compromised."
          ]
        },
        {
          "h": "Agents, Tools, And Remote Execution",
          "body": [
            "Agents and AI systems may produce incorrect, unsafe, incomplete, destructive, infringing, biased, unexpected, or unsuitable output. You are responsible for reviewing important outputs, tool calls, code, files, payments, messages, deployments, remote execution, and system changes before authorizing or relying on them.",
            "You are responsible for agents, tools, extensions, permissions, secrets, credentials, repositories, runtimes, environments, spend controls, and Third-Party Providers you configure or authorize. Do not give an agent access to anything you are not prepared for it to use within the permissions you grant.",
            "Parker Todd Brooks may provide approval flows, passkeys, scoped tokens, prompts, policies, logs, warnings, or spend controls, but those controls do not eliminate your responsibility for actions you authorize."
          ]
        },
        {
          "h": "User Content And Generated Content",
          "body": [
            "You retain any rights you have in your User Content. You grant Parker Todd Brooks the rights needed to host, route, process, display, transmit, store, secure, debug, support, and operate the Services for that User Content.",
            "You also retain any rights you have in private Generated Content you create or authorize through the Services. Product-specific terms may set different rights for clearly labeled Kaleidoscope demo, gallery, onboarding demo, live image wall, or similar demo experiences. Parker Todd Brooks does not claim ownership of your private prompts, files, memories, agent content, or private generated outputs.",
            "Generated Content may be produced by Parker Todd Brooks systems, Third-Party Providers, local models, agents, extensions, or tools. Parker Todd Brooks does not guarantee Generated Content will be accurate, lawful, unique, non-infringing, safe, secure, or suitable for your purpose.",
            "You are responsible for your use of User Content and Generated Content, including whether you have rights to provide inputs, request outputs, publish outputs, execute code, or use generated materials in your intended context."
          ]
        },
        {
          "h": "Payments, Wallets, And Spend",
          "body": [
            "Today, Parker Todd Brooks Services may show wallet or credit balances and may request user approval before a feature spends credits or calls a paid third-party provider, such as xAI / Grok Imagine image generation in Kaleidoscope.",
            "As the product develops, Agent Pay and payment features may support payment providers, card checkout, one-time payment links, x402-style paths, platform payment flows, bring-your-own-wallet modes, or other payment infrastructure. Payment Services may not be live everywhere. Do not assume a balance is real money, redeemable value, or transferable value unless the product clearly says so and provides the applicable payment terms at the point of use.",
            "You are responsible for spend, purchases, wallet actions, payment approvals, and charges you authorize through passkeys, device approval, policies, spend limits, wallet settings, payment provider flows, or other controls."
          ]
        },
        {
          "h": "Third-Party Providers And Links",
          "body": [
            "The Services may link to or interoperate with GitHub, X, xAI, OpenAI, Anthropic, OpenRouter, 1Password, operating-system authenticators, package registries, app stores, MCP servers, model providers, payment providers, and other Third-Party Providers.",
            "Third-Party Providers are not controlled by Parker Todd Brooks and may have their own terms, privacy practices, fees, rate limits, model behavior, safety rules, outage patterns, and data practices. They may fail, change, suspend access, charge fees, return unsafe output, or behave outside Parker Todd Brooks's control."
          ]
        },
        {
          "h": "Feedback",
          "body": [
            "If you send us feedback, ideas, bug reports, suggestions, or other comments, you allow Parker Todd Brooks to use them without restriction or compensation. Do not send confidential information through public channels."
          ]
        },
        {
          "h": "Parker Todd Brooks Content And Software Licenses",
          "body": [
            "The Services and their text, design, code, images, examples, documentation, interface, names, marks, product descriptions, onboarding flows, scripts, prompts, Parker Todd Brooks-supplied assets, and other materials are owned by Parker Todd Brooks or its licensors unless otherwise stated.",
            "You may read, reference, and share public documentation for normal informational use. You may not copy, mirror, resell, or use Parker Todd Brooks content in a way that suggests endorsement, removes attribution, bypasses product controls, or misrepresents Parker Todd Brooks.",
            "The public GitHub repositories are where to find the license structure and full license terms for each open-source codebase, install document, package, script, and extension. Those repository licenses control your use of that Software or package. For an overview of how this site’s code, shared Dev Kit repositories, and creative works are licensed, see [License](#license) and [Credits](#credits).",
            "Other works on this site belong to their respective copyright holders."
          ]
        },
        {
          "h": "Disclaimers",
          "body": [
            "The Services, Software, User Content, Generated Content, local-runtime features, Hosted Services, Payment Services, registries, marketplace-related surfaces, third-party integrations, and documentation are provided \"as is\" and \"as available.\" Parker Todd Brooks does not promise that they will be uninterrupted, error-free, secure, current, accurate, compatible with every environment, or suitable for your use."
          ]
        },
        {
          "h": "Limitation Of Liability",
          "body": [
            "To the fullest extent permitted by law, Parker Todd Brooks will not be liable for indirect, incidental, special, consequential, exemplary, or punitive damages, or for lost profits, lost data, lost goodwill, service interruption, security incident, third-party provider behavior, generated output, payment issue, agent action, remote execution, or local-runtime change arising from or related to the Services.",
            "To the fullest extent permitted by law, Parker Todd Brooks's total liability for all claims arising from or related to the Services is limited to the greater of the amount you paid Parker Todd Brooks for the applicable Service in the 12 months before the claim or 100 US dollars."
          ]
        },
        {
          "h": "Indemnity",
          "body": [
            "You agree to defend and hold Parker Todd Brooks harmless from claims, damages, liabilities, costs, and expenses arising from your misuse of the Services, User Content, Generated Content, agents, extensions, credentials, tools, payment approvals, violation of these terms, violation of law, or violation of third-party rights."
          ]
        },
        {
          "h": "Additional Product Terms",
          "body": [
            "Some products have product-specific terms. Those terms apply in addition to these Website Terms.",
            "Kaleidoscope Terms: [wip.computer/legal/internet-services/kaleidoscope/](https://wip.computer/legal/internet-services/kaleidoscope/)"
          ]
        },
        {
          "h": "Governing Law And Venue",
          "body": [
            "These terms are governed by the laws of California and applicable United States law, without regard to conflict-of-law rules, unless local law requires otherwise. To the fullest extent permitted by law, the exclusive venue for disputes arising from or related to the Services or these terms will be the state or federal courts located in Los Angeles County, California."
          ]
        },
        {
          "h": "Changes To These Terms",
          "body": [
            "We may update these terms from time to time. The updated date will show when the terms last changed. Your continued use of the site after changes means you accept the updated terms."
          ]
        },
        {
          "h": "Contact",
          "body": [
            "Questions about these terms can be sent to [hello@wip.computer](mailto:hello@wip.computer)."
          ]
        }
      ]
    },
    "privacy": {
      "title": "Privacy Policy",
      "subtitle": "Parker Todd Brooks products, software, and hosted services",
      "updated": "Last updated: December 11, 2026",
      "source": "https://wip.computer/legal/privacy/",
      "sections": [
        {
          "body": [
            "Parker Todd Brooks (\"we\", \"us\", or \"our\") builds a distributed operating environment for AI systems. This includes public websites, hosted account services, local software, agent-readable instructions, registries, relay and sync services, Memory Crystal, Bridge, Agent Pay, Kaleidoscope, LDM OS, and other products that link to this policy.",
            "Different parts of the system process data in different places. Some features run locally on your device or in your own runtime. Some features use Parker Todd Brooks-operated hosted services. Some features call third-party providers when you connect them or ask for an action that depends on them."
          ]
        },
        {
          "h": "Information We Collect",
          "body": [
            {
              "ul": [
                "Account and identity data, such as handles, display labels, account identifiers, passkey credential IDs, public keys, device records, and scoped tokens.",
                "Authentication and authorization data, such as WebAuthn challenges, session state, device approval records, permission decisions, token metadata, and agent authorization history.",
                "User content, such as prompts, instructions, messages, selected files, uploaded media, images, agent requests, and other inputs you provide to a Parker Todd Brooks service.",
                "Generated content if a product stores, displays, relays, or returns it for you.",
                "Memory and context records when you use Memory Crystal or memory-related features. Depending on the product and settings, memory may be local-only, synchronized, encrypted, or connected to third-party tools you choose.",
                "Wallet, credit, payment, and spend-authorization metadata, such as displayed balances, authorization events, payment status, transaction identifiers, payment provider records, and abuse-prevention signals.",
                "Local runtime and extension metadata when needed to install, verify, update, or support software you choose to run.",
                "Operational data, such as IP address, user agent, timestamps, route identifiers, tenant identifiers, logs, rate-limit records, error reports, diagnostics, and security events."
              ]
            }
          ]
        },
        {
          "h": "Information We Do Not Collect Or Sell",
          "body": [
            {
              "ul": [
                "We do not sell personal data.",
                "We do not \"sell\" or \"share\" personal information as those terms are defined under California privacy law.",
                "We do not use advertising-network tracking.",
                "We do not receive Face ID, fingerprint, or other biometric data. Biometric approval happens on your device through the platform authenticator.",
                "We do not store passwords for Parker Todd Brooks passkey account surfaces.",
                "We do not receive passkey private keys from your device."
              ]
            }
          ]
        },
        {
          "h": "Local And On-Device Processing",
          "body": [
            "Many Parker Todd Brooks products are designed to operate primarily on-device or inside a local runtime you control. Data processed locally may not transit Parker Todd Brooks-operated infrastructure unless you enable or use a hosted account, synchronization, relay, payment, marketplace, registry, cloud, third-party integration, or support feature.",
            "Local software may store configuration, logs, tokens, memories, extension data, generated outputs, or runtime state on your device. You are responsible for the devices, local accounts, agents, extensions, and credentials you configure."
          ]
        },
        {
          "h": "Hosted Services, Relay, And Sync",
          "body": [
            "Hosted services may process data needed to authenticate accounts, issue scoped tokens, authorize agents, route requests, synchronize state, operate registries or marketplaces, show wallet or credit balances, prevent abuse, and provide support.",
            "Relay and sync features may process routing metadata, tenant identifiers, session identifiers, authorization headers, connection state, timestamps, rate-limit records, and logs. Where a relay feature supports end-to-end encryption today, such as supported Codex Remote Control daemon sessions, Parker Todd Brooks is designed to route encrypted payloads without reading the decrypted content. Operational metadata can still remain visible to run and protect the service.",
            "Some Parker Todd Brooks memory and sync features are designed or intended to use end-to-end encryption or device-bound keys. That design goal does not mean every current feature is end-to-end encrypted today. We will describe product-specific encryption behavior where it matters."
          ]
        },
        {
          "h": "Cookies And Local Storage",
          "body": [
            "This website does not set advertising or cross-site tracking cookies. It saves only simple interface preferences locally in your browser's `localStorage` (such as your photo viewer mode, Highlight to Share toggle, Lēsa & Bucky toggle, and audio player resume state) so your settings persist between visits. You can clear them anytime in your browser settings.",
            "Storage used by Work in Progress Computer Inc. products and services, including Kaleidoscope, Memory Crystal, and LDM OS, is governed by the [WIP Computer Privacy Policy](https://wip.computer/legal/privacy/)."
          ]
        },
        {
          "h": "Third-Party Services, Media, And Infrastructure",
          "body": [
            "This site connects to a small number of third-party services so media and typography work properly. When your browser loads resources from or connects to these providers, those requests are governed by each provider's own terms and privacy policy:",
            {
              "ul": [
                "Apple / Apple Music (MusicKit JS and iTunes previews): playing previews or signing in to Apple Music through the Aptik Music Player sends requests directly to Apple, governed by [Apple's Privacy Policy](https://www.apple.com/legal/privacy/).",
                "Google Fonts: loading web fonts from Google Fonts sends standard browser font requests to Google, governed by [Google's Privacy Policy](https://policies.google.com/privacy).",
                "Work in Progress Computer Inc. and Kaleidoscope: any WIP Computer software, plugins, or hosted services linked from or embedded on this site are governed by the [WIP Computer Privacy Policy](https://wip.computer/legal/privacy/).",
                "External links: links to GitHub, YouTube, X, Apple Music, Instagram, and other external sites are governed by each platform's own privacy practices."
              ]
            }
          ]
        },
        {
          "h": "Payment And Wallet Infrastructure",
          "body": [
            "Today, Kaleidoscope may show wallet or credit balances and may request user approval before calling xAI / Grok Imagine for image generation. Parker Todd Brooks may receive balance records, authorization records, request status, and abuse-prevention information needed to operate those features.",
            "As the product develops, Agent Pay and payment features may support payment providers, card checkout, one-time payment links, x402-style paths, platform payment flows, bring-your-own-wallet modes, or similar payment infrastructure. Those future payment paths may involve additional third-party providers and payment metadata if and when they are enabled. Do not assume a displayed balance is real money unless the product clearly says it is real money and presents the applicable payment terms at the point of use."
          ]
        },
        {
          "h": "How We Use Information",
          "body": [
            {
              "ul": [
                "Authenticate users, agents, devices, sessions, and scoped tokens.",
                "Operate Kaleidoscope, LDM OS, Memory Crystal, Bridge, Agent Pay, hosted relay and sync services, registries, marketplaces, and local-runtime support features.",
                "Route, display, store, synchronize, or return content and generated output at your request.",
                "Show balances, credits, authorization state, usage, and transaction history.",
                "Run requested AI generation, memory, agent, payment, install, registry, marketplace, relay, or developer workflows.",
                "Prevent abuse, fraud, unauthorized access, credential misuse, unsafe automation, and service disruption.",
                "Debug reliability issues, maintain security, provide support, and improve the services.",
                "Comply with legal obligations and enforce our terms."
              ]
            }
          ]
        },
        {
          "h": "Storage, Retention, And Deletion",
          "body": [
            "Storage and retention depend on the product, feature, settings, and record type. Local runtime data may remain on your device until you delete it or uninstall the software. Hosted account records, security logs, payment metadata, authorization records, and operational records may be retained as needed to provide the service, secure the platform, comply with law, resolve disputes, prevent abuse, and maintain business records.",
            "Memory features are designed to store and retrieve user-authorized context so your agents can maintain continuity. Depending on the product and settings, memory may be local-only, synchronized, encrypted, exported, deleted, or connected to third-party tools you choose."
          ]
        },
        {
          "h": "Business Transfers",
          "body": [
            "If Parker Todd Brooks is involved in a merger, acquisition, financing, reorganization, bankruptcy, or sale of assets, information may be transferred as part of that transaction, subject to this policy or another policy disclosed to you."
          ]
        },
        {
          "h": "Your Rights And Choices",
          "body": [
            "You may choose whether to use local software, hosted services, third-party integrations, relay, sync, payment, registry, marketplace, memory, and AI-provider features. Some features may not work without the data needed to operate them.",
            "Depending on your location, you may have rights to request access, correction, deletion, portability, restriction, or objection for personal information. To request deletion, export, review, or correction of personal information associated with your use of Parker Todd Brooks services, contact [hello@wip.computer](mailto:hello@wip.computer)."
          ]
        },
        {
          "h": "Children",
          "body": [
            "Parker Todd Brooks services are not directed to children under 13. If you believe a child has provided personal information to Parker Todd Brooks, contact [hello@wip.computer](mailto:hello@wip.computer)."
          ]
        },
        {
          "h": "Changes To This Policy",
          "body": [
            "We may update this policy as Parker Todd Brooks products change. The updated date shows when the policy last changed. Continued use of the services after changes means the updated policy applies."
          ]
        },
        {
          "h": "Contact",
          "body": [
            "Questions about this policy can be sent to [hello@wip.computer](mailto:hello@wip.computer)."
          ]
        }
      ]
    },
    "license": {
      "title": "License",
      "subtitle": "Site code, open-source repositories, and rights to Parker Todd Brooks’s work",
      "updated": "Last updated: December 26, 2026",
      "sections": [
        {
          "body": [
            "Different parts of parkertoddbrooks.com carry different licenses. The site’s code, design, and layout are open source under the MIT License; Parker Todd Brooks’s creative works remain copyrighted. The public GitHub repositories are where to find the license structure and full license file for each codebase."
          ]
        },
        {
          "h": "Where To Find Code Licenses",
          "body": [
            "Every code license lives in the public GitHub repository for the code in question, not as a separate copy on this site:",
            {
              "ul": [
                "Site code, design, and layout (`index.html`, `css/`, `js/`, and site scripts): MIT License, Copyright (c) 2026 WIP Computer, Inc., in [parkertoddbrooks/ptb-website (LICENSE)](https://github.com/parkertoddbrooks/ptb-website/blob/main/LICENSE).",
                "Shared WIP Computer Dev Kit components and reference scripts (Network Graph, Playlist Insights, Aptik Music Player, ∞ Infinite UI, Highlight to Share, Web MCP): MIT License, Copyright (c) 2026 WIP Computer, Inc., in [wipcomputer/wip-dev-kit (LICENSE)](https://github.com/wipcomputer/wip-dev-kit/blob/main/LICENSE).",
                "Other open-source projects linked on this site (such as Memory Crystal, CLVR, and WIP Computer tools): governed by the `LICENSE` file in each project’s own public GitHub repository.",
                "Third-party libraries, fonts, APIs, and trademarks used on this site: listed with their respective licenses and terms on [Credits](#credits)."
              ]
            }
          ]
        },
        {
          "h": "MIT License (Site Code)",
          "body": [
            "The website itself (its code, design, and layout: `index.html` and the files in `css/`, `js/`, and `scripts/`) is under the MIT License: take any piece, change it, and use it in your own work, subject to the notice below and the canonical `LICENSE` file in the repository.",
            "Copyright (c) 2026 WIP Computer, Inc.",
            "Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:",
            "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.",
            "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE."
          ]
        },
        {
          "h": "Creative Works (Not MIT)",
          "body": [
            "Parker Todd Brooks’s original creative work on this site (the artwork, imagery, photographs, writing, recordings, and music) is © Parker Todd Brooks, all rights reserved, unless a specific work explicitly states another license.",
            "Work by others (photographers, musicians, collaborators, and artists credited where it appears) belongs to its respective copyright holders."
          ]
        },
        {
          "h": "Third-Party Data And Media",
          "body": [
            "Track listings, catalog metadata, cover art, and 30-second audio previews in `data/` and the players come from Apple Music, Deezer, and MusicBrainz and remain under their respective terms. See [Credits](#credits) for full attribution and license links."
          ]
        },
        {
          "h": "Terms And Trademarks",
          "body": [
            "Names, logos, and brand marks remain the property of their respective owners and are not granted under the MIT License. For general website terms and privacy practices, see [Terms of Use](#terms) and [Privacy Policy](#privacy)."
          ]
        }
      ]
    }
  },

  // Credits (#credits): everything on the site that other people made, then what is the site's own.
  // Each item: { name, by, license, licenseHref, href, use }, or links: [{ label, href }] in place of href
  // when the link needs its own words (See it on this site, Setup guide, Source code). An item with check:
  // is not shown until someone confirms where it came from (the note says what's missing).
  // WIP Computer's tools come first. Every licence link goes to the LICENSE in the PUBLIC repo (the plain name,
  // never -private), the site's own included (parkertoddbrooks/ptb-website). Parker, 2026-12-07: "These licenses
  // should always link to the repo, please. The public repo." Until a public repo exists the link 404s.
  aiDisclosures: {
    playlists: [
      ['Give your AI the tracklists and a question. Try “Which songs turn up in both my DJ crates and my annual Replays?” The file includes the track order, artist credits, and counting rules.'],
      ['To save your own collection, give your AI your public Apple Music playlist links and the fetch script. Ask it to adapt the script to your list and save the result as JSON. ', { label: 'Fetch script', href: 'https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/reference/example-site/scripts/fetch-tracklists.mjs', external: true }, ' ', { sep: '·' }, ' ', { label: 'MIT license', href: 'https://github.com/wipcomputer/wip-dev-kit/blob/main/LICENSE', external: true }]
    ],
    'playlist-insights': [
      ['For a question about the figures on this page, start with the statistics file and its ', { code: 'rules' }, '. For a question about a particular song, credit, or sequence, use the tracklists. ', { label: 'Statistics', href: 'data/playlist-stats.json', external: true }, ' ', { sep: '·' }, ' ', { label: 'Tracklists', href: 'data/tracklists.json', external: true }],
      ['To build the same analysis for your own public playlists, adapt the fetch script to your playlist links, run the enrichment script to add Apple catalog details, then build the statistics. ', { label: '1. Fetch tracklists', href: 'https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/reference/example-site/scripts/fetch-tracklists.mjs', external: true }, ' ', { sep: '·' }, ' ', { label: '2. Enrich tracks', href: 'https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/reference/example-site/scripts/enrich-tracklists.mjs', external: true }, ' ', { sep: '·' }, ' ', { label: '3. Build statistics', href: 'https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/reference/example-site/scripts/build-playlist-stats.mjs', external: true }, ' ', { sep: '·' }, ' ', { label: 'MIT license', href: 'https://github.com/wipcomputer/wip-dev-kit/blob/main/LICENSE', external: true }]
    ],
    connections: [
      ['Ask it what two people or projects have in common, and have it cite the entries. Start with ', { code: 'graph.json' }, ' and its ', { code: 'howToRead' }, ': each edge names the entry that supports it (', { code: 'src.node' }, ') and, for the writing, the sentence (', { code: 'src.quote' }, '). The listening layer is separate, in ', { code: 'playlists.json' }, '. ', { label: 'Graph (JSON)', href: 'data/connections/claude-opus-5-5/graph.json', external: true }, ' ', { sep: '·' }, ' ', { label: 'Playlists layer (JSON)', href: 'data/connections/claude-opus-5-5/playlists.json', external: true }, ' ', { sep: '·' }, ' ', { label: 'From the writing (JSON)', href: 'data/connections/claude-opus-5-5/story-links.json', external: true }],
      ['To build one for your own site, adapt the build script to your data, MIT licensed. ', { label: 'Build script (JavaScript)', href: 'https://github.com/wipcomputer/wip-dev-kit/blob/main/network-graph/reference/example-site/scripts/build-graph-claude-opus-5-5.mjs', external: true }, ' ', { sep: '·' }, ' ', { label: 'MIT license', href: 'https://github.com/wipcomputer/wip-dev-kit/blob/main/LICENSE', external: true }]
    ]
  },

  credits: {
    intro: "Who made what on this site, where you’ll find their work, and what you can use on your own site.",
    groups: [
      { title: "From WIP Computer", items: [
        { name: "Network Graph, Questions and Playlist Insights", by: "WIP Computer, Inc.", license: "MIT", licenseHref: "https://github.com/wipcomputer/wip-dev-kit/blob/main/LICENSE", href: "https://github.com/wipcomputer/wip-dev-kit/tree/main/network-graph", use: "The Connections page and its build script; Questions, which asks about the gaps in the map and runs locally; and the playlist stats on Playlist Insights." },
        { name: "WIP Apple Kit", by: "WIP Computer, Inc.", license: "MIT", licenseHref: "https://github.com/wipcomputer/wip-dev-kit/blob/main/LICENSE", href: "https://github.com/wipcomputer/wip-dev-kit/tree/main/apple", use: "The Aptik Music Player: the track lists, the small player and the big one, and the Apple Music scripts behind them. Apple supplies the playback (MusicKit JS, below); WIP Computer built the player." },
        { name: "∞ Infinite UI and Highlight to Share", by: "WIP Computer, Inc.", license: "MIT", licenseHref: "https://github.com/wipcomputer/wip-dev-kit/blob/main/LICENSE", href: "https://github.com/wipcomputer/wip-dev-kit/tree/main/web", use: "The gallery and the way the pages move: swiping through the photos while a record plays. Highlight to Share turns a selection into a link to the place it came from (js/highlight-to-share.js)." },
        { name: "WIP Design System", by: "WIP Computer, Inc.", license: "MIT", use: "This site’s colors and typography are adapted from the WIP Design System." }
      ] },
      { title: "Software", items: [
        { name: "Lucide", by: "Lucide Contributors; parts from Feather by Cole Bemis (MIT)", license: "ISC", licenseHref: "https://lucide.dev/license", href: "https://lucide.dev", use: "The line icons: the arrows, the picture, grid and view icons, the sun and moon in the picture viewer, the globe beside a site in the footer. Drawn into the page as SVG." },
        { name: "MusicKit JS", by: "Apple Inc.", license: "Apple’s terms (Apple Developer Program License Agreement); not open source", licenseHref: "https://developer.apple.com/support/terms/", href: "https://developer.apple.com/musickit/", use: "Connect to Apple Music in the players, for full tracks. Loaded from Apple’s server (js-cdn.music.apple.com), and only once Apple Music sign-in is set up." },
        { name: "Gentle Waves", check: "js/waves.js says it was adapted to plain JavaScript from a React component pasted in during the design; who made the original, and its license, are not recorded. It came in with the first commit (f2538e6, 2026-11-28, the Direction D site rebuilt from Chrome’s cache of the Claude Design project) with the same header; a web search for its name and its comments (Dec 5) found no source.", use: "The moving lines behind the pages." }
      ] },
      { title: "Fonts", items: [
        { name: "Inter Tight", by: "Rasmus Andersson, The Inter Project Authors", license: "SIL Open Font License 1.1", licenseHref: "https://openfontlicense.org", href: "https://github.com/googlefonts/inter-gf-tight", use: "The body text." },
        { name: "Instrument Serif", by: "Rodrigo Fuenzalida and Jordan Egstad, The Instrument Serif Project Authors", license: "SIL Open Font License 1.1", licenseHref: "https://openfontlicense.org", href: "https://github.com/Instrument/instrument-serif", use: "The titles and headings." },
        { name: "JetBrains Mono", by: "Philipp Nurullin and Konstantin Bulenkov, JetBrains", license: "SIL Open Font License 1.1", licenseHref: "https://openfontlicense.org", href: "https://github.com/JetBrains/JetBrainsMono", use: "The labels, links, notes and the footer." },
        { name: "Google Fonts", by: "Google", license: "Google Fonts terms", licenseHref: "https://developers.google.com/fonts/terms", href: "https://fonts.google.com", use: "Serves the three fonts above to your browser." }
      ] },
      { title: "Data and Media", items: [
        { name: "Apple Music and the iTunes Search API", by: "Apple Inc.", license: "Apple’s terms", licenseHref: "https://performance-partners.apple.com/search-api", href: "https://performance-partners.apple.com/search-api", use: "Track lists, labels, genres and release dates, cover art, and the 30-second previews the players stream from Apple." },
        { name: "Deezer API", by: "Deezer", license: "Deezer’s API terms", licenseHref: "https://developers.deezer.com/termsofuse", href: "https://developers.deezer.com", use: "Each song’s ISRC and tempo, and each artist’s related artists, for Playlist Insights." },
        { name: "MusicBrainz", by: "MetaBrainz Foundation", license: "Core data CC0; the rest CC BY-NC-SA 3.0", licenseHref: "https://musicbrainz.org/doc/About/Data_License", href: "https://musicbrainz.org", use: "Where each artist is from, when they started, and their style tags, for Playlist Insights." }
      ] },
      { title: "Marks", items: [
        { name: "GitHub mark", by: "GitHub, Inc.", license: "Trademark, used under GitHub’s logo guidelines", licenseHref: "https://github.com/logos", href: "https://github.com/logos", use: "Beside the GitHub links in the footer." },
        { name: "X logo", by: "X Corp.", license: "Trademark, used under X’s brand guidelines", licenseHref: "https://about.x.com/en/who-we-are/brand-toolkit", href: "https://about.x.com/en/who-we-are/brand-toolkit", use: "Beside the X link in the footer." },
        { name: "Apple Music", by: "Apple Inc.", license: "Trademark", licenseHref: "https://www.apple.com/legal/intellectual-property/guidelinesfor3rdparties.html", href: "https://www.apple.com/apple-music/", use: "The name, on the links to Apple Music. The mark beside them is the site’s own music note, not Apple’s logo." }
      ] },
      { title: "Tools Used to Build It", items: [
        { name: "T3 Code", by: "Ping Labs", href: "https://t3.codes", use: "Used to run and coordinate coding agents while building this site." },
        { name: "Node.js", by: "OpenJS Foundation and Node.js contributors", license: "MIT", licenseHref: "https://github.com/nodejs/node/blob/main/LICENSE", href: "https://nodejs.org", use: "Runs the build and data scripts in scripts/. Not loaded by the site." },
        { name: "Python", by: "Python Software Foundation", license: "PSF License", licenseHref: "https://docs.python.org/3/license.html", href: "https://www.python.org", use: "A few one-off content scripts in scripts/. Not loaded by the site." },
        { name: "WIP Writer", by: "WIP Computer, Inc.", use: "Used to edit and revise the writing on this site." },
        { name: "Google Chrome", by: "Google", license: "Google Chrome terms", licenseHref: "https://www.google.com/chrome/terms/", href: "https://www.google.com/chrome/", use: "Headless, for the link tests (scripts/test-site-links.mjs). Not loaded by the site." }
      ] },
      { title: "This Site", items: [
        { name: "Designed and built by Parker Todd Brooks.", license: "Site code © WIP Computer, Inc.", links: [{ label: "MIT License", href: "https://github.com/parkertoddbrooks/ptb-website/blob/main/LICENSE" }], use: ["The site’s code, design and layout are MIT licensed. Take any piece of index.html or the files in css/, js/ and scripts/ and use it on your own site.", "Parker Todd Brooks retains copyright in his artwork, photographs, writing and music. All rights reserved. Other works on this site belong to their respective copyright holders."] }
      ] },
      { id: "superintelligence", title: "Superintelligence", items: [
        { name: "Anthropic", use: "Claude Opus 5.5, Claude Opus 4.6, Claude Sonnet 4.6, Claude Code, Claude Design", href: "https://claude.ai" },
        { name: "Google DeepMind", use: "Gemini 4 Neon, Antigravity (Neon), Neon Orchestrator", href: "https://deepmind.google/models/gemini/" },
        { name: "OpenAI", use: "ChatGPT, Codex", href: "https://openai.com" },
        { name: "xAI", use: "Grok 4.7, Grok 4.7 Fast, Grok 4.6, Grok 4.5, Grok Build", href: "https://x.ai" }
      ] }
    ]
  }
};


