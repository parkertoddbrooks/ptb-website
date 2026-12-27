// Gentle Waves — interweaving flow-lines field, adapted to vanilla JS
// from the React component the user pasted. Runs ~50% slower so it reads
// as ambient breath rather than active motion.

(function () {
  function init() {
    if (document.getElementById('ptb-waves')) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'ptb-waves';
    canvas.setAttribute('aria-hidden', 'true');
    // Style: sits below content, above body background
    const style = document.createElement('style');
    style.textContent = `
      #ptb-waves {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 0;
        display: block;
      }
      body { background: #ffffff !important; }
      .shell { position: relative; z-index: 1; }
      /* Make sure nav + footer fully obscure the canvas behind them */
      .topbar { background: rgba(255, 255, 255, 0.92) !important; }
      footer.site { background: rgba(255, 255, 255, 0.96); position: relative; z-index: 1; }
      /* And the reading-column block on home keeps its content over the canvas */
      .home-hero, .ed-body, .ed-credits, .index-wrap, .profile-wrap, .works-wrap { position: relative; z-index: 1; }
      @media (prefers-reduced-motion: reduce) {
        #ptb-waves { display: none; }
      }
    `;
    document.head.appendChild(style);
    document.body.insertBefore(canvas, document.body.firstChild);

    // Only run on the home page. Toggle visibility on hashchange so the
    // canvas stops painting CPU when the user is on Works / Writing / etc.
    // Show the waves only while Home is the page on screen. This follows the
    // page itself, not the address: snap-scroll changes pages without a
    // hashchange, and some embeds don't update the address at all.
    function homeIsActive() {
      const home = document.querySelector('[data-page="home"]');
      return home ? home.classList.contains('is-active') : true;
    }
    function updateVisibility() {
      canvas.style.display = homeIsActive() ? 'block' : 'none';
    }
    window.addEventListener('hashchange', updateVisibility);
    updateVisibility();

    const ctx = canvas.getContext('2d');
    let dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
    let width = 0, height = 0;
    function resize() {
      dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width  = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    // ~50% slower than the original 0.005
    const TIME_STEP = 0.0025;
    let time = 0;

    // Scroll-driven ripple: maps current scrollY into a phase offset that
    // shifts the wave equations, so the field 'ripples' when the page moves.
    let scrollY = 0;
    window.addEventListener('scroll', () => {
      scrollY = window.scrollY || window.pageYOffset || 0;
    }, { passive: true });
    // SCROLL_PHASE_GAIN: how strongly scroll position shifts the wave phase.
    // 0.0015 = a subtle ripple; 0.005 = pronounced surfing motion.
    const SCROLL_PHASE_GAIN = 0.0018;

    function frame() {
      // Skip work when hidden (e.g. user navigated away from home)
      updateVisibility();
      if (canvas.style.display === 'none') {
        requestAnimationFrame(frame);
        return;
      }
      // Background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      time += TIME_STEP;
      const sPhase = scrollY * SCROLL_PHASE_GAIN;

      // 1) Faint grid — the underlying structure
      ctx.strokeStyle = 'rgba(80, 80, 80, 0.0062)';
      ctx.lineWidth = 0.3;
      for (let y = 0; y < height; y += 40) {
        const offsetY = 5 * Math.sin(time + y * 0.01 + sPhase);
        ctx.beginPath();
        ctx.moveTo(0, y + offsetY);
        ctx.lineTo(width, y + offsetY);
        ctx.stroke();
      }
      for (let x = 0; x < width; x += 40) {
        const offsetX = 5 * Math.sin(time + x * 0.01 + sPhase);
        ctx.beginPath();
        ctx.moveTo(x + offsetX, 0);
        ctx.lineTo(x + offsetX, height);
        ctx.stroke();
      }

      // 2) Long horizontal flowing lines
      const numH = 30;
      for (let i = 0; i < numH; i++) {
        const yPos = (i / numH) * height;
        const amplitude = 40 + 20 * Math.sin(time * 0.2 + i * 0.1);
        const frequency = 0.008 + 0.004 * Math.sin(time * 0.1 + i * 0.05);
        const speed = time * (0.5 + 0.3 * Math.sin(i * 0.1)) + sPhase;
        const thickness = 0.8 + 0.6 * Math.sin(time + i * 0.2);
        const opacity = 0.0248 + 0.0165 * Math.abs(Math.sin(time * 0.3 + i * 0.15));
        ctx.beginPath();
        ctx.lineWidth = thickness;
        ctx.strokeStyle = `rgba(60, 60, 60, ${opacity})`;
        for (let x = 0; x < width; x += 2) {
          const y = yPos + amplitude * Math.sin(x * frequency + speed);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // 3) Diagonal flowing lines
      const numD = 35;
      for (let i = 0; i < numD; i++) {
        const offset = (i / numD) * width * 2 - width * 0.5;
        const amplitude = 30 + 20 * Math.cos(time * 0.25 + i * 0.1);
        const phase = time * (0.3 + 0.2 * Math.sin(i * 0.1)) + sPhase;
        const thickness = 0.7 + 0.5 * Math.sin(time + i * 0.25);
        const opacity = 0.0206 + 0.0144 * Math.abs(Math.sin(time * 0.2 + i * 0.1));
        ctx.beginPath();
        ctx.lineWidth = thickness;
        ctx.strokeStyle = `rgba(50, 50, 50, ${opacity})`;
        const steps = 100;
        for (let j = 0; j <= steps; j++) {
          const progress = j / steps;
          const x = offset + progress * width;
          const y = progress * height + amplitude * Math.sin(progress * 8 + phase);
          if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // 4) Long vertical flowing lines
      const numV = 25;
      for (let i = 0; i < numV; i++) {
        const xPos = (i / numV) * width;
        const amplitude = 35 + 15 * Math.sin(time * 0.15 + i * 0.12);
        const frequency = 0.009 + 0.004 * Math.cos(time * 0.12 + i * 0.07);
        const speed = time * (0.4 + 0.25 * Math.cos(i * 0.15)) + sPhase;
        const thickness = 0.6 + 0.4 * Math.sin(time + i * 0.3);
        const opacity = 0.0186 + 0.0124 * Math.abs(Math.sin(time * 0.25 + i * 0.18));
        ctx.beginPath();
        ctx.lineWidth = thickness;
        ctx.strokeStyle = `rgba(70, 70, 70, ${opacity})`;
        for (let y = 0; y < height; y += 2) {
          const x = xPos + amplitude * Math.sin(y * frequency + speed);
          if (y === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
