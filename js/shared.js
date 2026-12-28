// Shared utilities across all three directions.
// Placeholder images, lightbox, hash router, hover-caption affordance.

(function () {
  // ---------- Deterministic SVG placeholder ----------
  // Produces a black & white "plate" that looks intentional.
  // Seeded so the same id always returns the same image.
  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function rng(seed) {
    let s = seed || 1;
    return () => { s = (s * 1664525 + 1013904223) | 0; return ((s >>> 0) % 10000) / 10000; };
  }

  // A small library of plate styles, picked deterministically by id.
  const PLATE_STYLES = [
    // Horizontal bands
    (r) => {
      const stops = [];
      let y = 0;
      while (y < 100) {
        const band = 2 + r() * 18;
        const tone = Math.floor(8 + r() * 60);
        stops.push(`<rect x='0' y='${y}' width='100' height='${band}' fill='rgb(${tone},${tone},${tone})'/>`);
        y += band;
      }
      return stops.join('');
    },
    // Diagonal halftone-ish dots
    (r) => {
      let out = `<rect width='100' height='100' fill='#0f0f0f'/>`;
      for (let i = 0; i < 220; i++) {
        const x = r() * 100, y = r() * 100;
        const radius = 0.4 + r() * 1.8;
        const tone = 180 + Math.floor(r() * 60);
        out += `<circle cx='${x.toFixed(2)}' cy='${y.toFixed(2)}' r='${radius.toFixed(2)}' fill='rgb(${tone},${tone},${tone})' opacity='${(0.4 + r() * 0.5).toFixed(2)}'/>`;
      }
      return out;
    },
    // Soft gradient + horizon line
    (r) => {
      const top = Math.floor(20 + r() * 50);
      const bot = Math.floor(180 + r() * 70);
      const horizon = 30 + r() * 40;
      return `
        <defs>
          <linearGradient id='g${Math.floor(r()*1e6)}' x1='0' x2='0' y1='0' y2='1'>
            <stop offset='0' stop-color='rgb(${top},${top},${top})'/>
            <stop offset='1' stop-color='rgb(${bot},${bot},${bot})'/>
          </linearGradient>
        </defs>
        <rect width='100' height='100' fill='url(#g${Math.floor(r()*1e6)})'/>
        <line x1='0' y1='${horizon}' x2='100' y2='${horizon + (r()*8-4)}' stroke='rgb(${Math.floor(top+30)},${Math.floor(top+30)},${Math.floor(top+30)})' stroke-width='0.3'/>
      `;
    },
    // Block composition
    (r) => {
      const tones = [12, 36, 80, 130, 200, 240];
      let out = `<rect width='100' height='100' fill='rgb(${tones[0]},${tones[0]},${tones[0]})'/>`;
      for (let i = 0; i < 6; i++) {
        const x = r() * 80, y = r() * 80;
        const w = 8 + r() * 35, h = 8 + r() * 35;
        const t = tones[Math.floor(r() * tones.length)];
        out += `<rect x='${x.toFixed(1)}' y='${y.toFixed(1)}' width='${w.toFixed(1)}' height='${h.toFixed(1)}' fill='rgb(${t},${t},${t})'/>`;
      }
      return out;
    },
    // Concentric circles (Bucky-patent vibe)
    (r) => {
      let out = `<rect width='100' height='100' fill='#f5f4f1'/>`;
      const cx = 30 + r() * 40, cy = 30 + r() * 40;
      for (let i = 0; i < 14; i++) {
        const radius = 4 + i * 4;
        out += `<circle cx='${cx.toFixed(1)}' cy='${cy.toFixed(1)}' r='${radius}' fill='none' stroke='#1a1714' stroke-width='0.25'/>`;
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        out += `<line x1='${cx}' y1='${cy}' x2='${(cx + Math.cos(a) * 60).toFixed(1)}' y2='${(cy + Math.sin(a) * 60).toFixed(1)}' stroke='#1a1714' stroke-width='0.18'/>`;
      }
      return out;
    },
    // Grain field
    (r) => {
      let out = `<rect width='100' height='100' fill='#1a1a1a'/>`;
      for (let i = 0; i < 900; i++) {
        const x = r() * 100, y = r() * 100;
        const tone = 30 + Math.floor(r() * 200);
        const o = 0.05 + r() * 0.25;
        out += `<rect x='${x.toFixed(2)}' y='${y.toFixed(2)}' width='0.6' height='0.6' fill='rgb(${tone},${tone},${tone})' opacity='${o.toFixed(2)}'/>`;
      }
      return out;
    }
  ];

  function placeholderSVG(id, opts) {
    opts = opts || {};
    const seed = hash(String(id || 'x'));
    const r = rng(seed);
    const styleIdx = seed % PLATE_STYLES.length;
    const inner = PLATE_STYLES[styleIdx](r);
    return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='xMidYMid slice' class='plate-svg'>${inner}</svg>`;
  }

  window.PTB = window.PTB || {};
  window.PTB.placeholderSVG = placeholderSVG;

  // ---------- Plate element factory ----------
  // Returns a DOM string for a hover/click-enabled image plate.
  // If `image` is provided, renders a real <img>; otherwise falls back to SVG placeholder.
  window.PTB.plate = function plate({ id, label, year, caption, href, ratio, image }) {
    const padding = ratio ? `padding-bottom: ${(ratio * 100).toFixed(2)}%` : 'padding-bottom: 66.66%';
    const art = image
      ? `<img class="plate-img" src="${image}" alt="${(label||'').replace(/"/g,'&quot;')}" loading="lazy">`
      : placeholderSVG(id);
    const dataCaption = [label, year, caption].filter(Boolean).join(' · ');
    return `
      <figure class="plate" data-plate-id="${id}" data-caption="${(dataCaption||'').replace(/"/g,'&quot;')}"${image ? ` data-plate-image="${image}"` : ''}>
        <div class="plate-frame" style="${padding}">
          ${art}
          <button class="plate-zoom" aria-label="Open full screen" tabindex="0"></button>
        </div>
        ${label ? `<figcaption class="plate-caption"><span class="plate-label">${label}</span>${year ? `<span class="plate-year">${year}</span>` : ''}${caption ? `<span class="plate-note">${caption}</span>` : ''}</figcaption>` : ''}
      </figure>
    `;
  };

  // ---------- Lightbox ----------
  function installLightbox() {
    if (document.getElementById('ptb-lightbox')) return;
    const lb = document.createElement('div');
    lb.id = 'ptb-lightbox';
    lb.innerHTML = `
      <div class="ptb-lb-scrim"></div>
      <button class="ptb-lb-close" aria-label="Close">Close ✕</button>
      <button class="ptb-lb-prev" aria-label="Previous">‹</button>
      <button class="ptb-lb-next" aria-label="Next">›</button>
      <div class="ptb-lb-stage"><div class="ptb-lb-image"></div></div>
      <div class="ptb-lb-meta"><span class="ptb-lb-label"></span><span class="ptb-lb-counter"></span></div>
    `;
    document.body.appendChild(lb);

    const style = document.createElement('style');
    style.textContent = `
      #ptb-lightbox { position: fixed; inset: 0; z-index: 9999; display: none; align-items: center; justify-content: center; }
      #ptb-lightbox.open { display: flex; }
      #ptb-lightbox .ptb-lb-scrim { position: absolute; inset: 0; background: var(--scrim, rgba(0,0,0,0.92)); }
      #ptb-lightbox .ptb-lb-stage { position: relative; width: min(82vw, 1200px); height: min(82vh, 900px); z-index: 1; }
      #ptb-lightbox .ptb-lb-image { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
      #ptb-lightbox .ptb-lb-image svg { width: 100%; height: 100%; }
      #ptb-lightbox .ptb-lb-close, #ptb-lightbox .ptb-lb-prev, #ptb-lightbox .ptb-lb-next {
        position: absolute; z-index: 2; background: none; border: 0; color: #fff;
        font: 400 14px var(--font-mono); letter-spacing: 0.08em; cursor: pointer; padding: 12px 16px;
        text-transform: uppercase;
        transition: opacity 200ms;
      }
      #ptb-lightbox button:hover { opacity: 0.6; }
      #ptb-lightbox .ptb-lb-close { top: 24px; right: 24px; }
      #ptb-lightbox .ptb-lb-prev { left: 24px; top: 50%; transform: translateY(-50%); font-size: 36px; font-family: var(--font-serif); }
      #ptb-lightbox .ptb-lb-next { right: 24px; top: 50%; transform: translateY(-50%); font-size: 36px; font-family: var(--font-serif); }
      #ptb-lightbox .ptb-lb-meta { position: absolute; bottom: 24px; left: 0; right: 0; z-index: 2; color: #aaa; font: 400 12px var(--font-mono); letter-spacing: 0.08em; text-transform: uppercase; display: flex; gap: 20px; justify-content: center; }
      #ptb-lightbox .ptb-lb-label { color: #fff; }
    `;
    document.head.appendChild(style);

    const lbEl = document.getElementById('ptb-lightbox');
    const imgWrap = lbEl.querySelector('.ptb-lb-image');
    const label = lbEl.querySelector('.ptb-lb-label');
    const counter = lbEl.querySelector('.ptb-lb-counter');
    let group = [], idx = 0;

    function show(i) {
      if (!group.length) return;
      idx = (i + group.length) % group.length;
      const p = group[idx];
      imgWrap.innerHTML = p.image
        ? `<img src="${p.image}" alt="${(p.caption||'').replace(/"/g,'&quot;')}" style="max-width:100%; max-height:100%; object-fit:contain;">`
        : window.PTB.placeholderSVG(p.id);
      label.textContent = p.caption || '';
      counter.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(group.length).padStart(2, '0');
    }
    function open(p) {
      // group = all plates currently in the document
      const plates = [...document.querySelectorAll('.plate')];
      group = plates.map(el => ({
        id: el.getAttribute('data-plate-id'),
        caption: el.getAttribute('data-caption'),
        image: el.getAttribute('data-plate-image')
      }));
      const i = group.findIndex(g => g.id === p.id);
      show(i >= 0 ? i : 0);
      lbEl.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      lbEl.classList.remove('open');
      document.body.style.overflow = '';
    }
    window.PTB.openLightbox = open;
    window.PTB.closeLightbox = close;

    lbEl.querySelector('.ptb-lb-scrim').addEventListener('click', close);
    lbEl.querySelector('.ptb-lb-close').addEventListener('click', close);
    lbEl.querySelector('.ptb-lb-prev').addEventListener('click', () => show(idx - 1));
    lbEl.querySelector('.ptb-lb-next').addEventListener('click', () => show(idx + 1));
    document.addEventListener('keydown', (e) => {
      if (!lbEl.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });

    // Delegate clicks on any .plate-zoom in the document
    document.addEventListener('click', (e) => {
      const z = e.target.closest('.plate-zoom');
      if (!z) return;
      const fig = z.closest('.plate');
      if (!fig) return;
      open({ id: fig.getAttribute('data-plate-id'), caption: fig.getAttribute('data-caption') });
    });
  }

  window.PTB.installLightbox = installLightbox;

  // ---------- Hash router ----------
  // Each direction's HTML carries [data-page="home"|"blog"|...] sections.
  // We show one at a time based on location.hash.
  function installRouter(defaultPage) {
    let renderGen = 0;
    function render() {
      const gen = ++renderGen;
      const hasHl = Boolean(window.PTB._landingHl);
      window.PTB._landingHl = false;
      let hash = (location.hash || '').replace(/^#\//, '').replace(/^#/, '');
      // A link into a page, #page/anchor (Highlight to share makes these): show the page, keep the address
      // as #page (other code reads it), then scroll to the anchor once it exists.
      if (window.PTB.unmountAiDisclosures) window.PTB.unmountAiDisclosures();
      let anchor = ''; const slash = hash.indexOf('/');
      if (slash > 0) { anchor = decodeURIComponent(hash.slice(slash + 1)); hash = hash.slice(0, slash); history.replaceState(null, '', '#' + hash); }
      const target = hash || defaultPage || 'home';
      const pages = document.querySelectorAll('[data-page]');
      let matched = false;
      pages.forEach(p => {
        const active = p.getAttribute('data-page') === target;
        if (active) matched = true;
        p.classList.toggle('is-active', active);
      });
      if (!matched && pages.length) {
        pages[0].classList.add('is-active');
      }
      const routeTitles = {
        home: 'Parker Todd Brooks',
        blog: 'Written & Spoken Words — Parker Todd Brooks',
        works: 'Selected Works — Parker Todd Brooks',
        tech: 'Technology & Research — Parker Todd Brooks',
        playlists: 'Playlists — Parker Todd Brooks',
        'playlist-insights': 'Playlist Insights — Parker Todd Brooks',
        profile: 'Profile — Parker Todd Brooks',
        'energy-grid': 'Consciousness Energy Grid — Parker Todd Brooks',
        connections: 'Connections — Parker Todd Brooks',
        terms: 'Terms of Use — Parker Todd Brooks',
        privacy: 'Privacy Policy — Parker Todd Brooks',
        license: 'License · Parker Todd Brooks',
        credits: 'Credits — Parker Todd Brooks'
      };
      document.title = routeTitles[target] || 'Parker Todd Brooks';
      document.querySelectorAll('[data-nav]').forEach(n => {
        n.classList.toggle('is-current', n.getAttribute('data-nav') === target);
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (anchor && target === 'connections') {
        window.PTB_CONNECTIONS_FOCUS = anchor;
        window.dispatchEvent(new Event('ptb-connections-focus'));
      } else if (anchor) {
        // #page/anchor, or #page/anchor/n: the nth picture of that entry's gallery, opened in the viewer; #page/anchor/tN:
        // the Nth track of its list, highlighted and loaded (paused) in the small player.
        // A plain #page/anchor (a shared link) opens everything in that entry: Read more, Project notes, the tracklist.
        const [aid, picN] = anchor.split('/');
        if (window.PTB.holdSnap) window.PTB.holdSnap(2500); let tries = 0;
        const go = () => {
          if (gen !== renderGen) return;
          const el = document.getElementById(aid);
          if (el) {
            if (hasHl) {
              if (window.PTB.openShared) window.PTB.openShared(el);
              if (!document.querySelector('[data-page].is-active mark.hts-hl')) el.scrollIntoView({ block: 'start' });
            } else {
              el.scrollIntoView({ block: 'start' });
              if (window.PTB.settleOn) window.PTB.settleOn(el);
            }
            if (/^t\d+$/.test(picN || '') && window.PTB.openTrack) setTimeout(() => { if (gen === renderGen) window.PTB.openTrack(aid, +picN.slice(1)); }, 250);
            else if (+picN > 0 && window.PTB.openPicture) setTimeout(() => { if (gen === renderGen) window.PTB.openPicture(aid, +picN); }, 250);
            else if (window.PTB.openShared) setTimeout(() => {
              if (gen !== renderGen) return;
              const cur = document.getElementById(aid) || el;
              window.PTB.openShared(cur);
              if (!hasHl) {
                cur.scrollIntoView({ block: 'start' });
                if (window.PTB.settleOn) window.PTB.settleOn(cur);
              }
            }, 200);
          } else if (tries++ < 60) setTimeout(go, 50);
        };
        setTimeout(go, 0);
      }
    }
    window.addEventListener('hashchange', render);
    render();
  }
  window.PTB.installRouter = installRouter;
})();
