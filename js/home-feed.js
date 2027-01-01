// Site-wide Design / Page-Version registry ("Winamp skins") + Design 01 v02 home feed
// and Tailscale-only Admin bar anchored directly underneath the sticky top nav.
(() => {
  const S = window.SITE;
  if (!S) return;

  const VERSION_KEY = 'ptb:home-version';
  const DESIGN_KEY = 'ptb:site-design';
  const ADMIN_MODE_KEY = 'ptb:home-admin-mode';
  const ADMIN_LAYOUT_KEY = 'ptb:home-admin-layout';
  const ADMIN_OFF_KEY = 'ptb:admin-hidden';
  const ADMIN_COLLAPSED_KEY = 'ptb:admin-nav-collapsed';
  const MOBILE_MQ = window.matchMedia ? window.matchMedia('(max-width: 833px)') : null;
  const isMobileViewport = () => Boolean(MOBILE_MQ ? MOBILE_MQ.matches : window.innerWidth <= 833);

  const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const escAttr = t => esc(t).replace(/"/g, '&quot;');
  const safeHref = u => (/^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '');
  const strongEtag = v => {
    const s = String(v || '').trim();
    return /^"[^"\r\n]+"$/.test(s) ? s : '';
  };
  const inlineMd = t => esc(t).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const jumpHref = l => '#' + l.page + (l.section ? '/' + l.section : '');
  // --- anchor-ids:start ---
  const slugify = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const LEGACY_HOME_IDS = {
    'music-rights': 'home-music-rights',
    'wip-computer': 'home-wip-computer',
    'art-emerge': 'home-art',
    'infinite-ui': 'home-infinite',
  };
  const V01_SWAP_IDS = Object.values(LEGACY_HOME_IDS);
  const RESERVED_HOME_IDS = new Set([
    'home-v01', 'home-v02', 'home-body', 'home-links', 'home-body-link', 'home-foot',
    'home-intro', 'home-intro-link', 'home-art-kicker', 'home-art-text', 'home-art-link',
    'home-art-pic', 'home-infinite-kicker', 'home-infinite-text', 'home-infinite-link',
  ]);
  function legacyAnchorFor(card) {
    if (!card) return '';
    if (card.galleryRef === 'works-emerge') return 'home-art';
    if (Object.hasOwn(LEGACY_HOME_IDS, card.id)) return LEGACY_HOME_IDS[card.id];
    return '';
  }
  function buildCardAnchorMap(feed) {
    const map = Object.create(null);
    if (!feed) return map;
    const cards = [
      ...(feed.columns?.left || []),
      ...(feed.columns?.right || []),
      ...(feed.more?.left || []),
      ...(feed.more?.right || []),
    ].filter(Boolean);
    const used = new Set(RESERVED_HOME_IDS);
    for (const card of cards) {
      const legacy = legacyAnchorFor(card);
      if (legacy && !used.has(legacy)) {
        map[card.id] = legacy;
        used.add(legacy);
      }
    }
    for (const card of cards) {
      if (map[card.id]) continue;
      const slug = slugify(card.id || card.title || card.kicker || '') || 'item';
      let base = 'home-' + slug;
      if (used.has(base)) base = 'home-card-' + slug;
      let id = base;
      let n = 2;
      while (used.has(id)) id = base + '-' + n++;
      map[card.id] = id;
      used.add(id);
    }
    return map;
  }
  // --- anchor-ids:end ---

  // Capture initial landing target synchronously before installRouter() strips #home/<anchor>
  // and before HighlightToShare.install() strips ?hl=.
  const initRawHash = (location.hash || '').replace(/^#\/?/, '');
  const initSlash = initRawHash.indexOf('/');
  const initRoute = (initSlash > 0 ? initRawHash.slice(0, initSlash) : initRawHash) || 'home';
  let pendingHomeAnchor = '';
  let pendingHomeHl = '';
  if (initRoute === 'home') {
    if (initSlash > 0) {
      const seg = initRawHash.slice(initSlash + 1).split('/')[0];
      try { pendingHomeAnchor = decodeURIComponent(seg || ''); } catch { pendingHomeAnchor = seg || ''; }
    }
    try {
      const rawHl = new URLSearchParams(location.search).get('hl');
      if (rawHl) pendingHomeHl = rawHl.replace(/\s+/g, ' ').trim();
    } catch {}
  }
  let activeHomeHl = '';
  let activeHomeAnchorId = '';
  let activeHomeHlUntil = 0;
  let homeLandingGen = 0;
  let homeLandingTimer = 0;

  function clearActiveHomeLanding() {
    homeLandingGen++;
    if (homeLandingTimer) {
      clearTimeout(homeLandingTimer);
      homeLandingTimer = 0;
    }
    pendingHomeAnchor = '';
    pendingHomeHl = '';
    activeHomeHl = '';
    activeHomeAnchorId = '';
    activeHomeHlUntil = 0;
  }

  const SVG = {
    arrowRight: '<svg class="lucide" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    arrowUpRight: '<svg class="lucide" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>',
    infinity: '<span class="hf-inf-wrap" aria-hidden="true"><svg class="hf-inf-svg" viewBox="0 0 24 24"><path d="M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8"/></svg><span class="hf-inf-iri"></span></span>',
    chevronDown: '<svg class="hf-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    selectChev: '<svg class="ptb-select-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    play: '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 4.7v14.6c0 1 1.1 1.6 1.9 1.1l11.4-7.3c.8-.5.8-1.7 0-2.2L9.1 3.6c-.8-.5-1.9.1-1.9 1.1z"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.6" y="4" width="4.6" height="16" rx="1.6"/><rect x="13.8" y="4" width="4.6" height="16" rx="1.6"/></svg>',
    grip: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.2" fill="currentColor" stroke="none"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>',
    foldOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 20 5-5 5 5"/><path d="m7 4 5 5 5-5"/></svg>',
    foldOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>',
    menuOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>',
    menuOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h5"/><path d="M13 7h7"/><path d="M4 12h8"/><path d="M16 12h4"/><path d="M4 17h11"/><path d="m2 2 20 20"/></svg>',
    pullerOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="11" x="3" y="4" rx="2"/><path d="M8 15v2a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2"/><path d="M10.5 17.2h3"/></svg>',
    pullerOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-1"/><path d="M13 15H5a2 2 0 0 1-2-2V6"/><path d="M8 15v2a2 2 0 0 0 2 2h4a2 2 0 0 0 1.7-1"/><path d="m2 2 20 20"/></svg>',
    drawerOpen: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 10h18"/><path d="m9 15 3 2.5 3-2.5"/></svg>',
    drawerClosed: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 15h18"/><path d="m9 10 3-2.5 3 2.5"/></svg>',
    notesOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>',
    notesOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-1.4.6"/><path d="M4 8v12a2 2 0 0 0 2 2h12a2 2 0 0 0 1.4-.6"/><path d="M20 16V7l-5-5"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m2 2 20 20"/></svg>',
    mediaAudio: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    mediaVideo: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="14" height="12" rx="2.5"/><path d="M16 10.5l6-3.5v10l-6-3.5z"/></svg>',
    closeX: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>',
    toRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    toLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>',
    foldInf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8"/></svg>',
  };

  // --- Site-wide Design / Page-Version registry ("Winamp skins") ---
  const designs = {
    'design-01': {
      id: 'design-01',
      label: 'Design 01',
      pages: {
        home: [
          { id: 'v01', label: 'v01 home' },
          { id: 'v02', label: 'v02 home' },
        ],
        blog: [{ id: 'v01', label: 'v01 words' }],
        works: [{ id: 'v01', label: 'v01 works' }],
        tech: [{ id: 'v01', label: 'v01 tech' }],
        playlists: [{ id: 'v01', label: 'v01 playlists' }],
        profile: [{ id: 'v01', label: 'v01 profile' }],
      },
    },
  };

  const state = {
    design: 'design-01',
    pageVersions: { home: 'v02', blog: 'v01', works: 'v01', tech: 'v01', playlists: 'v01', profile: 'v01' },
    tailscale: false,
    adminEnabled: true,    // footer "Admin on / off"
    adminCollapsed: false, // top bar "Hide / Admin"
    adminMode: false,      // top bar "Public / Admin"
    adminLayout: 'desktop', // top bar "Desktop / Mobile" in Admin mode
    expanded: false,
    openFolds: Object.create(null),
    feed: null,
    feedEtag: '',
    savedSnapshot: '',
    dirty: false,
    saving: false,
    statusText: '',
    previews: null,
  };

  const currentRoute = () => {
    const active = document.querySelector('#main [data-page].is-active')?.dataset.page;
    if (active) return active;
    const raw = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    return raw || 'home';
  };

  const readInitialDesign = fallback => {
    try {
      const saved = localStorage.getItem(DESIGN_KEY);
      if (saved && designs[saved]) return saved;
    } catch {}
    return (fallback && designs[fallback]) ? fallback : 'design-01';
  };

  const readAdminEnabled = () => {
    try { return localStorage.getItem(ADMIN_OFF_KEY) !== '1'; } catch { return true; }
  };

  const readAdminCollapsed = () => {
    try { return localStorage.getItem(ADMIN_COLLAPSED_KEY) === '1'; } catch { return false; }
  };

  const readInitialVersion = fallback => {
    try {
      const q = new URLSearchParams(location.search);
      const qv = (q.get('v') || q.get('home') || '').toLowerCase();
      if (qv === 'v01' || qv === '01' || qv === '1') return 'v01';
      if (qv === 'v02' || qv === '02' || qv === '2') return 'v02';
      const saved = localStorage.getItem(VERSION_KEY);
      if (saved === 'v01' || saved === 'v02') return saved;
    } catch {}
    return fallback || 'v02';
  };

  const readInitialAdminMode = () => {
    try { return localStorage.getItem(ADMIN_MODE_KEY) === '1'; } catch { return false; }
  };

  const readInitialAdminLayout = () => {
    try {
      const saved = localStorage.getItem(ADMIN_LAYOUT_KEY);
      if (saved === 'desktop' || saved === 'mobile') return saved;
    } catch {}
    return isMobileViewport() ? 'mobile' : 'desktop';
  };

  const isAdminActive = () => Boolean(state.tailscale && state.adminEnabled && !state.adminCollapsed && state.adminMode);
  const activeLayout = () => (isAdminActive() ? state.adminLayout : (isMobileViewport() ? 'mobile' : 'desktop'));

  function cardMap(feed) {
    const map = Object.create(null);
    if (!feed) return map;
    for (const grp of [feed.columns, feed.more]) {
      if (!grp) continue;
      for (const side of ['left', 'right']) {
        for (const c of (grp[side] || [])) {
          if (c && c.id) map[c.id] = c;
        }
      }
    }
    return map;
  }

  function interleaveIds(grp) {
    const L = (grp && grp.left) || [];
    const R = (grp && grp.right) || [];
    const out = [];
    const n = Math.max(L.length, R.length);
    for (let i = 0; i < n; i++) {
      if (L[i]?.id) out.push(L[i].id);
      if (R[i]?.id) out.push(R[i].id);
    }
    return out;
  }

  function ensureMobileOrder(feed) {
    if (!feed) return;
    const byId = cardMap(feed);
    const seen = new Set();
    const top = [];
    const more = [];
    const existing = feed.mobile && typeof feed.mobile === 'object' ? feed.mobile : null;
    if (existing && Array.isArray(existing.top)) {
      for (const id of existing.top) {
        if (typeof id === 'string' && byId[id] && !seen.has(id)) {
          seen.add(id);
          top.push(id);
        }
      }
    }
    if (existing && Array.isArray(existing.more)) {
      for (const id of existing.more) {
        if (typeof id === 'string' && byId[id] && !seen.has(id)) {
          seen.add(id);
          more.push(id);
        }
      }
    }
    for (const id of interleaveIds(feed.columns)) {
      if (!seen.has(id)) {
        seen.add(id);
        top.push(id);
      }
    }
    for (const id of interleaveIds(feed.more)) {
      if (!seen.has(id)) {
        seen.add(id);
        more.push(id);
      }
    }
    feed.mobile = { top, more };
  }

  // Mount the anchored Tailscale Admin nav + collapsed Show tab + public Back pill inside sticky .topbar
  let navEl = null;
  let tabEl = null;
  let backEl = null;
  const backStack = [];
  const BACK_ORIGIN_KEY = 'ptb:back-origin';
  const BACK_RESTORE_KEY = 'ptb:back-restore';

  function peekPendingBackRestore() {
    try {
      const raw = sessionStorage.getItem(BACK_RESTORE_KEY);
      if (!raw) return null;
      const r = JSON.parse(raw);
      if (!r || typeof r.ts !== 'number' || Date.now() - r.ts >= 15000) return null;
      if (r.route !== currentRoute() || typeof r.scrollY !== 'number') return null;
      return r;
    } catch {
      return null;
    }
  }

  function applyPendingBackRestore() {
    const r = peekPendingBackRestore();
    if (!r) return false;
    try { sessionStorage.removeItem(BACK_RESTORE_KEY); } catch {}
    if (window.PTB && window.PTB.holdSnap) window.PTB.holdSnap(2500);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo({ top: r.scrollY, left: 0, behavior: 'instant' });
      });
    });
    return true;
  }

  function ensureBackPillMounted() {
    if (backEl) return;
    const header = document.querySelector('header.topbar');
    if (!header) return;
    backEl = document.createElement('button');
    backEl.id = 'ptb-back-pill';
    backEl.type = 'button';
    backEl.className = 'ptb-back-pill';
    backEl.hidden = true;
    backEl.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>Back</span>';
    backEl.setAttribute('aria-label', 'Back to where you came from');
    header.append(backEl);
  }

  let crumbsObs = null;
  let prevRaf = 0;

  function syncPrevRunwayOffset() {
    const root = document.documentElement;
    const header = document.querySelector('header.topbar');
    const prev = document.querySelector('.prev-runway');
    if (!header || !prev || !prev.classList.contains('is-on')) {
      root.style.setProperty('--prev-live-h', '0px');
      root.classList.remove('has-prev-offset');
      return;
    }
    const adminH = navEl && !navEl.hidden ? navEl.offsetHeight : 0;
    const crumbs = header.querySelector('.crumbs');
    const crumbsH = crumbs && crumbs.classList.contains('is-on') ? crumbs.offsetHeight : 0;
    const chromeBottom = header.getBoundingClientRect().bottom + adminH + crumbsH;
    const extra = Math.max(0, Math.round(prev.getBoundingClientRect().bottom - chromeBottom));
    root.style.setProperty('--prev-live-h', extra + 'px');
    root.classList.toggle('has-prev-offset', extra > 0);
  }

  function schedulePrevSync() {
    if (prevRaf) return;
    prevRaf = requestAnimationFrame(() => {
      prevRaf = 0;
      syncPrevRunwayOffset();
    });
  }

  function syncTopOffsets() {
    const root = document.documentElement;
    const adminH = navEl && !navEl.hidden ? navEl.offsetHeight : 0;
    const crumbs = document.querySelector('header.topbar .crumbs');
    const crumbsH = crumbs && crumbs.classList.contains('is-on') ? crumbs.offsetHeight : 0;
    const backH = backEl && !backEl.hidden ? backEl.offsetHeight : 0;
    const tabH = tabEl && !tabEl.hidden ? tabEl.offsetHeight : 0;
    const pillH = Math.max(backH, tabH);
    const pillSpace = pillH > 0 ? (14 + pillH) : 0;
    root.style.setProperty('--admin-nav-h', adminH + 'px');
    root.style.setProperty('--crumbs-live-h', crumbsH + 'px');
    root.style.setProperty('--ptb-top-offset', (adminH + pillSpace) + 'px');
    syncPrevRunwayOffset();
  }

  let pageObs = null;

  function observeCrumbs() {
    if (!crumbsObs) {
      const header = document.querySelector('header.topbar');
      if (header && typeof MutationObserver === 'function') {
        crumbsObs = new MutationObserver(syncTopOffsets);
        crumbsObs.observe(header, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        window.addEventListener('scroll', schedulePrevSync, { passive: true });
        window.addEventListener('resize', schedulePrevSync, { passive: true });
        window.addEventListener('hashchange', () => setTimeout(() => { syncTopOffsets(); if (currentRoute() === 'home') syncCappedTracklists(); }, 60));
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => syncCappedTracklists());
        syncTopOffsets();
      }
    }
    if (!pageObs && typeof MutationObserver === 'function') {
      const pages = document.querySelectorAll('#main > [data-page]');
      if (pages.length) {
        pageObs = new MutationObserver(() => {
          renderAdminBar();
          syncPrevRunwayOffset();
          if (currentRoute() === 'home') requestAnimationFrame(() => syncCappedTracklists());
        });
        pages.forEach(p => pageObs.observe(p, { attributes: true, attributeFilter: ['class'] }));
      }
    }
  }

  function renderBackPill() {
    ensureBackPillMounted();
    if (!backEl) return;
    backEl.hidden = backStack.length === 0;
    syncTopOffsets();
  }

  function restoreBackEntry(entry) {
    if (!entry) return;
    if (window.PTB && window.PTB.holdSnap) window.PTB.holdSnap(2500);
    const applyScroll = () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: entry.scrollY, left: 0, behavior: 'instant' });
        });
      });
    };
    const nowRoute = currentRoute();
    if (nowRoute === entry.route) {
      applyScroll();
    } else {
      window.addEventListener('hashchange', applyScroll, { once: true });
      location.hash = '#' + entry.route;
    }
    renderBackPill();
  }

  function ensureAdminNavMounted() {
    if (navEl && tabEl) return;
    const header = document.querySelector('header.topbar');
    if (!header) return;
    navEl = document.createElement('div');
    navEl.id = 'ptb-admin-nav';
    navEl.className = 'ptb-admin-nav';
    navEl.setAttribute('role', 'region');
    navEl.setAttribute('aria-label', 'Tailscale admin controls');
    navEl.hidden = true;
    tabEl = document.createElement('button');
    tabEl.id = 'ptb-admin-tab';
    tabEl.type = 'button';
    tabEl.className = 'ptb-admin-tab';
    tabEl.hidden = true;
    tabEl.innerHTML = '<span>Admin</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    tabEl.setAttribute('aria-label', 'Show admin bar');
    header.append(navEl, tabEl);
  }

  // Resolve an anchor ID across SITE works & tech entries
  function findSiteEntry(ref) {
    if (!ref) return null;
    const allWorks = [
      ...(S.works?.discography || []),
      ...(S.works?.scores || []),
      ...(S.works?.soundtracks || []),
      ...(S.works?.djMixes || []),
      ...(S.works?.filmography || []),
      ...(S.works?.art || []),
      ...(S.works?.design || []),
      ...(S.works?.fashion || []),
      ...(S.works?.directToFan || []),
    ];
    for (const w of allWorks) {
      const id = w.anchor || ('works-' + slugify(w.title));
      if (id === ref) return { kind: 'works', item: w, id };
    }
    const techItems = (S.techGroups || []).flatMap(g => g.items || []);
    for (const t of techItems) {
      const id = t.anchor || ('tech-' + slugify(t.name));
      if (id === ref) return { kind: 'tech', item: t, id };
    }
    return null;
  }

  function appleIdOf(href) {
    const m = String(href || '').match(/\/(\d+)(?:\?|$)/);
    return m ? m[1] : '';
  }

  function coverOfWork(item) {
    if (!item) return '';
    const aid = appleIdOf(item.href);
    const albArt = aid && (state.previews?.albums?.[aid]?.art || state.previews?.[aid]?.art);
    if (albArt) return albArt;
    if (aid) return 'media/images/covers/512/' + aid + '.jpg';
    return item.image || '';
  }

  function fmtTrackLen(ms) {
    if (!ms) return '';
    const s = Math.round(ms / 1000);
    return `<span class="tp-len">${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</span>`;
  }

  function buildPlayerLinksHTML(target, off = ['gallery']) {
    if (!target || !window.PTB_RB) return '';
    const html = window.PTB_RB.html(target, state.previews, { part: 'links', off });
    if (!html) return '';
    return html.replace('<div class="rb-group">', '<div class="rb-group rb-notes"><div class="rb-also">Liner notes</div>');
  }

  function resolveCard(card) {
    const found = card.ref ? findSiteEntry(card.ref) : null;
    const item = found?.item || null;
    const title = card.title || (item ? (item.title || item.name || '') : '');
    let meta = card.meta !== undefined ? card.meta : '';
    if (card.meta === undefined && item && found.kind === 'works') {
      meta = item.artist || '';
    }
    let rawText = card.body || '';
    if (!rawText && item) {
      rawText = item.story || item.note || item.desc || '';
    }
    const paragraphs = String(rawText).split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);

    let play = null;
    const playRef = card.play || (found && found.kind === 'works' && (item.audio || appleIdOf(item.href)) ? found.id : '');
    if (playRef) {
      const target = findSiteEntry(playRef)?.item || item;
      if (target) {
        const aid = appleIdOf(target.href);
        const album = aid && state.previews?.albums?.[aid];
        const tracks = Array.isArray(album?.tracks) ? album.tracks : [];
        const hasTracks = Boolean(aid && tracks.length >= 2);
        const audio = target.audio && target.audio.src ? target.audio : null;
        const hasTray = Boolean(hasTracks || audio);
        const maxTracks = hasTracks ? tracks.length : 0;
        const rawCap = Number.isInteger(card.playerTracks) ? card.playerTracks : 0;
        const trackCap = hasTracks && rawCap >= 1 && rawCap < maxTracks ? rawCap : 0;
        const releaseLinesHTML = hasTray && window.PTB_RB
          ? window.PTB_RB.html(target, state.previews, { part: 'lines' })
          : '';
        const releaseLinksHTML = hasTray
          ? buildPlayerLinksHTML(target, audio && !hasTracks ? ['gallery', 'Work in Progress Music'] : ['gallery'])
          : '';
        play = {
          id: playRef,
          entryId: hasTray ? ('home-play-' + slugify(card.id || target.title || 'mix')) : playRef,
          albumId: aid,
          audio,
          tracks,
          hasTracks,
          hasTray,
          maxTracks,
          trackCap,
          open: typeof card.playerOpen === 'boolean' ? card.playerOpen : Boolean(target.tracklistOpen),
          menu: card.playerMenu !== false,
          puller: card.playerPuller !== false,
          notes: card.playerNotes === true,
          hasReleaseLinks: Boolean(releaseLinksHTML),
          href: safeHref(target.href),
          title: (target.audio && target.audio.name) || target.title || title,
          artist: target.artist || '',
          art: coverOfWork(target),
          releaseLinesHTML,
          releaseLinksHTML,
        };
      }
    }
    let video = null;
    if (card.video) {
      const vEntry = card.video.ref ? findSiteEntry(card.video.ref)?.item : null;
      const vMeta = vEntry && vEntry.video;
      if (vMeta && vMeta.src) {
        const secs = Math.round(vMeta.seconds || 0);
        const mins = Math.round(secs / 60);
        const durLine = secs >= 60 ? `1 video, ${mins} ${mins === 1 ? 'minute' : 'minutes'}` : secs ? `1 video, ${secs} seconds` : '1 video';
        let dateLine = '';
        if (vEntry.released) {
          try {
            dateLine = new Date(vEntry.released + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
          } catch {
            dateLine = vEntry.released;
          }
        }
        const vReleaseLinksHTML = buildPlayerLinksHTML(vEntry, ['gallery']);
        video = {
          entryId: 'home-video-' + slugify(card.id || vEntry.title || 'clip'),
          workId: card.video.ref || '',
          lead: card.video.lead || '',
          title: card.video.title || vEntry.title || title,
          artist: card.video.artist !== undefined ? card.video.artist : (vEntry.artist || ''),
          name: vMeta.name || vEntry.title || title,
          src: vMeta.src,
          poster: vMeta.poster || '',
          aspect: vMeta.width && vMeta.height ? `${vMeta.width}/${vMeta.height}` : '16/9',
          quality: vMeta.quality || '',
          caption: card.video.caption || vMeta.caption || vEntry.title || title,
          alt: card.video.alt || vMeta.alt || vEntry.title || title,
          open: typeof card.playerOpen === 'boolean' ? card.playerOpen : Boolean(card.video.open),
          menu: card.playerMenu !== false,
          puller: card.playerPuller !== false,
          notes: card.playerNotes === true,
          hasReleaseLinks: Boolean(vReleaseLinksHTML),
          releaseLinksHTML: vReleaseLinksHTML,
          lines: [dateLine, durLine].filter(Boolean),
        };
      }
    }
    return {
      ...card,
      resolvedTitle: title,
      resolvedMeta: meta,
      paragraphs,
      resolvedJump: card.jump !== undefined ? card.jump : (item && item.jump) || null,
      resolvedPlay: play,
      resolvedVideo: video,
      playAfterProse: Boolean(card.play && !card.ref),
    };
  }

  function resolveFoldState(c) {
    const isLatestWriting = c.type === 'latest-writing';
    const total = c.paragraphs.length;
    const hasPlayer = Boolean(c.resolvedPlay || c.resolvedVideo);
    const playerEndInFold = hasPlayer && (Number.isInteger(c.playerPos)
      ? (c.playerPos >= total && c.playerInFold !== false)
      : Boolean(c.resolvedVideo || c.playAfterProse));
    const hasTrailing = Boolean(playerEndInFold || c.resolvedJump);
    const canFold = !isLatestWriting && (total > 1 || (total >= 1 && hasTrailing));
    const maxCut = hasTrailing ? total : Math.max(1, total - 1);
    const foldCut = Number.isInteger(c.foldAfter) ? Math.min(Math.max(1, c.foldAfter), maxCut) : 0;
    const foldable = canFold && foldCut > 0;
    return { total, hasPlayer, playerEndInFold, hasTrailing, canFold, maxCut, foldCut, foldable };
  }

  function resolvePlayerPlacement(c, foldCut, foldable) {
    const hasPlayer = Boolean(c.resolvedPlay || c.resolvedVideo);
    if (!hasPlayer) return null;
    const total = c.paragraphs.length;
    const defaultAtEnd = Boolean(c.resolvedVideo || c.playAfterProse);
    const rawPos = Number.isInteger(c.playerPos) ? c.playerPos : (defaultAtEnd ? total : 0);
    const pos = Math.min(Math.max(0, rawPos), total);
    const canAfterFold = foldable && foldCut < total;
    let inFold = false;
    let afterFold = false;
    if (foldable) {
      if (pos >= total && c.playerInFold === false && canAfterFold) {
        afterFold = true;
      } else if (pos > foldCut) {
        inFold = true;
      } else if (pos < foldCut) {
        inFold = false;
      } else {
        inFold = typeof c.playerInFold === 'boolean' ? c.playerInFold : defaultAtEnd;
      }
    }
    return { pos, inFold, afterFold, canAfterFold, total };
  }

  function playerPosLabel(placement, foldCut, foldable) {
    if (!placement) return '';
    if (placement.afterFold) return 'Below fold';
    if (placement.pos === 0) return 'Under title';
    if (foldable && placement.pos === foldCut) {
      return placement.inFold ? 'Inside fold' : 'Above fold';
    }
    if (foldable && placement.inFold) {
      return placement.pos === placement.total ? 'End of fold' : `In fold · para ${placement.pos}`;
    }
    if (placement.pos === placement.total) return 'Below story';
    return `After para ${placement.pos}`;
  }

  function renderPlayerAdminBar(placement, foldCut, foldable, play) {
    if (!placement) return '';
    const canUp = placement.afterFold || placement.pos > 0 || (foldable && placement.pos === foldCut && placement.inFold);
    const canDown = !placement.afterFold && (
      placement.pos < placement.total
      || (foldable && placement.pos === foldCut && !placement.inFold)
      || (placement.canAfterFold && placement.pos === placement.total && placement.inFold)
    );
    let tracksHTML = '';
    if (play && play.hasTracks && play.maxTracks >= 2) {
      const opts = [`<option value=""${!play.trackCap ? ' selected' : ''}>All (${play.maxTracks})</option>`];
      for (let n = 1; n < play.maxTracks; n++) {
        opts.push(`<option value="${n}"${play.trackCap === n ? ' selected' : ''}>${n} ${n === 1 ? 'track' : 'tracks'}</option>`);
      }
      tracksHTML = `<span class="ptb-select-wrap hf-track-cap-wrap">
        <select class="ptb-select hf-track-cap-select" data-act="set-player-tracks" aria-label="Visible tracks when player is open">${opts.join('')}</select>
        ${SVG.selectChev}
      </span>`;
    }
    const posText = playerPosLabel(placement, foldCut, foldable);
    return `<div class="hf-track-cap-bar hf-player-pos-bar" role="group" aria-label="Player placement and options">
      <span class="hf-track-cap-label">Player · ${esc(posText)}</span>
      <span class="hf-player-bar-ctrls">
        ${tracksHTML}
        <button type="button" class="hf-ctrl-btn" data-act="player-pos-up" ${canUp ? '' : 'disabled'} title="Move player up" aria-label="Move player up">${SVG.up}</button>
        <button type="button" class="hf-ctrl-btn" data-act="player-pos-down" ${canDown ? '' : 'disabled'} title="Move player down" aria-label="Move player down">${SVG.down}</button>
      </span>
    </div>`;
  }

  function renderPlayerHTML(play, isAdmin = false, adminBarHTML = '') {
    if (!play) return '';
    const art = play.art
      ? `<span class="hm-art"><img src="${escAttr(play.art)}" alt="" aria-hidden="true" loading="lazy" decoding="async"></span>`
      : '';
    if (!play.hasTray) {
      return `${adminBarHTML}<button type="button" class="home-mini" data-play-now="${escAttr(play.id)}" aria-label="Play ${escAttr(play.title)}">${art}<span class="hm-text"><span class="hm-title">${esc(play.title)}</span><span class="hm-artist">${esc(play.artist)}</span></span><span class="hm-pp">${SVG.play}</span></button>`;
    }
    const tpSvg = '<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 4.7v14.6c0 1 1.1 1.6 1.9 1.1l11.4-7.3c.8-.5.8-1.7 0-2.2L9.1 3.6c-.8-.5-1.9.1-1.9 1.1z"/></svg><svg class="pz" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.6" y="4" width="4.6" height="16" rx="1.6"/><rect x="13.8" y="4" width="4.6" height="16" rx="1.6"/></svg>';
    const hamSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    const isHosted = Boolean(play.audio && !play.hasTracks);
    const hostedArtAttr = play.art ? ` data-art="${escAttr(play.art)}"` : '';
    const tracksHTML = isHosted
      ? `<li${hostedArtAttr}><span class="n">01</span><button type="button" class="tp" data-src="${escAttr(play.audio.src)}" aria-label="Play ${escAttr(play.audio.name || play.title)}">${tpSvg}</button><span class="tp-name">${esc(play.audio.name || play.title)}</span>${fmtTrackLen((play.audio.seconds || 0) * 1000)}</li>`
      : play.tracks.map((t, i) => {
          const prev = safeHref(t.preview);
          const artAttr = t.art ? ` data-art="${escAttr(t.art)}"` : '';
          const trackNum = String(Number.isInteger(t.n) && t.n > 0 ? t.n : i + 1).padStart(2, '0');
          return `<li${t.id ? ` data-id="${escAttr(t.id)}"` : ''}${artAttr}><span class="n">${trackNum}</span>${prev ? `<button type="button" class="tp" data-src="${escAttr(prev)}" aria-label="Play a preview of ${escAttr(t.name)}">${tpSvg}</button>` : '<span class="tp-gap"></span>'}<span class="tp-name">${esc(t.name)}${t.artist ? `<span class="tp-artist"> · ${esc(t.artist)}</span>` : ''}</span>${fmtTrackLen(t.ms)}</li>`;
        }).join('');
    const listAttrs = isHosted
      ? `data-audio="${escAttr(play.audio.src)}" data-name="${escAttr(play.audio.name || play.title)}"${play.audio.quality ? ` data-quality="${escAttr(play.audio.quality)}"` : ''} data-collapsed="1" data-whole="1"`
      : `data-album="${escAttr(play.albumId)}" data-collapsed="1"`;
    const capClass = play.trackCap > 0 ? ' hf-tracks-capped' : '';
    const capAttrs = play.trackCap > 0 ? ` data-hf-track-cap="${play.trackCap}" style="--hf-track-cap:${play.trackCap}"` : '';
    const connectBtn = isHosted
      ? ''
      : '<button type="button" class="ce-connect"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/></svg><span>Connect to Apple Music</span></button>';
    const cueHidden = Boolean(cueState.get(play.entryId)?.hidden);
    const pullerHTML = play.puller
      ? `<div class="hf-drawer-puller" aria-hidden="true"></div><button type="button" class="hf-drawer-puller-hit" data-act="toggle-drawer-puller" aria-label="${play.open ? 'Close tracklist tray' : 'Open tracklist tray'}" aria-expanded="${play.open ? 'true' : 'false'}"></button>`
      : '';
    return `<div class="credit-entry is-card hf-player-entry" id="${escAttr(play.entryId)}"${play.id ? ` data-share-work="${escAttr(play.id)}"` : ''}>
      <span class="ce-title sr-only">${esc(play.title)}</span>
      ${play.artist ? `<span class="ce-meta sr-only"><strong>${esc(play.artist)}</strong></span>` : ''}
      ${isAdmin ? adminBarHTML : ''}
      <div class="hf-player-shell${play.puller ? '' : ' is-puller-off'}${cueHidden ? ' is-cue-hidden' : ''}">
        <button type="button" class="play-card mix-card" data-play-now="${escAttr(play.entryId)}"${!isHosted && play.albumId ? ` data-album="${escAttr(play.albumId)}"` : ''} aria-label="Play ${escAttr(play.title)}">
          ${art}
          <span class="hm-text"><span class="hm-title">${esc(play.title)}</span><span class="hm-artist">${esc(play.artist)}</span></span>
          <span class="hf-play-ctrls">
            <span class="hf-media-pill" title="Audio" aria-hidden="true">${SVG.mediaAudio}</span>
            ${play.menu ? `<span class="hm-list" role="button" tabindex="0" aria-label="${play.open ? 'Hide the tracks' : 'Show the tracks'}" aria-expanded="${play.open ? 'true' : 'false'}">${hamSvg}</span>` : ''}
            <span class="hm-pp">${SVG.play}</span>
          </span>
        </button>
        <div class="ce-tl ce-tl-quiet ce-tray-drawer"${play.open ? '' : ' hidden'}>
          <div class="ce-audio-tray">
            ${connectBtn}
            <ol class="ce-tracks ce-previews tp-list${capClass}" ${listAttrs}${capAttrs}${play.open ? ' data-open="1"' : ''}${play.open ? '' : ' hidden'}>${tracksHTML}</ol>
            ${play.trackCap > 0 ? '<span class="hf-scroll-thumb" aria-hidden="true"></span>' : ''}
            ${play.releaseLinesHTML ? `<div class="ce-release ce-release-tray">${play.releaseLinesHTML}</div>` : ''}
          </div>
        </div>
        ${pullerHTML}
      </div>
      ${play.notes && play.releaseLinksHTML ? `<div class="ce-release ce-release-tl">${play.releaseLinksHTML}</div>` : ''}
    </div>`;
  }

  function renderArtPhotoHTML(card) {
    if (!card.image) return '';
    const img = card.image;
    const series = card.galleryRef ? findSiteEntry(card.galleryRef)?.item : null;
    const shots = (Array.isArray(card.gallery) && card.gallery.length)
      ? card.gallery
      : ((series && series.gallery) || []);
    const seriesTitle = (series && (series.title || series.name)) || card.resolvedTitle || 'Gallery';
    const galName = 'home-v02-' + slugify(card.id || 'art');
    const badge = shots.length && window.PTB && typeof window.PTB.galleryBadge === 'function' ? window.PTB.galleryBadge() : '';
    const firstLink = card.links?.[0];
    const extHref = firstLink?.page ? '' : safeHref(firstLink?.href);
    const imgW = Math.max(1, parseInt(img.width, 10) || 600);
    const imgH = Math.max(1, parseInt(img.height, 10) || 450);
    const targetGal = card.galleryTarget && typeof card.galleryTarget === 'object' ? card.galleryTarget : null;
    if (targetGal && typeof targetGal.gallery === 'string' && targetGal.gallery) {
      const targetPic = typeof targetGal.pic === 'string' ? targetGal.pic : '';
      const targetBadge = window.PTB && typeof window.PTB.galleryBadge === 'function' ? window.PTB.galleryBadge() : '';
      const targetAria = `Open the gallery: ${card.resolvedTitle || 'Photography'}`;
      return `<a class="hf-photo" href="${escAttr(targetPic || '#works')}" data-open-gallery="${escAttr(targetGal.gallery)}"${targetPic ? ` data-open-pic="${escAttr(targetPic)}"` : ''} aria-label="${escAttr(targetAria)}"><img src="${escAttr(img.src)}" width="${imgW}" height="${imgH}" alt="${escAttr(img.alt || '')}" loading="lazy" decoding="async">${targetBadge}</a>`;
    }
    if (!shots.length && (img.link === false || (!firstLink?.page && !extHref))) {
      return `<div class="hf-photo is-static"><img src="${escAttr(img.src)}" width="${imgW}" height="${imgH}" alt="${escAttr(img.alt || '')}" loading="lazy" decoding="async"></div>`;
    }
    const fallbackHref = firstLink?.page ? jumpHref(firstLink) : (extHref || '#works');
    const mainHref = shots.length ? shots[0].src : fallbackHref;
    const mainAttrs = shots.length
      ? `class="hf-photo pic-link" href="${escAttr(mainHref)}" data-gallery-start="${escAttr(galName)}"`
      : (firstLink?.page
        ? `class="hf-photo" href="${escAttr(mainHref)}"${firstLink.section ? ` data-jump="${escAttr(firstLink.section)}"` : ''}`
        : `class="hf-photo" href="${escAttr(mainHref)}"${extHref ? ' target="_blank" rel="noopener"' : ''}`);
    const hiddenShots = shots.length
      ? `<div class="home-art-shots" hidden>${shots.map((g, k) => `<a class="pic-link" href="${escAttr(g.src)}" data-pic="${escAttr(g.src)}" data-gallery="${escAttr(galName)}" data-index="${k}" data-caption="${escAttr(g.caption || seriesTitle)}"${g.note ? ` data-note="${escAttr(g.note)}"` : ''} data-alt="${escAttr(g.alt || seriesTitle)}"></a>`).join('')}</div>`
      : '';
    const aria = shots.length
      ? `Open the gallery: ${card.resolvedTitle || 'Art'}`
      : (card.resolvedTitle || img.alt || 'View image');
    return `<a ${mainAttrs} aria-label="${escAttr(aria)}"><img src="${escAttr(img.src)}" width="${imgW}" height="${imgH}" alt="${escAttr(img.alt || '')}" loading="lazy" decoding="async">${badge}</a>${hiddenShots}`;
  }

  function renderVideoCardHTML(v, isAdmin = false, adminBarHTML = '') {
    if (!v) return '';
    const tpSvg = '<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 4.7v14.6c0 1 1.1 1.6 1.9 1.1l11.4-7.3c.8-.5.8-1.7 0-2.2L9.1 3.6c-.8-.5-1.9.1-1.9 1.1z"/></svg><svg class="pz" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.6" y="4" width="4.6" height="16" rx="1.6"/><rect x="13.8" y="4" width="4.6" height="16" rx="1.6"/></svg>';
    const linesHTML = v.lines.length
      ? `<div class="ce-release ce-release-tray"><div class="rb-lines">${v.lines.map(l => `<div>${esc(l)}</div>`).join('')}</div></div>`
      : '';
    const cueHidden = Boolean(cueState.get(v.entryId)?.hidden);
    const pullerHTML = v.puller
      ? `<div class="hf-drawer-puller" aria-hidden="true"></div><button type="button" class="hf-drawer-puller-hit" data-act="toggle-drawer-puller" aria-label="${v.open ? 'Close video tray' : 'Open video tray'}" aria-expanded="${v.open ? 'true' : 'false'}"></button>`
      : '';
    return `<div class="hf-video-block">
      ${isAdmin ? adminBarHTML : ''}
      ${v.lead ? `<p class="hf-video-lead">${inlineMd(v.lead)}</p>` : ''}
      <div class="credit-entry is-card hf-video-entry" id="${escAttr(v.entryId)}"${v.workId ? ` data-share-work="${escAttr(v.workId)}"` : ''}>
        <span class="ce-title sr-only">${esc(v.title)}</span>
        <div class="hf-player-shell${v.puller ? '' : ' is-puller-off'}${cueHidden ? ' is-cue-hidden' : ''}">
          <button type="button" class="play-card mix-card is-video-card" data-play-now="${escAttr(v.entryId)}" aria-label="Play ${escAttr(v.title)}">
            <span class="hm-art is-wide">${v.poster ? `<img src="${escAttr(v.poster)}" alt="" aria-hidden="true" loading="lazy" decoding="async">` : ''}</span>
            <span class="hm-text"><span class="hm-title">${esc(v.title)}</span><span class="hm-artist">${esc(v.artist)}</span></span>
            <span class="hf-play-ctrls">
              <span class="hf-media-pill" title="Video" aria-hidden="true">${SVG.mediaVideo}</span>
              ${v.menu ? `<span class="hm-list" role="button" tabindex="0" aria-label="${v.open ? 'Hide video' : 'Show video'}" aria-expanded="${v.open ? 'true' : 'false'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>` : ''}
              <span class="hm-pp">${SVG.play}</span>
            </span>
          </button>
          <div class="ce-tl ce-tl-quiet ce-video-drawer"${v.open ? '' : ' hidden'}>
            <div class="ce-video-tray">
              <div class="ce-video-slot" style="--va:${escAttr(v.aspect)}">
                ${v.poster ? `<img class="ce-video-poster" src="${escAttr(v.poster)}" alt="${escAttr(v.title)}" loading="lazy" decoding="async">` : ''}
                <button type="button" class="ce-video-hit" data-play-now="${escAttr(v.entryId)}" aria-label="Play ${escAttr(v.title)}">
                  <span class="ce-video-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 4.7v14.6c0 1 1.1 1.6 1.9 1.1l11.4-7.3c.8-.5.8-1.7 0-2.2L9.1 3.6c-.8-.5-1.9.1-1.9 1.1z"/></svg></span>
                </button>
                <a class="ce-video-open pic-link" href="${escAttr(v.src)}" data-pic="${escAttr(v.poster)}" data-motion="${escAttr(v.src)}" data-controls="1" data-caption="${escAttr(v.caption)}" data-alt="${escAttr(v.alt)}" aria-label="View ${escAttr(v.title)} full screen" title="Full screen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-6.6 6.6M10 20H4v-6M4 20l6.6-6.6"/></svg></a>
                <span class="ce-video-bar" aria-hidden="true"><i></i></span>
              </div>
              ${linesHTML}
            </div>
            <ol class="ce-tracks ce-previews tp-list" data-video="${escAttr(v.src)}" data-name="${escAttr(v.name)}"${v.poster ? ` data-poster="${escAttr(v.poster)}"` : ''} data-aspect="${escAttr(v.aspect)}"${v.quality ? ` data-quality="${escAttr(v.quality)}"` : ''} data-collapsed="1" data-whole="1" hidden><li><span class="n">01</span><button type="button" class="tp" data-src="${escAttr(v.src)}" aria-label="Play a preview of ${escAttr(v.name)}">${tpSvg}</button><span class="tp-name">${esc(v.name)}${v.artist ? `<span class="tp-artist"> · ${esc(v.artist)}</span>` : ''}</span></li></ol>
          </div>
          ${pullerHTML}
        </div>
        ${v.notes && v.releaseLinksHTML ? `<div class="ce-release ce-release-tl">${v.releaseLinksHTML}</div>` : ''}
      </div>
    </div>`;
  }

  function renderLinksHTML(links) {
    if (!links || !links.length) return '';
    return `<div class="hf-links">${links.map(l => {
      const label = inlineMd(l.label || '');
      if (l.page) {
        return `<a href="${escAttr(jumpHref(l))}"${l.section ? ` data-jump="${escAttr(l.section)}"` : ''}>${label}&nbsp;${SVG.arrowRight}</a>`;
      }
      if (l.href) {
        const href = safeHref(l.href);
        if (!href) return '';
        return `<a href="${escAttr(href)}" target="_blank" rel="noopener">${label}&nbsp;${SVG.arrowUpRight}</a>`;
      }
      return '';
    }).join('')}</div>`;
  }

  function safeCanonicalPath(u) {
    const s = String(u || '').trim();
    return /^\/writing\/[a-z0-9-]+\/?$/i.test(s) ? s : '';
  }

  function renderWritingSourceHTML(post) {
    const canonical = safeCanonicalPath(post.canonical);
    if (canonical) {
      const label = /^field note/i.test(post.kind || '') ? 'Read field note' : 'Read essay';
      return `<a class="hf-lw-source" href="${escAttr(canonical)}">${label}&nbsp;${SVG.arrowRight}</a>`;
    }
    const first = (post.links && post.links[0]) || null;
    if (first && first.page) {
      return `<a class="hf-lw-source" href="${escAttr(jumpHref(first))}"${first.section ? ` data-jump="${escAttr(first.section)}"` : ''}>${inlineMd(first.label || 'Read')}&nbsp;${SVG.arrowRight}</a>`;
    }
    const href = safeHref((first && first.href) || post.href);
    if (!href) return '';
    const label = (first && first.label) || 'Read';
    return `<a class="hf-lw-source" href="${escAttr(href)}" target="_blank" rel="noopener">${inlineMd(label)}&nbsp;${SVG.arrowUpRight}</a>`;
  }

  function renderLatestWritingHTML(card) {
    const count = Math.max(1, Math.min(10, parseInt(card.count, 10) || 3));
    const posts = (S.blog || []).slice(0, count);
    if (!posts.length) return '';
    const lead = posts[0];
    const leadCanonical = safeCanonicalPath(lead.canonical);
    const leadHref = leadCanonical || safeHref((lead.links && lead.links[0] && lead.links[0].href) || lead.href);
    const leadMeta = [lead.date, lead.kind].filter(Boolean).join(' · ');
    const leadTitle = leadHref
      ? `<a class="hf-lw-title-link" href="${escAttr(leadHref)}"${leadCanonical ? '' : ' target="_blank" rel="noopener"'}>${esc(lead.title)}</a>`
      : esc(lead.title);
    const rest = posts.slice(1);
    const restHTML = rest.length
      ? `<div class="hf-lw-list">${rest.map(p => {
          const meta = [p.date, p.kind].filter(Boolean).join(' · ');
          return `<details class="hf-lw-item">
            <summary class="hf-lw-sum">
              <span class="hf-lw-item-title">${esc(p.title)}</span>
              <span class="hf-lw-plus" aria-hidden="true"></span>
            </summary>
            <div class="hf-lw-body">
              ${meta ? `<div class="hf-lw-meta">${esc(meta)}</div>` : ''}
              ${p.sub ? `<p class="hf-lw-sub">${inlineMd(p.sub)}</p>` : ''}
              ${p.desc ? `<div class="hf-prose"><p>${inlineMd(p.desc)}</p></div>` : ''}
              ${p.credit ? `<div class="hf-lw-credit">${esc(p.credit)}</div>` : ''}
              ${renderWritingSourceHTML(p)}
            </div>
          </details>`;
        }).join('')}</div>`
      : '';
    return `<div class="hf-lw-lead">
      <h2 class="hf-title">${leadTitle}</h2>
      ${leadMeta ? `<div class="hf-lw-meta">${esc(leadMeta)}</div>` : ''}
      ${lead.sub ? `<p class="hf-lw-sub">${inlineMd(lead.sub)}</p>` : ''}
      ${lead.desc ? `<div class="hf-prose"><p>${inlineMd(lead.desc)}</p></div>` : ''}
      ${lead.credit ? `<div class="hf-lw-credit">${esc(lead.credit)}</div>` : ''}
      ${renderWritingSourceHTML(lead)}
    </div>${restHTML}`;
  }

  function renderCardHTML(rawCard, col, zone, idx, zoneLen, anchorId) {
    const c = resolveCard(rawCard);
    const isLatestWriting = c.type === 'latest-writing';
    const isMobileOrder = col === 'mobile';
    const isBehind = zone === 'more' || zone === 'mobile-more';
    const isAdmin = isAdminActive();
    const { canFold, maxCut, foldCut, foldable } = resolveFoldState(c);
    const isOpen = !!state.openFolds[c.id];
    const leadParas = foldable ? c.paragraphs.slice(0, foldCut) : c.paragraphs;
    const restParas = foldable ? c.paragraphs.slice(foldCut) : [];
    const placement = resolvePlayerPlacement(c, foldCut, foldable);
    const adminPlayerBar = isAdmin && placement ? renderPlayerAdminBar(placement, foldCut, foldable, c.resolvedPlay) : '';
    const jumpHTML = c.resolvedJump
      ? `<p class="hf-jump"><a href="${escAttr(jumpHref(c.resolvedJump))}" data-jump="${escAttr(c.resolvedJump.section)}"><strong>${esc(c.resolvedJump.lead)}</strong> ${inlineMd(c.resolvedJump.text)}&nbsp;${SVG.arrowRight}</a></p>`
      : '';
    const playerHTML = c.resolvedPlay
      ? renderPlayerHTML(c.resolvedPlay, isAdmin, adminPlayerBar)
      : renderVideoCardHTML(c.resolvedVideo, isAdmin, adminPlayerBar);
    const leadSectionHTML = (() => {
      const renderP = list => list.map(p => `<p>${inlineMd(p)}</p>`).join('');
      if (playerHTML && placement && !placement.inFold && !placement.afterFold) {
        const at = Math.min(placement.pos, leadParas.length);
        const before = leadParas.slice(0, at);
        const after = leadParas.slice(at);
        if (!foldable && at === leadParas.length) {
          return `${before.length || jumpHTML ? `<div class="hf-prose">${renderP(before)}${jumpHTML}</div>` : ''}${playerHTML}`;
        }
        const beforeHTML = before.length ? `<div class="hf-prose">${renderP(before)}</div>` : '';
        const afterHTML = (after.length || (!foldable && jumpHTML)) ? `<div class="hf-prose">${renderP(after)}${!foldable ? jumpHTML : ''}</div>` : '';
        return `${beforeHTML}${playerHTML}${afterHTML}`;
      }
      return `<div class="hf-prose">${renderP(leadParas)}${!foldable ? jumpHTML : ''}</div>`;
    })();
    const restSectionHTML = (() => {
      if (!foldable) return '';
      const renderP = list => list.map(p => `<p>${inlineMd(p)}</p>`).join('');
      if (playerHTML && placement && placement.inFold) {
        const rel = Math.min(Math.max(0, placement.pos - foldCut), restParas.length);
        const before = restParas.slice(0, rel);
        const after = restParas.slice(rel);
        return rel === restParas.length
          ? `${renderP(before)}${jumpHTML}${playerHTML}`
          : `${renderP(before)}${playerHTML}${renderP(after)}${jumpHTML}`;
      }
      return `${renderP(restParas)}${jumpHTML}`;
    })();
    const afterFoldHTML = playerHTML && placement && placement.afterFold ? playerHTML : '';
    const canUp = idx > 0 || (isBehind && idx === 0);
    const canDown = idx < zoneLen - 1 || (!isBehind && idx === zoneLen - 1);
    const moveColIcon = col === 'left' ? SVG.toRight : SVG.toLeft;
    const moveColLabel = col === 'left' ? 'Move to right column' : 'Move to left column';
    const pinLabel = isBehind ? 'Move above the infinity fold' : 'Move below the infinity fold';
    const foldBtnLabel = foldable ? 'Show full story (remove Expand fold)' : 'Add Expand full story fold';

    const isHidden = Boolean(c.hidden);
    const eyeLabel = isHidden ? 'Show on public homepage' : 'Hide from public homepage';
    const hasDrawer = Boolean(c.resolvedPlay?.hasTray || c.resolvedVideo);
    const drawerOpen = c.resolvedPlay?.hasTray ? Boolean(c.resolvedPlay.open) : Boolean(c.resolvedVideo?.open);
    const drawerMenu = c.resolvedPlay?.hasTray ? Boolean(c.resolvedPlay.menu) : Boolean(c.resolvedVideo?.menu);
    const drawerPuller = c.resolvedPlay?.hasTray ? Boolean(c.resolvedPlay.puller) : Boolean(c.resolvedVideo?.puller);
    const hasNotes = Boolean(c.resolvedPlay?.hasReleaseLinks || c.resolvedVideo?.hasReleaseLinks);
    const drawerNotes = c.resolvedPlay?.hasTray ? Boolean(c.resolvedPlay.notes) : Boolean(c.resolvedVideo?.notes);
    const menuLabel = drawerMenu
      ? 'Hamburger button is shown (click to hide hamburger)'
      : 'Hamburger button is hidden (click to show hamburger)';
    const pullerLabel = drawerPuller
      ? 'Drawer puller is on (click to hide puller)'
      : 'Drawer puller is off (click to show puller)';
    const drawerLabel = drawerOpen
      ? 'Player drawer opens on load (click to start closed)'
      : 'Player drawer starts closed on load (click to open on load)';
    const notesLabel = drawerNotes
      ? 'Liner notes & Also on links are shown (click to hide)'
      : 'Liner notes & Also on links are hidden (click to show)';
    const cid = anchorId || '';
    const shareId = cid ? ` id="${escAttr(cid)}"` : '';
    const adminFoldBar = foldable && isAdmin
      ? `<div class="hf-fold-cut-bar" role="group" aria-label="Expand or move story fold">
          <button type="button" class="hf-fold-cut-toggle" data-act="story-fold" aria-expanded="${String(isOpen)}"><span class="hf-fold-tri" aria-hidden="true">▸</span><span>${isOpen ? 'Collapse story' : 'Expand full story'}</span></button>
          <span class="hf-fold-cut-btns">
            <button type="button" class="hf-ctrl-btn" data-act="fold-cut-up" ${foldCut > 1 ? '' : 'disabled'} title="Move fold up one paragraph" aria-label="Move fold up one paragraph">${SVG.up}</button>
            <button type="button" class="hf-ctrl-btn" data-act="fold-cut-down" ${foldCut < maxCut ? '' : 'disabled'} title="Move fold down one paragraph" aria-label="Move fold down one paragraph">${SVG.down}</button>
            <button type="button" class="hf-ctrl-btn" data-act="toggle-fold-cut" title="Remove Expand full story fold" aria-label="Remove Expand full story fold">${SVG.closeX}</button>
          </span>
        </div>`
      : '';
    return `<article class="hf-card${isBehind ? ' is-behind' : ''}${isHidden ? ' is-hidden-card' : ''}"${shareId} data-card-id="${escAttr(c.id)}" data-col="${col}" data-zone="${zone}" data-idx="${idx}" draggable="${state.adminMode ? 'true' : 'false'}">
      <div class="hf-head">
        <div class="kicker">${esc(c.kicker || '')}${isHidden ? ' <span class="hf-hidden-tag">Hidden</span>' : ''}</div>
        <div class="hf-ctrls" aria-label="Curate ${escAttr(c.resolvedTitle || c.kicker || c.id)}">
          <span class="hf-grip" title="${isMobileOrder ? 'Drag to reorder for mobile' : 'Drag to reorder or move between columns'}" aria-hidden="true">${SVG.grip}</span>
          <button type="button" class="hf-ctrl-btn" data-act="toggle-hidden" aria-pressed="${String(isHidden)}" title="${escAttr(eyeLabel)}" aria-label="${escAttr(eyeLabel)}">${isHidden ? SVG.eyeOff : SVG.eye}</button>
          ${hasDrawer ? `<button type="button" class="hf-ctrl-btn" data-act="toggle-player-menu" aria-pressed="${String(drawerMenu)}" title="${escAttr(menuLabel)}" aria-label="${escAttr(menuLabel)}">${drawerMenu ? SVG.menuOn : SVG.menuOff}</button>` : ''}
          ${hasDrawer ? `<button type="button" class="hf-ctrl-btn" data-act="toggle-player-puller" aria-pressed="${String(drawerPuller)}" title="${escAttr(pullerLabel)}" aria-label="${escAttr(pullerLabel)}">${drawerPuller ? SVG.pullerOn : SVG.pullerOff}</button>` : ''}
          ${hasDrawer ? `<button type="button" class="hf-ctrl-btn" data-act="toggle-player-open" aria-pressed="${String(drawerOpen)}" title="${escAttr(drawerLabel)}" aria-label="${escAttr(drawerLabel)}">${drawerOpen ? SVG.drawerOpen : SVG.drawerClosed}</button>` : ''}
          ${hasNotes ? `<button type="button" class="hf-ctrl-btn" data-act="toggle-player-notes" aria-pressed="${String(drawerNotes)}" title="${escAttr(notesLabel)}" aria-label="${escAttr(notesLabel)}">${drawerNotes ? SVG.notesOn : SVG.notesOff}</button>` : ''}
          ${canFold ? `<button type="button" class="hf-ctrl-btn" data-act="toggle-fold-cut" aria-pressed="${String(foldable)}" title="${escAttr(foldBtnLabel)}" aria-label="${escAttr(foldBtnLabel)}">${foldable ? SVG.foldOn : SVG.foldOff}</button>` : ''}
          <button type="button" class="hf-ctrl-btn" data-act="fold-toggle" aria-pressed="${String(!isBehind)}" title="${escAttr(pinLabel)}" aria-label="${escAttr(pinLabel)}">${SVG.pin}</button>
          ${isMobileOrder ? '' : `<button type="button" class="hf-ctrl-btn" data-act="swap-col" title="${escAttr(moveColLabel)}" aria-label="${escAttr(moveColLabel)}">${moveColIcon}</button>`}
          <button type="button" class="hf-ctrl-btn" data-act="move-up" ${canUp ? '' : 'disabled'} title="Move up" aria-label="Move up">${SVG.up}</button>
          <button type="button" class="hf-ctrl-btn" data-act="move-down" ${canDown ? '' : 'disabled'} title="Move down" aria-label="Move down">${SVG.down}</button>
        </div>
      </div>
      ${isLatestWriting ? renderLatestWritingHTML(c) : `
      ${c.resolvedTitle ? `<h2 class="hf-title">${esc(c.resolvedTitle)}</h2>` : ''}
      ${c.resolvedMeta ? `<div class="hf-meta">${inlineMd(c.resolvedMeta)}</div>` : ''}
      ${c.image ? renderArtPhotoHTML(c) : ''}
      ${leadSectionHTML}
      ${foldable ? (isAdmin ? `${adminFoldBar}<div class="hf-prose hf-prose-rest hf-prose-rest-admin"${isOpen ? '' : ' hidden'}>${restSectionHTML}</div>` : `<button type="button" class="hf-fold-btn" data-act="story-fold" aria-expanded="${String(isOpen)}"><span class="hf-fold-tri" aria-hidden="true">▸</span><span>${isOpen ? 'Collapse story' : 'Expand full story'}</span></button><div class="hf-prose hf-prose-rest"${isOpen ? '' : ' hidden'}>${restSectionHTML}</div><button type="button" class="hf-fold-btn hf-fold-btn-end" data-act="story-fold" aria-expanded="${String(isOpen)}"${isOpen ? '' : ' hidden'}><span class="hf-fold-tri" aria-hidden="true">▸</span><span>Collapse story</span></button>`) : ''}
      ${afterFoldHTML}
      `}
      ${renderLinksHTML(c.links)}
    </article>`;
  }

  function renderAdminBar() {
    ensureAdminNavMounted();
    if (!navEl || !tabEl) return;

    const allowed = state.tailscale && state.adminEnabled;
    if (!allowed) {
      navEl.hidden = true;
      tabEl.hidden = true;
      document.documentElement.classList.remove('has-admin-bar');
      syncTopOffsets();
      return;
    }

    const barOpen = !state.adminCollapsed;
    navEl.hidden = !barOpen;
    tabEl.hidden = barOpen;
    document.documentElement.classList.toggle('has-admin-bar', barOpen);
    if (!barOpen) {
      syncTopOffsets();
      return;
    }

    const route = currentRoute();
    const designList = Object.values(designs);
    const pageList = designs[state.design]?.pages?.[route] || [{ id: 'v01', label: 'v01 ' + route }];
    const activeVer = state.pageVersions[route] || pageList[0]?.id || 'v01';
    const onHomeV02 = route === 'home' && activeVer === 'v02';
    const layout = activeLayout();
    const isMobLayout = layout === 'mobile';
    const aboveCount = state.feed
      ? (isMobLayout ? (state.feed.mobile?.top?.length || 0) : ((state.feed.columns.left?.length || 0) + (state.feed.columns.right?.length || 0)))
      : 0;
    const moreCount = state.feed
      ? (isMobLayout ? (state.feed.mobile?.more?.length || 0) : ((state.feed.more.left?.length || 0) + (state.feed.more.right?.length || 0)))
      : 0;

    navEl.innerHTML = `
      <div class="ptb-admin-nav-inner">
        <div class="ptb-admin-group">
          <div class="home-seg" role="group" aria-label="View mode">
            <button type="button" data-admin-mode="public" aria-pressed="${String(!state.adminMode)}">Public</button>
            <button type="button" data-admin-mode="admin" aria-pressed="${String(state.adminMode)}">Admin</button>
          </div>
          ${state.adminMode && onHomeV02 ? `
            <div class="home-seg" role="group" aria-label="Order layout">
              <button type="button" data-admin-layout="desktop" aria-pressed="${String(state.adminLayout === 'desktop')}">Desktop</button>
              <button type="button" data-admin-layout="mobile" aria-pressed="${String(state.adminLayout === 'mobile')}">Mobile</button>
            </div>
          ` : ''}
          <label class="ptb-select-wrap" aria-label="Site design">
            <select class="ptb-select" data-design-select>
              ${designList.map(d => `<option value="${escAttr(d.id)}"${d.id === state.design ? ' selected' : ''}>${esc(d.label)}</option>`).join('')}
            </select>
            ${SVG.selectChev}
          </label>
          <label class="ptb-select-wrap" aria-label="Page layout version">
            <select class="ptb-select" data-page-ver-select data-route="${escAttr(route)}">
              ${pageList.map(v => `<option value="${escAttr(v.id)}"${v.id === activeVer ? ' selected' : ''}>${esc(v.label)}</option>`).join('')}
            </select>
            ${SVG.selectChev}
          </label>
        </div>
        <div class="home-admin-actions">
          ${state.adminMode && onHomeV02 ? `
            <div class="home-cut" role="group" aria-label="Number of posts shown before infinity">
              <button type="button" class="home-cut-btn" data-admin-act="cut-less" ${aboveCount > 1 ? '' : 'disabled'} aria-label="Show one fewer before infinity">−</button>
              <span class="home-cut-label"><output>${aboveCount}</output><span>before</span>${SVG.foldInf}</span>
              <button type="button" class="home-cut-btn" data-admin-act="cut-more" ${moreCount > 0 ? '' : 'disabled'} aria-label="Show one more before infinity">+</button>
            </div>
            ${state.statusText ? `<span class="home-admin-status">${esc(state.statusText)}</span>` : ''}
            ${state.dirty ? `<button type="button" class="home-admin-ghost" data-admin-act="reset">Discard</button>` : ''}
            <button type="button" class="home-admin-save" data-admin-act="save"${state.dirty && !state.saving ? '' : ' disabled'}>${state.saving ? 'Saving...' : 'Save'}</button>
          ` : ''}
          <button type="button" class="home-admin-ghost" data-admin-act="collapse" title="Hide admin bar">Hide</button>
        </div>
      </div>
    `;
    syncTopOffsets();
  }

  const parkedEntries = new Map();
  let videoParkHost = null;

  function getVideoParkHost() {
    if (!videoParkHost) {
      videoParkHost = document.createElement('div');
      videoParkHost.className = 'hf-video-park';
      videoParkHost.hidden = true;
      videoParkHost.setAttribute('aria-hidden', 'true');
    }
    if (!videoParkHost.isConnected && document.body) {
      document.body.appendChild(videoParkHost);
    }
    return videoParkHost;
  }

  function pruneVideoParkHost() {
    if (videoParkHost && !videoParkHost.childElementCount && videoParkHost.isConnected) {
      videoParkHost.remove();
    }
  }

  function renderHome() {
    const v01 = document.getElementById('home-v01');
    const v02 = document.getElementById('home-v02');
    if (!v01 || !v02) return;

    const homeVer = state.pageVersions.home || 'v02';
    document.documentElement.dataset.design = state.design;
    document.documentElement.dataset.homeVersion = homeVer;

    const showV02 = homeVer === 'v02' && !!state.feed;
    v01.hidden = showV02;
    v02.hidden = !showV02;
    for (const legacyId of V01_SWAP_IDS) {
      const v01El = v01.querySelector('#' + legacyId + ', [data-v01-id="' + legacyId + '"]');
      if (!v01El) continue;
      if (showV02) {
        if (v01El.id === legacyId) {
          v01El.dataset.v01Id = legacyId;
          v01El.removeAttribute('id');
        }
      } else {
        const v02El = v02.querySelector('#' + legacyId);
        if (v02El) v02El.removeAttribute('id');
        if (v01El.dataset.v01Id === legacyId) {
          v01El.id = legacyId;
          delete v01El.dataset.v01Id;
        }
      }
    }
    renderAdminBar();

    if (!showV02) return;

    const hadLiveMark = Boolean(v02.querySelector('mark.hts-hl'));
    const isAdmin = isAdminActive();
    const layout = activeLayout();
    v02.classList.toggle('is-admin', isAdmin);
    v02.dataset.orderLayout = layout;

    const feed = state.feed;
    ensureMobileOrder(feed);
    const anchorIds = buildCardAnchorMap(feed);
    const vis = list => isAdmin ? (list || []) : (list || []).filter(c => !c.hidden);
    const showMore = isAdmin || state.expanded;
    const PARK_ID_PREFIX = 'hf-parked-';
    const rawActiveId = window.PTB && window.PTB.player && typeof window.PTB.player.state === 'function'
      ? (window.PTB.player.state()?.entryId || '')
      : '';
    const activeEntryId = rawActiveId.startsWith(PARK_ID_PREFIX)
      ? rawActiveId.slice(PARK_ID_PREFIX.length)
      : rawActiveId;
    for (const id of [...parkedEntries.keys()]) {
      if (id !== activeEntryId) {
        const stale = parkedEntries.get(id);
        if (stale && stale.parkedEntry && stale.parkedEntry.parentNode) {
          stale.parkedEntry.remove();
        }
        parkedEntries.delete(id);
      }
    }
    pruneVideoParkHost();
    const savedEntries = new Map(parkedEntries);
    v02.querySelectorAll('.credit-entry[id]').forEach(entry => {
      const ol = entry.querySelector('ol.ce-previews');
      if (!ol || !ol.children.length) return;
      const slot = entry.querySelector('.ce-video-slot');
      const drawer = entry.querySelector('.ce-video-drawer');
      savedEntries.set(entry.id, {
        ol,
        slot,
        drawerOpen: Boolean(slot && drawer && !drawer.hidden),
        parkedEntry: null,
      });
    });

    let nextHTML = '';
    if (layout === 'mobile') {
      const byId = cardMap(feed);
      const topCards = vis((feed.mobile.top || []).map(id => byId[id]).filter(Boolean));
      const moreCards = vis((feed.mobile.more || []).map(id => byId[id]).filter(Boolean));
      const moreCount = moreCards.length;
      const topHTML = topCards.length
        ? topCards.map((c, i) => renderCardHTML(c, 'mobile', 'mobile-top', i, topCards.length, anchorIds[c.id])).join('')
        : (isAdmin ? 'Drop card here' : '');
      const botHTML = moreCards.length
        ? moreCards.map((c, i) => renderCardHTML(c, 'mobile', 'mobile-more', i, moreCards.length, anchorIds[c.id])).join('')
        : (isAdmin ? 'Drop card below ∞' : '');
      nextHTML = `
        <div class="hf-grid hf-grid-mobile">
          <div class="hf-col" data-col="mobile">
            ${isAdmin ? '<div class="hf-layout-note">Mobile order (single column)</div>' : ''}
            <div class="hf-zone hf-zone-top${!topCards.length && isAdmin ? ' is-empty' : ''}" data-col="mobile" data-zone="mobile-top">${topHTML}</div>
            ${isAdmin ? `<div class="hf-fold-sep">${SVG.foldInf}<span>Below ∞</span></div>` : ''}
            <div class="hf-zone hf-zone-more${!moreCards.length && isAdmin ? ' is-empty' : ''}" data-col="mobile" data-zone="mobile-more"${showMore && (moreCards.length || isAdmin) ? '' : ' hidden'}>${botHTML}</div>
          </div>
        </div>
        <div class="hf-reveal"${isAdmin || !moreCount ? ' hidden' : ''}>
          <button type="button" class="hf-reveal-btn" data-act="toggle-more" aria-expanded="${String(state.expanded)}">
            ${SVG.infinity}
            <span class="hf-reveal-label">${state.expanded ? 'Show fewer' : 'More loose notes'}</span>
            ${SVG.chevronDown}
          </button>
        </div>
      `;
    } else {
      const moreCount = vis(feed.more.left).length + vis(feed.more.right).length;

      const renderCol = col => {
        const top = vis(feed.columns[col]);
        const bot = vis(feed.more[col]);
        const topHTML = top.length
          ? top.map((c, i) => renderCardHTML(c, col, 'columns', i, top.length, anchorIds[c.id])).join('')
          : (isAdmin ? 'Drop card here' : '');
        const botHTML = bot.length
          ? bot.map((c, i) => renderCardHTML(c, col, 'more', i, bot.length, anchorIds[c.id])).join('')
          : (isAdmin ? 'Drop card below ∞' : '');
        return `
          <div class="hf-col" data-col="${col}">
            ${isAdmin ? `<div class="hf-col-label">${col === 'left' ? 'Left column' : 'Right column'}</div>` : ''}
            <div class="hf-zone hf-zone-top${!top.length && isAdmin ? ' is-empty' : ''}" data-col="${col}" data-zone="columns">${topHTML}</div>
            ${isAdmin ? `<div class="hf-fold-sep">${SVG.foldInf}<span>Below ∞</span></div>` : ''}
            <div class="hf-zone hf-zone-more${!bot.length && isAdmin ? ' is-empty' : ''}" data-col="${col}" data-zone="more"${showMore && (bot.length || isAdmin) ? '' : ' hidden'}>${botHTML}</div>
          </div>
        `;
      };

      nextHTML = `
        <div class="hf-grid">
          ${renderCol('left')}
          ${renderCol('right')}
        </div>
        <div class="hf-reveal"${isAdmin || !moreCount ? ' hidden' : ''}>
          <button type="button" class="hf-reveal-btn" data-act="toggle-more" aria-expanded="${String(state.expanded)}">
            ${SVG.infinity}
            <span class="hf-reveal-label">${state.expanded ? 'Show fewer' : 'More loose notes'}</span>
            ${SVG.chevronDown}
          </button>
        </div>
      `;
    }
    const nextFrag = document.createElement('div');
    nextFrag.innerHTML = nextHTML;
    const nextEntries = new Map();
    nextFrag.querySelectorAll('.credit-entry[id]').forEach(el => nextEntries.set(el.id, el));
    const oldChildren = [...v02.childNodes];
    const nextNodes = [...nextFrag.childNodes];
    for (const node of nextNodes) v02.appendChild(node);

    if (savedEntries.size) {
      for (const [entryId, saved] of savedEntries) {
        const liveOl = saved.ol;
        const newEntry = nextEntries.get(entryId);
        const newOl = newEntry ? newEntry.querySelector('ol.ce-previews') : null;
        const sameSrc = Boolean(newOl && newOl !== liveOl
          && (liveOl.dataset.album || '') === (newOl.dataset.album || '')
          && (liveOl.dataset.audio || '') === (newOl.dataset.audio || '')
          && (liveOl.dataset.video || '') === (newOl.dataset.video || ''));
        if (!sameSrc) {
          if (entryId === activeEntryId) {
            const oldEntry = liveOl.closest('.credit-entry');
            if (saved.slot && oldEntry) {
              const host = getVideoParkHost();
              if (oldEntry.id !== PARK_ID_PREFIX + entryId) oldEntry.id = PARK_ID_PREFIX + entryId;
              if (oldEntry.parentElement !== host) {
                const liveVid = saved.slot.querySelector('video.ap-video');
                const wasPlaying = Boolean(liveVid && !liveVid.paused);
                if (oldEntry.isConnected && typeof host.moveBefore === 'function') {
                  try {
                    host.moveBefore(oldEntry, null);
                  } catch {
                    host.appendChild(oldEntry);
                  }
                } else {
                  host.appendChild(oldEntry);
                }
                if (wasPlaying && liveVid && liveVid.paused) {
                  liveVid.play().catch(() => {});
                }
              }
              saved.parkedEntry = oldEntry;
            } else if (oldEntry && oldEntry.parentNode) {
              oldEntry.remove();
            }
            parkedEntries.set(entryId, saved);
          }
          continue;
        }
        parkedEntries.delete(entryId);
        liveOl.className = newOl.className;
        liveOl.hidden = newOl.hidden;
        if (newOl.hasAttribute('data-open')) liveOl.setAttribute('data-open', newOl.getAttribute('data-open'));
        else liveOl.removeAttribute('data-open');
        if (newOl.hasAttribute('data-hf-track-cap')) liveOl.setAttribute('data-hf-track-cap', newOl.getAttribute('data-hf-track-cap'));
        else liveOl.removeAttribute('data-hf-track-cap');
        const newStyle = newOl.getAttribute('style');
        if (newStyle) liveOl.setAttribute('style', newStyle);
        else liveOl.removeAttribute('style');
        newOl.replaceWith(liveOl);

        const liveVid = saved.slot ? saved.slot.querySelector('video.ap-video') : null;
        if (saved.slot && liveVid) {
          const newSlot = newEntry.querySelector('.ce-video-slot');
          if (newSlot && newSlot !== saved.slot) {
            const wasPlaying = !liveVid.paused;
            const slotParent = newSlot.parentElement;
            if (slotParent && saved.slot.isConnected && typeof slotParent.moveBefore === 'function') {
              try {
                slotParent.moveBefore(saved.slot, newSlot);
                newSlot.remove();
              } catch {
                newSlot.replaceWith(saved.slot);
              }
            } else {
              newSlot.replaceWith(saved.slot);
            }
            if (wasPlaying && liveVid.paused) {
              liveVid.play().catch(() => {});
            }
            const playerSt = window.PTB && window.PTB.player && typeof window.PTB.player.state === 'function'
              ? window.PTB.player.state()
              : null;
            const slotPlaying = Boolean(playerSt && playerSt.entryId === entryId && playerSt.playing && !liveVid.paused);
            saved.slot.classList.add('has-video');
            saved.slot.classList.toggle('is-vplaying', slotPlaying);
            const drawer = newEntry.querySelector('.ce-video-drawer');
            if (drawer) drawer.hidden = false;
            const lb = newEntry.querySelector('.play-card .hm-list');
            if (lb) {
              lb.setAttribute('aria-expanded', 'true');
              lb.setAttribute('aria-label', 'Hide video');
            }
          }
        }
        if (saved.parkedEntry && saved.parkedEntry.parentNode) {
          saved.parkedEntry.remove();
        }
      }
    }

    for (const node of oldChildren) {
      if (node.parentNode === v02) node.remove();
    }
    pruneVideoParkHost();
    if (hadLiveMark && activeHomeHl && Date.now() < activeHomeHlUntil && currentRoute() === 'home') {
      const liveCard = activeHomeAnchorId ? document.getElementById(activeHomeAnchorId) : null;
      const restoreRoot = activeHomeAnchorId
        ? (liveCard && v02.contains(liveCard) ? liveCard : null)
        : v02;
      if (restoreRoot && !restoreRoot.querySelector('mark.hts-hl')) {
        const hit = markQuoteIn(restoreRoot, activeHomeHl);
        if (hit) openContainingDetails(hit);
      }
    }
    if (window.PTB && typeof window.PTB.paintPlayButtons === 'function') {
      window.PTB.paintPlayButtons();
    }
    syncCappedTracklists(v02);
    syncPlayerCues(v02);
    syncVideoHoverPreviews(v02);
  }

  const CUE_RETURN_MS = 15000;
  const cueState = new Map();
  let playerCueObs = null;
  const activeHoverHosts = new Set();
  const FINE_HOVER_MQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  const REDUCED_MOTION_MQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let hoverGlobalBound = false;

  function stopHoverPreview(host) {
    if (!host) return;
    delete host.dataset.hfHoverActive;
    activeHoverHosts.delete(host);
    const vid = host.querySelector('video.hf-hover-video');
    if (!vid) return;
    vid.classList.remove('is-ready');
    try { vid.pause(); } catch {}
    setTimeout(() => {
      if (!host.dataset.hfHoverActive) {
        try { vid.currentTime = 0; } catch {}
      }
    }, 200);
  }

  function stopEntryHoverPreviews(entry) {
    if (!entry) return;
    entry.querySelectorAll('.hm-art.is-wide, .ce-video-slot').forEach(stopHoverPreview);
  }

  function stopAllHoverPreviews() {
    [...activeHoverHosts].forEach(stopHoverPreview);
  }

  function isAptikPlaying() {
    const mini = document.querySelector('.mini-player');
    if (mini && mini.classList.contains('is-on') && !mini.classList.contains('is-paused')) return true;
    if (window.PTB && window.PTB.player && window.PTB.player.audio && !window.PTB.player.audio.paused) return true;
    return Boolean(document.querySelector('#home-v02 .play-card.is-playing'));
  }

  function hoverBlocked() {
    if (!FINE_HOVER_MQ.matches || REDUCED_MOTION_MQ.matches) return true;
    const de = document.documentElement;
    if (de.classList.contains('is-pic-open') || de.classList.contains('is-sheet-open')) return true;
    return isAptikPlaying();
  }

  let miniHoverObs = null;

  function startHoverPreview(host) {
    if (!host || hoverBlocked()) return;
    const entry = host.closest('.hf-video-entry');
    if (!entry) return;
    const cardBtn = entry.querySelector('.play-card[data-play-now]');
    if (cardBtn && cardBtn.classList.contains('is-playing')) return;
    if (host.classList.contains('ce-video-slot') && host.classList.contains('has-video')) return;
    const src = entry.querySelector('ol[data-video]')?.dataset.video;
    if (!src) return;
    let vid = host.querySelector('video.hf-hover-video');
    if (!vid) {
      vid = document.createElement('video');
      vid.className = 'hf-hover-video';
      vid.muted = true;
      vid.defaultMuted = true;
      vid.volume = 0;
      vid.loop = true;
      vid.playsInline = true;
      vid.preload = 'auto';
      vid.setAttribute('muted', '');
      vid.setAttribute('playsinline', '');
      vid.setAttribute('aria-hidden', 'true');
      vid.src = src;
      const markReady = () => {
        if (host.dataset.hfHoverActive === '1' && !hoverBlocked()) vid.classList.add('is-ready');
      };
      vid.addEventListener('playing', markReady);
      vid.addEventListener('loadeddata', markReady);
      const before = host.classList.contains('ce-video-slot') ? host.querySelector('.ce-video-hit') : null;
      if (before) host.insertBefore(vid, before);
      else host.appendChild(vid);
    }
    vid.muted = true;
    vid.volume = 0;
    host.dataset.hfHoverActive = '1';
    activeHoverHosts.add(host);
    if (vid.readyState >= 2) vid.classList.add('is-ready');
    const p = vid.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }

  function syncVideoHoverPreviews(v02) {
    stopAllHoverPreviews();
    if (!v02) return;
    v02.querySelectorAll('.hf-video-entry').forEach(entry => {
      const thumb = entry.querySelector('.play-card.is-video-card .hm-art.is-wide');
      const slot = entry.querySelector('.ce-video-slot');
      [thumb, slot].forEach(host => {
        if (!host || host.dataset.hfHoverBound) return;
        host.dataset.hfHoverBound = '1';
        host.addEventListener('pointerenter', e => {
          if (e.pointerType && e.pointerType !== 'mouse') return;
          startHoverPreview(host);
        });
        host.addEventListener('pointerleave', () => stopHoverPreview(host));
      });
      if (!entry.dataset.hfHoverStopBound) {
        entry.dataset.hfHoverStopBound = '1';
        const stopOnActivate = e => {
          if (e.target.closest('.play-card, .ce-video-hit, .ce-video-open')) stopAllHoverPreviews();
        };
        entry.addEventListener('pointerdown', stopOnActivate, true);
        entry.addEventListener('click', stopOnActivate, true);
      }
    });
    if (!miniHoverObs && typeof MutationObserver === 'function') {
      const mini = document.querySelector('.mini-player');
      if (mini) {
        miniHoverObs = new MutationObserver(() => {
          if (isAptikPlaying()) stopAllHoverPreviews();
        });
        miniHoverObs.observe(mini, { attributes: true, attributeFilter: ['class'] });
      }
    }
    if (!hoverGlobalBound) {
      hoverGlobalBound = true;
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopAllHoverPreviews();
      });
      window.addEventListener('hashchange', stopAllHoverPreviews);
      REDUCED_MOTION_MQ.addEventListener('change', () => {
        if (REDUCED_MOTION_MQ.matches) stopAllHoverPreviews();
      });
      FINE_HOVER_MQ.addEventListener('change', () => {
        if (!FINE_HOVER_MQ.matches) stopAllHoverPreviews();
      });
      if (typeof MutationObserver === 'function') {
        const htmlObs = new MutationObserver(() => {
          const de = document.documentElement;
          if (de.classList.contains('is-pic-open') || de.classList.contains('is-sheet-open')) {
            stopAllHoverPreviews();
          }
        });
        htmlObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      }
    }
  }

  function syncCardCueFromButton(btn) {
    if (!btn || !btn.matches('.play-card[data-play-now]')) return;
    const entry = btn.closest('.credit-entry[id]');
    const shell = btn.closest('.hf-player-shell');
    if (!entry || !shell) return;
    const entryId = entry.id;
    let st = cueState.get(entryId);
    if (!st) {
      st = { timer: 0, hidden: false, wasPlaying: false };
      cueState.set(entryId, st);
    }
    const playing = btn.classList.contains('is-playing');
    if (playing) {
      if (st.timer) {
        clearTimeout(st.timer);
        st.timer = 0;
      }
      st.hidden = true;
      st.wasPlaying = true;
      shell.classList.add('is-cue-hidden');
    } else if (st.wasPlaying) {
      st.wasPlaying = false;
      if (st.timer) clearTimeout(st.timer);
      st.timer = setTimeout(() => {
        st.timer = 0;
        st.hidden = false;
        const liveShell = document.getElementById(entryId)?.querySelector('.hf-player-shell');
        if (liveShell) liveShell.classList.remove('is-cue-hidden');
      }, CUE_RETURN_MS);
    } else {
      shell.classList.toggle('is-cue-hidden', Boolean(st.hidden));
    }
  }

  function syncPullerState(drawer) {
    if (!drawer) return;
    const shell = drawer.closest('.hf-player-shell');
    if (!shell) return;
    const hit = shell.querySelector('.hf-drawer-puller-hit');
    if (!hit) return;
    const open = !drawer.hidden;
    const isVideo = drawer.classList.contains('ce-video-drawer');
    hit.setAttribute('aria-expanded', String(open));
    hit.setAttribute('aria-label', isVideo ? (open ? 'Close video tray' : 'Open video tray') : (open ? 'Close tracklist tray' : 'Open tracklist tray'));
  }

  function syncPlayerCues(v02) {
    if (!v02) return;
    v02.querySelectorAll('.hf-player-shell .play-card[data-play-now]').forEach(syncCardCueFromButton);
    v02.querySelectorAll('.hf-player-shell .ce-tray-drawer, .hf-player-shell .ce-video-drawer').forEach(syncPullerState);
    if (!playerCueObs && typeof MutationObserver === 'function') {
      playerCueObs = new MutationObserver(records => {
        for (const r of records) {
          const t = r.target;
          if (!t || t.nodeType !== 1) continue;
          if (r.attributeName === 'class' && t.matches('.play-card[data-play-now]')) {
            syncCardCueFromButton(t);
            if (t.classList.contains('is-playing')) stopAllHoverPreviews();
          } else if (r.attributeName === 'class' && t.matches('.ce-video-slot')) {
            if (t.classList.contains('has-video')) stopHoverPreview(t);
          } else if (r.attributeName === 'hidden' && t.matches('.ce-tray-drawer, .ce-video-drawer')) {
            syncPullerState(t);
            if (t.hidden) stopEntryHoverPreviews(t.closest('.hf-video-entry'));
          }
        }
      });
      playerCueObs.observe(v02, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    }
  }

  function bindTrackScrollThumb(ol) {
    if (!ol || ol.dataset.hfScrollBound) return;
    ol.dataset.hfScrollBound = '1';
    let hideTimer = 0;
    const paintThumb = show => {
      const thumb = ol.parentElement && ol.parentElement.querySelector('.hf-scroll-thumb');
      if (!thumb) return;
      const clientH = ol.clientHeight;
      const scrollH = ol.scrollHeight;
      if (scrollH <= clientH + 1) {
        thumb.classList.remove('is-scrolling');
        return;
      }
      const thumbH = Math.max(24, Math.round((clientH / scrollH) * clientH));
      const maxScroll = Math.max(1, scrollH - clientH);
      const thumbTop = ol.offsetTop + Math.round((ol.scrollTop / maxScroll) * (clientH - thumbH));
      thumb.style.height = thumbH + 'px';
      thumb.style.top = thumbTop + 'px';
      if (show) {
        thumb.classList.add('is-scrolling');
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
          hideTimer = 0;
          thumb.classList.remove('is-scrolling');
        }, 700);
      }
    };
    ol.addEventListener('scroll', () => paintThumb(true), { passive: true });
  }

  function syncCappedTracklists(scope) {
    const root = scope || document.getElementById('home-v02');
    if (!root) return;
    root.querySelectorAll('ol.hf-tracks-capped[data-hf-track-cap]').forEach(ol => {
      bindTrackScrollThumb(ol);
      if (ol.hidden || !ol.offsetParent) return;
      const cap = parseInt(ol.dataset.hfTrackCap, 10);
      const items = ol.children;
      if (!Number.isInteger(cap) || cap < 1 || items.length <= cap) {
        ol.style.maxHeight = '';
        return;
      }
      const firstRect = items[0].getBoundingClientRect();
      const lastRect = items[cap - 1].getBoundingClientRect();
      const exactH = Math.ceil(lastRect.bottom - firstRect.top);
      if (exactH > 0) ol.style.maxHeight = exactH + 'px';
    });
  }

  function setMoreExpanded(open) {
    state.expanded = Boolean(open);
    const v02 = document.getElementById('home-v02');
    if (!v02) return;
    v02.querySelectorAll('.hf-zone-more').forEach(z => {
      const hasCards = z.children.length > 0;
      z.hidden = !(state.expanded && hasCards);
    });
    const btn = v02.querySelector('.hf-reveal-btn');
    if (btn) {
      btn.setAttribute('aria-expanded', String(state.expanded));
      const lbl = btn.querySelector('.hf-reveal-label');
      if (lbl) lbl.textContent = state.expanded ? 'Show fewer' : 'More loose notes';
    }
  }

  function setCardFoldOpen(cardEl, open) {
    if (!cardEl) return;
    const id = cardEl.dataset.cardId;
    const isOpen = Boolean(open);
    if (id) state.openFolds[id] = isOpen;
    const rest = cardEl.querySelector('.hf-prose-rest');
    const topBtn = cardEl.querySelector('.hf-fold-btn:not(.hf-fold-btn-end), .hf-fold-cut-toggle');
    const endBtn = cardEl.querySelector('.hf-fold-btn-end');
    if (rest) rest.hidden = !isOpen;
    if (topBtn) {
      topBtn.setAttribute('aria-expanded', String(isOpen));
      const lbl = topBtn.querySelector('span:last-child');
      if (lbl) lbl.textContent = isOpen ? 'Collapse story' : 'Expand full story';
    }
    if (endBtn) {
      endBtn.hidden = !isOpen;
      endBtn.setAttribute('aria-expanded', String(isOpen));
    }
  }

  function openContainingDetails(el) {
    if (!el || typeof el.closest !== 'function') return;
    for (let d = el.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) {
      d.open = true;
    }
  }

  function revealHomeTarget(el, { openFold = true } = {}) {
    if (!el) return;
    const v02 = document.getElementById('home-v02');
    if (!v02 || !v02.contains(el)) return;
    if (el.closest('.hf-zone-more')) setMoreExpanded(true);
    openContainingDetails(el);
    if (openFold) {
      const cardEl = el.closest('.hf-card');
      if (cardEl && cardEl.querySelector('.hf-prose-rest[hidden]')) setCardFoldOpen(cardEl, true);
    }
  }

  const normalizeQuote = str => String(str || '').replace(/\s+/g, ' ').trim().toLowerCase();

  function collectText(root, { includeHidden = false } = {}) {
    if (!root) return { flat: '', map: [] };
    const skip = includeHidden
      ? 'script, style, noscript, .hts-pop, .hf-ctrls, .hf-fold-btn, .hf-fold-cut-bar, .hf-reveal'
      : 'script, style, noscript, .hts-pop, .hf-ctrls, .hf-fold-btn, .hf-fold-cut-bar, .hf-reveal, [hidden]';
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.parentElement && !n.parentElement.closest(skip)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
    });
    let flat = '';
    const map = [];
    let prevSpace = true;
    for (let n; (n = walk.nextNode());) {
      const t = n.nodeValue;
      for (let i = 0; i < t.length; i++) {
        const sp = /\s/.test(t[i]);
        if (sp && prevSpace) continue;
        flat += sp ? ' ' : t[i].toLowerCase();
        map.push([n, i]);
        prevSpace = sp;
      }
    }
    return { flat, map };
  }

  function markQuoteIn(root, quote) {
    const want = normalizeQuote(quote);
    if (!want || !root || root.querySelector('mark.hts-hl')) return null;
    const { flat, map } = collectText(root, { includeHidden: false });
    const at = flat.indexOf(want);
    if (at < 0) return null;
    const end = at + want.length - 1;
    const parts = new Map();
    for (let i = at; i <= end; i++) {
      const [n, off] = map[i];
      const r = parts.get(n);
      if (r) r[1] = off + 1;
      else parts.set(n, [off, off + 1]);
    }
    let first = null;
    for (const [n, [a, b]] of parts) {
      const rg = document.createRange();
      rg.setStart(n, a);
      rg.setEnd(n, b);
      const m = document.createElement('mark');
      m.className = 'hts-hl';
      try {
        rg.surroundContents(m);
        first = first || m;
      } catch {}
    }
    return first;
  }

  function unwrapStrayMarks(keepRoot) {
    document.querySelectorAll('mark.hts-hl').forEach(m => {
      if (keepRoot && keepRoot.contains(m)) return;
      const parent = m.parentNode;
      if (!parent) return;
      while (m.firstChild) parent.insertBefore(m.firstChild, m);
      parent.removeChild(m);
      parent.normalize();
    });
  }

  function applyPendingHomeLanding() {
    const anchor = pendingHomeAnchor;
    const hl = pendingHomeHl;
    pendingHomeAnchor = '';
    pendingHomeHl = '';
    if (!anchor && !hl) return;
    if (currentRoute() !== 'home') return;
    const v02 = document.getElementById('home-v02');
    if (!v02 || v02.hidden) return;

    const scrollBehavior = () => (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth';

    let targetEl = null;
    if (anchor) {
      const found = document.getElementById(anchor);
      if (found && v02.contains(found)) {
        targetEl = found;
        revealHomeTarget(found, { openFold: true });
        if (window.PTB && window.PTB.holdSnap) window.PTB.holdSnap(2500);
        if (!hl) {
          requestAnimationFrame(() => {
            found.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
            if (window.PTB && window.PTB.settleOn) window.PTB.settleOn(found);
          });
          return;
        }
      }
    }

    if (!hl) return;
    const want = normalizeQuote(hl);
    if (!want) return;

    let searchRoot = targetEl ? (targetEl.closest('.hf-card') || targetEl) : null;
    if (!searchRoot) {
      const topCards = [...v02.querySelectorAll('.hf-zone-top .hf-card')].filter(c => !c.closest('[hidden]'));
      const moreCards = [...v02.querySelectorAll('.hf-zone-more .hf-card')];
      for (const card of topCards) {
        if (collectText(card, { includeHidden: false }).flat.includes(want)) {
          searchRoot = card;
          break;
        }
      }
      if (!searchRoot && collectText(v02, { includeHidden: false }).flat.includes(want)) {
        searchRoot = v02;
      }
      if (!searchRoot) {
        for (const card of [...topCards, ...moreCards]) {
          if (collectText(card, { includeHidden: true }).flat.includes(want)) {
            if (card.closest('.hf-zone-more')) setMoreExpanded(true);
            if (!collectText(card, { includeHidden: false }).flat.includes(want)) setCardFoldOpen(card, true);
            searchRoot = card;
            if (window.PTB && window.PTB.holdSnap) window.PTB.holdSnap(2500);
            break;
          }
        }
      }
    }
    if (!searchRoot) return;

    const targetAnchorId = (searchRoot && searchRoot !== v02 && searchRoot.id) ? searchRoot.id : '';
    activeHomeHl = hl;
    activeHomeAnchorId = targetAnchorId;
    activeHomeHlUntil = Date.now() + 5000;
    const gen = ++homeLandingGen;
    if (homeLandingTimer) {
      clearTimeout(homeLandingTimer);
      homeLandingTimer = 0;
    }
    const ensureHighlighted = () => {
      homeLandingTimer = 0;
      if (gen !== homeLandingGen || currentRoute() !== 'home') return;
      const liveV02 = document.getElementById('home-v02');
      if (!liveV02 || liveV02.hidden) return;
      const liveEl = targetAnchorId ? document.getElementById(targetAnchorId) : null;
      const liveRoot = targetAnchorId
        ? (liveEl && liveV02.contains(liveEl) ? liveEl : null)
        : liveV02;
      if (!liveRoot) return;
      const existingMark = liveRoot.querySelector('mark.hts-hl');
      if (existingMark) {
        openContainingDetails(existingMark);
        unwrapStrayMarks(liveRoot);
        if (window.PTB && window.PTB.cancelSettle) window.PTB.cancelSettle();
        if (window.PTB && window.PTB.holdSnap) window.PTB.holdSnap(2500);
        requestAnimationFrame(() => {
          if (gen !== homeLandingGen || !existingMark.isConnected) return;
          existingMark.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
        });
        return;
      }
      unwrapStrayMarks(liveRoot);
      const hit = markQuoteIn(liveRoot, hl);
      if (hit) {
        openContainingDetails(hit);
        if (window.PTB && window.PTB.cancelSettle) window.PTB.cancelSettle();
        if (window.PTB && window.PTB.holdSnap) window.PTB.holdSnap(2500);
        requestAnimationFrame(() => {
          if (gen !== homeLandingGen || !hit.isConnected) return;
          hit.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
        });
      }
    };
    const hasStray = [...document.querySelectorAll('mark.hts-hl')].some(m => !searchRoot.contains(m));
    if (hasStray) ensureHighlighted();
    else homeLandingTimer = setTimeout(ensureHighlighted, 650);
  }

  function markDirty() {
    state.dirty = JSON.stringify(state.feed) !== state.savedSnapshot;
    state.statusText = '';
    renderHome();
  }

  function listOf(zone, col) {
    if (zone === 'mobile-top') return state.feed.mobile.top;
    if (zone === 'mobile-more') return state.feed.mobile.more;
    return state.feed[zone][col];
  }

  function findCardPos(id) {
    for (const zone of ['columns', 'more']) {
      for (const col of ['left', 'right']) {
        const arr = listOf(zone, col);
        const idx = arr.findIndex(c => c.id === id);
        if (idx !== -1) return { zone, col, idx, arr };
      }
    }
    return null;
  }

  function findMobilePos(id) {
    ensureMobileOrder(state.feed);
    for (const zone of ['mobile-top', 'mobile-more']) {
      const arr = listOf(zone, 'mobile');
      const idx = arr.indexOf(id);
      if (idx !== -1) return { zone, idx, arr };
    }
    return null;
  }

  function moveCardTo(id, targetZone, targetCol, targetIdx) {
    if (targetZone === 'mobile-top' || targetZone === 'mobile-more') {
      const mpos = findMobilePos(id);
      if (!mpos) return;
      mpos.arr.splice(mpos.idx, 1);
      const dest = listOf(targetZone, 'mobile');
      let idx = typeof targetIdx === 'number' ? targetIdx : dest.length;
      if (mpos.arr === dest && mpos.idx < idx) idx--;
      idx = Math.max(0, Math.min(dest.length, idx));
      dest.splice(idx, 0, id);
      markDirty();
      return;
    }
    const pos = findCardPos(id);
    if (!pos) return;
    const [card] = pos.arr.splice(pos.idx, 1);
    const dest = listOf(targetZone, targetCol);
    let idx = typeof targetIdx === 'number' ? targetIdx : dest.length;
    if (pos.arr === dest && pos.idx < idx) idx--;
    idx = Math.max(0, Math.min(dest.length, idx));
    dest.splice(idx, 0, card);
    markDirty();
  }

  function adjustCutoff(delta) {
    if (!state.feed) return;
    if (activeLayout() === 'mobile') {
      ensureMobileOrder(state.feed);
      const top = state.feed.mobile.top;
      const more = state.feed.mobile.more;
      if (delta < 0) {
        if (top.length <= 1) return;
        const id = top.pop();
        if (id) {
          more.unshift(id);
          markDirty();
        }
      } else if (delta > 0) {
        const id = more.shift();
        if (id) {
          top.push(id);
          markDirty();
        }
      }
      return;
    }
    const cols = state.feed.columns;
    const more = state.feed.more;
    if (delta < 0) {
      const above = cols.left.length + cols.right.length;
      if (above <= 1) return;
      const side = cols.right.length >= cols.left.length && cols.right.length ? 'right' : 'left';
      const card = cols[side].pop();
      if (card) {
        more[side].unshift(card);
        markDirty();
      }
    } else if (delta > 0) {
      const prefer = cols.left.length <= cols.right.length ? 'left' : 'right';
      const side = more[prefer].length ? prefer : (more.left.length ? 'left' : (more.right.length ? 'right' : ''));
      if (!side) return;
      const card = more[side].shift();
      if (card) {
        cols[side].push(card);
        markDirty();
      }
    }
  }

  async function saveFeed() {
    if (state.saving || !state.feed) return;
    const endpoint = window.PTB_TAILSCALE_STATE && window.PTB_TAILSCALE_STATE.saveEndpoint;
    if (!endpoint) {
      state.statusText = 'Save requires local preview';
      renderAdminBar();
      return;
    }
    const submitted = JSON.stringify(state.feed);
    const headers = {
      'Content-Type': 'application/json',
      'X-PTB-Local': '1',
    };
    if (state.feedEtag) headers['If-Match'] = state.feedEtag;
    state.saving = true;
    state.statusText = '';
    renderAdminBar();
    try {
      const r = await fetch(endpoint, {
        method: 'POST',
        credentials: 'omit',
        redirect: 'error',
        headers,
        body: submitted,
      });
      if (r.status === 412) {
        state.statusText = 'Changed elsewhere. Reload first.';
      } else if (r.status === 428) {
        state.statusText = 'Missing version. Reload first.';
      } else if (r.status === 400) {
        state.statusText = 'Invalid layout';
      } else if (!r.ok) {
        state.statusText = 'Save failed';
      } else {
        const resJson = await r.json().catch(() => null);
        if (!resJson || resJson.ok !== true) {
          state.statusText = 'Save failed';
        } else {
          const nextEtag = strongEtag(r.headers && r.headers.get('ETag'));
          if (nextEtag) state.feedEtag = nextEtag;
          state.savedSnapshot = submitted;
          state.dirty = JSON.stringify(state.feed) !== state.savedSnapshot;
          state.statusText = state.dirty ? 'Saved earlier edits' : 'Saved';
        }
      }
    } catch {
      state.statusText = 'Save failed';
    } finally {
      state.saving = false;
      renderAdminBar();
    }
  }

  // Dropdown change handlers (Site Design + Page Version)
  document.addEventListener('change', e => {
    const designSel = e.target.closest('[data-design-select]');
    if (designSel) {
      const next = designSel.value;
      if (designs[next]) {
        state.design = next;
        try { localStorage.setItem(DESIGN_KEY, next); } catch {}
        renderHome();
      }
      return;
    }
    const verSel = e.target.closest('[data-page-ver-select]');
    if (verSel) {
      const route = verSel.dataset.route || currentRoute();
      setPageVersion(route, verSel.value);
      return;
    }
    const capSel = e.target.closest('#home-v02 [data-act="set-player-tracks"]');
    if (capSel && state.adminMode) {
      const cardEl = capSel.closest('.hf-card');
      if (!cardEl) return;
      const id = cardEl.dataset.cardId;
      const pos = findCardPos(id);
      if (!pos) return;
      const wasOpen = Boolean(cardEl.querySelector('.ce-tray-drawer:not([hidden])'));
      const card = pos.arr[pos.idx];
      const resolved = resolveCard(card);
      const maxTracks = resolved.resolvedPlay?.maxTracks || 0;
      const val = parseInt(capSel.value, 10);
      if (Number.isInteger(val) && val >= 1 && val < maxTracks) card.playerTracks = val;
      else delete card.playerTracks;
      markDirty();
      if (wasOpen) {
        const nextCard = [...document.querySelectorAll('#home-v02 .hf-card')].find(c => c.dataset.cardId === id);
        const drawer = nextCard && nextCard.querySelector('.ce-tray-drawer');
        const ol = drawer && drawer.querySelector('.ce-previews');
        const hm = nextCard && nextCard.querySelector('.play-card .hm-list');
        if (drawer && ol && drawer.hidden) {
          drawer.hidden = false;
          ol.hidden = false;
          if (hm) {
            hm.setAttribute('aria-expanded', 'true');
            hm.setAttribute('aria-label', 'Hide the tracks');
          }
          syncCappedTracklists(nextCard);
        }
      }
    }
  });

  // Measure capped tracklist height right after Aptik opens a tray via .hm-list
  document.addEventListener('click', e => {
    const hm = e.target.closest('#home-v02 .hf-player-entry .play-card .hm-list');
    if (!hm) return;
    const entry = hm.closest('.hf-player-entry');
    requestAnimationFrame(() => syncCappedTracklists(entry));
  }, true);
  document.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const galLink = e.target.closest('#home-v02 a.hf-photo[data-open-gallery]');
    if (!galLink) return;
    const gName = galLink.dataset.openGallery;
    const picSrc = galLink.dataset.openPic;
    const target = (picSrc && document.querySelector(`a.pic-link[data-gallery="${CSS.escape(gName)}"][data-pic="${CSS.escape(picSrc)}"]`))
      || document.querySelector(`a.pic-link[data-gallery="${CSS.escape(gName)}"]`);
    if (!target) return;
    e.preventDefault();
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const hm = e.target.closest && e.target.closest('#home-v02 .hf-player-entry .play-card .hm-list');
    if (!hm) return;
    const entry = hm.closest('.hf-player-entry');
    requestAnimationFrame(() => syncCappedTracklists(entry));
  }, true);
  window.addEventListener('resize', () => syncCappedTracklists(), { passive: true });

  // Record origin before any internal content link navigates (capture phase runs before index.html jump handler)
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    // Explicit topbar, mobile menu, or footer navigation starts a fresh trail
    if (e.target.closest('header.topbar a, .mobile-menu a, footer.site a')) {
      try { sessionStorage.removeItem(BACK_ORIGIN_KEY); } catch {}
      if (backStack.length) {
        backStack.length = 0;
        renderBackPill();
      }
      return;
    }
    const pageLink = e.target.closest('main a[href^="/"]');
    if (pageLink && !pageLink.hasAttribute('download')
      && (pageLink.getAttribute('target') || '').toLowerCase() !== '_blank'
      && !pageLink.classList.contains('pic-link')
      && !pageLink.hasAttribute('data-play-now')
      && !pageLink.hasAttribute('data-play-open')) {
      const pHref = pageLink.getAttribute('href') || '';
      if (!pHref.startsWith('//') && !pHref.startsWith('/\\') && !pHref.startsWith('/#')) {
        const fromRoute = currentRoute();
        try {
          sessionStorage.setItem(BACK_ORIGIN_KEY, JSON.stringify({
            url: '/#' + fromRoute,
            route: fromRoute,
            scrollY: Math.round(window.scrollY),
            ts: Date.now(),
          }));
        } catch {}
      }
      return;
    }
    const a = e.target.closest('main a[href^="#"]');
    if (!a || a.classList.contains('pic-link') || a.hasAttribute('data-play-now') || a.hasAttribute('data-play-open')) return;
    const rawHref = a.getAttribute('href') || '';
    const targetRoute = rawHref.replace(/^#\/?/, '').split('/')[0];
    if (!targetRoute || targetRoute === 'demo') return;
    const fromRoute = currentRoute();
    const sameSpot = targetRoute === fromRoute && !a.dataset.jump && rawHref === '#' + fromRoute;
    if (sameSpot) return;
    backStack.push({
      route: fromRoute,
      scrollY: window.scrollY,
    });
    if (backStack.length > 20) backStack.shift();
    setTimeout(renderBackPill, 0);
  }, true);

  // Click delegation for Back pill, anchored Admin bar, Show tab, and v02 feed controls
  document.addEventListener('click', e => {
    if (e.target.closest('#ptb-back-pill')) {
      const entry = backStack.pop();
      restoreBackEntry(entry);
      return;
    }
    if (e.target.closest('#ptb-admin-tab')) {
      state.adminCollapsed = false;
      try { localStorage.removeItem(ADMIN_COLLAPSED_KEY); } catch {}
      renderHome();
      return;
    }
    const modeBtn = e.target.closest('[data-admin-mode]');
    if (modeBtn) {
      state.adminMode = modeBtn.dataset.adminMode === 'admin';
      try { localStorage.setItem(ADMIN_MODE_KEY, state.adminMode ? '1' : '0'); } catch {}
      renderHome();
      return;
    }
    const layoutBtn = e.target.closest('[data-admin-layout]');
    if (layoutBtn) {
      const next = layoutBtn.dataset.adminLayout;
      if (next === 'desktop' || next === 'mobile') {
        state.adminLayout = next;
        try { localStorage.setItem(ADMIN_LAYOUT_KEY, next); } catch {}
        renderHome();
      }
      return;
    }
    const adminAct = e.target.closest('[data-admin-act]');
    if (adminAct) {
      const act = adminAct.dataset.adminAct;
      if (act === 'collapse') {
        state.adminCollapsed = true;
        try { localStorage.setItem(ADMIN_COLLAPSED_KEY, '1'); } catch {}
        renderHome();
      } else if (act === 'cut-less') {
        adjustCutoff(-1);
      } else if (act === 'cut-more') {
        adjustCutoff(1);
      } else if (act === 'save') {
        saveFeed();
      } else if (act === 'reset' && state.savedSnapshot) {
        state.feed = JSON.parse(state.savedSnapshot);
        state.dirty = false;
        state.statusText = 'Reverted';
        renderHome();
      }
      return;
    }
    const actEl = e.target.closest('#home-v02 [data-act]');
    if (!actEl) return;
    const act = actEl.dataset.act;
    if (act === 'toggle-more') {
      setMoreExpanded(!state.expanded);
      return;
    }
    if (act === 'toggle-drawer-puller') {
      e.stopPropagation();
      const shell = actEl.closest('.hf-player-shell');
      const wrap = shell && shell.querySelector('.ce-tray-drawer, .ce-video-drawer');
      if (!wrap) return;
      const hm = shell.querySelector('.play-card .hm-list');
      if (wrap.classList.contains('ce-video-drawer')) {
        const open = wrap.hidden;
        wrap.hidden = !open;
        if (hm) {
          hm.setAttribute('aria-expanded', String(open));
          hm.setAttribute('aria-label', open ? 'Hide video' : 'Show video');
        }
      } else {
        const ol = wrap.querySelector('.ce-previews');
        if (!ol) return;
        const open = ol.hidden;
        wrap.hidden = !open;
        ol.hidden = !open;
        if (hm) {
          hm.setAttribute('aria-expanded', String(open));
          hm.setAttribute('aria-label', open ? 'Hide the tracks' : 'Show the tracks');
        }
        if (open) {
          const entry = shell.closest('.hf-player-entry');
          requestAnimationFrame(() => syncCappedTracklists(entry));
        }
      }
      syncPullerState(wrap);
      return;
    }
    const cardEl = actEl.closest('.hf-card');
    if (!cardEl) return;
    const id = cardEl.dataset.cardId;
    if (act === 'story-fold') {
      setCardFoldOpen(cardEl, !state.openFolds[id]);
      return;
    }
    if (!state.adminMode) return;
    const pos = findCardPos(id);
    if (!pos) return;
    if (act === 'toggle-hidden') {
      const card = pos.arr[pos.idx];
      if (card.hidden) delete card.hidden;
      else card.hidden = true;
      markDirty();
    } else if (act === 'toggle-player-menu') {
      const card = pos.arr[pos.idx];
      const resolved = resolveCard(card);
      const hasDrawer = Boolean(resolved.resolvedPlay?.hasTray || resolved.resolvedVideo);
      if (!hasDrawer) return;
      if (card.playerMenu === false) delete card.playerMenu;
      else card.playerMenu = false;
      markDirty();
    } else if (act === 'toggle-player-puller') {
      const card = pos.arr[pos.idx];
      const resolved = resolveCard(card);
      const hasDrawer = Boolean(resolved.resolvedPlay?.hasTray || resolved.resolvedVideo);
      if (!hasDrawer) return;
      if (card.playerPuller === false) delete card.playerPuller;
      else card.playerPuller = false;
      markDirty();
    } else if (act === 'toggle-player-notes') {
      const card = pos.arr[pos.idx];
      const resolved = resolveCard(card);
      const hasNotes = Boolean(resolved.resolvedPlay?.hasReleaseLinks || resolved.resolvedVideo?.hasReleaseLinks);
      if (!hasNotes) return;
      if (card.playerNotes === true) delete card.playerNotes;
      else card.playerNotes = true;
      markDirty();
    } else if (act === 'toggle-player-open') {
      const card = pos.arr[pos.idx];
      const resolved = resolveCard(card);
      const hasDrawer = Boolean(resolved.resolvedPlay?.hasTray || resolved.resolvedVideo);
      if (!hasDrawer) return;
      const currentlyOpen = resolved.resolvedPlay?.hasTray
        ? Boolean(resolved.resolvedPlay.open)
        : Boolean(resolved.resolvedVideo?.open);
      card.playerOpen = !currentlyOpen;
      markDirty();
    } else if (act === 'player-pos-up' || act === 'player-pos-down') {
      const card = pos.arr[pos.idx];
      const resolved = resolveCard(card);
      const { total, hasPlayer, foldCut, foldable } = resolveFoldState(resolved);
      if (!hasPlayer) return;
      const placement = resolvePlayerPlacement(resolved, foldCut, foldable);
      if (!placement) return;
      const wasDrawerOpen = Boolean(cardEl.querySelector('.ce-tray-drawer:not([hidden]), .ce-video-drawer:not([hidden])'));
      let nextPos = placement.pos;
      let nextInFold = placement.inFold;
      let nextAfterFold = placement.afterFold;
      if (act === 'player-pos-up') {
        if (placement.afterFold) {
          nextPos = total;
          nextInFold = true;
          nextAfterFold = false;
          state.openFolds[id] = true;
        } else if (foldable && placement.pos === foldCut && placement.inFold) {
          nextInFold = false;
        } else if (placement.pos > 0) {
          nextPos = placement.pos - 1;
          nextInFold = foldable && nextPos >= foldCut;
        } else {
          return;
        }
      } else {
        if (placement.afterFold) {
          return;
        } else if (foldable && placement.pos === foldCut && !placement.inFold) {
          nextInFold = true;
          state.openFolds[id] = true;
        } else if (placement.pos < total) {
          nextPos = placement.pos + 1;
          nextInFold = foldable && nextPos > foldCut;
        } else if (placement.canAfterFold && placement.pos === total && placement.inFold) {
          nextPos = total;
          nextInFold = false;
          nextAfterFold = true;
        } else {
          return;
        }
      }
      card.playerPos = nextPos;
      if (nextAfterFold) card.playerInFold = false;
      else if (foldable && nextPos === foldCut) card.playerInFold = nextInFold;
      else delete card.playerInFold;
      if (foldable && !nextInFold && !nextAfterFold && foldCut >= total && !resolved.resolvedJump) {
        delete card.foldAfter;
        delete card.playerInFold;
      }
      markDirty();
      if (wasDrawerOpen) {
        const nextCard = [...document.querySelectorAll('#home-v02 .hf-card')].find(c => c.dataset.cardId === id);
        const drawer = nextCard && nextCard.querySelector('.ce-tray-drawer, .ce-video-drawer');
        const ol = drawer && drawer.querySelector('.ce-previews');
        const hm = nextCard && nextCard.querySelector('.play-card .hm-list');
        if (drawer && drawer.hidden) {
          drawer.hidden = false;
          if (ol && drawer.classList.contains('ce-tray-drawer')) ol.hidden = false;
          if (hm) {
            hm.setAttribute('aria-expanded', 'true');
            hm.setAttribute('aria-label', drawer.classList.contains('ce-video-drawer') ? 'Hide video' : 'Hide the tracks');
          }
          syncCappedTracklists(nextCard);
          syncPullerState(drawer);
        }
      }
    } else if (act === 'toggle-fold-cut') {
      const card = pos.arr[pos.idx];
      const resolved = resolveCard(card);
      const { canFold } = resolveFoldState(resolved);
      if (!canFold) return;
      if (Number.isInteger(card.foldAfter) && card.foldAfter >= 1) {
        delete card.foldAfter;
        delete card.playerInFold;
      } else {
        card.foldAfter = 1;
      }
      markDirty();
    } else if (act === 'fold-cut-up' || act === 'fold-cut-down') {
      const card = pos.arr[pos.idx];
      const resolved = resolveCard(card);
      const { total, maxCut } = resolveFoldState(resolved);
      const cur = Number.isInteger(card.foldAfter) ? card.foldAfter : 1;
      const next = Math.min(maxCut, Math.max(1, cur + (act === 'fold-cut-down' ? 1 : -1)));
      if (next !== cur) {
        const wasAfterFold = cur < total && Number.isInteger(card.playerPos) && card.playerPos >= total && card.playerInFold === false;
        card.foldAfter = next;
        if (wasAfterFold && next < total) {
          card.playerInFold = false;
        } else if (Number.isInteger(card.playerPos) && card.playerPos === next) {
          card.playerInFold = act === 'fold-cut-up' || (next >= total && !resolved.resolvedJump);
        } else {
          delete card.playerInFold;
        }
        state.openFolds[id] = true;
        markDirty();
      }
    } else if (act === 'swap-col') {
      const otherCol = pos.col === 'left' ? 'right' : 'left';
      moveCardTo(id, pos.zone, otherCol, listOf(pos.zone, otherCol).length);
    } else if (act === 'fold-toggle') {
      if (activeLayout() === 'mobile') {
        const mpos = findMobilePos(id);
        if (!mpos) return;
        const otherZone = mpos.zone === 'mobile-top' ? 'mobile-more' : 'mobile-top';
        const targetIdx = otherZone === 'mobile-more' ? 0 : listOf(otherZone, 'mobile').length;
        moveCardTo(id, otherZone, 'mobile', targetIdx);
      } else {
        const otherZone = pos.zone === 'columns' ? 'more' : 'columns';
        const targetIdx = otherZone === 'more' ? 0 : listOf(otherZone, pos.col).length;
        moveCardTo(id, otherZone, pos.col, targetIdx);
      }
    } else if (act === 'move-up') {
      if (activeLayout() === 'mobile') {
        const mpos = findMobilePos(id);
        if (!mpos) return;
        if (mpos.idx > 0) moveCardTo(id, mpos.zone, 'mobile', mpos.idx - 1);
        else if (mpos.zone === 'mobile-more') moveCardTo(id, 'mobile-top', 'mobile', listOf('mobile-top', 'mobile').length);
      } else {
        if (pos.idx > 0) moveCardTo(id, pos.zone, pos.col, pos.idx - 1);
        else if (pos.zone === 'more') moveCardTo(id, 'columns', pos.col, listOf('columns', pos.col).length);
      }
    } else if (act === 'move-down') {
      if (activeLayout() === 'mobile') {
        const mpos = findMobilePos(id);
        if (!mpos) return;
        if (mpos.idx < mpos.arr.length - 1) moveCardTo(id, mpos.zone, 'mobile', mpos.idx + 2);
        else if (mpos.zone === 'mobile-top') moveCardTo(id, 'mobile-more', 'mobile', 0);
      } else {
        if (pos.idx < pos.arr.length - 1) moveCardTo(id, pos.zone, pos.col, pos.idx + 2);
        else if (pos.zone === 'columns') moveCardTo(id, 'more', pos.col, 0);
      }
    }
  });

  // Update anchored Admin bar dropdown when navigating across pages (#home, #works, #blog, ...)
  window.addEventListener('hashchange', () => { clearActiveHomeLanding(); renderAdminBar(); });
  window.addEventListener('resize', syncTopOffsets);
  if (MOBILE_MQ && typeof MOBILE_MQ.addEventListener === 'function') {
    MOBILE_MQ.addEventListener('change', () => {
      if (!isAdminActive()) renderHome();
    });
  }

  // Drag-and-drop across any column and across the infinity fold
  let dragId = null;
  let dropTarget = null;

  function clearDropIndicators() {
    document.querySelectorAll('#home-v02 .is-drop-before, #home-v02 .is-drop-after, #home-v02 .is-drop-over')
      .forEach(el => el.classList.remove('is-drop-before', 'is-drop-after', 'is-drop-over'));
  }

  document.addEventListener('dragstart', e => {
    const card = e.target.closest('#home-v02.is-admin .hf-card');
    if (!card) return;
    dragId = card.dataset.cardId;
    card.classList.add('is-dragging');
    try {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', dragId);
    } catch {}
  });

  document.addEventListener('dragover', e => {
    if (!dragId || !state.adminMode) return;
    const zoneEl = e.target.closest('#home-v02.is-admin .hf-zone');
    if (!zoneEl) return;
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'move'; } catch {}
    clearDropIndicators();

    const card = e.target.closest('.hf-card');
    if (card && card.dataset.cardId !== dragId) {
      const rect = card.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      card.classList.add(after ? 'is-drop-after' : 'is-drop-before');
      dropTarget = {
        zone: card.dataset.zone,
        col: card.dataset.col,
        idx: Number(card.dataset.idx) + (after ? 1 : 0),
      };
    } else {
      zoneEl.classList.add('is-drop-over');
      dropTarget = {
        zone: zoneEl.dataset.zone,
        col: zoneEl.dataset.col,
        idx: listOf(zoneEl.dataset.zone, zoneEl.dataset.col).length,
      };
    }
  });

  document.addEventListener('drop', e => {
    if (!dragId || !dropTarget) return;
    const zoneEl = e.target.closest('#home-v02.is-admin .hf-zone');
    if (!zoneEl) return;
    e.preventDefault();
    const id = dragId;
    const t = dropTarget;
    dragId = null;
    dropTarget = null;
    clearDropIndicators();
    moveCardTo(id, t.zone, t.col, t.idx);
  });

  document.addEventListener('dragend', () => {
    dragId = null;
    dropTarget = null;
    clearDropIndicators();
    document.querySelectorAll('#home-v02 .is-dragging').forEach(el => el.classList.remove('is-dragging'));
  });

  // Sync with Tailscale footer Admin on/off toggle
  window.addEventListener('ptb-tailscale-state', e => {
    const prevAdmin = isAdminActive();
    const d = (e && e.detail) || {};
    state.tailscale = Boolean(d.tailscale);
    state.adminEnabled = d.adminOn !== undefined ? Boolean(d.adminOn) : readAdminEnabled();
    if (!state.tailscale || !state.adminEnabled) state.adminMode = false;
    else state.adminMode = readInitialAdminMode();
    const nextAdmin = isAdminActive();
    if (prevAdmin === nextAdmin) renderAdminBar();
    else renderHome();
  });

  function setPageVersion(page, version) {
    const list = designs[state.design]?.pages?.[page] || [];
    if (!list.some(v => v.id === version)) return false;
    state.pageVersions[page] = version;
    if (page === 'home') {
      if (version !== 'v02') clearActiveHomeLanding();
      try { localStorage.setItem(VERSION_KEY, version); } catch {}
      renderHome();
      return true;
    }
    document.documentElement.dataset[page + 'Version'] = version;
    renderAdminBar();
    return true;
  }

  // Expose site-wide Design / Skin API and deep-link reveal helper on window.PTB
  window.PTB = window.PTB || {};
  window.PTB.revealHomeTarget = el => revealHomeTarget(el, { openFold: true });
  window.PTB.designs = {
    list: page => page ? (designs[state.design]?.pages?.[page] || []) : Object.values(designs),
    current: () => ({ design: state.design, pages: { ...state.pageVersions } }),
    setPageVersion,
    register(spec) {
      if (!spec || !spec.id) return;
      designs[spec.id] = spec;
      renderAdminBar();
    },
  };

  // Boot: load home-feed.json and previews.json cleanly
  async function boot() {
    state.adminEnabled = readAdminEnabled();
    state.adminCollapsed = readAdminCollapsed();
    state.adminMode = readInitialAdminMode();
    state.adminLayout = readInitialAdminLayout();
    if (window.PTB_TAILSCALE_STATE) {
      state.tailscale = Boolean(window.PTB_TAILSCALE_STATE.tailscale);
      state.adminEnabled = Boolean(window.PTB_TAILSCALE_STATE.adminOn);
    }
    try {
      const [feedRes, prevRes] = await Promise.all([
        fetch('./data/home-feed.json', { cache: 'no-cache' }),
        fetch('./data/previews.json', { cache: 'force-cache' }).catch(() => null),
      ]);
      if (prevRes && prevRes.ok) state.previews = await prevRes.json().catch(() => null);
      if (feedRes && feedRes.ok) {
        state.feedEtag = strongEtag(feedRes.headers && feedRes.headers.get('ETag'));
        const data = await feedRes.json();
        if (data && data.columns && data.more) {
          ensureMobileOrder(data);
          state.feed = data;
          state.savedSnapshot = JSON.stringify(data);
          state.design = readInitialDesign(data.defaultDesign || 'design-01');
          state.pageVersions.home = readInitialVersion(data.defaultHomeVersion || 'v02');
        }
      }
    } catch {}
    renderHome();
    const restoredBack = applyPendingBackRestore();
    if (!restoredBack && state.feed && state.pageVersions.home === 'v02' && currentRoute() === 'home') {
      applyPendingHomeLanding();
    }
  }

  function start() {
    if (peekPendingBackRestore() && window.PTB && window.PTB.holdSnap) {
      window.PTB.holdSnap(2500);
    }
    ensureBackPillMounted();
    observeCrumbs();
    boot();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
