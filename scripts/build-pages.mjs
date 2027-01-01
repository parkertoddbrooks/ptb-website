// Keep the Notebook's catalog IDs, including duplicate suffixes, as permanent paths.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { entries } from '../mcp/build-index.mjs';
import { standaloneShell } from './site-shell.mjs';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sections = { profile: 'profile', blog: 'writing', works: 'works', tech: 'technology', playlists: 'playlists' };
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const join = parts => [...new Set(parts.filter(Boolean))].join(' · ');
const paragraphs = body => (body || '').split(/\n+/).filter(Boolean)
  .map(line => `<p>${esc(line).replace(/\*([^*]+)\*/g, '<em>$1</em>')}</p>`).join('\n');

const WRITING_ROUTE_RE = /^\/writing\/[a-z0-9-]+\/$/;
const WRITING_VER_ROUTE_RE = /^\/writing\/[a-z0-9-]+\/v[1-9][0-9]*\.[0-9]{1,2}\/$/;
const VERSION_RE = /^[1-9][0-9]*\.[0-9]{1,2}$/;
const parseVersionParts = v => {
  const [maj, min] = String(v).split('.');
  return [Number(maj), Number((min || '0').padEnd(2, '0'))];
};
const compareVersionsDesc = (a, b) => {
  const pa = parseVersionParts(a), pb = parseVersionParts(b);
  return pb[0] - pa[0] || pb[1] - pa[1];
};
const PUBLIC_REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const PRIVATE_REPO_RE = /(?:^|[-_/])private\b/i;
const SHA_RE = /^[0-9a-f]{40}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PUBLIC_MD_PATH_RE = /^[a-z0-9][a-z0-9._/-]*\.md$/i;
const hasPrivateHtmlHeading = html => [...String(html || '').matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi)]
  .some(([, inner]) => /^private\s*:/i.test(inner.replace(/<[^>]+>/g, '').trim()));
const assertPublicHtml = (doc, route) => {
  if (/localOnly|\bpending\b/i.test(doc) || hasPrivateHtmlHeading(doc)) {
    throw Error('Private content in ' + route);
  }
};

function loadCanonicalDocs(root = DEFAULT_ROOT) {
  const byAnchor = new Map();
  const manifestPath = path.join(root, 'data/writing-manifest.json');
  if (!fs.existsSync(manifestPath)) return byAnchor;
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  for (const piece of manifest.pieces || []) {
    if (!/^[a-z0-9-]+$/.test(piece.slug || '')) throw Error('Unsafe writing slug: ' + piece.slug);
    const docPath = path.join(root, 'data/writing', `${piece.slug}.json`);
    if (!fs.existsSync(docPath)) continue;
    const doc = JSON.parse(fs.readFileSync(docPath, 'utf8'));
    if (!WRITING_ROUTE_RE.test(doc.route || '')) throw Error('Unsafe canonical route: ' + doc.route);
    if (doc.legacyRoute !== undefined && doc.legacyRoute !== '') {
      if (!WRITING_ROUTE_RE.test(doc.legacyRoute) || doc.legacyRoute === doc.route) {
        throw Error('Unsafe legacy route: ' + doc.legacyRoute);
      }
    }
    if (!doc.siteAnchor || byAnchor.has(doc.siteAnchor)) {
      throw Error('Invalid or duplicate canonical siteAnchor: ' + doc.siteAnchor);
    }
    if (doc.version !== undefined && !VERSION_RE.test(String(doc.version))) {
      throw Error('Invalid canonical version: ' + doc.version);
    }
    if (doc.versionDate !== undefined && !DATE_RE.test(doc.versionDate)) {
      throw Error('Invalid canonical versionDate: ' + doc.versionDate);
    }
    if (doc.publicRepo !== undefined || doc.publicCommit !== undefined || doc.publicPath !== undefined) {
      if (!PUBLIC_REPO_RE.test(doc.publicRepo || '') || PRIVATE_REPO_RE.test(doc.publicRepo || '')) {
        throw Error('Invalid or private publicRepo: ' + doc.publicRepo);
      }
      if (!SHA_RE.test(doc.publicCommit || '')) {
        throw Error('Invalid publicCommit: ' + doc.publicCommit);
      }
      if (!PUBLIC_MD_PATH_RE.test(doc.publicPath || '') || doc.publicPath.includes('..')) {
        throw Error('Invalid publicPath: ' + doc.publicPath);
      }
    }
    if (doc.versions !== undefined) {
      if (!Array.isArray(doc.versions) || !doc.versions.length) {
        throw Error('Invalid canonical versions list: ' + doc.slug);
      }
      const seenV = new Set();
      doc.versions = doc.versions.map(v => {
        if (!v || typeof v !== 'object') throw Error('Invalid canonical version entry: ' + doc.slug);
        const ver = String(v.version ?? '');
        if (!VERSION_RE.test(ver) || seenV.has(ver)) {
          throw Error('Invalid or duplicate canonical version: ' + v.version);
        }
        seenV.add(ver);
        if (!DATE_RE.test(v.date || '')) throw Error('Invalid canonical version date: ' + v.date);
        if (!PUBLIC_REPO_RE.test(v.publicRepo || '') || PRIVATE_REPO_RE.test(v.publicRepo || '')) {
          throw Error('Invalid or private version publicRepo: ' + v.publicRepo);
        }
        if (!SHA_RE.test(v.publicCommit || '')) throw Error('Invalid version publicCommit: ' + v.publicCommit);
        if (!PUBLIC_MD_PATH_RE.test(v.publicPath || '') || v.publicPath.includes('..')) {
          throw Error('Invalid version publicPath: ' + v.publicPath);
        }
        const expectedRoute = `${doc.route}v${ver}/`;
        if (!WRITING_VER_ROUTE_RE.test(expectedRoute) || v.route !== expectedRoute) {
          throw Error('Invalid canonical version route: ' + v.route);
        }
        return { ...v, version: ver };
      }).sort((a, b) => compareVersionsDesc(a.version, b.version));
    }
    byAnchor.set(doc.siteAnchor, doc);
  }
  return byAnchor;
}

// Remove unpublished records before flattening nested links, credits and cross-listings.
function published(value) {
  if (value?.pending || value?.localOnly) return undefined;
  if (Array.isArray(value)) return value.map(published).filter(item => item !== undefined);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, published(v)]));
}

