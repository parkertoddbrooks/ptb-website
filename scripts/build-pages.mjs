// Keep the Notebook's catalog IDs, including duplicate suffixes, as permanent paths.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { entries } from '../mcp/build-index.mjs';
import { standaloneShell } from './site-shell.mjs';

const sections = { profile: 'profile', blog: 'writing', works: 'works', tech: 'technology', playlists: 'playlists' };
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const join = parts => [...new Set(parts.filter(Boolean))].join(' · ');
const paragraphs = body => (body || '').split(/\n+/).filter(Boolean)
  .map(line => `<p>${esc(line).replace(/\*([^*]+)\*/g, '<em>$1</em>')}</p>`).join('\n');

// Remove unpublished records before flattening nested links, credits and cross-listings.
function published(value) {
  if (value?.pending || value?.localOnly) return undefined;
  if (Array.isArray(value)) return value.map(published).filter(item => item !== undefined);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, published(v)]));
}

export function archive(site) {
  const data = published(site);
  const catalog = entries(data);
  const pages = [];
  for (const [page, dir] of Object.entries(sections)) {
    const label = data.nav.find(n => n.id === page).label;
    const records = catalog.filter(e => e.page === page);
    const section = { page, label, route: `/${dir}/`, records };
    pages.push(section);
    for (const entry of records) {
      if (page === 'profile' || entry.kind === 'Tech section' || entry.kind === 'Photography') continue;
      if (!/^[a-z0-9-]+$/.test(entry.id)) throw Error('Unsafe archive ID: ' + entry.id);
      entry.route = section.route + entry.id + '/';
      pages.push({ page, label, route: entry.route, entry, section });
    }
  }
  return { data, pages };
}

