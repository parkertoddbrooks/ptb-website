// Resolve each prompt playlist (js/content.js → promptPlaylists) against Apple's public catalog into
// data/prompt-playlists.json. The prompt is the playlist: this runs on every build, so a new release by
// one of its artists shows up on its own. No account needed.
//
//   node scripts/resolve-prompt-playlists.mjs
//
// Each version keeps its prompt and how it was read (artists by Apple id, which groups of releases in
// which order, whether to pull the artist's tracks out of DJ mixes, what to skip, the sort). The latest
// version is resolved; older ones stay as history. This script only applies the reading.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.window = {};
await import(path.join(root, 'js/content.js'));
const S = globalThis.window.SITE;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const getJSON = async url => { for (let i = 0; i < 3; i++) { try { const r = await fetch(url); if (r.ok) return await r.json(); } catch {} await sleep(2000); } return { results: [] }; };

const isDJMix = n => /\bDJ Mix\b|\(Mixed\)|\bChemistry Radio\b|\bBeats In Space\b|\bSolid Steel\b|\bfabric presents\b|\bEarly Hours\b|\bin The Lab\b/i.test(n);
const isLive = n => /\bLive\b|\bBoiler Room\b|\bWarehouse Project\b/i.test(n) && !isDJMix(n);
// The kind of release, from Apple's own naming ("… - Single", "… - EP") and its length.
function groupOf(r) {
  const n = r.collectionName;
  if (isDJMix(n)) return 'DJ mix';
  if (isLive(n)) return 'Live';
  if (/ - Single$/i.test(n)) return 'Single';
  if (/ - EP$/i.test(n)) return 'EP';
  return (r.trackCount || 0) >= 6 ? 'LP' : 'EP';
}
const SKIP = {
  'singles': r => groupOf(r) === 'Single',
  'EPs': r => groupOf(r) === 'EP',
  'DJ mixes': r => groupOf(r) === 'DJ mix',
  'whole DJ mixes': r => groupOf(r) === 'DJ mix',
  'live sets': r => groupOf(r) === 'Live',
  'remix sets': r => /\bRemix(es)?\b|\bRework\b|\bRemix Series\b/i.test(r.collectionName),
  'extended or deluxe editions': r => /\((Extended|Deluxe|Expanded|Anniversary)[^)]*\)|\b(Extended|Deluxe) (Version|Edition)\b/i.test(r.collectionName),
  'guest appearances': (r, names) => !names.some(n => r.artistName.toLowerCase().split(/\s*(?:,|&| x | and )\s*/).some(a => a === n.toLowerCase()))
};
async function mixTracksFrom(url) {
  try {
    const html = await (await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15' } })).text();
    const m = html.match(/<script[^>]*id="serialized-server-data"[^>]*>([\s\S]*?)<\/script>/);
    if (!m) return [];
    const found = [];
    (function walk(o) { if (Array.isArray(o)) return o.forEach(walk); if (!o || typeof o !== 'object') return;
      if (typeof o.artistName === 'string' && typeof o.title === 'string' && 'trackNumber' in o) found.push({ n: o.trackNumber, title: o.title, artist: o.artistName });
      Object.values(o).forEach(walk); })(JSON.parse(m[1]));
    return found;
  } catch { return []; }
}
const isLead = (artistName, names) => names.some(n => artistName.toLowerCase().split(/\s*(?:,|&| x | and )\s*/).some(a => a === n.toLowerCase()));

const out = { about: 'Prompt playlists on the site, resolved against Apple\'s public catalog by scripts/resolve-prompt-playlists.mjs.', resolved: new Date().toISOString().slice(0, 10), playlists: {} };
for (const pp of S.promptPlaylists || []) {
  const v = pp.versions[pp.versions.length - 1], rd = v.read, names = rd.artists.map(a => a.name);
  const all = (await getJSON(`https://itunes.apple.com/lookup?id=${rd.artists.map(a => a.id).join(',')}&entity=album&limit=200&country=us`)).results.filter(r => r.wrapperType === 'collection');
  const seen = new Set(), items = [];
  for (const r of all.sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''))) {
    const g = groupOf(r);
    if (!rd.groups.includes(g)) continue;
    if (rd.minTracks && (r.trackCount || 0) < rd.minTracks) continue;
    if ((rd.skip || []).some(k => SKIP[k] && SKIP[k](r, names))) continue;
    const key = r.artistName.toLowerCase() + '|' + r.collectionName.toLowerCase();
    if (seen.has(key)) continue; seen.add(key);
    items.push({ id: r.collectionId, group: g, title: r.collectionName.replace(/ - (Single|EP)$/i, ''), artist: r.artistName, released: (r.releaseDate || '').slice(0, 10), tracks: r.trackCount,
      url: (r.collectionViewUrl || '').split('?')[0] });
  }
  // Each release's tracks, for the Tracklist.
  for (let i = 0; i < items.length; i += 10) {
    const batch = items.slice(i, i + 10);
    const got = (await getJSON(`https://itunes.apple.com/lookup?id=${batch.map(x => x.id).join(',')}&entity=song&limit=200&country=us`)).results.filter(x => x.wrapperType === 'track');
    for (const it of batch) it.songs = got.filter(t => t.collectionId === it.id).sort((a, b) => (a.discNumber - b.discNumber) || (a.trackNumber - b.trackNumber))
      .map(t => ({ title: t.trackName, artist: t.artistName, url: (t.trackViewUrl || '').split('?')[0] }));
    await sleep(800);
  }
  // The artist's own tracks out of the DJ mixes Apple files under them (never the whole mix).
  const mixTracks = [];
  if (rd.mixTracks) {
    // Apple's lookup doesn't list a DJ mix's tracks; its public album page does.
    for (const mix of all.filter(r => groupOf(r) === 'DJ mix')) {
      const url = (mix.collectionViewUrl || '').split('?')[0];
      for (const t of await mixTracksFrom(url)) if (isLead(t.artist, names))
        mixTracks.push({ group: 'From DJ mixes', title: t.title, artist: t.artist, released: (mix.releaseDate || '').slice(0, 10), mix: mix.collectionName.replace(/\s*\(DJ Mix\)\s*$/i, ''), url });
      await sleep(1500);
    }
    mixTracks.sort((a, b) => b.released.localeCompare(a.released));
  }
  let ordered = rd.groups.flatMap(g => items.filter(i => i.group === g));
  if (rd.sort === 'oldest') ordered = rd.groups.flatMap(g => items.filter(i => i.group === g).reverse());
  out.playlists[pp.id] = { prompt: v.prompt, version: v.v, since: pp.versions[0].date, read: rd, considered: all.length, items: ordered.concat(mixTracks),
    counts: Object.fromEntries([...rd.groups, ...(rd.mixTracks ? ['From DJ mixes'] : [])].map(g => [g, ordered.concat(mixTracks).filter(i => i.group === g).length])) };
  console.log(`${pp.id} v${v.v}: ${ordered.length} releases + ${mixTracks.length} tracks from DJ mixes, of ${all.length} releases`, JSON.stringify(out.playlists[pp.id].counts));
  for (const i of ordered.concat(mixTracks)) console.log(`   ${i.group.padEnd(14)} ${i.released}  ${i.title}${i.mix ? '  [from ' + i.mix + ']' : ''}  — ${i.artist}`);
}
fs.writeFileSync(path.join(root, 'data/prompt-playlists.json'), JSON.stringify(out, null, 1) + '\n');