export function archive(site, root = DEFAULT_ROOT) {
  const data = published(site);
  const catalog = entries(data);
  const canonicalDocs = loadCanonicalDocs(root);
  const pages = [];
  const redirects = [];
  const versions = [];
  const seenRoutes = new Set();
  const claimRoute = route => {
    if (seenRoutes.has(route)) throw Error('Duplicate route: ' + route);
    seenRoutes.add(route);
  };
  for (const [page, dir] of Object.entries(sections)) {
    const label = data.nav.find(n => n.id === page).label;
    const records = catalog.filter(e => e.page === page);
    const section = { page, label, route: `/${dir}/`, records };
    claimRoute(section.route);
    pages.push(section);
    for (const entry of records) {
      if (page === 'profile' || entry.kind === 'Tech section' || entry.kind === 'Photography') continue;
      if (!/^[a-z0-9-]+$/.test(entry.id)) throw Error('Unsafe archive ID: ' + entry.id);
      const canonicalDoc = page === 'blog' ? canonicalDocs.get(entry.id) : null;
      if (canonicalDoc) {
        if (!WRITING_ROUTE_RE.test(canonicalDoc.route)) throw Error('Unsafe canonical route: ' + canonicalDoc.route);
        entry.route = canonicalDoc.route;
        claimRoute(entry.route);
        if (canonicalDoc.legacyRoute !== undefined && canonicalDoc.legacyRoute !== '') {
          if (!WRITING_ROUTE_RE.test(canonicalDoc.legacyRoute) || canonicalDoc.legacyRoute === canonicalDoc.route) {
            throw Error('Unsafe legacy route: ' + canonicalDoc.legacyRoute);
          }
          claimRoute(canonicalDoc.legacyRoute);
          redirects.push({ route: canonicalDoc.legacyRoute, target: canonicalDoc.route });
        }
        pages.push({ page, label, route: entry.route, entry, section, canonicalDoc });
        if (canonicalDoc.versions?.length) {
          const latestVersion = canonicalDoc.versions[0].version;
          for (const ver of canonicalDoc.versions) {
            const verRoute = `${canonicalDoc.route}v${ver.version}/`;
            if (!WRITING_VER_ROUTE_RE.test(verRoute)) throw Error('Unsafe version route: ' + verRoute);
            claimRoute(verRoute);
            versions.push({
              page,
              label,
              route: verRoute,
              canonicalRoute: canonicalDoc.route,
              entry,
              section,
              canonicalDoc,
              versionObj: ver,
              isLatestVersion: ver.version === latestVersion,
            });
          }
        }
      } else {
        entry.route = section.route + entry.id + '/';
        claimRoute(entry.route);
        pages.push({ page, label, route: entry.route, entry, section });
      }
    }
  }
  return { data, pages, redirects, versions };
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

function renderCanonicalArticle({ item, data, origin, header, footer, styles, scripts }) {
  const { route, label, section, entry, canonicalDoc, versionObj = null, isLatestVersion = false } = item;
  const canonicalRoute = item.canonicalRoute || route;
  const isSnapshot = Boolean(versionObj);
  const isOlderVer = Boolean(versionObj && !isLatestVersion);
  const canonicalUrl = origin + canonicalRoute;
  const pageUrl = origin + route;
  const activeTitle = (isOlderVer && versionObj.title) ? versionObj.title : (canonicalDoc.title || entry.title);
  const name = activeTitle;
  const post = data.blog.find(p => p.canonical === canonicalRoute) || data.blog.find(p => p.anchor === entry.id) || data.blog.find(p => p.title === entry.title) || {};
  const baseKind = entry.kind || String(post.kind || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  const tags = entry.tags || [];
  const metaDate = post.date || entry.date || '';
  const activeSubtitle = isOlderVer && versionObj.subtitle !== undefined ? versionObj.subtitle : (canonicalDoc.subtitle || post.sub || '');
  const descRaw = String(post.desc || activeSubtitle || entry.title).replaceAll('*', '').replace(/\s+/g, ' ').trim();
  const description = descRaw.length > 200 ? descRaw.slice(0, 197).replace(/\s+\S*$/, '') + '...' : descRaw;
  const title = isSnapshot ? join([name, `v ${versionObj.version}`, data.name]) : join([name, data.name]);
  const cover = (isOlderVer && versionObj.cover !== undefined) ? versionObj.cover : (canonicalDoc.cover || null);
  const ogImage = cover ? origin + cover.src : `${origin}/media/images/profile-photo-josh-caldwell.jpg`;
  const alsoOn = (post.links || []).filter(l => l && l.href && /^https?:\/\//i.test(l.href));
  const related = (post.links || []).filter(l => l && l.page);
  const toc = (isOlderVer && versionObj.toc) ? versionObj.toc : (canonicalDoc.toc || []);
  const bodyHtml = (isOlderVer && versionObj.bodyHtml !== undefined) ? versionObj.bodyHtml : canonicalDoc.bodyHtml;
  const markdownText = (isOlderVer && versionObj.markdown !== undefined) ? versionObj.markdown : (canonicalDoc.markdown || '');
  const readTimeRaw = (isOlderVer && versionObj.readTime !== undefined) ? versionObj.readTime : canonicalDoc.readTime;
  const railRow = (lbl, content, cls = '', attrs = '') => content ? `<div class="ppC-row${cls ? ' ' + cls : ''}"${attrs}><span class="pp-label">${esc(lbl)}</span>${content}</div>` : '';
  const subtitle = activeSubtitle;
  const bylineHtml = post.credit
    ? `<p class="ppC-byline">${String(post.credit).trim().split(/\s+(?=Published by )/i).map(esc).join('<br>')}</p>`
    : '';
  const summaryRaw = String(post.desc || '').trim();
  const summaryHtml = summaryRaw
    ? `<div class="ppC-val ppC-summary">${esc(summaryRaw).replace(/\*([^*]+)\*/g, '<em>$1</em>')}</div>`
    : '';
  const alsoHtml = alsoOn.length
    ? `<div class="ppC-srcs">${alsoOn.map(l => `<a class="pp-src" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} <span class="pp-arr" aria-hidden="true">↗</span></a>`).join('')}</div>`
    : '';
  const relHtml = related.length
    ? `<div class="ppC-srcs">${related.map(l => `<a class="pp-src" href="/#${esc(l.page)}${l.section ? '/' + esc(l.section) : ''}">${esc(String(l.label || '').replace(/^Related:\s*/i, ''))} <span class="pp-arr" aria-hidden="true">→</span></a>`).join('')}</div>`
    : '';
  const tocHtml = toc.length
    ? toc.map(s => `<a class="ppC-toc" href="#${esc(s.id)}">${esc(s.title)}</a>`).join('')
    : '';
  const shareHtml = `<div class="ppC-actions"><button type="button" class="pp-act" data-copy-link>Copy link</button><button type="button" class="pp-act" data-copy-md>Copy Markdown</button><button type="button" class="pp-act" data-copy-ai>Copy for AI</button></div>`;
  const githubIcon = `<svg class="pp-gh-ico" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>`;
  const chevIcon = `<svg class="pp-rev-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>`;
  const checkIcon = `<svg class="pp-rev-opt-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>`;
  const verList = (canonicalDoc.versions && canonicalDoc.versions.length)
    ? canonicalDoc.versions
    : (canonicalDoc.publicRepo && canonicalDoc.publicCommit && canonicalDoc.publicPath
      ? [{
          version: String(canonicalDoc.version || '1.0'),
          date: canonicalDoc.versionDate || canonicalDoc.date || metaDate,
          route: `${canonicalRoute}v${canonicalDoc.version || '1.0'}/`,
          publicRepo: canonicalDoc.publicRepo,
          publicCommit: canonicalDoc.publicCommit,
          publicPath: canonicalDoc.publicPath,
        }]
      : []);
  let revRailHtml = '';
  let revFootHtml = '';
  let revBannerHtml = '';
  let mdVersionFooter = '';
  let revDateModified = canonicalDoc.versionDate || canonicalDoc.date || entry.date;
  if (verList.length) {
    const latestVer = verList[0];
    const activeVer = versionObj || latestVer;
    const activePublicRepo = activeVer.publicRepo;
    const activePublicCommit = activeVer.publicCommit;
    const activePublicPath = activeVer.publicPath;
    const githubFileUrl = `https://github.com/${activePublicRepo}/blob/${activePublicCommit}/${activePublicPath}`;
    const githubHistoryUrl = `https://github.com/${activePublicRepo}/commits/main/${activePublicPath}`;
    const verDateDisplay = String(activeVer.date || canonicalDoc.versionDate || canonicalDoc.date || metaDate).replace(/-/g, '.');
    revDateModified = activeVer.date || revDateModified;
    const renderVerMenu = () => {
      const itemsHtml = verList.map(v => {
        const isCurrent = v.version === activeVer.version;
        const isLatest = v.version === latestVer.version;
        const vDate = String(v.date || '').replace(/-/g, '.');
        const href = isLatest ? canonicalRoute : v.route;
        const subParts = [v.summary ? esc(v.summary) : '', esc(v.publicCommit.slice(0, 7))].filter(Boolean).join(' · ');
        return `<a class="pp-rev-opt${isCurrent ? ' is-current' : ''}" href="${esc(href)}"${isCurrent ? ' aria-current="page"' : ''}><span class="pp-rev-opt-top">${checkIcon}<span class="pp-rev-opt-title">v ${esc(v.version)} · ${esc(vDate)}</span>${isLatest ? '<span class="pp-rev-badge">Latest</span>' : ''}</span><span class="pp-rev-opt-sub">${subParts}</span></a>`;
      }).join('');
      return `<div class="pp-rev-menu" role="region" aria-label="Article versions"><div class="pp-rev-list">${itemsHtml}</div><div class="pp-rev-menu-foot"><a class="pp-rev-gh-item" href="${esc(githubFileUrl)}" target="_blank" rel="noopener">${githubIcon}<span>View v ${esc(activeVer.version)} on GitHub</span><span class="pp-arr" aria-hidden="true">↗</span></a><a class="pp-rev-gh-item" href="${esc(githubHistoryUrl)}" target="_blank" rel="noopener">${githubIcon}<span>Commit history</span><span class="pp-arr" aria-hidden="true">↗</span></a></div></div>`;
    };
    const revMenuHtml = renderVerMenu();
    revRailHtml = `<details class="pp-rev-drop" data-rev-drop><summary class="pp-rev-trigger"><span class="pp-rev-trigger-txt">v ${esc(activeVer.version)} · ${esc(verDateDisplay)}</span>${chevIcon}</summary>${revMenuHtml}</details>`;
    const footTriggerLabel = `Version ${esc(activeVer.version)} · ${esc(verDateDisplay)}`;
    revFootHtml = `<div class="pp-rev-foot" aria-label="Article version and source"><details class="pp-rev-drop pp-rev-drop--foot" data-rev-drop><summary class="pp-rev-trigger pp-rev-trigger--foot"><span class="pp-rev-trigger-txt">${footTriggerLabel}</span>${chevIcon}</summary>${revMenuHtml}</details></div>`;
    mdVersionFooter = `Version ${activeVer.version} · ${verDateDisplay} · [View on GitHub](${githubFileUrl})`;
    if (isOlderVer) {
      revBannerHtml = `<div class="pp-rev-banner" role="note"><span>Viewing v ${esc(activeVer.version)} (${esc(verDateDisplay)})</span><a href="${esc(canonicalRoute)}">Return to latest <span class="pp-arr" aria-hidden="true">→</span></a></div>`;
    }
  }
  const shareIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>`;
  const barHtml = `<div class="ppC-bar" data-article-bar hidden>
<button type="button" class="ppC-toggle" data-rail-toggle aria-expanded="true" aria-controls="ppC-rail" aria-label="Hide article details" title="Hide article details">
<svg class="ppC-ico-hide" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/></svg>
<svg class="ppC-ico-show" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/></svg>
<span data-rail-toggle-lbl>Hide</span>
</button>
<div class="ppC-bar-tools">
<button type="button" class="ppC-tool" data-share-open aria-label="Share" title="Share" aria-haspopup="dialog" aria-expanded="false" aria-controls="pp-sh-sheet">${shareIcon}<span class="ppC-tool-lbl">Share</span></button>
<button type="button" class="ppC-tool ppC-tool-aa" data-text-open aria-label="Text settings" title="Text settings" aria-haspopup="dialog" aria-expanded="false" aria-controls="pp-ts-sheet"><span class="ppC-aa" aria-hidden="true"><span class="ppC-aa-s">a</span><span class="ppC-aa-l">A</span></span><span class="ppC-tool-lbl">Text</span></button>
</div>
<span class="ppC-col-pct" data-read-pct aria-label="Reading progress">00%</span>
</div>`;
  const readTimeText = readTimeRaw ? String(readTimeRaw).trim().toUpperCase() + ' READ' : '';
  const progRow = `<div class="ppC-row ppC-prog-row"><div class="ppC-prog" data-read-prog aria-label="Reading progress" hidden><span class="ppC-prog-bar" aria-hidden="true"><b></b>${'░'.repeat(22)}</span><span class="ppC-prog-pct">00%</span></div>${readTimeText ? `<div class="ppC-prog-time">${esc(readTimeText)}</div>` : ''}</div>`;
  const mobProgHtml = `<div class="ppC-mob-prog" data-mob-prog hidden><div class="ppC-prog" data-read-prog aria-label="Reading progress" hidden><span class="ppC-prog-bar" aria-hidden="true"><b></b>${'░'.repeat(22)}</span><span class="ppC-prog-pct">00%</span></div>${readTimeText ? `<span class="ppC-prog-time">${esc(readTimeText)}</span>` : ''}</div>`;
  const rail = `<div class="ppC-aside">
${barHtml}
<aside id="ppC-rail" class="ppC-rail" aria-label="Article details">
${railRow('Publish date', metaDate ? `<div class="ppC-val mono">${esc(metaDate)}</div>` : '')}
${revRailHtml ? railRow('Version', revRailHtml, 'ppC-rev-row') : ''}
${railRow('Summary', summaryHtml)}
${progRow}
${railRow('Kind', baseKind ? `<div class="ppC-val">${esc(baseKind)}</div>` : '')}
${railRow('Tags', tags.length ? `<div class="ppC-val">${esc(tags.join(' · '))}</div>` : '')}
${railRow('Related', relHtml)}
${railRow('Also on', alsoHtml)}
${railRow('Contents', tocHtml, 'ppC-tocrow')}
${railRow('Share', shareHtml, 'ppC-share-row', ' data-share-row hidden')}
</aside>
</div>`;
  const coverHtml = cover
    ? `<figure class="pp-fig"><img src="${esc(cover.src)}"${cover.width ? ` width="${Number(cover.width)}"` : ''}${cover.height ? ` height="${Number(cover.height)}"` : ''} alt="${esc(cover.alt || name)}">${cover.caption ? `<figcaption>${esc(cover.caption)}</figcaption>` : ''}</figure>`
    : '';
  const writtenByMatch = String(post.credit || '').match(/Written by\s+([^.]+)\./i);
  const publisherObj = { '@type': 'Person', name: data.name, url: origin + '/' };
  const authorList = writtenByMatch
    ? writtenByMatch[1].split(/\s*(?:&|\band\b)\s*/i).map(s => s.trim()).filter(Boolean)
        .map(n => n.toLowerCase() === String(data.name || '').toLowerCase() ? publisherObj : { '@type': 'Thing', name: n })
    : [publisherObj];
  const authorObj = authorList.length === 1 ? authorList[0] : authorList;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: name,
        name,
        url: pageUrl,
        description,
        datePublished: canonicalDoc.date || entry.date,
        dateModified: revDateModified,
        author: authorObj,
        publisher: publisherObj,
        image: ogImage,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: data.name, item: origin + '/' },
          { '@type': 'ListItem', position: 2, name: label, item: origin + section.route },
          { '@type': 'ListItem', position: 3, name, item: pageUrl },
        ],
      },
    ],
  };
  const copiedMarkdown = mdVersionFooter
    ? `${markdownText.trimEnd()}\n\n---\n\n${mdVersionFooter}\n`
    : markdownText;
  const mdJson = JSON.stringify({ title: name, by: post.credit || data.name, url: pageUrl, canonicalPath: canonicalRoute, markdown: copiedMarkdown }).replaceAll('<', '\\u003c');
  const sheetsHtml = `<div class="pp-scrim" id="pp-sh-scrim" hidden></div>
<div class="pp-sheet" id="pp-sh-sheet" role="dialog" aria-modal="true" aria-label="Share" hidden>
<div class="pp-sheet-head"><div class="pp-sheet-title">Share</div><div class="pp-sheet-sub" id="pp-sh-sub">${esc(name)}</div></div>
<div class="pp-sh-list">
<button type="button" class="pp-sh-item" id="pp-sh-copy-link"><span class="pp-sh-item-t">Copy link</span><span class="pp-sh-item-s">Current page or section</span></button>
<button type="button" class="pp-sh-item" id="pp-sh-native" hidden><span class="pp-sh-item-t">Share...</span><span class="pp-sh-item-s">System share sheet</span></button>
<button type="button" class="pp-sh-item" id="pp-sh-copy-md"><span class="pp-sh-item-t">Copy as Markdown</span><span class="pp-sh-item-s">Full public article text</span></button>
<button type="button" class="pp-sh-item" id="pp-sh-copy-ai"><span class="pp-sh-item-t">Copy for your AI</span><span class="pp-sh-item-s">Prompt plus full public Markdown</span></button>
</div>
<div class="pp-sheet-acts pp-sheet-acts-single">
<button type="button" class="pp-btn-done" id="pp-sh-done">Done</button>
</div>
</div>
<div class="pp-scrim" id="pp-ts-scrim" hidden></div>
<div class="pp-sheet" id="pp-ts-sheet" role="dialog" aria-modal="true" aria-label="Text settings" hidden>
<div class="pp-sheet-head"><div class="pp-sheet-title">Text settings</div></div>
<div class="pp-ts-row">
<div class="pp-ts-lbl"><span>Text size</span><span class="pp-ts-val" id="pp-ts-pct">100%</span></div>
<div class="pp-ts-slider">
<span class="pp-ta-s" aria-hidden="true">A</span>
<div class="pp-ts-range-box">
<input type="range" class="pp-ts-range" id="pp-ts-range" min="0" max="6" step="1" value="3" aria-label="Text size">
<div class="pp-ts-ticks" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
</div>
<span class="pp-ta-l" aria-hidden="true">A</span>
</div>
</div>
<div class="pp-ts-row">
<div class="pp-ts-lbl"><span>Font</span></div>
<div class="pp-ts-fonts">
<button type="button" class="pp-ts-font" data-font="default" aria-pressed="true"><span class="aa" style="font-family:var(--font-sans)">Aa</span><span class="nm">Default</span></button>
<button type="button" class="pp-ts-font" data-font="serif" aria-pressed="false"><span class="aa" style="font-family:Georgia, 'Times New Roman', serif">Aa</span><span class="nm">Serif</span></button>
<button type="button" class="pp-ts-font" data-font="classic" aria-pressed="false"><span class="aa" style="font-family:'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif">Aa</span><span class="nm">Classic</span></button>
<button type="button" class="pp-ts-font" data-font="mono" aria-pressed="false"><span class="aa" style="font-family:var(--font-mono)">Aa</span><span class="nm">Mono</span></button>
</div>
</div>
<div class="pp-ts-row">
<div class="pp-ts-lbl"><span>Theme</span></div>
<div class="pp-ts-themes">
<button type="button" class="pp-ts-theme" data-th="auto" aria-pressed="false">Auto</button>
<button type="button" class="pp-ts-theme" data-th="light" aria-pressed="true">White</button>
<button type="button" class="pp-ts-theme pp-ts-theme-paper" data-th="sepia" aria-pressed="false">Paper</button>
<button type="button" class="pp-ts-theme" data-th="black" aria-pressed="false">Black</button>
</div>
<div class="pp-ts-paper" id="pp-ts-paper-row" hidden>
<div class="pp-ts-lbl"><span>Paper tone</span><span class="pp-ts-val" id="pp-ts-paper-val">50%</span></div>
<div class="pp-ts-paper-slider">
<span class="pp-ts-swatch pp-ts-swatch-l" aria-hidden="true"></span>
<input type="range" class="pp-ts-paper-range" id="pp-ts-paper-range" min="0" max="100" step="1" value="50" aria-label="Paper warmth">
<span class="pp-ts-swatch pp-ts-swatch-r" aria-hidden="true"></span>
</div>
</div>
</div>
<div class="pp-sheet-acts">
<button type="button" class="pp-btn-reset" id="pp-ts-reset" disabled>Reset</button>
<button type="button" class="pp-btn-done" id="pp-ts-done">Done</button>
</div>
</div>`;
  const articleScript = `<script type="application/json" id="article-md">${mdJson}</script>
<script>
(() => {
  const el = document.getElementById('article-md');
  if (!el) return;
  let data = {};
  try { data = JSON.parse(el.textContent || '{}'); } catch { return; }
  const getPref = (k, d) => { try { const v = localStorage.getItem('ptb-reader:' + k); return v === null ? d : v; } catch { return d; } };
  const setPref = (k, v) => { try { localStorage.setItem('ptb-reader:' + k, v); } catch {} };
  const flash = (btn, okLabel, targetEl) => {
    const t = targetEl || btn;
    const orig = t.dataset.origLabel || (t.dataset.origLabel = t.textContent);
    clearTimeout(btn._t);
    t.textContent = okLabel;
    btn._t = setTimeout(() => { t.textContent = orig; }, 1500);
  };
  const copy = (text, btn, okLabel, targetEl) => {
    const done = ok => { if (ok) flash(btn, okLabel, targetEl); else flash(btn, 'Unable to copy', targetEl); };
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch {}
      ta.remove(); done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => done(true), fallback);
    } else fallback();
  };
  const currentUrl = () => location.origin + location.pathname + location.hash;
  const aiPrompt = () => 'Read and discuss "' + (data.title || document.title) + '"'
    + (data.by ? ' (' + data.by + ')' : '')
    + ' at ' + (data.url || (location.origin + location.pathname))
    + '. Here is the full public Markdown text:\\n\\n' + (data.markdown || '');
  const linkBtn = document.querySelector('[data-copy-link]');
  if (linkBtn) linkBtn.addEventListener('click', () => copy(currentUrl(), linkBtn, 'Link copied'));
  const mdBtn = document.querySelector('[data-copy-md]');
  if (mdBtn) mdBtn.addEventListener('click', () => copy(data.markdown || '', mdBtn, 'Markdown copied'));
  const aiBtn = document.querySelector('[data-copy-ai]');
  if (aiBtn) aiBtn.addEventListener('click', () => copy(aiPrompt(), aiBtn, 'Copied for AI'));

  const layout = document.querySelector('.ppC');
  const headEl = document.querySelector('.ppC-head');
  const rail = document.getElementById('ppC-rail');
  const bar = document.querySelector('[data-article-bar]');
  const mobProg = document.querySelector('[data-mob-prog]');
  const shareRow = document.querySelector('[data-share-row]');
  const railToggle = document.querySelector('[data-rail-toggle]');
  const railToggleLbl = document.querySelector('[data-rail-toggle-lbl]');
  if (bar) bar.hidden = false;
  if (mobProg) mobProg.hidden = false;
  if (shareRow) shareRow.hidden = false;
  document.querySelectorAll('[data-read-prog]').forEach(p => { p.hidden = false; });
  const syncBackOffset = () => {
    const backEl = document.getElementById('ptb-back-pill');
    const mobile = matchMedia('(max-width: 833px)').matches;
    const rootStyle = document.documentElement.style;
    if (!backEl) {
      rootStyle.setProperty('--pp-back-prog-h', '0px');
      rootStyle.removeProperty('--pp-back-left');
      return;
    }
    if (!mobile) {
      rootStyle.setProperty('--pp-back-prog-h', '0px');
      if (headEl) rootStyle.setProperty('--pp-back-left', Math.round(headEl.getBoundingClientRect().left) + 'px');
      else rootStyle.removeProperty('--pp-back-left');
      return;
    }
    rootStyle.removeProperty('--pp-back-left');
    if (!mobProg || mobProg.hidden || !bar || bar.hidden) {
      rootStyle.setProperty('--pp-back-prog-h', '0px');
      return;
    }
    const barBottom = bar.getBoundingClientRect().bottom;
    const pr = mobProg.getBoundingClientRect();
    const stuck = pr.height > 0 && pr.top <= barBottom + 4;
    rootStyle.setProperty('--pp-back-prog-h', stuck ? Math.round(pr.height) + 'px' : '0px');
  };
  const syncBarHeight = () => {
    if (bar && bar.offsetHeight) document.documentElement.style.setProperty('--pp-bar-h', bar.offsetHeight + 'px');
    syncBackOffset();
  };
  syncBarHeight();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncBarHeight);
  let savedInfoY = null;
  if (layout && rail && railToggle && railToggleLbl) {
    const setCollapsed = (collapsed, moveFocus) => {
      const mobile = matchMedia('(max-width: 833px)').matches;
      const wasCollapsed = layout.classList.contains('is-rail-collapsed');
      if (mobile && wasCollapsed && !collapsed && scrollY > 120) {
        savedInfoY = scrollY;
      }
      layout.classList.toggle('is-rail-collapsed', collapsed);
      railToggle.setAttribute('aria-expanded', String(!collapsed));
      syncBackOffset();
      railToggleLbl.textContent = collapsed ? 'Info' : 'Hide';
      railToggle.setAttribute('aria-label', collapsed ? 'Show article details' : 'Hide article details');
      railToggle.setAttribute('title', collapsed ? 'Show article details' : 'Hide article details');
      rail.inert = collapsed;
      rail.setAttribute('aria-hidden', String(collapsed));
      if (mobile && !wasCollapsed && collapsed && savedInfoY !== null) {
        const y = savedInfoY;
        savedInfoY = null;
        scrollTo({ top: y, behavior: 'instant' });
      } else if (mobile && wasCollapsed && !collapsed && savedInfoY !== null) {
        const topbar = document.querySelector('.topbar');
        const backEl = document.getElementById('ptb-back-pill');
        const tbH = topbar ? topbar.getBoundingClientRect().height : 0;
        const barH = bar ? bar.getBoundingClientRect().height : 0;
        const backH = (backEl && !backEl.hidden) ? Math.ceil(backEl.getBoundingClientRect().height) + 14 : 0;
        const offset = tbH + barH + backH + 12;
        scrollTo({ top: Math.max(0, rail.getBoundingClientRect().top + scrollY - offset), behavior: 'smooth' });
      }
      if (moveFocus) railToggle.focus();
    };
    railToggle.addEventListener('click', e => setCollapsed(!layout.classList.contains('is-rail-collapsed'), e.detail === 0));
    if (matchMedia('(max-width: 833px)').matches) setCollapsed(true, false);
  }

  const BACK_ORIGIN_KEY = 'ptb:back-origin';
  const BACK_RESTORE_KEY = 'ptb:back-restore';
  const canonicalPath = data.canonicalPath || location.pathname;
  const parseLocalUrl = u => {
    if (typeof u !== 'string' || !u.startsWith('/') || u.startsWith('//') || u.startsWith('/\\\\')) return null;
    try {
      const parsed = new URL(u, location.origin);
      if (parsed.origin !== location.origin) return null;
      return parsed.pathname + parsed.search + parsed.hash;
    } catch { return null; }
  };
  const isSameArticle = pathname => pathname === canonicalPath || pathname.startsWith(canonicalPath + 'v');
  const readBackOrigin = () => {
    try {
      const raw = sessionStorage.getItem(BACK_ORIGIN_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      const validUrl = o ? parseLocalUrl(o.url) : null;
      if (!validUrl || typeof o.ts !== 'number' || Date.now() - o.ts >= 1800000) return null;
      return { ...o, url: validUrl };
    } catch { return null; }
  };
  let backOrigin = readBackOrigin();
  if (document.referrer) {
    try {
      const ref = new URL(document.referrer);
      if (ref.origin === location.origin) {
        if (!isSameArticle(ref.pathname)) {
          const refFull = parseLocalUrl(ref.pathname + ref.search + ref.hash);
          let keep = false;
          if (refFull && backOrigin && Date.now() - backOrigin.ts < 15000) {
            try {
              keep = new URL(backOrigin.url, location.origin).pathname === ref.pathname;
            } catch { keep = false; }
          }
          if (!keep) {
            backOrigin = refFull ? { url: refFull, route: '', scrollY: null, ts: Date.now() } : null;
            try {
              if (backOrigin) sessionStorage.setItem(BACK_ORIGIN_KEY, JSON.stringify(backOrigin));
              else sessionStorage.removeItem(BACK_ORIGIN_KEY);
            } catch {}
          }
        }
      } else {
        backOrigin = null;
        try { sessionStorage.removeItem(BACK_ORIGIN_KEY); } catch {}
      }
    } catch {
      backOrigin = null;
    }
  } else if (!(backOrigin && Date.now() - backOrigin.ts < 30000)) {
    backOrigin = null;
  }
  let backBtn = null;
  if (backOrigin) {
    const topbarEl = document.querySelector('header.topbar');
    if (topbarEl) {
      backBtn = document.createElement('button');
      backBtn.id = 'ptb-back-pill';
      backBtn.type = 'button';
      backBtn.className = 'ppC-back-pill';
      backBtn.setAttribute('aria-label', 'Back to where you came from');
      backBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>Back</span>';
      topbarEl.append(backBtn);
      document.documentElement.classList.add('has-article-back');
      syncBackOffset();
      backBtn.addEventListener('click', () => {
        const dest = parseLocalUrl(backOrigin.url);
        try { sessionStorage.removeItem(BACK_ORIGIN_KEY); } catch {}
        if (!dest) return;
        if (backOrigin.route && typeof backOrigin.scrollY === 'number') {
          try {
            sessionStorage.setItem(BACK_RESTORE_KEY, JSON.stringify({
              route: backOrigin.route,
              scrollY: backOrigin.scrollY,
              ts: Date.now(),
            }));
          } catch {}
        }
        location.assign(dest);
      });
    }
  }
  document.addEventListener('click', e => {
    if (e.target.closest('.pp-rev-opt, .pp-rev-banner a')) {
      if (backOrigin) {
        backOrigin.ts = Date.now();
        try { sessionStorage.setItem(BACK_ORIGIN_KEY, JSON.stringify(backOrigin)); } catch {}
      }
      return;
    }
    if (e.target.closest('header.topbar a, .mobile-menu a, footer.site a, .pp-pn-a')) {
      try { sessionStorage.removeItem(BACK_ORIGIN_KEY); } catch {}
    }
  }, true);

  const shOpenBtn = document.querySelector('[data-share-open]');
  const shScrim = document.getElementById('pp-sh-scrim');
  const shSheet = document.getElementById('pp-sh-sheet');
  const shSub = document.getElementById('pp-sh-sub');
  const shDone = document.getElementById('pp-sh-done');
  const shNative = document.getElementById('pp-sh-native');
  const tsOpenBtn = document.querySelector('[data-text-open]');
  const tsScrim = document.getElementById('pp-ts-scrim');
  const tsSheet = document.getElementById('pp-ts-sheet');
  const tsDone = document.getElementById('pp-ts-done');
  const tsRange = document.getElementById('pp-ts-range');
  const tsPct = document.getElementById('pp-ts-pct');
  const tsReset = document.getElementById('pp-ts-reset');
  const paperRow = document.getElementById('pp-ts-paper-row');
  const paperRange = document.getElementById('pp-ts-paper-range');
  const paperVal = document.getElementById('pp-ts-paper-val');
  const paperPill = document.querySelector('.pp-ts-theme[data-th="sepia"]');

  const syncShareSub = () => {
    if (shSub) shSub.textContent = (data.title || document.title) + (location.hash ? ' (' + location.hash + ')' : '');
    if (shNative) shNative.hidden = typeof navigator.share !== 'function';
  };
  const placeSheet = (sheet, trigger) => {
    if (!sheet) return;
    if (innerWidth <= 833 || !trigger) {
      sheet.style.top = '';
      sheet.style.left = '';
      return;
    }
    const collapsed = !!(layout && layout.classList.contains('is-rail-collapsed'));
    if (collapsed && bar) {
      const br = bar.getBoundingClientRect();
      sheet.style.top = Math.max(80, Math.round(br.top)) + 'px';
      sheet.style.left = Math.round(br.right + 12) + 'px';
    } else {
      const tr = trigger.getBoundingClientRect();
      sheet.style.top = Math.max(80, Math.round(tr.bottom + 10)) + 'px';
      sheet.style.left = '';
    }
  };
  const FOCUSABLE = 'button:not([disabled]):not([hidden]), input:not([disabled]):not([hidden]), [href], [tabindex]:not([tabindex="-1"])';
  const focusablesOf = sheet => [...sheet.querySelectorAll(FOCUSABLE)].filter(el => !el.closest('[hidden]') && el.offsetParent !== null);
  const activeSheet = () => (shSheet && !shSheet.hidden) ? shSheet : ((tsSheet && !tsSheet.hidden) ? tsSheet : null);
  const revDrops = [...document.querySelectorAll('[data-rev-drop]')];
  const closeRevDrops = except => {
    for (const d of revDrops) { if (d !== except && d.open) d.open = false; }
  };
  const setSheet = (which, open, restoreFocus) => {
    const isShare = which === 'share';
    if (open) {
      closeRevDrops(null);
      if (shSheet && !isShare) { shSheet.hidden = true; shSheet.style.top = ''; shSheet.style.left = ''; if (shScrim) shScrim.hidden = true; if (shOpenBtn) shOpenBtn.setAttribute('aria-expanded', 'false'); }
      if (tsSheet && isShare) { tsSheet.hidden = true; tsSheet.style.top = ''; tsSheet.style.left = ''; if (tsScrim) tsScrim.hidden = true; if (tsOpenBtn) tsOpenBtn.setAttribute('aria-expanded', 'false'); }
      if (isShare) syncShareSub();
    }
    const sheet = isShare ? shSheet : tsSheet;
    const scrim = isShare ? shScrim : tsScrim;
    const trigger = isShare ? shOpenBtn : tsOpenBtn;
    if (sheet) {
      sheet.hidden = !open;
      if (open) {
        placeSheet(sheet, trigger);
        const first = focusablesOf(sheet)[0];
        if (first) first.focus();
      } else {
        sheet.style.top = '';
        sheet.style.left = '';
      }
    }
    if (scrim) scrim.hidden = !open;
    if (trigger) {
      trigger.setAttribute('aria-expanded', String(open));
      if (!open && restoreFocus) trigger.focus();
    }
  };
  if (shOpenBtn && shSheet) {
    shOpenBtn.addEventListener('click', () => setSheet('share', shSheet.hidden, false));
    if (shScrim) shScrim.addEventListener('click', () => setSheet('share', false, true));
    if (shDone) shDone.addEventListener('click', () => setSheet('share', false, true));
    const shCopyLink = document.getElementById('pp-sh-copy-link');
    if (shCopyLink) shCopyLink.addEventListener('click', () => copy(currentUrl(), shCopyLink, 'Link copied', shCopyLink.querySelector('.pp-sh-item-t')));
    const shCopyMd = document.getElementById('pp-sh-copy-md');
    if (shCopyMd) shCopyMd.addEventListener('click', () => copy(data.markdown || '', shCopyMd, 'Markdown copied', shCopyMd.querySelector('.pp-sh-item-t')));
    const shCopyAi = document.getElementById('pp-sh-copy-ai');
    if (shCopyAi) shCopyAi.addEventListener('click', () => copy(aiPrompt(), shCopyAi, 'Copied for AI', shCopyAi.querySelector('.pp-sh-item-t')));
    if (shNative) shNative.addEventListener('click', async () => {
      if (typeof navigator.share !== 'function') return;
      try { await navigator.share({ title: data.title || document.title, url: currentUrl() }); setSheet('share', false, false); } catch {}
    });
  }

  const STEPS = [[75, 0.75], [85, 0.85], [90, 0.9], [100, 1], [115, 1.15], [130, 1.3], [150, 1.5]];
  const FONTS = {
    default: 'var(--font-sans)',
    serif: 'Georgia, "Times New Roman", serif',
    classic: '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif',
    mono: 'var(--font-mono)',
  };
  const THEMES = ['light', 'auto', 'sepia', 'black'];
  const PAPER_VARS = [
    ['--bg', '#FCFBF7', '#F4EAD3', '#E3C78F'],
    ['--surface', '#F5F2EA', '#ECE0C4', '#D8B97D'],
    ['--surface-2', '#ECE7DC', '#E3D4B3', '#CCA96A'],
    ['--border', '#E4DFD2', '#DBD0B6', '#C4A56B'],
    ['--border-strong', '#CBC3B0', '#BFA982', '#A6864C'],
    ['--fg', '#242019', '#2B2418', '#261D10'],
    ['--fg-heading', '#171410', '#1F1910', '#191208'],
    ['--fg-muted', '#6E675B', '#6E6250', '#5E4E36'],
    ['--fg-faint', '#9A9284', '#948772', '#826F52'],
    ['--accent', '#171410', '#1F1910', '#191208'],
    ['--accent-fg', '#FCFBF7', '#F4EAD3', '#E3C78F'],
    ['--pp-sheet-bg', '#FCFBF7', '#F4EAD3', '#E3C78F'],
    ['--pp-pill-active', '#FFFFFF', '#FBF6EA', '#EED8AB'],
    ['--pp-thumb-bg', '#FFFFFF', '#FBF6EA', '#F7EAD0'],
  ];
  const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixHex = (a, b, t) => {
    const A = hexRgb(a), B = hexRgb(b);
    return '#' + [0, 1, 2].map(i => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0')).join('');
  };
  const paperToneColor = (stops, pct) => {
    const t = Math.max(0, Math.min(100, pct)) / 100;
    return t <= 0.5 ? mixHex(stops[1], stops[2], t * 2) : mixHex(stops[2], stops[3], (t - 0.5) * 2);
  };
  const savedIdx = Number(getPref('size', '3'));
  let sizeIdx = Number.isInteger(savedIdx) && savedIdx >= 0 && savedIdx < STEPS.length ? savedIdx : 3;
  let font = FONTS[getPref('font', 'default')] ? getPref('font', 'default') : 'default';
  const rawTheme = getPref('theme', 'light');
  let theme = rawTheme === 'slate' ? 'black' : (THEMES.includes(rawTheme) ? rawTheme : 'light');
  const savedPaper = Number(getPref('paper', '50'));
  let paper = Number.isFinite(savedPaper) ? Math.max(0, Math.min(100, Math.round(savedPaper))) : 50;
  const bodyEl = document.querySelector('.pp-body');
  const progEls = [...document.querySelectorAll('[data-read-prog]')];
  const colPctEl = document.querySelector('[data-read-pct]');
  const updateProgress = () => {
    if (!bodyEl || (!progEls.length && !colPctEl)) return;
    const total = Math.max(1, bodyEl.getBoundingClientRect().bottom + scrollY - innerHeight);
    const ratio = Math.max(0, Math.min(1, scrollY / total));
    const pct = Math.round(ratio * 100);
    const pctText = String(pct).padStart(2, '0') + '%';
    if (colPctEl) colPctEl.textContent = pctText;
    const cells = 22;
    const filled = Math.round(cells * ratio);
    const barMarkup = '<b>' + '▓'.repeat(filled) + '</b>' + '░'.repeat(cells - filled);
    for (const pEl of progEls) {
      const barSpan = pEl.querySelector('.ppC-prog-bar');
      const pctSpan = pEl.querySelector('.ppC-prog-pct');
      if (barSpan) barSpan.innerHTML = barMarkup;
      if (pctSpan) pctSpan.textContent = pctText;
    }
    syncBackOffset();
  };
  const applyText = () => {
    const [pct, scale] = STEPS[sizeIdx];
    const root = document.documentElement;
    root.style.setProperty('--read-scale', String(scale));
    root.style.setProperty('--read-font', FONTS[font] || FONTS.default);
    if (theme === 'light') root.removeAttribute('data-read-theme');
    else root.setAttribute('data-read-theme', theme);
    const pillBg = paperToneColor(PAPER_VARS[0], paper);
    const pillFg = paperToneColor(PAPER_VARS[6], paper);
    const pillBd = paperToneColor(PAPER_VARS[4], paper);
    if (paperPill) {
      paperPill.style.background = pillBg;
      paperPill.style.color = pillFg;
      paperPill.style.borderColor = pillBd;
    }
    if (theme === 'sepia') {
      for (const entry of PAPER_VARS) root.style.setProperty(entry[0], paperToneColor(entry, paper));
      if (paperRow) paperRow.hidden = false;
    } else {
      for (const entry of PAPER_VARS) root.style.removeProperty(entry[0]);
      if (paperRow) paperRow.hidden = true;
    }
    if (paperRange) paperRange.value = String(paper);
    if (paperVal) paperVal.textContent = paper + '%';
    if (tsPct) tsPct.textContent = pct + '%';
    if (tsRange) {
      tsRange.value = String(sizeIdx);
      tsRange.style.setProperty('--p', (sizeIdx / (STEPS.length - 1) * 100) + '%');
    }
    document.querySelectorAll('.pp-ts-font').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.font === font)));
    document.querySelectorAll('.pp-ts-theme').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.th === theme)));
    if (tsReset) tsReset.disabled = sizeIdx === 3 && font === 'default' && theme === 'light' && paper === 50;
    updateProgress();
  };
  applyText();
  addEventListener('scroll', () => requestAnimationFrame(updateProgress), { passive: true });
  addEventListener('resize', () => requestAnimationFrame(() => {
    syncBarHeight();
    updateProgress();
    if (shSheet && !shSheet.hidden) placeSheet(shSheet, shOpenBtn);
    else if (tsSheet && !tsSheet.hidden) placeSheet(tsSheet, tsOpenBtn);
  }), { passive: true });
  if (tsOpenBtn && tsSheet) {
    tsOpenBtn.addEventListener('click', () => setSheet('text', tsSheet.hidden, false));
    if (tsScrim) tsScrim.addEventListener('click', () => setSheet('text', false, true));
    if (tsDone) tsDone.addEventListener('click', () => setSheet('text', false, true));
    if (tsRange) tsRange.addEventListener('input', e => {
      sizeIdx = Math.max(0, Math.min(STEPS.length - 1, Number(e.target.value) || 0));
      setPref('size', String(sizeIdx));
      applyText();
    });
    document.querySelectorAll('.pp-ts-font').forEach(b => b.addEventListener('click', () => {
      font = FONTS[b.dataset.font] ? b.dataset.font : 'default';
      setPref('font', font);
      applyText();
    }));
    document.querySelectorAll('.pp-ts-theme').forEach(b => b.addEventListener('click', () => {
      theme = THEMES.includes(b.dataset.th) ? b.dataset.th : 'light';
      setPref('theme', theme);
      applyText();
    }));
    if (paperRange) paperRange.addEventListener('input', e => {
      paper = Math.max(0, Math.min(100, Math.round(Number(e.target.value) || 0)));
      setPref('paper', String(paper));
      if (theme !== 'sepia') { theme = 'sepia'; setPref('theme', theme); }
      applyText();
    });
    if (tsReset) tsReset.addEventListener('click', () => {
      sizeIdx = 3; font = 'default'; theme = 'light'; paper = 50;
      setPref('size', '3'); setPref('font', 'default'); setPref('theme', 'light'); setPref('paper', '50');
      applyText();
    });
  }
  for (const d of revDrops) {
    d.addEventListener('toggle', () => {
      if (!d.open) return;
      closeRevDrops(d);
      if (shSheet && !shSheet.hidden) setSheet('share', false, false);
      if (tsSheet && !tsSheet.hidden) setSheet('text', false, false);
      const sum = d.querySelector('summary');
      const menu = d.querySelector('.pp-rev-menu');
      if (!sum || !menu) return;
      const topbar = document.querySelector('.topbar');
      const mobile = matchMedia('(max-width: 833px)').matches;
      let stickyBottom = (topbar ? topbar.getBoundingClientRect().bottom : 0)
        + (mobile && bar && !bar.hidden ? bar.getBoundingClientRect().height : 0);
      const backEl = document.getElementById('ptb-back-pill');
      if (backEl && !backEl.hidden) stickyBottom = Math.max(stickyBottom, backEl.getBoundingClientRect().bottom);
      const sr = sum.getBoundingClientRect();
      const mr = menu.getBoundingClientRect();
      if (sr.top < stickyBottom + 8) {
        scrollBy({ top: sr.top - (stickyBottom + 12), behavior: 'smooth' });
      } else if (mr.bottom > innerHeight - 16) {
        const maxDown = Math.max(0, sr.top - (stickyBottom + 12));
        const needDown = mr.bottom - (innerHeight - 16);
        if (maxDown > 0) scrollBy({ top: Math.min(needDown, maxDown), behavior: 'smooth' });
      }
    });
  }
  document.addEventListener('click', e => {
    for (const d of revDrops) { if (d.open && !d.contains(e.target)) d.open = false; }
  });
  addEventListener('keydown', e => {
    const open = activeSheet();
    if (!open) {
      if (e.key === 'Escape') {
        const openDrop = revDrops.find(d => d.open);
        if (openDrop) {
          openDrop.open = false;
          const sum = openDrop.querySelector('summary');
          if (sum) sum.focus();
        }
      }
      return;
    }
    if (e.key === 'Escape') {
      setSheet(open === shSheet ? 'share' : 'text', false, true);
      return;
    }
    if (e.key === 'Tab') {
      const items = focusablesOf(open);
      if (!items.length) { e.preventDefault(); return; }
      const first = items[0], last = items[items.length - 1];
      if (!open.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
</script>`;
  const doc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${isSnapshot ? '<meta name="robots" content="noindex, follow">\n' : ''}<link rel="canonical" href="${esc(canonicalUrl)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(pageUrl)}">
<meta property="og:type" content="article">
<meta property="og:image" content="${esc(ogImage)}">
${cover?.alt ? `<meta property="og:image:alt" content="${esc(cover.alt)}">\n` : ''}${cover?.width ? `<meta property="og:image:width" content="${Number(cover.width)}">\n` : ''}${cover?.height ? `<meta property="og:image:height" content="${Number(cover.height)}">\n` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(ogImage)}">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
${styles}
</head>
<body>
<a href="#main" class="skip-link">Skip to content</a>
<div class="shell">
${header}
<main id="main" class="article-main">
<article>
<div class="ppC">
<header class="ppC-head">
<h1>${esc(name)}</h1>
${subtitle ? `<p class="ppC-sub">${esc(subtitle)}</p>` : ''}
${bylineHtml}
</header>
${mobProgHtml}
${rail}
<div class="ppC-content">
${revBannerHtml}
${coverHtml}
<div class="pp-body">
${bodyHtml}
</div>
${revFootHtml}
<nav class="pp-pn" aria-label="Back to ${esc(label)}"><a class="pp-pn-a" href="/#${esc(item.page)}"><span class="pp-arr" aria-hidden="true">←</span> ${esc(label)}</a></nav>
</div>
</div>
</article>
</main>
${footer}
</div>
${sheetsHtml}
${scripts}
${articleScript}
</body>
</html>
`.replaceAll('\u2014', '–');
  return doc;
}

export function buildPages(root, origin, html, site) {
  const { data, pages, redirects, versions = [] } = archive(site, root);
  const { header, footer, assets } = standaloneShell(html, data, root);
  const css = 'css/archive-page.css';
  const hash = createHash('sha256').update(fs.readFileSync(path.join(root, css))).digest('hex').slice(0, 8);
  const styles = [...assets.css, `/${css}?v=${hash}`].map(href => `<link rel="stylesheet" href="${href}">`).join('\n');
  const scripts = assets.js.map(src => `<script src="${src}"></script>`).join('\n');
  const { playlists } = JSON.parse(fs.readFileSync(path.join(root, 'data/tracklists.json'), 'utf8'));
  const urls = [];
  for (const item of pages) {
    const { page, route, label, section, entry, canonicalDoc } = item;
    const url = origin + route;
    let doc;
    if (canonicalDoc) {
      doc = renderCanonicalArticle({ item, data, origin, header, footer, styles, scripts });
    } else {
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
      doc = `<!doctype html>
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
    }
    assertPublicHtml(doc, route);
    const dir = path.join(root, route);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), doc);
    urls.push(url);
  }
  const writingDir = path.resolve(root, 'writing') + path.sep;
  for (const verItem of versions) {
    if (!WRITING_VER_ROUTE_RE.test(verItem.route)) throw Error('Unsafe version route: ' + verItem.route);
    const dir = path.resolve(root, verItem.route.slice(1));
    if (!dir.startsWith(writingDir)) throw Error('Version escapes writing directory: ' + verItem.route);
    const verDoc = renderCanonicalArticle({ item: verItem, data, origin, header, footer, styles, scripts });
    assertPublicHtml(verDoc, verItem.route);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), verDoc);
  }
  for (const { route, target } of redirects) {
    if (!WRITING_ROUTE_RE.test(route) || !WRITING_ROUTE_RE.test(target) || route === target) {
      throw Error(`Unsafe redirect: ${route} -> ${target}`);
    }
    const dir = path.resolve(root, route.slice(1));
    if (!dir.startsWith(writingDir)) throw Error('Redirect escapes writing directory: ' + route);
    const absTarget = origin + target;
    const redirectDoc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>Moved to ${esc(target)}</title>
<link rel="canonical" href="${esc(absTarget)}">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
</head>
<body>
<p>This page moved to <a href="${esc(target)}">${esc(absTarget)}</a>.</p>
</body>
</html>
`;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), redirectDoc);
  }
  console.log(`${urls.length} archive pages, ${versions.length} version page(s), ${redirects.length} redirect(s)`);
  return urls;
}