function links(items = []) {
  const seen = new Set();
  return items.map(({ url, label }) => {
    if (!url || seen.has(url) || !/^https?:\/\//i.test(url)) return '';
    seen.add(url);
    return `<p><a href="${esc(url)}">${esc(label)}</a></p>`;
  }).join('');
}

function gallery(photos) {
  return `<div class="photos">${photos.map(p => {
    const caption = join([p.year || p.date, p.title, p.place || p.location, p.format, p.credit, p.caption, p.pictured, p.note]);
    return `<figure><a href="/${esc(p.src)}"><img src="/${esc(p.thumb || p.src)}" loading="lazy" alt="${esc(p.alt || caption)}"></a>
<figcaption>${esc(caption)}${p.url ? ` <a href="${esc(p.url)}">Original post</a>` : ''}</figcaption></figure>`;
  }).join('\n')}</div>`;
}

function profile(p) {
  return [
    paragraphs(p.body),
    ...p.chapters.map(c => `<section>
<h2>${esc(c.title)}</h2><p class="meta">${esc(c.period)}</p>
${paragraphs(c.body)}
${(c.lines || []).map(l => paragraphs(join([l.company, l.role]))).join('')}
${(c.items || []).map(i => paragraphs(join([i.name, i.desc]))).join('')}
${c.link ? `<p><a href="${esc(c.link.href.replace(/^#/, '/#'))}">${esc(c.link.label)}</a></p>` : ''}
</section>`),
    p.philosophy && `<h2>${esc(p.philosophy.title)}</h2>${paragraphs(p.philosophy.body)}`,
    p.years && `<h2>${esc(p.years.title)}</h2>${paragraphs(p.years.intro)}${gallery(p.years.photos)}`,
  ].filter(Boolean).join('\n');
}

function listing({ page, records }, site) {
  if (page === 'profile') return profile(site.profile);
  const groups = new Map();
  for (const record of records) {
    if (!groups.has(record.section)) groups.set(record.section, []);
    groups.get(record.section).push(record);
  }
  const intro = page === 'tech' ? paragraphs(site.techBackground?.text) : '';
  return intro + [...groups].map(([heading, items]) => {
    const rows = items.filter(e => e.route).map(e => `<li><a href="${e.route}"><span>${esc(e.title)}</span>
<span class="meta">${esc(join([e.kind !== heading && e.kind, e.year || e.date]))}</span></a></li>`);
    const group = items.find(e => e.kind === 'Tech section');
    return `<section><h2>${esc(heading)}</h2>
${group ? paragraphs(group.text) + links(group.links) : ''}
${heading === 'Photography' ? gallery(site.works.photography) : ''}
${rows.length ? `<ul class="entries">${rows.join('\n')}</ul>` : ''}
</section>`;
  }).join('\n');
}

function detail(e, site, playlists) {
  // The catalog appends Markdown links to the prose. Use the structured links below.
  const text = e.text.replace(/(?:^|\n)- \[.*?\]\(.*\)$/gm, '').trim();
  const meta = join([e.kind, e.year || e.date, ...e.tags]);
  const pic = e.page === 'blog' && site.blog.find(post => post.anchor === e.id)?.pic;
  const playlist = e.page === 'playlists' && playlists.find(p => !p.localOnly && !p.pending && p.url && e.links.some(l => l.url === p.url));
  const tracks = playlist?.tracks?.filter(t => !t.localOnly && !t.pending).map(t => `<li>${esc(t.title)} <span>${esc(t.artist)}</span></li>`);
  const body = [
    `<p class="meta">${esc(meta)}</p>`,
    paragraphs(text),
    pic && gallery([pic]),
    links(e.links),
    tracks?.length && `<h2>Tracklist</h2><ol class="tracks">${tracks.join('\n')}</ol>`,
  ].filter(Boolean).join('\n');
  const type = { blog: e.kind === 'Podcast' ? 'PodcastEpisode' : 'Article', works: 'CreativeWork',
    tech: 'CreativeWork', playlists: 'MusicPlaylist' }[e.page];
  return { body, type, title: join([e.title, e.kind, e.year || e.date]),
    description: join([e.title, meta, text.replaceAll('*', '')]).replace(/\s+/g, ' ').slice(0, 180).trim() };
}

export function buildPages(root, origin, html, site) {
  const { data, pages } = archive(site);
  const { header, footer, assets } = standaloneShell(html, data, root);
  const css = 'css/archive-page.css';
  const hash = createHash('sha256').update(fs.readFileSync(path.join(root, css))).digest('hex').slice(0, 8);
  const styles = [...assets.css, `/${css}?v=${hash}`].map(href => `<link rel="stylesheet" href="${href}">`).join('\n');
  const scripts = assets.js.map(src => `<script src="${src}"></script>`).join('\n');
  const { playlists } = JSON.parse(fs.readFileSync(path.join(root, 'data/tracklists.json'), 'utf8'));
  const urls = [];
  for (const item of pages) {
    const { page, route, label, section, entry } = item;
    const url = origin + route;
    const name = entry?.title || label;
    const intro = page === 'profile' ? data.profile.intro : data.intros[page];
    const content = entry ? detail(entry, data, playlists) : {
      title: label, description: intro, type: page === 'profile' ? 'ProfilePage' : 'CollectionPage',
      body: `<p class="intro">${esc(intro)}</p>\n` + listing(item, data),
    };
    const title = join([content.title, data.name]);
    const crumbs = [[data.name, '/']];
    if (entry) crumbs.push([label, section.route]);
    crumbs.push([name, route]);
    const schema = { '@context': 'https://schema.org', '@graph': [
      { '@type': content.type, name, url, description: content.description,
        mainEntity: page === 'profile' ? { '@type': 'Person', name: data.name } : undefined },
      { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, href], i) =>
        ({ '@type': 'ListItem', position: i + 1, name, item: origin + href })) },
    ] };
    const notebook = entry ? '/' + new URL(entry.url).hash : '/#' + page;
    const doc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(content.description)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(content.description)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="${content.type === 'Article' ? 'article' : 'website'}">
<meta property="og:image" content="${origin}/media/images/profile-photo-josh-caldwell.jpg">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
${styles}
</head>
<body>
<a href="#main" class="skip-link">Skip to content</a>
<div class="shell">
${header}
<main id="main">
<nav class="meta" aria-label="Notebook archive">${pages.filter(p => !p.entry).map(p =>
      `<a href="${p.route}"${p.route === route ? ' aria-current="page"' : ''}>${esc(p.label)}</a>`).join(' ')}</nav>
<article>
<h1>${esc(name)}</h1>
${content.body}
<p class="notebook"><a href="${esc(notebook)}">Open in the interactive Notebook</a></p>
</article>
</main>
${footer}
</div>
${scripts}
</body>
</html>
`.replaceAll('\u2014', '–');
    if (/localOnly|\bpending\b/i.test(doc))
      throw Error('Private content in ' + route);
    const dir = path.join(root, route);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), doc);
    urls.push(url);
  }
  console.log(`${urls.length} archive pages`);
  return urls;
}
