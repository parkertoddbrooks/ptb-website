// Build shared markup before asset stamping. Nested pages link back to the site router.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SHELL_ASSETS = {
  css: [
    'css/tokens.css',
    'css/type-size.css',
    'css/site-shell.css',
    'css/lesa-orb.css',
  ],
  js: [
    'js/highlight-to-share.js',
    'js/lesa-orb.js',
    'js/site-shell.js',
  ],
};

export const CONNECT_ASSETS = {
  css: ['css/connect-mcp.css'],
  js: ['js/connect-mcp.js'],
};

function stampAssets(group, root = DEFAULT_ROOT) {
  const stamp = rel => {
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) throw Error('Missing shell asset: ' + rel);
    const v = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 8);
    return `/${rel}?v=${v}`;
  };
  return {
    css: group.css.map(stamp),
    js: group.js.map(stamp),
  };
}

export function shellAssets(root = DEFAULT_ROOT) {
  return stampAssets(SHELL_ASSETS, root);
}

export function connectAssets(root = DEFAULT_ROOT) {
  return stampAssets(CONNECT_ASSETS, root);
}

export function assetPathname(raw) {
  const val = String(raw ?? '').trim();
  if (!val || val.startsWith('#') || /^(?:mailto|tel|data|javascript):/i.test(val)) return null;
  try {
    const u = new URL(val, 'https://parkertoddbrooks.com/');
    return u.origin === 'https://parkertoddbrooks.com' ? u.pathname : null;
  } catch {
    return null;
  }
}

