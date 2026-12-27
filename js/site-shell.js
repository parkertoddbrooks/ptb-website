/* Shared public-safe behavior for header dropdowns, mobile menu, and orb/share toggles. */
(function () {
  'use strict';

  const LEGACY_KEY = 'lesa-bucky:on';
  const STANDALONE_KEY = 'lesa-bucky:standalone';
  const HTS_USER_OFF = 'hts:user-off';
  const PTB_HTS_MARK = {
    src: "data:image/svg+xml;utf8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2024%2024'%20fill='none'%20stroke='%23000'%20stroke-width='2.4'%20stroke-linecap='round'%20stroke-linejoin='round'%3E%3Cpath%20d='M10%2013a5%205%200%200%200%207.54.54l3-3a5%205%200%200%200-7.07-7.07l-1.72%201.71'/%3E%3Cpath%20d='M14%2011a5%205%200%200%200-7.54-.54l-3%203a5%205%200%200%200%207.07%207.07l1.71-1.71'/%3E%3C/svg%3E",
    bg: '#0033FF',
  };
  const STANDALONE_GUIDE_LINES = [
    ['Lēsa', 'Highlight any line on this page to copy a direct link back to it.'],
    ['Bucky', 'Explore how Parker’s bands, films, and tools connect in the Network Graph.', '/#connections', 'Open Network Graph →'],
    ['Lēsa', 'Browse music, film, art, and photography in Selected Works.', '/#works', 'Selected Works →'],
    ['Bucky', 'The tools running on this site are MIT-licensed. Add them to your own site.', '/#tech/sec-on-this-site', 'See the tools →'],
    ['Lēsa', 'Every page here also ships as clean Markdown for AI agents.', '/index.md', 'Read index.md →'],
  ];

  const claimed = { mobileMenu: false, controls: false, dropdowns: false };
  let tbBound = false;
  let boundControls = null;

  const isHtsUserOff = () => {
    try { return localStorage.getItem(HTS_USER_OFF) === '1'; } catch (_) { return false; }
  };
  const setHtsUserOff = v => {
    try {
      if (v) localStorage.setItem(HTS_USER_OFF, '1');
      else localStorage.removeItem(HTS_USER_OFF);
    } catch (_) {}
  };
  const clearLesaKeys = () => {
    try {
      localStorage.removeItem(LEGACY_KEY);
      localStorage.removeItem(STANDALONE_KEY);
    } catch (_) {}
  };

  function claim(flags) {
    if (!flags || typeof flags !== 'object') return;
    if (flags.mobileMenu) claimed.mobileMenu = true;
    if (flags.controls) claimed.controls = true;
    if (flags.dropdowns) claimed.dropdowns = true;
  }

  function initTopbarHeight() {
    const sync = () => {
      const tb = document.querySelector('.topbar');
      if (tb) document.documentElement.style.setProperty('--tb-h', tb.offsetHeight + 'px');
    };
    sync();
    if (!tbBound) {
      tbBound = true;
      window.addEventListener('resize', sync, { passive: true });
    }
  }

  function initDropdowns() {
    const topbar = document.querySelector('.topbar');
    const dds = [...document.querySelectorAll('.nav-dd')];
    if (!topbar || !dds.length || topbar.dataset.shellDd === '1') return;
    topbar.dataset.shellDd = '1';
    claimed.dropdowns = true;

    let scrim = document.querySelector('.nav-scrim');
    if (!scrim) {
      scrim = document.createElement('div');
      scrim.className = 'nav-scrim';
      topbar.before(scrim);
    }

    let openDd = null;
    let t = null;
    let carry = null;

    const indexPanel = dd => {
      dd.querySelectorAll('.nav-panel a').forEach((a, i) => a.style.setProperty('--i', i));
    };
    const setCarry = a => {
      if (carry && carry !== a) carry.classList.remove('is-carry');
      carry = a;
      if (a) a.classList.add('is-carry');
    };
    const set = (dd, open) => {
      if (open) setCarry(null);
      dds.forEach(d => {
        const on = open && d === dd;
        if (on) indexPanel(d);
        d.classList.toggle('is-open', on);
        const toggle = d.querySelector('.nav-dd-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      openDd = open ? dd : null;
      document.documentElement.classList.toggle('is-nav-open', !!openDd || !!carry);
    };
    const closeAll = () => {
      clearTimeout(t);
      setCarry(null);
      set(null, false);
    };
    const later = (dd, open, ms) => {
      clearTimeout(t);
      t = setTimeout(() => set(dd, open), ms);
    };

    document.querySelectorAll('.topbar nav > a[data-nav]').forEach(a => {
      a.addEventListener('mouseenter', () => {
        if (!openDd && !carry) return;
        clearTimeout(t);
        setCarry(a);
        set(null, false);
      });
      a.addEventListener('mouseleave', () => {
        if (carry === a) {
          clearTimeout(t);
          t = setTimeout(closeAll, 220);
        }
      });
    });

    dds.forEach(dd => {
      const btn = dd.querySelector('.nav-dd-toggle');
      const panel = dd.querySelector('.nav-panel');
      indexPanel(dd);
      dd.addEventListener('mouseenter', () => later(dd, true, (openDd || carry) ? 0 : 140));
      dd.addEventListener('mouseleave', () => later(dd, false, 220));
      if (btn) {
        btn.addEventListener('click', e => {
          e.preventDefault();
          clearTimeout(t);
          set(dd, openDd !== dd);
        });
      }
      if (panel) {
        panel.addEventListener('click', e => {
          if (e.target.closest('a')) closeAll();
        });
      }
    });

    scrim.addEventListener('click', closeAll);
    document.querySelectorAll('.topbar nav [data-nav]').forEach(a => {
      a.addEventListener('click', e => {
        const href = a.getAttribute('href') || '';
        if (!href.startsWith('#')) return;
        const here = ((location.hash || '').replace(/^#\/?/, '') || 'home') === a.dataset.nav;
        if (!here) return;
        e.preventDefault();
        closeAll();
        const top = window.PTB && window.PTB.pageTop ? window.PTB.pageTop() : 0;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
    document.addEventListener('click', e => {
      if (openDd && !openDd.contains(e.target)) closeAll();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && openDd) {
        const btn = openDd.querySelector('.nav-dd-toggle');
        closeAll();
        if (btn) btn.focus();
      }
    });
    window.addEventListener('hashchange', closeAll);
  }

  function initMobileMenu() {
    if (claimed.mobileMenu) return;
    const root = document.documentElement;
    const btn = document.querySelector('.nav-toggle');
    const menu = document.getElementById('mobile-menu');
    if (!btn || !menu || btn.dataset.shellMenu === '1') return;
    btn.dataset.shellMenu = '1';

    const set = open => {
      root.classList.toggle('is-menu-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
      document.body.style.overflow = open ? 'hidden' : '';
    };

    btn.addEventListener('click', () => set(!root.classList.contains('is-menu-open')));
    menu.addEventListener('click', () => set(false));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && root.classList.contains('is-menu-open')) {
        set(false);
        btn.focus();
      }
    });
    window.addEventListener('hashchange', () => set(false));
    window.matchMedia('(min-width: 834px)').addEventListener('change', m => {
      if (m.matches) set(false);
    });
  }

  function bindControls({ htsCtrl = null, onLesaChange = null } = {}) {
    if (boundControls) return boundControls;
    claimed.controls = true;
    let lesaOn = false;
    clearLesaKeys();

    const navOrbBtns = [...document.querySelectorAll('.nav-orb')];
    const toggles = [...document.querySelectorAll('.lesa-slot')].map(slot => {
      const existing = slot.querySelector('.hts-toggle');
      if (existing) return existing;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hts-toggle';
      b.innerHTML = '<span class="hts-dot" aria-hidden="true"></span><span class="hts-label"></span>';
      slot.appendChild(b);
      return b;
    });

    const paint = () => {
      document.documentElement.classList.toggle('has-lesa-bucky', lesaOn);
      toggles.forEach(b => {
        b.setAttribute('aria-pressed', String(lesaOn));
        const label = b.querySelector('.hts-label');
        if (label) label.textContent = 'Lēsa & Bucky ' + (lesaOn ? 'on' : 'off');
      });
      navOrbBtns.forEach(b => {
        b.setAttribute('aria-pressed', String(lesaOn));
        b.setAttribute('aria-label', (lesaOn ? 'Hide ' : 'Show ') + 'Lēsa & Bucky');
      });
    };

    const setLesa = (next, { restoreHts = false } = {}) => {
      lesaOn = !!next;
      if (lesaOn) {
        if (htsCtrl && htsCtrl.isOn()) htsCtrl.setOn(false);
        const pop = document.querySelector('.hts-pop.is-shown');
        if (pop) pop.classList.remove('is-shown');
      } else if (restoreHts && !isHtsUserOff() && htsCtrl && !htsCtrl.isOn()) {
        htsCtrl.setOn(true);
      }
      paint();
      if (onLesaChange) onLesaChange(lesaOn);
    };

    if (!isHtsUserOff() && htsCtrl && !htsCtrl.isOn()) htsCtrl.setOn(true);
    toggles.forEach(b => b.addEventListener('click', () => setLesa(!lesaOn, { restoreHts: false })));
    navOrbBtns.forEach(b => b.addEventListener('click', () => setLesa(!lesaOn, { restoreHts: true })));
    document.querySelectorAll('.hts-slot .hts-toggle').forEach(b => b.addEventListener('click', () => {
      if (!htsCtrl) return;
      const on = htsCtrl.isOn();
      setHtsUserOff(!on);
      if (on && lesaOn) setLesa(false);
    }));

    paint();
    boundControls = { isLesaOn: () => lesaOn, setLesa, paint };
    return boundControls;
  }

  function resolveStandaloneNode(node) {
    if (!node || !node.closest) return null;
    if (node.closest('header.topbar, .mobile-menu')) return null;
    const base = location.origin + location.pathname;
    if (node.closest('footer.site')) {
      return { page: '', id: '', label: document.title || 'Parker Todd Brooks', url: base };
    }
    const target = node.closest('article[id], section[id], [data-section][id], main [id]');
    const id = target ? target.id : '';
    const heading = (target && target.querySelector('h1, h2, h3')) || document.querySelector('main h1, h1');
    const label = (heading ? heading.textContent : document.title || 'Parker Todd Brooks').replace(/\s+/g, ' ').trim();
    return { page: '', id, label, url: id ? base + '#' + id : base };
  }

  function initStandaloneControls() {
    if (claimed.controls || boundControls) return;
    if (!document.querySelector('.nav-orb, .hts-slot, .lesa-slot')) return;
    clearLesaKeys();
    const pageLesaKey = 'lesa-bucky:page:' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    const clearPageKey = () => {
      try { localStorage.removeItem(pageLesaKey); } catch (_) {}
    };

    const htsCtrl = window.HighlightToShare ? window.HighlightToShare.install({
      mark: PTB_HTS_MARK,
      toggleMount: [...document.querySelectorAll('.hts-slot')],
      resolve: resolveStandaloneNode,
      url: t => t.url || (location.origin + location.pathname + (t.id ? '#' + t.id : '')),
    }) : null;

    const lesaCtrl = window.LesaWebKit ? window.LesaWebKit.install({
      storageKey: pageLesaKey,
      defaultOn: false,
      autoRevealOnScroll: false,
      toggleMount: [],
      toggleLabel: 'Lēsa & Bucky',
      voiceName: 'Lēsa',
      resolve: resolveStandaloneNode,
      getGuideLines: () => STANDALONE_GUIDE_LINES,
      onNavigate: href => { location.href = href; },
    }) : null;

    window.addEventListener('pagehide', e => {
      if (!e || !e.persisted) clearPageKey();
    });
    window.addEventListener('pageshow', () => {
      if (!lesaCtrl) return;
      if (boundControls && boundControls.isLesaOn()) {
        lesaCtrl.setOn(true);
        lesaCtrl.wake();
      } else {
        clearPageKey();
      }
    });

    bindControls({
      htsCtrl,
      onLesaChange(on) {
        if (!lesaCtrl) return;
        if (on) {
          lesaCtrl.setOn(true);
          lesaCtrl.wake();
        } else {
          lesaCtrl.hideBubble();
          lesaCtrl.close();
          lesaCtrl.setOn(false);
          clearPageKey();
        }
      },
    });
  }

  function autoInit() {
    initTopbarHeight();
    initDropdowns();
    initMobileMenu();
    initStandaloneControls();
  }

  window.SiteShell = {
    PTB_HTS_MARK,
    claim,
    initTopbarHeight,
    initDropdowns,
    initMobileMenu,
    bindControls,
    initStandaloneControls,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit, { once: true });
  } else {
    autoInit();
  }
})();
