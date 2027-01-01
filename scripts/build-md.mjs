#!/usr/bin/env node
// Build index.md and llms.txt from js/content.js, so the site has a plain-text
// version that people and AIs can read without the design or the scripts.
//
//   node scripts/build-md.mjs
//
// Run it after every change to js/content.js. It reads content.js, writes index.md and
// llms.txt at the site root, and then runs stamp-assets.mjs so index.html links to the
// current versions of the scripts and styles (?v=<fingerprint>).

import fs from 'node:fs';
import { buildPages } from './build-pages.mjs';
import { applyShell, standaloneShell } from './site-shell.mjs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { entries as buildMcpEntries } from '../mcp/build-index.mjs';
import { buildAgentSurfaces, formatMcpLlmsSection, formatThroughLinesLlmsSection } from './agent-surfaces.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = 'https://parkertoddbrooks.com';

// content.js assigns window.SITE; run it in a sandbox to get the data.
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/content.js'), 'utf8'), sandbox);
const S = sandbox.window.SITE;
const shellFile = path.join(ROOT, 'index.html');
const source = fs.readFileSync(shellFile, 'utf8');
const rendered = applyShell(source, S);
if (rendered !== source) fs.writeFileSync(shellFile, rendered);

const platform = (url) => {
  if (!url) return '';
  if (url.includes('github.com')) return 'GitHub';
  if (url.includes('music.apple.com')) return 'Apple Music';
  if (url.includes('podcasts.apple.com')) return 'Apple Podcasts';
  if (url.includes('soundcloud.com')) return 'SoundCloud';
  if (url.includes('imdb.com')) return 'IMDb';
  if (url.includes('tv.apple.com')) return 'Apple TV';
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'YouTube';
  if (url.includes('untitled.stream')) return '[untitled]';
  if (url.includes('spotify.com')) return 'Spotify';
  if (url.includes('bandcamp.com')) return 'Bandcamp';
  if (url.includes('vimeo.com')) return 'Vimeo';
  if (url.includes('bearblog.dev')) return 'Bear Blog';
  if (url.includes('x.com')) return 'X';
  try { return new URL(url).hostname.replace('www.', ''); } catch { return 'Link'; }
};
// Markdown-safe text: escape the characters that would start a link or emphasis.
const esc = (s = '') => String(s).replace(/([\\[\]*_`])/g, '\\$1');
// Sub-lines may carry *italic* (e.g. —*AD*); keep those asterisks as Markdown.
const escSub = (s = '') => esc(s).replace(/\\\*([^*]+)\\\*/g, '*$1*');
const link = (label, url) => (url ? `[${esc(label)}](${url})` : esc(label));
const pageHref = (l) => `${SITE_URL}/#${l.page}${l.section ? '/' + l.section : ''}`;
const links = (arr) => arr.filter((l) => l && (l.href || l.page)).map((l) => link(String(l.label || '').replace(/\*/g, ''), l.href || pageHref(l))).join(' · ');

// Plain ASCII punctuation for human-readable Markdown/text (no curly quotes, NBSP, or mojibake if viewed without UTF-8).
const cleanPlain = (s = '') => String(s)
  .replace(/[\u2018\u2019]/g, "'")
  .replace(/[\u201C\u201D]/g, '"')
  .replace(/\u2026/g, '...')
  .replace(/\u00a0/g, ' ')
  .replace(/\s*[\u2014\u2013]\s*/g, ' - ')
  .replace(/\s*\u00b7\s*/g, ' | ');
const out = [];
const line = (s = '') => out.push(s);

// Header
line(`# ${S.name}`);
line();
line(`${S.subtitle}. ${S.wordmark} (${S.wordmarkPlain}). Connected thoughts, archives, and works in progress. Made in California.`);
line();
line(`Site: ${SITE_URL} · Markdown: ${SITE_URL}/index.md · MCP: ${SITE_URL}/mcp`);
line(`Agents: API: ${SITE_URL}/api · connections.md: ${SITE_URL}/connections.md · sitemap.md: ${SITE_URL}/sitemap.md · llms.txt: ${SITE_URL}/llms.txt · skills.md: ${SITE_URL}/skills.md · rss.xml: ${SITE_URL}/rss.xml`);
line();
line(S.home.body);
line();
if (S.home.bodyLink) { line(link(S.home.bodyLink.label.replace(/\*/g, ''), pageHref(S.home.bodyLink))); line(); }
if (S.home.links) { line(links(S.home.links)); line(); }
line(S.home.intro);
if (S.home.introLink) { line(); line(link(S.home.introLink.label, pageHref(S.home.introLink))); }
line();
if (S.home.art) { line(`**${S.home.art.kicker}.** ${S.home.art.text.replace(/\*/g, '')}`); line(); line(link(S.home.art.link.label.replace(/\*/g, ''), pageHref(S.home.art.link))); line(); }

// Written & Spoken Words — chronological, grouped by year, newest first.
line('## Written & Spoken Words');
line();
line(S.intros.blog);
line();
const writing = S.blog.filter((p) => p.kind !== 'Podcast');
const podcasts = S.blog.filter((p) => p.kind === 'Podcast');
let year = null;
for (const p of writing) {
  const y = p.date.slice(0, 4);
  if (y !== year) { if (year) line(); year = y; line(`### ${y}`); line(); }
  line(`- ${p.date} — ${link(p.title, p.canonical ? SITE_URL + p.canonical : p.href)} — ${p.kind}`);
  if (p.sub) line(`  - ${escSub(p.sub)}`);
  if (p.credit) line(`  - ${esc(p.credit)}`);
  if (p.desc) line(`  - ${escSub(p.desc)}`);
  if (p.links && p.links.length) line(`  - ${links(p.links)}`);
}
line();
line('### Podcasts');
line();
for (const p of podcasts) {
  line(`- ${p.date} — ${link(p.title, p.href)}`);
  if (p.sub) line(`  - ${escSub(p.sub)}`);
  if (p.links && p.links.length) line(`  - ${links(p.links)}`);
}
line();

// Selected Works
line('## Selected Works');
line();
const workLinks = (w) => {
  const l = [];
  if (w.href) l.push({ label: platform(w.href), href: w.href });
  if (w.altHref) l.push({ label: platform(w.altHref), href: w.altHref });
  for (const x of w.extraLinks || []) l.push({ label: x.label, href: x.href || `${SITE_URL}/#${x.page}` });
  if (w.essay) l.push({ label: 'Essay (Liner Notes)', href: w.essay });
  return l;
};
const works = [
  ['Discography', S.works.discography],
  ['Scores & Sound Design', S.works.scores],
  ['Soundtracks', S.works.soundtracks],
  ['DJ Mixes (A&R)', S.works.djMixes],
  ['Filmography', S.works.filmography],
  ['Art', S.works.art],
  ['Art Direction & Design', S.works.design],
  ['Photography', S.works.photography],
  ['Fashion', S.works.fashion],
  ['Direct to Fan', S.works.directToFan],
];
line(S.intros.works || works.map(([label]) => label).join(' · '));
line();
for (const [label, items] of works) {
  if (!items || !items.length) continue;
  line(`### ${label}`);
  line();
  if (label === 'DJ Mixes (A&R)' && S.intros.djMixes) { line(S.intros.djMixes); line(); }
  if (label === 'Photography') {   // one line per post (a post with several pictures is listed once)
    for (const ph of items.filter((x, i, all) => all.findIndex(y => y.url === x.url) === i)) line(`- ${ph.date.replace(/-/g, '.')}${ph.location ? ' — ' + esc(ph.location) : ''}${ph.caption ? ' — ' + esc(ph.caption) : ''} — ${link('Instagram', ph.url)}`);
    line();
    continue;
  }
  for (const w of items) {
    const cover = /(^|,\s*)cover(\s*,|$)/i.test(w.note || '') ? ' (Cover)' : '';
    const notes = (w.note || '').split(',').map((s) => s.trim()).filter((s) => s && !/^cover$/i.test(s));
    const who = [w.artist && (w.alias ? `${w.artist} (${w.alias})` : w.artist), w.director && (/^unknown\b/i.test(w.director) ? w.director : `dir. ${w.director}`)]
      .filter(Boolean).join(', ');
    const detail = [w.type, w.medium, ...notes].filter(Boolean).join(', ');
    line(`- ${w.year ? `${w.year} — ` : ''}${esc(w.title)}${cover}${who ? ` — ${esc(who)}` : ''}`);
    if (w.subtitle) line(`  - ${esc(w.subtitle)}`);
    if (detail || w.role) line(`  - ${esc([detail, w.role].filter(Boolean).join(' · '))}`);
    if (w.roleNote) line(`  - *${esc(w.roleNote)}*`);
    if (w.desc) line(`  - ${escSub(w.desc)}`);
    if (w.story) for (const para of w.story.split('\n\n')) line(`  - ${escSub(para)}`);
    if (w.credits) line(`  - ${esc(w.credits.join('; '))}`);
    if (w.clients && w.clients.length) line(`  - Clients: ${esc(w.clients.join(', '))}`);
    if (w.jump) line(`  - ${w.jump.lead} [${escSub(w.jump.text)}](${SITE_URL}/#${w.jump.page})`);
    const l = workLinks(w);
    if (l.length) line(`  - ${links(l)}`);
    if (w.tracks) for (const t of w.tracks) line(`  - ${link(t.name, t.href)} (SoundCloud)`);
  }
  line();
}

// Technology & Research
line('## Technology & Research');
line();
if (S.intros.tech) { line(S.intros.tech); line(); }
if (S.techBackground) { line(`**${S.techBackground.label}.** ${esc(S.techBackground.text)}`); line(); }
const promptGuideUrl = md => /^https?:\/\//i.test(md) ? md : `${SITE_URL}/${String(md || '').replace(/^\/+/, '')}`;
for (const g of S.techGroups) {
  line(`${g.sub === 2 ? '#####' : g.sub ? '####' : '###'} ${g.label}`);
  line();
  if (g.intro) for (const para of g.intro.split('\n\n')) { line(esc(para)); line(); }
  if (g.introLinks) { line(links(g.introLinks)); line(); }
  if (g.aiPrompt) { line(`Use it with your AI: ${link('setup guide', promptGuideUrl(g.aiPrompt.md))}`); line(); }
  for (const t of g.items) {
    const shown = (t.links || []).filter(x => !x.pending && !x.localOnly);   // pending: not public yet; localOnly: local preview only
    const soon = shown.filter(x => !x.href).map(x => x.label);
    const l = shown.filter(x => x.href).map(x => ({ label: x.label, href: /^https?:\/\//i.test(x.href) ? x.href : `${SITE_URL}/${x.href.replace(/^\/+/, '')}` }));
    line(`- ${t.when ? t.when + (t.status ? ' (' + t.status + ')' : '') + ' — ' : ''}${esc(t.name)}${t.desc ? ' — ' + esc(t.desc) : ''}`);
    if (t.credit) line(`  - Credit: ${esc([t.company, ...[].concat(t.credit)].filter(Boolean).join(' · '))}`);
    if (t.aiPrompt) line(`  - Use it with your AI: ${link('setup guide', promptGuideUrl(t.aiPrompt.md))}`);
    if (t.jumpLink) line(`  - ${link(t.jumpLink.label, `${SITE_URL}/#${t.jumpLink.page}`)}`);
    if (t.note) {
      // keep [text](url) links and *italics*; escape the rest
      const md = t.note.replace(/\n\n/g, ' ').split(/(\[[^\]]+\]\([^)]+\))/).map(part => {
        const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        return m ? `[${escSub(m[1])}](${m[2]})` : escSub(part);
      }).join('');
      line(`  - Project note: ${md}${(t.noteLinks || []).map(n => ' ' + link(n.label, n.href || `${SITE_URL}/#${n.page}`)).join('')}`);
    }
    if (l.length) line(`  - ${links(l)}`);
    if (soon.length) line(`  - ${soon.join(' · ')}`);
  }
  if (g.outroLinks) { line(); line(links(g.outroLinks)); }
  line();
}

// Playlists
line('## Playlists');
line();
if (S.intros.playlists) { line(S.intros.playlists); line(); }
line('### Memories');
line();
for (const pl of S.playlists) {
  line(`- ${pl.date} — ${link(pl.title, pl.href || (pl.jump && `${SITE_URL}/#${pl.jump.page}`))}`);
  if (pl.sub) line(`  - ${esc(pl.sub)}`);
  const l = [];
  if (pl.writing) l.push({ label: 'Essay (Liner Notes)', href: pl.writing });
  if (pl.jump) l.push({ label: pl.jump.label, href: `${SITE_URL}/#${pl.jump.page}` });
  if (pl.href) l.push({ label: 'Apple Music', href: pl.href });
  line(`  - ${links(l)}`);
}
line();
line('### Basements Records');
line();
if (S.intros.basements) { line(S.intros.basements); line(); }
for (const pl of S.djPlaylists || []) {
  line(`- ${pl.date ? pl.date + ' — ' : ''}${link(pl.title, pl.href)}`);
  line(`  - ${links([{ label: 'Apple Music', href: pl.href }])}`);
}
line();
line('### What I Listened To');
line();
if (S.intros.listened) { line(S.intros.listened); line(); }
for (const pl of S.listenPlaylists || []) {
  line(`- ${pl.date ? pl.date + ' — ' : ''}${link(pl.title, pl.href)}`);
  line(`  - ${links([{ label: 'Apple Music', href: pl.href }])}`);
}
line();
{
  const PP = fs.existsSync(path.join(ROOT, 'data/prompt-playlists.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data/prompt-playlists.json'), 'utf8')) : { playlists: {} };
  if ((S.promptPlaylists || []).filter(pp => !pp.hidden).length) {
    line('### Prompt Playlists');
    line();
    if (S.intros.promptPlaylists) { line(S.intros.promptPlaylists); line(); }
    for (const pp of S.promptPlaylists.filter(x => !x.hidden)) {
      const r = PP.playlists[pp.id], v = pp.versions[pp.versions.length - 1];
      line(`- Live — ${esc(v.prompt)}`);
      if (r) for (const g of [...(r.read.groups || []), ...(r.read.mixTracks ? ['From DJ mixes'] : [])]) {
        const its = r.items.filter(i => i.group === g); if (!its.length) continue;
        const name = { Single: 'Singles', EP: 'EPs', LP: 'LPs', Live: 'Live albums' }[g] || g;
        line(`  - ${name} (${its.length}): ${its.map(i => link(`${i.title} (${i.released.slice(0, 4)}${i.mix ? ', from ' + i.mix : ''})`, i.url)).join(', ')}`);
      }
      if (pp.versions.length > 1) line(`  - Earlier: ${pp.versions.slice(0, -1).map(o => `version ${o.v}, "${esc(o.prompt)}"`).join('; ')}. Checked ${PP.resolved}.`);
    }
    line(`  - Resolved from Apple's public catalog by ${link('resolve-prompt-playlists.mjs', 'https://github.com/parkertoddbrooks/ptb-website/blob/main/scripts/resolve-prompt-playlists.mjs')} into ${link('prompt-playlists.json', SITE_URL + '/data/prompt-playlists.json')}.`);
    line();
  }
}
line(`Every track of every playlist above: ${link('tracklists.json', SITE_URL + '/data/tracklists.json')}, made by ${link('fetch-tracklists.mjs', 'https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/reference/example-site/scripts/fetch-tracklists.mjs')}. Point your AI at the script to get the tracklists of your own Apple Music playlists.`);
line(`What they show, read across all of them: ${link('notes on the playlists', SITE_URL + '/data/tracklists-notes.md')}.`);
{
  const st = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/playlist-stats.json'), 'utf8'));
  line();
  line('### Playlist Insights');
  line();
  const B = st.views.both.totals;
  line(`${B.playlists} playlists of two kinds: the ones Parker made, and his DJ crates (taste: records he chose to add), and Apple Music Replay (listening: Apple's yearly list of what he played most). The numbers for each, and each playlist's own: ${link('playlist-stats.json', SITE_URL + '/data/playlist-stats.json')} (page: ${SITE_URL}/#playlist-insights).`);
  for (const [k, title] of [['mine', "Parker's playlists (taste)"], ['replay', 'Apple Replay (listening)']]) {
    const v = st.views[k];
    line();
    line(`**${title}:** ${v.totals.playlists} playlists, ${v.totals.tracks} records, ${v.totals.artists} artists.`);
    line();
    line(`- Artists: ${v.topArtists.slice(0, 10).map(a => `${esc(a.name)} (${a.songs})`).join(', ')}`);
    line(`- Labels: ${v.topLabels.slice(0, 10).map(l => `${esc(l.name)} (${l.songs})`).join(', ')}`);
    line(`- Genres: ${v.genres.all.slice(0, 6).map(g => `${esc(g.genre)} (${g.songs})`).join(', ')}`);
    line(`- Record on the most of these playlists: ${esc(v.topSongs[0].title)} by ${esc(v.topSongs[0].artist)} (${v.topSongs[0].playlists})`);
  }
}
line();


// Profile
line('## Profile');
line();
line(S.profile.intro);
line();
if (S.profile.body) { line(S.profile.body); line(); }
for (const ch of S.profile.chapters) {
  line(`### ${ch.title} (${ch.period})`);
  line();
  if (ch.body) { line(ch.body); line(); }
  if (ch.lines) { for (const l of ch.lines) line(`- ${esc(l.company)} · ${esc(l.role)}`); line(); }
  if (ch.items) {
    for (const it of ch.items) line(`- **${esc(it.name)}** — ${esc(it.desc)}`);
    line();
  }
}
line(`### ${S.profile.philosophy.title}`);
line();
line(S.profile.philosophy.body);
line();
if (S.profile.years && S.profile.years.photos) {
  line(`### ${S.profile.years.title}`);
  line();
  if (S.profile.years.intro) { line(S.profile.years.intro); line(); }
  for (const ph of S.profile.years.photos) line(`- [${[ph.artist, ph.title + (ph.titleAfter || ''), ph.labelYear || ph.year, ph.place, ph.format, ph.venue, ph.desc, ph.credit, ph.pictured, ph.note].filter(Boolean).join(' · ').replace(/\s*\n\s*/g, ', ')}](${ph.src})`);   // one line per photo (a two-line "what it is" reads with a comma); the label's fields included
  line();
}

// Elsewhere
line('## Elsewhere');
line();
for (const l of S.links) {
  if (l.gap) continue;
  line(`- ${link(l.label, l.href)}${l.note ? ` (${l.note})` : ''}`);
}
line();

fs.writeFileSync(path.join(ROOT, 'index.md'), cleanPlain(out.join('\n')));

// colophon.md — every feature of the site as a recipe an agent can reuse (from `colophon` in js/content.js).
{
  const col = ['# Colophon: parkertoddbrooks.com', '',
    'How every piece of this site works, so you, or your agent, can read it, talk to it, or rebuild any part of it. The website itself (code, design, layout) is MIT (see https://github.com/parkertoddbrooks/ptb-website/blob/main/LICENSE and ' + SITE_URL + '/#license): take what you want. Parker\'s work on it (imagery, art, writing, music) is copyright, all rights reserved. Paths are relative to ' + SITE_URL + '/.', '',
    '## Make your own', '',
    '1. Copy index.html, css/, js/ and scripts/ from this site.',
    '2. Replace js/content.js with your own words, dates, links and images (same shape: it sets window.SITE).',
    '3. Run `node scripts/build-md.mjs` to write index.md, llms.txt, colophon.md and the search data.',
    '4. Serve the folder from any static host. For playlists: `node scripts/fetch-tracklists.mjs`, then `enrich-tracklists.mjs`, `enrich-open-data.mjs` and `build-playlist-stats.mjs`.',
    '5. Or ask your agent: "Read ' + SITE_URL + '/colophon.md and build me the `<feature>` from it."', ''];
  for (const sec of S.colophon || []) {
    col.push('## ' + sec.title, '');
    for (const [name, what, how, where] of sec.items) {
      col.push(`### ${name}`, '', what);
      if (how) col.push('', `How: ${how}`);
      if (where) col.push('', `Where: ${where}`);
      col.push('');
    }
  }
  fs.writeFileSync(path.join(ROOT, 'colophon.md'), cleanPlain(col.join('\n')));
}

// Load MCP/agent configuration before generating llms.txt and static agent surfaces.
const mcpCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'mcp/site.config.json'), 'utf8'));

// Rebuild the Connections graph before building agent surfaces so connections.md and
// data/connections-summary.json are always fresh in a single build pass.
await import('./build-graph-claude-opus-5-5.mjs');

// llms.txt — the short pointer AIs look for (https://llmstxt.org).
const throughLinesLlms = formatThroughLinesLlmsSection({
  throughLines: mcpCfg.agents?.throughLines,
  baseUrl: SITE_URL,
}).trimEnd();
const llms = [
  `# ${S.name}`,
  '',
  `> ${S.subtitle}: a personal, chronological archive of writing, music, film, technology and research.`,
  '',
  '## What you can do here',
  '',
  `- Read it: [index.md](${SITE_URL}/index.md), the whole site as Markdown.`,
  `- Discover it: [api](${SITE_URL}/api) (JSON), [connections.md](${SITE_URL}/connections.md), [sitemap.md](${SITE_URL}/sitemap.md), [skills.md](${SITE_URL}/skills.md), and [rss.xml](${SITE_URL}/rss.xml).`,
  `- Talk to it: connect to the read-only Streamable HTTP MCP endpoint at [${SITE_URL}/mcp](${SITE_URL}/mcp), or inspect the JSON datasets in [/data](${SITE_URL}/data/connections-summary.json).`,
  `- Rebuild any part of it: [colophon.md](${SITE_URL}/colophon.md) says what each feature does, how it works and where the code is. The website itself is MIT ([LICENSE](https://github.com/parkertoddbrooks/ptb-website/blob/main/LICENSE); see [License](${SITE_URL}/#license) for the full license structure); Parker's work on it (imagery, art, writing, music) is copyright, all rights reserved.`,
  ...(throughLinesLlms ? ['', throughLinesLlms] : []),
  '',
  '## Archive',
  '',
  `- [Full archive in Markdown](${SITE_URL}/index.md): every piece on the site, with dates, types and links`,
  `- [Connections summary (Markdown)](${SITE_URL}/connections.md): compact map of top hubs, clusters, and verified cross-cluster connections ([JSON](${SITE_URL}/data/connections-summary.json))`,
  `- [MCP server](${SITE_URL}/mcp): read-only Streamable HTTP endpoint to search and read the archive and Network Graph`,
  `- [JSON discovery document](${SITE_URL}/api): formats, discovery URLs, through-lines, themes, MCP metadata, sections, datasets, and skills`,
  `- [Markdown discovery index](${SITE_URL}/sitemap.md): compact index of through-lines, themes, sections, and annotated entries`,
  `- [Skills and guides](${SITE_URL}/skills.md): reusable MIT-licensed Dev Kit components and site setup guides (raw Dev Kit guide: https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/SKILL.md)`,
  `- [RSS feed](${SITE_URL}/rss.xml): chronological RSS 2.0 feed of dated writing, podcasts, playlists, and projects`,
  `- [Colophon](${SITE_URL}/colophon.md): every feature of the site, what it does and how it's built`,
  `- [Playlist tracklists](${SITE_URL}/data/tracklists.json): every track of every playlist on the site (JSON), made by [fetch-tracklists.mjs](https://raw.githubusercontent.com/wipcomputer/wip-dev-kit/main/network-graph/reference/example-site/scripts/fetch-tracklists.mjs)`,
  `- [Notes on the playlists](${SITE_URL}/data/tracklists-notes.md): what the tracklists show, read across all of them`,
  `- [Playlist stats](${SITE_URL}/data/playlist-stats.json): top artists, labels, songs, genres, eras, year by year, and each playlist's own numbers (JSON; page at ${SITE_URL}/#playlist-insights)`,
  '',
  formatMcpLlmsSection({ baseUrl: SITE_URL, hasGraph: true, exampleQueries: mcpCfg.agents?.mcpExamples }).trimEnd(),
  '',
  '## Sections',
  '',
  `- [Written & Spoken Words](${SITE_URL}/#blog)`,
  `- [Selected Works](${SITE_URL}/#works)`,
  `- [Technology & Research](${SITE_URL}/#tech)`,
  `- [Playlists](${SITE_URL}/#playlists)`,
  `- [Profile](${SITE_URL}/#profile)`,
  '',
];
fs.writeFileSync(path.join(ROOT, 'llms.txt'), cleanPlain(llms.join('\n')));

// Deterministic static agent surfaces + mcp/entries.json snapshot (zero wall-clock calls).
{
  const siteEntries = buildMcpEntries();
  const siteGraph = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/connections/claude-opus-5-5/graph.json'), 'utf8'));
  const surfaces = buildAgentSurfaces({
    name: mcpCfg.name,
    description: mcpCfg.description,
    baseUrl: mcpCfg.baseUrl,
    entries: siteEntries,
    hasGraph: true,
    graph: siteGraph,
    agents: mcpCfg.agents || {},
    includeIndexMd: true,
  });
  for (const name of ['api.json', 'sitemap.md', 'skills.md', 'rss.xml', 'connections.md', 'data/connections-summary.json']) {
    if (name in surfaces) fs.writeFileSync(path.join(ROOT, name), surfaces[name]);
  }
  fs.writeFileSync(path.join(ROOT, 'mcp/site-shell.json'), JSON.stringify(standaloneShell(rendered, S), null, 2) + '\n');
  fs.writeFileSync(path.join(ROOT, 'mcp/entries.json'), surfaces['entries.json']);

  const sitemapUrls = [
    `${SITE_URL}/`,
    `${SITE_URL}/ask`,
    `${SITE_URL}/ask/connect`,
    ...buildPages(ROOT, SITE_URL, rendered, S),
    `${SITE_URL}/index.md`,
    `${SITE_URL}/connections.md`,
    `${SITE_URL}/sitemap.md`,
    `${SITE_URL}/llms.txt`,
    `${SITE_URL}/skills.md`,
    `${SITE_URL}/rss.xml`,
    `${SITE_URL}/api`,
    `${SITE_URL}/mcp`,
    `${SITE_URL}/colophon.md`,
  ];
  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapUrls.map((u) => `  <url><loc>${u}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml);
}

console.log(`index.md: ${out.length} lines · llms.txt + agent surfaces written`);

// ---------------------------------------------------------------------------
// JSON-LD (schema.org) in index.html, between <!-- jsonld:start --> and
// <!-- jsonld:end -->: who Parker is, the bands he played in, and the
// releases, so search engines and AIs connect them. Built from content.js.
{
  const ID = S.identity || {};
  const BASE = ID.url || SITE_URL;
  const personId = `${BASE}/#person`;
  const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const years = (y) => String(y).split(/\s*[—–-]\s*/).map((n) => parseInt(n, 10)).filter(Boolean);
  const selfNames = new Set([S.name, 'Unknown Artist']);

  // Bands: every discography artist that isn't Parker himself. A former name
  // ("fka Muso") folds into the current one: one band, alternateName Muso.
  const formerly = new Map();
  for (const d of S.works.discography) {
    const m = /^fka\s+(.+)$/i.exec(d.alias || '');
    if (m && d.artist) formerly.set(m[1].trim(), d.artist);
  }
  const canon = (a) => formerly.get(a) || a;
  const groups = new Map();
  const releases = [];
  for (const d of S.works.discography) {
    const artists = String(d.artist || '').split(/\s*&\s*/).filter(Boolean);
    const bandRaw = artists.find((a) => !selfNames.has(a) && a !== 'Le Switch' && !/^Tiffani/.test(a));
    const band = bandRaw && canon(bandRaw);
    const solo = artists.some((a) => selfNames.has(a));
    const ys = years(d.year);
    if (band) {
      const g = groups.get(band) || { name: band, years: [], roles: new Set() };
      g.years.push(...ys);
      String(d.role || '').split(/\s*,\s*/).filter(Boolean).forEach((r) => g.roles.add(r));
      groups.set(band, g);
    }
    const byArtist = band ? { '@id': `${BASE}/#${slug(band)}` } : { '@id': personId };
    const r = {
      '@type': d.type === 'Single' || d.type === 'Split Single' ? 'MusicRecording' : 'MusicAlbum',
      name: d.title,
      byArtist,
    };
    if (ys.length && !/unreleased/i.test(`${d.title} ${d.note || ''}`)) r.datePublished = String(ys[0]);
    if (d.href) r.url = d.href;
    if (band || solo) releases.push(r);
  }

  const memberOf = [...groups.values()].map((g) => ({
    '@type': 'OrganizationRole',
    memberOf: { '@id': `${BASE}/#${slug(g.name)}` },
    roleName: [...g.roles].join(', '),
    startDate: String(Math.min(...g.years)),
    endDate: String(Math.max(...g.years)),
  }));
  memberOf.unshift({ '@type': 'Organization', name: ID.worksFor?.name, url: ID.worksFor?.url });

  const graph = [
    {
      '@type': 'Person',
      '@id': personId,
      name: S.name,
      url: BASE,
      description: S.profile.intro,
      jobTitle: ID.jobTitle,
      worksFor: ID.worksFor ? { '@type': 'Organization', name: ID.worksFor.name, url: ID.worksFor.url } : undefined,
      sameAs: ID.sameAs,
      memberOf,
    },
    ...[...groups.values()].map((g) => ({
      '@type': 'MusicGroup',
      '@id': `${BASE}/#${slug(g.name)}`,
      name: g.name,
      alternateName: [...formerly].filter(([, now]) => now === g.name).map(([was]) => was),
      member: { '@type': 'OrganizationRole', member: { '@id': personId }, roleName: [...g.roles].join(', '),
                startDate: String(Math.min(...g.years)), endDate: String(Math.max(...g.years)) },
    })),
    ...releases,
    { '@type': 'WebSite', '@id': `${BASE}/#website`, url: BASE, name: S.name, author: { '@id': personId } },
  ];
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2)
    .replace(/</g, '\\u003c');
  const idxPath = path.join(ROOT, 'index.html');
  const html = fs.readFileSync(idxPath, 'utf8');
  const re = /(<!-- jsonld:start -->)[\s\S]*?(<!-- jsonld:end -->)/;
  if (re.test(html)) {
    const block = `$1\n  <script type="application/ld+json">\n${json}\n  </script>\n  $2`;
    fs.writeFileSync(idxPath, html.replace(re, block));
    console.log(`JSON-LD: ${groups.size} bands, ${releases.length} releases`);
  }
}

// Write the stats' date into the Playlist Insights technical note, so the page says when the numbers were
// calculated even before its script runs (agents read the HTML).
{
  const statsFile = path.join(ROOT, 'data/playlist-stats.json');
  if (fs.existsSync(statsFile)) {
    const built = JSON.parse(fs.readFileSync(statsFile, 'utf8')).built;
    const when = new Date(built + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });
    const htmlFile = path.join(ROOT, 'index.html');
    const html = fs.readFileSync(htmlFile, 'utf8');
    const next = html.replace(/(<span data-stats-built>)[^<]*(<\/span>)/, `$1${when}$2`);
    if (next !== html) fs.writeFileSync(htmlFile, next);
  }
}

// Re-stamp the script and style links in index.html (see stamp-assets.mjs).
await import('./stamp-assets.mjs');