export function hasHtmlAssetRef(html, dest) {
  const target = '/' + dest.replace(/^\/+/, '');
  const len = html.length;
  const isSpace = ch => ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '\f';
  const tagStartRe = /<([a-z][a-z0-9:-]*)(?=[\s/>])/iy;
  let i = 0;
  while (i < len) {
    const lt = html.indexOf('<', i);
    if (lt < 0) break;
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      if (end < 0) break;
      i = end + 3;
      continue;
    }
    tagStartRe.lastIndex = lt;
    const nameMatch = tagStartRe.exec(html);
    if (!nameMatch) {
      i = lt + 1;
      continue;
    }
    const tagName = nameMatch[1].toLowerCase();
    i = lt + nameMatch[0].length;
    while (i < len) {
      while (i < len && isSpace(html[i])) i++;
      if (i >= len || html[i] === '>') {
        if (i < len) i++;
        break;
      }
      if (html[i] === '/') {
        i++;
        continue;
      }
      const start = i;
      while (i < len && !isSpace(html[i]) && html[i] !== '=' && html[i] !== '>' && html[i] !== '/') i++;
      const attrName = html.slice(start, i).toLowerCase();
      while (i < len && isSpace(html[i])) i++;
      let value = '';
      if (i < len && html[i] === '=') {
        i++;
        while (i < len && isSpace(html[i])) i++;
        if (i < len && (html[i] === '"' || html[i] === "'")) {
          const quote = html[i++];
          const vStart = i;
          const qEnd = html.indexOf(quote, i);
          if (qEnd < 0) {
            value = html.slice(vStart);
            i = len;
          } else {
            value = html.slice(vStart, qEnd);
            i = qEnd + 1;
          }
        } else {
          const vStart = i;
          while (i < len && !isSpace(html[i]) && html[i] !== '>') i++;
          value = html.slice(vStart, i);
        }
      } else if (!attrName) {
        i++;
        continue;
      }
      if ((attrName === 'src' || attrName === 'href') && assetPathname(value) === target) return true;
    }
    if (tagName === 'script' || tagName === 'style') {
      const closeRe = new RegExp(`</${tagName}(?=[\\s/>])`, 'gi');
      closeRe.lastIndex = i;
      const closeMatch = closeRe.exec(html);
      if (!closeMatch) break;
      const gt = html.indexOf('>', closeMatch.index + closeMatch[0].length);
      i = gt < 0 ? len : gt + 1;
    }
  }
  return false;
}

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function renderShell(site, { standalone = false, jumps = {} } = {}) {
  const ids = new Set();
  for (const {id, label, short} of site.nav) {
    if (!/^[a-z][a-z0-9-]*$/.test(id) || ids.has(id) || !label || !short)
      throw Error('Invalid or duplicate navigation entry: ' + id);
    ids.add(id);
  }
  if (!ids.has('home')) throw Error('Missing home navigation entry');
  const sections = site.nav.filter(n => n.id !== 'home');
  // The router fills empty panels from headings. Standalone pages need real links.
  const hasMenu = (id, dropdown) => dropdown && (!standalone || jumps[id]?.length);
  const jumpLinks = (id, cls) => !standalone ? '' : jumps[id].map(({label, href, sub}, i) => {
    if (href !== '/#' + id && !href.startsWith('/#' + id + '/')) throw Error('Invalid section link: ' + href);
    return `<a class="${cls}${sub ? ' is-subhead' : ''}" href="${escape(href)}" style="--i:${i}">${escape(label)}</a>`;
  }).join('');
  const desktop = sections.map(({id, short, label, dropdown}) => {
    const link = `<a href="#${id}" data-nav="${id}">${escape(short)}</a>`;
    if (!hasMenu(id, dropdown)) return link;
    return `<span class="nav-dd">${link}<button class="nav-dd-toggle" type="button" aria-label="${escape(label)} sections" aria-expanded="false" aria-controls="nav-panel-${id}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></button><div class="nav-panel" id="nav-panel-${id}" data-jumps-menu="${id}" data-link-class="nav-panel-link">${jumpLinks(id, 'nav-panel-link')}</div></span>`;
  });
  const mobile = site.nav.map(({id, label, dropdown}, i) => {
    const submenu = hasMenu(id, dropdown) ? `<div class="mm-sublinks" data-jumps-menu="${id}">${jumpLinks(id, 'mm-sublink')}</div>` : '';
    return `<li style="--i: ${i}"><a class="mm-link" href="#${id}" data-nav="${id}">${escape(label)}</a>${submenu}</li>`;
  });
  const footerLinks = sections.map(({id,label}) =>
    `<a href="#${id}" data-section="${id}">${escape(label)}</a>`);
  const lines = items => items.join('\n          ');
  const elsewhere = site.links.map(l => {
      if (l.gap) return '<div class="link-gap" aria-hidden="true"></div>';
      const arrow = '<svg class="lucide" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
      // A small mark before each, as on wip.computer: GitHub and X their own marks, Apple Music the site's music note (not Apple's logo), sites a globe.
      const host = (l.href.match(/^https?:\/\/([^/]+)/) || [])[1] || '';
      const MARK = /(^|\.)github\.com$/.test(host) ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.4 3-.405 1.02.005 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>'
        : /(^|\.)(x|twitter)\.com$/.test(host) ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817-5.97 6.817H1.673l7.73-8.835L1.254 2.25h6.83l4.713 6.231 5.447-6.231zM17.083 19.77h1.833L7.084 4.126H5.117l11.966 15.644z"/></svg>'
        : /music\.apple\.com$/.test(host) ? site.amIcon
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
      return '<a href="' + escape(l.href) + '" target="_blank" rel="noopener"><span class="link-mark" aria-hidden="true">' + MARK + '</span>' + escape(l.label) + (l.note ? ' <span class="link-note">(' + escape(l.note) + ')</span>' : '') + ' ' + arrow + '</a>';
    }).join('');

  const tools = prefix => `        <div class="${prefix}machine-toggles"></div>
        <nav class="${prefix}machine-links" aria-label="For agents" style="padding-top: 1lh">
          <div class="sections">
            <div class="col-head">FOR AGENTS</div>
            <a href="index.md">Markdown</a>
            <a href="/mcp">MCP</a>
          </div>
        </nav>`;
  const infoLink = (label, href) => `<a class="footer-info" href="${href}" aria-label="About ${escape(label)}" title="About ${escape(label)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg></a>`;
  const localLinks = standalone ? "" : `
`.trimEnd();
  const orb = `          <button class="nav-orb" type="button" aria-pressed="false" aria-label="Show Lēsa &amp; Bucky" title="Lēsa &amp; Bucky"><svg class="lucide" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12,2 20.66,7 20.66,17 12,22 3.34,17 3.34,7"/><polygon points="12,6.4 16.85,14.8 7.15,14.8"/><path d="M12 2v4.4M20.66 7 12 6.4M20.66 7l-3.81 7.8M20.66 17l-3.81-2.2M12 22l4.85-7.2M12 22l-4.85-7.2M3.34 17l3.81-2.2M3.34 7l3.81 7.8M3.34 7 12 6.4"/></svg></button>`;
  const header = `    <header class="topbar">
      <div class="topbar-inner">
        <a href="#home" class="wordmark">IN†∑₲R∆†€ ¥ØUR$∑£ƒ</a>
        <div class="topbar-right">
          <nav aria-label="Primary">
            ${desktop.join('\n            ')}
          </nav>
${orb}
          <button class="nav-toggle" id="nav-toggle" type="button" aria-label="Menu" aria-expanded="false" aria-controls="mobile-menu">
            <span class="nt-line nt-top" aria-hidden="true"></span>
            <span class="nt-line nt-bottom" aria-hidden="true"></span>
          </button>
        </div>
      </div>
    </header>
    <div class="mobile-menu" id="mobile-menu" aria-label="Site">
      <ul class="mm-list">
        ${lines(mobile)}
      </ul>
    </div>`;
  const footer = `    <footer class="site">
      <div class="colophon">
        <div class="brand">Parker Todd Brooks</div>
        Connected thoughts, archives, and works in progress.
        <div class="made-in">Made in California.</div>
${tools("machine ")}
      </div>
      <div class="col">
        <div class="col-head">Sections</div>
        <nav class="sections" aria-label="Sections">
          ${lines(footerLinks)}
        </nav>
        <div class="col-head col-head--sub">Applications</div>
        <nav class="sections footer-apps" aria-label="Applications">
          <a href="/ask" data-ask-link>Ask Parker.</a>
          <a href="#connections">Network Graph</a>
          <a href="#playlist-insights">Playlist Insights</a>
          <div class="footer-app-row"><div class="hts-slot"></div>${infoLink('Highlight to share', '#tech/tech-site-highlight-to-share')}</div>
          <div class="footer-app-row"><div class="lesa-slot"></div>${infoLink('Lēsa & Bucky', '#tech/tech-site-lesa-orb')}</div>
${localLinks}
        </nav>
      </div>
      <div class="col">
        <div class="col-head">Elsewhere</div>
        <div class="links" id="footer-links">${elsewhere}</div>
      </div>
      <div class="machine machine--end">
${tools("")}
      </div>
      <div class="sub-footer"><span>© 2026 Parker Todd Brooks</span><nav aria-label="Legal"><a href="#terms">Terms of Use</a><a href="#privacy">Privacy Policy</a><a href="#license">License</a><a href="#credits">Credits</a><a class="sub-ai" href="#credits/superintelligence"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3c.35 5.4 3.6 8.65 9 9-5.4.35-8.65 3.6-9 9-.35-5.4-3.6-8.65-9-9 5.4-.35 8.65-3.6 9-9Z"/><path d="M5.5 2c.18 2.25 1.25 3.32 3.5 3.5-2.25.18-3.32 1.25-3.5 3.5-.18-2.25-1.25-3.32-3.5-3.5 2.25-.18 3.32-1.25 3.5-3.5Z"/></svg><span>Made with SI</span></a></nav></div>
    </footer>`;
  const resolve = markup => standalone ? markup.replaceAll('href="#', 'href="/#')
    .replaceAll('href="index.md"', 'href="/index.md"') : markup;
  return {header: resolve(header), footer: resolve(footer)};
}

