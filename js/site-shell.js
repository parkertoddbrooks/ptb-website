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
  let orbCtrl = null;
  let closeDropdowns = null;

  function createNavOrbController() {
    let geom = null;
    const states = new Map();
    const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const reduced = () => !!(mq && mq.matches);
    const getGeom = () => {
      if (geom) return geom;
      const phi = (1 + Math.sqrt(5)) / 2;
      const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
      const V0 = [[-1,phi,0],[1,phi,0],[-1,-phi,0],[1,-phi,0],[0,-1,phi],[0,1,phi],[0,-1,-phi],[0,1,-phi],[phi,0,-1],[phi,0,1],[-phi,0,-1],[-phi,0,1]].map(norm);
      const F0 = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
      const Vflat = V0.map(v => v.slice()), Vsph = V0.map(v => v.slice());
      const midCache = new Map();
      const mid = (a, b) => {
        const k = a < b ? a + ',' + b : b + ',' + a;
        if (midCache.has(k)) return midCache.get(k);
        const i = Vflat.length;
        const f = [(V0[a][0] + V0[b][0]) / 2, (V0[a][1] + V0[b][1]) / 2, (V0[a][2] + V0[b][2]) / 2];
        Vflat.push(f); Vsph.push(norm(f)); midCache.set(k, i);
        return i;
      };
      const F80 = [];
      for (const [a, b, c] of F0) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); F80.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
      const pal = [[88,162,255],[155,140,255],[248,154,218],[255,214,132],[120,218,255]];
      const sample = t => {
        const u = ((t % 1) + 1) % 1 * pal.length, i = Math.floor(u), f = u - i;
        const a = pal[i % pal.length], b = pal[(i + 1) % pal.length];
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
      };
      geom = { Vflat, Vsph, F0, F80, sample };
      return geom;
    };
    const syncSize = st => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const cssSize = Math.round(st.cv.getBoundingClientRect().width) || 18;
      const px = Math.round(cssSize * dpr);
      if (st.cv.width !== px || st.cv.height !== px || st.dpr !== dpr) {
        st.cv.width = px;
        st.cv.height = px;
        st.dpr = dpr;
        return true;
      }
      return false;
    };
    const ensureState = btn => {
      let st = states.get(btn);
      if (st) return st;
      let cv = btn.querySelector('.nav-orb-cv');
      if (!cv) {
        cv = document.createElement('canvas');
        cv.className = 'nav-orb-cv';
        cv.setAttribute('aria-hidden', 'true');
        btn.appendChild(cv);
      }
      const ctx = cv.getContext('2d');
      if (!ctx) return null;
      st = { btn, mode: 'off', ax: 0.42, ay: 0, vx: 0, vy: 0.36, morph: 0, push: 0, raf: 0, last: 0, start: 0, drainAt: 0, settleAt: 0, paneFade: 1, faces: 0, cv, ctx, dpr: 0 };
      syncSize(st);
      states.set(btn, st);
      return st;
    };
    const render = (st, now) => {
      const { Vflat, Vsph, F0, F80, sample } = getGeom();
      const { ctx, cv, dpr, ax, ay, morph, push } = st;
      const S = cv.width, cx = S / 2, cy = S / 2, R = (S * 0.46) * (1 - push * 0.14);
      const t = now * 0.001;
      const breath = 0.5 + 0.5 * Math.sin(t * 1.15);
      const cy1 = Math.cos(ay), sy1 = Math.sin(ay), cx1 = Math.cos(ax), sx1 = Math.sin(ax);
      const use80 = morph > 0.04, faces = use80 ? F80 : F0, vLen = use80 ? Vflat.length : 12;
      if (st.faces !== faces.length) {
        st.faces = faces.length;
        st.btn.dataset.orbFaces = String(faces.length);
      }
      const P = new Array(vLen);
      for (let i = 0; i < vLen; i++) {
        const vf = Vflat[i], vs = Vsph[i];
        const x = vf[0] + (vs[0] - vf[0]) * morph;
        const y = vf[1] + (vs[1] - vf[1]) * morph;
        const z = vf[2] + (vs[2] - vf[2]) * morph;
        const x1 = x * cy1 + z * sy1, z1 = -x * sy1 + z * cy1;
        const y2 = y * cx1 - z1 * sx1, z2 = y * sx1 + z1 * cx1;
        P[i] = [x1, y2, z2];
      }
      ctx.clearRect(0, 0, S, S);
      const tris = [];
      for (let fi = 0; fi < faces.length; fi++) {
        const [a, b, c] = faces[fi], pa = P[a], pb = P[b], pc = P[c];
        const ux = pb[0] - pa[0], uy = pb[1] - pa[1], uz = pb[2] - pa[2];
        const vx1 = pc[0] - pa[0], vy1 = pc[1] - pa[1], vz1 = pc[2] - pa[2];
        const nx = uy * vz1 - uz * vy1, ny = uz * vx1 - ux * vz1, nz = ux * vy1 - uy * vx1;
        const nl = Math.hypot(nx, ny, nz) || 1;
        tris.push({ pa, pb, pc, z: (pa[2] + pb[2] + pc[2]) / 3, nx: nx / nl, ny: ny / nl, nz: nz / nl, fi });
      }
      tris.sort((a, b) => a.z - b.z);
      const paneFade = st.paneFade == null ? 1 : st.paneFade;
      for (const tr of tris) {
        const { pa, pb, pc, nx, ny, nz, fi } = tr;
        const front = nz > 0;
        if (!front && breath > 0.96 && paneFade > 0.98) continue;
        const anx = front ? nx : -nx, any = front ? ny : -ny, anz = Math.abs(nz);
        const light = Math.max(0, anx * -0.45 + any * -0.55 + anz * 0.7);
        const spec = front ? Math.pow(Math.max(0, nx * -0.3 + ny * -0.45 + nz * 0.84), 12 + breath * 2) : 0;
        const glint = front ? Math.pow(Math.max(0, Math.sin(t * 2.1 + fi * 1.37)), 16 + breath * 2) * nz * (0.75 - breath * 0.1) : 0;
        const hueT = (1 - anz) * 0.55 + anx * 0.18 + any * 0.15 + t * 0.08 + morph * 0.12 + (front ? 0 : 0.35);
        let [r, g, b] = sample(hueT);
        const shade = front ? ((0.62 - breath * 0.1) + light * (0.42 + breath * 0.06)) : (0.55 + light * 0.3);
        const add = (spec * (195 - breath * 20)) + (glint * (210 - breath * 20));
        r = Math.min(255, Math.round(r * shade + add));
        g = Math.min(255, Math.round(g * shade + add));
        b = Math.min(255, Math.round(b * shade + add));
        const crystalA = Math.min(0.88, 0.42 + (1 - nz) * 0.24 + spec * 0.38 + glint * 0.32);
        const alpha = front ? (crystalA + (1 - crystalA) * breath) : (0.18 * (1 - breath));
        ctx.beginPath();
        ctx.moveTo(cx + pa[0] * R, cy + pa[1] * R);
        ctx.lineTo(cx + pb[0] * R, cy + pb[1] * R);
        ctx.lineTo(cx + pc[0] * R, cy + pc[1] * R);
        ctx.closePath();
        const fillA = alpha * paneFade;
        if (fillA > 0.005) {
          ctx.fillStyle = `rgba(${r},${g},${b},${fillA.toFixed(2)})`;
          ctx.fill();
        }
        const edgeA = front ? Math.min(0.95, (0.36 - breath * 0.16) + spec * 0.5 + glint * 0.55) : (0.16 * (1 - breath));
        const wireA = front ? 0.36 : 0.16;
        const strokeA = wireA + (edgeA - wireA) * paneFade;
        const ink = Math.round(24 + (255 - 24) * paneFade);
        ctx.strokeStyle = `rgba(${ink},${ink},${ink},${strokeA.toFixed(2)})`;
        ctx.lineWidth = (use80 ? 0.5 : (0.65 + 0.35 * (1 - paneFade))) * dpr;
        ctx.stroke();
      }
    };
    const finishOff = (btn, st) => {
      if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
      st.mode = 'off';
      st.drainAt = 0;
      st.settleAt = 0;
      st.paneFade = 1;
      st.faces = 0;
      delete btn.dataset.orbFaces;
      st.ctx.clearRect(0, 0, st.cv.width, st.cv.height);
      const svg = btn.querySelector('.lucide');
      btn.style.transition = 'none';
      if (svg) svg.style.transition = 'none';
      btn.classList.remove('is-orb', 'is-turning-off', 'is-draining', 'is-settling');
      void btn.offsetWidth;
      btn.style.transition = '';
      if (svg) svg.style.transition = '';
    };
    const tick = (btn, st, now) => {
      st.raf = 0;
      if (document.hidden) return;
      if (reduced()) {
        if (st.mode === 'off-spin') { finishOff(btn, st); return; }
        if (st.mode === 'on') {
          st.vx = 0; st.vy = 0; st.morph = 0; st.push = 0; st.paneFade = 1;
          render(st, now);
        }
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - st.last) * 0.001));
      st.last = now;
      if (st.mode === 'on') {
        const targetVy = 0.36;
        const targetVx = 0.08 * Math.cos(now * 0.0003);
        st.vx += (targetVx - st.vx) * Math.min(1, dt * 1.6);
        st.vy += (targetVy - st.vy) * Math.min(1, dt * 1.45);
        st.push *= Math.exp(-dt * 9.5);
        st.ax += st.vx * dt;
        st.ay += st.vy * dt;
        const speed = Math.hypot(st.vx, st.vy - 0.36);
        const wantMorph = Math.max(0, Math.min(1, (speed - 0.45) / 2.2));
        st.morph += (wantMorph - st.morph) * Math.min(1, dt * (wantMorph > st.morph ? 9.0 : 3.2));
        render(st, now);
        st.raf = requestAnimationFrame(n => tick(btn, st, n));
      } else if (st.mode === 'off-spin') {
        st.vx *= Math.exp(-dt * 1.55);
        st.vy *= Math.exp(-dt * 1.45);
        st.push *= Math.exp(-dt * 9.5);
        st.ax += st.vx * dt;
        st.ay += st.vy * dt;
        const speed = Math.hypot(st.vx, st.vy);
        const wantMorph = Math.max(0, Math.min(1, (speed - 2.2) / 5.5));
        st.morph += (wantMorph - st.morph) * (1 - Math.exp(-dt * 5.2));
        if (st.morph <= 0.04) st.morph = 0;
        if (!st.drainAt && ((speed < 1.15 && st.morph <= 0.04) || now - st.start >= 1750)) {
          st.morph = 0;
          st.drainAt = now;
          btn.classList.add('is-draining');
        }
        if (st.drainAt) {
          const p = Math.min(1, (now - st.drainAt) / 550);
          st.paneFade = 1 - p * p * (3 - 2 * p);
          if (!st.settleAt && p >= 1) {
            st.paneFade = 0;
            st.settleAt = now;
            btn.classList.add('is-settling');
          }
        }
        render(st, now);
        if (st.settleAt && now - st.settleAt >= 520) {
          finishOff(btn, st);
          return;
        }
        st.raf = requestAnimationFrame(n => tick(btn, st, n));
      }
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      states.forEach((st, btn) => {
        if (st.mode === 'off-spin') finishOff(btn, st);
        else if (st.mode === 'on' && !st.raf && !reduced()) {
          st.last = performance.now();
          st.raf = requestAnimationFrame(n => tick(btn, st, n));
        }
      });
    });
    const onReducedChange = () => {
      const isReduced = reduced();
      states.forEach((st, btn) => {
        if (isReduced) {
          if (st.mode === 'off-spin') {
            finishOff(btn, st);
          } else if (st.mode === 'on') {
            if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
            st.vx = 0;
            st.vy = 0;
            st.morph = 0;
            st.push = 0;
            st.paneFade = 1;
            render(st, performance.now());
          }
        } else if (st.mode === 'on' && !st.raf && !document.hidden) {
          st.vx = 0;
          st.vy = 0.36;
          st.last = performance.now();
          st.raf = requestAnimationFrame(n => tick(btn, st, n));
        }
      });
    };
    if (mq) {
      if (mq.addEventListener) mq.addEventListener('change', onReducedChange);
      else if (mq.addListener) mq.addListener(onReducedChange);
    }
    window.addEventListener('resize', () => {
      states.forEach(st => {
        if (st.mode === 'off') return;
        if (syncSize(st) && st.mode === 'on' && !st.raf) render(st, performance.now());
      });
    }, { passive: true });
    return {
      turnOn(btn) {
        const st = ensureState(btn);
        if (!st) return;
        syncSize(st);
        st.mode = 'on';
        st.drainAt = 0;
        st.settleAt = 0;
        st.paneFade = 1;
        btn.classList.remove('is-turning-off', 'is-draining', 'is-settling');
        btn.classList.add('is-orb');
        if (reduced()) {
          if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
          st.morph = 0;
          st.push = 0;
          render(st, performance.now());
          return;
        }
        st.vx = 3.2;
        st.vy = 11.8;
        st.morph = 1;
        st.push = 0.65;
        st.last = performance.now();
        if (!st.raf) st.raf = requestAnimationFrame(n => tick(btn, st, n));
      },
      turnOff(btn) {
        const st = states.get(btn);
        if (!st || !btn.classList.contains('is-orb')) return;
        syncSize(st);
        if (reduced()) { finishOff(btn, st); return; }
        st.mode = 'off-spin';
        st.start = performance.now();
        st.last = st.start;
        st.drainAt = 0;
        st.settleAt = 0;
        st.paneFade = 1;
        st.vx = -2.8;
        st.vy = -10.8;
        st.morph = 1;
        st.push = 0.55;
        btn.classList.remove('is-draining', 'is-settling');
        btn.classList.add('is-turning-off');
        if (!st.raf) st.raf = requestAnimationFrame(n => tick(btn, st, n));
      },
    };
  }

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
    closeDropdowns = closeAll;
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
    initSamePageScroll();
    initMobileMenuScrollReset();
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
      if (open) menu.scrollTop = 0;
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
      if (!orbCtrl) orbCtrl = createNavOrbController();
      if (lesaOn) {
        if (htsCtrl && htsCtrl.isOn()) htsCtrl.setOn(false);
        const pop = document.querySelector('.hts-pop.is-shown');
        if (pop) pop.classList.remove('is-shown');
        navOrbBtns.forEach(b => orbCtrl.turnOn(b));
      } else {
        if (restoreHts && !isHtsUserOff() && htsCtrl && !htsCtrl.isOn()) {
          htsCtrl.setOn(true);
        }
        navOrbBtns.forEach(b => orbCtrl.turnOff(b));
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

  function initSamePageScroll() {
    const root = document.documentElement;
    if (root.dataset.shellSamePage === '1') return;
    root.dataset.shellSamePage = '1';
    document.addEventListener('click', e => {
      const a = e.target.closest('.topbar .wordmark, .topbar nav [data-nav], .mobile-menu .mm-link[data-nav], footer.site a[href^="#"]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      const m = href.match(/^#([a-z0-9-]+)$/i);
      if (!m) return;
      const active = document.querySelector('[data-page].is-active')?.dataset.page
        || ((location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home');
      if (active !== m[1]) return;
      e.preventDefault();
      if (closeDropdowns) closeDropdowns();
      if (window.PTB && window.PTB.holdSnap) window.PTB.holdSnap(1500);
      const top = window.PTB && window.PTB.pageTop ? window.PTB.pageTop() : 0;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  }

  function initMobileMenuScrollReset() {
    const root = document.documentElement;
    if (root.dataset.shellMenuReset === '1' || typeof MutationObserver !== 'function') return;
    root.dataset.shellMenuReset = '1';
    let wasOpen = root.classList.contains('is-menu-open');
    new MutationObserver(() => {
      const open = root.classList.contains('is-menu-open');
      if (open && !wasOpen) {
        const menu = document.getElementById('mobile-menu');
        if (menu) menu.scrollTop = 0;
      }
      wasOpen = open;
    }).observe(root, { attributes: true, attributeFilter: ['class'] });
  }

  function autoInit() {
    initTopbarHeight();
    initDropdowns();
    initSamePageScroll();
    initMobileMenuScrollReset();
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
