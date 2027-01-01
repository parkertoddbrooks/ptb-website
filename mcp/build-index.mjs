#!/usr/bin/env node
// MIT License. Copyright (c) 2026 WIP Computer, Inc. Uses WIP Web MCP Kit.
// The notebook's entry index for WIP Web MCP Kit: every entry on the site, built from
// window.SITE in js/content.js, each with the canonical url of where it lives on the site
// (https://parkertoddbrooks.com/#<page>/<anchor>).
//
//   node mcp/build-index.mjs           writes mcp/entries.json and prints the counts
//
// site.config.json loads this file as a module (entries()) for local stdio use.
// node scripts/build-md.mjs writes the committed mcp/entries.json snapshot verified by
// scripts/check-site.mjs so read-only HTTP deployments serve it without executing JS modules.
//
// Anchors follow index.html: an entry's own `anchor` when it has one; otherwise Writing (writing-),
// Podcasts (speaking-), Works (works-), Tech projects (tech-), and Playlists (pl-) all get
// individual anchors from autoAnchor matching index.html.

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = 'https://parkertoddbrooks.com';

const strip = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/\*/g, '').trim();
// index.html's autoAnchor slug, and its section ids ('sec-' + heading text).
const slug = (t) => String(t || 'entry').replace(/<[^>]+>/g, '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const secId = (heading) => 'sec-' + String(heading).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const rangeDate = (v) => {
  const s = String(v || '').trim();
  const m = s.match(/\b(\d{4})\s*[—–]\s*(\d{2,4})\b/)
    || s.match(/\b(\d{4})\s*-\s*(\d{4})\b/)
    || s.match(/\b(\d{4})\s*-\s*(1[3-9]|[2-9]\d)\b/);
  return m ? `${m[1]}-${m[2]}` : null;
};
const isoDate = (v) => { const range = rangeDate(v); if (range) return range; const m = String(v || '').match(/(\d{4})(?:[.\-/](\d{1,2})(?!\d)(?:[.\-/](\d{1,2})(?!\d))?)?/); if (!m) return null; if (!m[2] || +m[2] < 1 || +m[2] > 12) return m[1]; return [m[1], m[2].padStart(2, '0'), m[3] && m[3].padStart(2, '0')].filter(Boolean).join('-'); };
const siteHref = (l) => (l.href ? (/^https?:\/\//i.test(l.href) ? l.href : `${SITE_URL}/${l.href.replace(/^\/+/, '')}`) : l.page ? `${SITE_URL}/#${l.page}${l.section ? '/' + l.section : ''}` : null);
// Where a link goes, named the way build-md.mjs names it.
const platform = (url) => {
  const u = String(url || '');
  for (const [k, v] of [['github.com', 'GitHub'], ['music.apple.com', 'Apple Music'], ['podcasts.apple.com', 'Apple Podcasts'], ['soundcloud.com', 'SoundCloud'], ['imdb.com', 'IMDb'], ['tv.apple.com', 'Apple TV'], ['youtube.com', 'YouTube'], ['youtu.be', 'YouTube'], ['spotify.com', 'Spotify'], ['bandcamp.com', 'Bandcamp'], ['vimeo.com', 'Vimeo'], ['bearblog.dev', 'Bear Blog'], ['x.com', 'X']]) if (u.includes(k)) return v;
  try { return new URL(u).hostname.replace('www.', ''); } catch { return 'Link'; }
};
const mdLinks = (links) => links.filter((l) => l.url).map((l) => `- [${strip(l.label)}](${l.url})`).join('\n');
const names = (s) => String(s || '').split(/\s*(?:&|,| and | feat\. | ft\. )\s*/).map(strip).filter((x) => x && !/^unknown artist$/i.test(x));
const normTitle = (s) => strip(s).toLowerCase().replace(/\s+/g, ' ');
export const normUrl = (u) => {
  const s = String(u || '').trim();
  if (!s) return '';
  try {
    const p = new URL(s);
    if (p.protocol !== 'http:' && p.protocol !== 'https:') return s;
    const pathname = p.pathname.length > 1 ? p.pathname.replace(/\/+$/, '') : p.pathname;
    const pathPart = pathname === '/' && !p.search && !p.hash ? '' : pathname;
    return `${p.origin}${pathPart}${p.search}${p.hash}`;
  } catch {
    return s.replace(/\/+$/, '');
  }
};
const techLinks = (t) => {
  const shown = (t.links || []).filter((x) => !x.pending && !x.localOnly && (x.href || x.page));
  const links = shown.map((x) => ({ label: x.label, url: siteHref(x) }));
  if (t.jumpLink) links.push({ label: t.jumpLink.label, url: siteHref(t.jumpLink) });
  return links;
};
const isExtUrl = (u) => {
  try {
    const p = new URL(u);
    return (p.protocol === 'https:' || p.protocol === 'http:') && p.origin !== SITE_URL;
  } catch {
    return false;
  }
};
const addTag = (entry, tag) => { if (tag && !entry.tags.includes(tag)) entry.tags.push(tag); };
const mergeUniqueLinks = (target, additions) => {
  const seen = new Set(target.filter((l) => l.url).map((l) => normUrl(l.url)));
  let changed = false;
  for (const l of additions) {
    if (!l.url) continue;
    const key = normUrl(l.url);
    if (seen.has(key)) continue;
    seen.add(key);
    target.push(l);
    changed = true;
  }
  return changed;
};

export function loadSite() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/content.js'), 'utf8'), sandbox);
  return sandbox.window.SITE;
}

export function entries(siteOverride = null) {
  const S = siteOverride || loadSite();
  const out = [];
  const ids = new Set();
  const uniq = (base) => { let id = base, k = 2; while (ids.has(id)) id = `${base}-${k++}`; ids.add(id); return id; };

  // autoAnchor, as in index.html: explicit anchors anywhere in SITE are taken first.
  const used = new Set();
  (function walk(o) { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (typeof o.anchor === 'string') used.add(o.anchor); Object.values(o).forEach(walk); } })(S);
  const autoAnchor = (item, prefix, text) => {
    if (item.anchor) return item.anchor;
    const base = prefix + slug(text);
    let id = base, k = 2; while (used.has(id)) id = `${base}-${k++}`;
    used.add(id); return id;
  };

  // ---- Written & Spoken Words ----
  const blogByTitle = new Map();
  for (const p of S.blog) {
    const podcast = p.kind === 'Podcast';
    const m = String(p.kind || '').match(/^([^(]+?)\s*(?:\(([^)]*)\))?$/) || [];
    const section = podcast ? 'Podcasts' : 'Writing';
    const links = [];
    if (p.canonical) links.push({ label: 'Canonical page', url: `${SITE_URL}${p.canonical}` });
    if (p.href) links.push({ label: platform(p.href), url: p.href });
    for (const l of p.links || []) links.push({ label: l.label, url: siteHref(l) });
    const anchor = autoAnchor(p, podcast ? 'speaking-' : 'writing-', p.title);
    const baseText = [p.sub, p.desc, p.credit && `Credit: ${p.credit}`].filter(Boolean).map(strip).join('\n\n');
    const entry = {
      id: uniq(anchor),
      title: strip(p.title),
      kind: (m[1] || p.kind || 'Writing').trim(),
      date: isoDate(p.date),
      url: `${SITE_URL}/#blog/${anchor}`,
      tags: [m[2]].filter(Boolean),
      text: [baseText, links.length ? mdLinks(links) : ''].filter(Boolean).join('\n\n'),
      links,
      page: 'blog', section, original: p.href || null,
    };
    out.push(entry);
    const key = normTitle(p.title);
    const extUrls = new Set(links.map((l) => l.url).filter(isExtUrl).map(normUrl));
    if (!blogByTitle.has(key)) blogByTitle.set(key, []);
    blogByTitle.get(key).push({ entry, date: entry.date, extUrls, baseText });
  }

  // ---- Selected Works (Photography is a grid of Instagram posts: one entry for the section) ----
  // In the order index.html draws them, so a title used twice gets its -2 on the same entry as on the site.
  const WORKS = [['discography', 'Discography'], ['djMixes', 'DJ Mixes (A&R)'], ['soundtracks', 'Soundtracks & Scores'], ['filmography', 'Filmography'], ['art', 'Art'], ['design', 'Art Direction & Design'], ['photography', 'Photography'], ['fashion', 'Fashion']];
  for (const [key, section] of WORKS) {
    if (key === 'photography') {
      const n = new Set((S.works.photography || []).map((x) => x.url)).size;
      out.push({ id: uniq(secId(section)), title: section, kind: section, date: null, url: `${SITE_URL}/#works/${secId(section)}`, text: `${n} posts of photography, with dates, places and captions.`, page: 'works', section });
      continue;
    }
    for (const w of S.works[key] || []) {
      const anchor = autoAnchor(w, 'works-', w.title);
      const links = [];
      if (w.href) links.push({ label: platform(w.href), url: w.href });
      if (w.altHref) links.push({ label: platform(w.altHref), url: w.altHref });
      for (const x of w.extraLinks || []) links.push({ label: x.label, url: siteHref(x) });
      if (w.essay) links.push({ label: 'Essay (Liner Notes)', url: w.essay });
      for (const t of w.tracks || []) links.push({ label: t.name, url: t.href });
      const who = [w.artist && (w.alias ? `${w.artist} (${w.alias})` : w.artist), w.director && `Directed by ${w.director}`].filter(Boolean).join('. ');
      const detail = [w.type, w.medium, w.note, w.role].filter(Boolean).join(' · ');
      const text = [w.subtitle, who, detail, w.story, w.credits && w.credits.join('; '), w.jump && `${w.jump.lead} ${w.jump.text}`].filter(Boolean).map(strip).join('\n\n');
      out.push({
        id: uniq(anchor),
        title: strip(w.title),
        kind: section,
        date: isoDate(w.year),
        url: `${SITE_URL}/#works/${anchor}`,
        people: [...names(w.artist), ...names(w.director)],
        tags: [w.type, w.medium].filter(Boolean).map(strip),
        text: [text, links.length ? mdLinks(links) : ''].filter(Boolean).join('\n\n'),
        links,
        page: 'works', section, year: w.year || null, role: w.role || null,
      });
    }
  }

  // ---- Technology & Research: each section, then each project in it ----
  // Resolve alsoIn teasers before emitting so merging is order-independent and scoped to the named group.
  const canonicalByGroup = new Map();
  for (const g of S.techGroups) {
    const gk = normTitle(g.label);
    const list = [];
    for (const t of g.items) {
      if (t.alsoIn) continue;
      list.push({
        item: t,
        titleKey: normTitle(t.name),
        descKey: normTitle(t.desc),
        linkUrls: new Set(techLinks(t).map((l) => l.url).filter(Boolean).map(normUrl)),
      });
    }
    if (list.length) canonicalByGroup.set(gk, list);
  }
  const mergedTeasers = new Set();
  const alsoInExtras = new Map();
  for (const g of S.techGroups) {
    const groupLabel = strip(g.label);
    for (const t of g.items) {
      if (!t.alsoIn) continue;
      const candidates = canonicalByGroup.get(normTitle(t.alsoIn)) || [];
      const tTitle = normTitle(t.name);
      const tDesc = normTitle(t.desc);
      const links = techLinks(t);
      const tUrls = links.map((l) => l.url).filter(Boolean).map(normUrl);
      const match = candidates.find((c) => c.titleKey === tTitle)
        || (tDesc && candidates.find((c) => c.descKey === tDesc && tUrls.some((u) => c.linkUrls.has(u))));
      if (!match) continue;
      mergedTeasers.add(t);
      if (!alsoInExtras.has(match.item)) alsoInExtras.set(match.item, []);
      alsoInExtras.get(match.item).push({ group: groupLabel, links });
    }
  }
  for (const g of S.techGroups) {
    const gid = secId(g.label);
    const groupLabel = strip(g.label);
    if (g.sub !== 2) {
      out.push({ id: uniq(gid), title: groupLabel, kind: 'Tech section', date: null, url: `${SITE_URL}/#tech/${gid}`, text: strip(g.intro || ''), links: (g.introLinks || []).map((l) => ({ label: l.label, url: siteHref(l) })), page: 'tech', section: groupLabel });
    }
    for (const t of g.items) {
      // Keep autoAnchor call order identical to index.html even for skipped cross-listings.
      const anchor = autoAnchor(t, 'tech-', t.name);
      if (mergedTeasers.has(t)) continue;
      const links = techLinks(t);
      const extras = alsoInExtras.get(t) || [];
      const key = normTitle(t.name);
      const techDate = isoDate(t.when) || isoDate(t.year);
      const blogMatches = blogByTitle.get(key) || [];
      const blogMatch = techDate && blogMatches.find((b) => (
        b.date && b.date === techDate && links.some((l) => isExtUrl(l.url) && b.extUrls.has(normUrl(l.url)))
      ));
      if (blogMatch) {
        addTag(blogMatch.entry, groupLabel);
        let changed = mergeUniqueLinks(blogMatch.entry.links, links);
        for (const extra of extras) {
          addTag(blogMatch.entry, extra.group);
          if (mergeUniqueLinks(blogMatch.entry.links, extra.links)) changed = true;
        }
        if (changed) {
          blogMatch.entry.text = [blogMatch.baseText, blogMatch.entry.links.length ? mdLinks(blogMatch.entry.links) : ''].filter(Boolean).join('\n\n');
        }
        continue;
      }
      const baseText = [
        t.desc,
        t.credit && `Credit: ${[t.company, ...[].concat(t.credit)].filter(Boolean).join(' · ')}`,
        t.note && `Project note: ${t.note}`,
      ].filter(Boolean).map((s) => String(s).replace(/<[^>]+>/g, '')).join('\n\n');
      const entry = {
        id: uniq(anchor),
        title: strip(t.name),
        kind: 'Project',
        date: techDate,
        url: `${SITE_URL}/#tech/${anchor}`,
        people: [].concat(t.credit || []).map(strip).filter((c) => !/:/.test(c)),
        tags: [groupLabel, t.status, !isoDate(t.when) && t.when].filter(Boolean),
        text: [baseText, links.length ? mdLinks(links) : ''].filter(Boolean).join('\n\n'),
        links,
        page: 'tech', section: groupLabel, status: t.status || null,
      };
      if (extras.length) {
        let changed = false;
        for (const extra of extras) {
          addTag(entry, extra.group);
          if (mergeUniqueLinks(entry.links, extra.links)) changed = true;
        }
        if (changed) {
          entry.text = [baseText, entry.links.length ? mdLinks(entry.links) : ''].filter(Boolean).join('\n\n');
        }
      }
      out.push(entry);
    }
  }

  // ---- Playlists (Memories) ----
  for (const pl of S.playlists) {
    const anchor = autoAnchor(pl, 'pl-', pl.title);
    const links = [];
    if (pl.href) links.push({ label: 'Apple Music', url: pl.href });
    if (pl.writing) links.push({ label: 'Essay (Liner Notes)', url: pl.writing });
    if (pl.jump) links.push({ label: pl.jump.label, url: siteHref(pl.jump) });
    out.push({
      id: uniq(anchor), title: strip(pl.title), kind: 'Playlist', date: isoDate(pl.date),
      url: `${SITE_URL}/#playlists/${anchor}`,
      tags: ['taste'],
      text: [strip(pl.sub), links.length ? mdLinks(links) : ''].filter(Boolean).join('\n\n'),
      links, page: 'playlists', section: 'Memories',
    });
  }

  // ---- Profile: the chapters (one block on the page), and Through the years ----
  for (const ch of S.profile.chapters) {
    const lines = [ch.body, ...(ch.lines || []).map((l) => `${l.company} · ${l.role}`), ...(ch.items || []).map((it) => `${it.name}: ${it.desc}`)].filter(Boolean).map(strip);
    out.push({ id: uniq(`profile-${slug(ch.title)}`), title: strip(ch.title), kind: 'Profile', date: isoDate(ch.period), url: `${SITE_URL}/#profile/profile-chapters`, text: [ch.period, ...lines].join('\n\n'), page: 'profile', section: 'Profile', period: ch.period });
  }
  if (S.profile.years) {
    out.push({ id: uniq('profile-years'), title: strip(S.profile.years.title || 'Through the years'), kind: 'Profile', date: null, url: `${SITE_URL}/#profile/profile-years`, text: strip(S.profile.years.intro || ''), page: 'profile', section: 'Profile' });
  }
  return out;
}

// Run directly: write mcp/entries.json and print the counts.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const list = entries();
  const file = path.join(ROOT, 'mcp', 'entries.json');
  fs.writeFileSync(file, JSON.stringify({ entries: list }, null, 2) + '\n');
  const kinds = {};
  for (const e of list) kinds[e.kind] = (kinds[e.kind] || 0) + 1;
  console.log(`${list.length} entries → ${path.relative(ROOT, file)}`);
  console.log(kinds);
}