export function applyShell(html, site) {
  for (const {id} of site.nav) {
    if (!html.includes(`<section data-page="${id}"`)) throw Error('Missing route: ' + id);
  }
  for (const [name, body] of Object.entries(renderShell(site))) {
    const start = `<!-- shared ${name} -->`, end = `<!-- end shared ${name} -->`;
    if (html.split(start).length !== 2 || html.split(end).length !== 2 || html.indexOf(start) >= html.indexOf(end))
      throw Error('Missing or repeated shell markers: ' + name);
    html = html.slice(0, html.indexOf(start) + start.length) + '\n' + body + '\n' + html.slice(html.indexOf(end));
  }
  return html;
}

// Match buildJumpsMenus in index.html, including short labels and the first link to page top.
export function standaloneShell(html, site, root = DEFAULT_ROOT) {
  const jumps = {};
  for (const {id, dropdown} of site.nav) {
    if (!dropdown) continue;
    const page = html.split(`<section data-page="${id}">`)[1]?.split('</section>')[0] || '';
    const groups = id === 'tech' ? site.techGroups.filter(g => g.sub !== 2)
      : [...page.matchAll(/<h2 class="credit-section-title">([\s\S]*?)<\/h2>/g)].map(([, body]) => ({
          label: body.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').trim(),
        }));
    if (!groups.length) throw Error('Missing section headings for ' + id);
    jumps[id] = groups.map(({label, navLabel, sub}, i) => {
      const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return {label: navLabel || label, href: '/#' + id + (i ? '/sec-' + slug : ''), sub: !!sub};
    });
  }
  return { ...renderShell(site, {standalone: true, jumps}), assets: shellAssets(root), connect: connectAssets(root) };
}
