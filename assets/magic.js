// Motion for the homepage: things appear as you scroll, and the cursor leaves a tiny silver twinkle now and then.
// Nothing here runs for visitors who ask their device for less motion. "Pause animation" stops everything.
{
  const root = document.documentElement;

  if (root.classList.contains('anim')) {
    const seen = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in'); seen.unobserve(entry.target);
    }), { rootMargin: '0px 0px -9% 0px' });
    document.querySelectorAll('.entry, .spec, .memo, .school, .kit li').forEach(el => {
      el.style.setProperty('--d', Math.min(5, [...el.parentElement.children].indexOf(el))); el.classList.add('see'); seen.observe(el);
    });

    // Titles stand still. Only their ASCII flourishes grow, from the word outwards (trim.css), once they are clear of the icon bar.
    const plot = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('drawn'); plot.unobserve(entry.target); } }), { rootMargin: '0px 0px -150px 0px' });
    document.querySelectorAll('.picked, .board h2, .letters .tw-paper h2, .so h3, .sheet-in').forEach(el => { el.classList.add('plot'); plot.observe(el); });

    const front = document.querySelector('.magic'), f = front.getContext('2d');
    const rand = (lo, hi) => lo + Math.random() * (hi - lo), pick = list => list[Math.random() * list.length | 0];
    let W, H, last = 0, frame = 0, paused = false, lastScroll = scrollY;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; front.width = W * d; front.height = H * d; f.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
    // The twinkles: one small silver star for about every hand's width the mouse travels, never more than eight at once.
    const sparks = [], STEP = 85, MOST = 8; let from = null, way = 0;
    const ON_DARK = ['#ffffff', '#e4e7ee'], ON_LIGHT = ['#8f96a3', '#a3a9b5', '#7f8695'];
    const inks = target => target.closest?.('.garden, .right, .left, .page, .board, .foot, .dock, .top.on') ? ON_LIGHT : ON_DARK;
    const sparkle = (x, y, ink, n = 1, push = 10) => { while (n-- && sparks.length < MOST) { const a = rand(0, 6.3), v = rand(.3, 1) * push; sparks.push({ x: x + rand(-7, 7), y: y + rand(-7, 7), vx: Math.cos(a) * v, vy: Math.sin(a) * v + 7, life: 1, s: rand(3, 5), c: pick(ink) }); } };
    // none over the pond, from the top of the page down past the notebook, nor over the bars while the pond is behind them
    const pond = document.querySelector('#about'), wet = e => e.clientY < pond.getBoundingClientRect().bottom;
    addEventListener('pointermove', e => {
      if (paused || wet(e) || e.pointerType !== 'mouse') { from = null; return; }
      if (from) way += Math.hypot(e.clientX - from[0], e.clientY - from[1]);
      from = [e.clientX, e.clientY]; if (way >= STEP) { way = 0; sparkle(e.clientX, e.clientY, inks(e.target)); }
    }, { passive: true });
    addEventListener('pointerdown', e => { if (!paused && !wet(e)) sparkle(e.clientX, e.clientY, inks(e.target), 3, 34); });
    const star = (x, y, k) => { f.beginPath(); f.moveTo(x, y - k); f.quadraticCurveTo(x, y, x + k, y); f.quadraticCurveTo(x, y, x, y + k); f.quadraticCurveTo(x, y, x - k, y); f.quadraticCurveTo(x, y, x, y - k); f.fill(); };

    const tick = now => {
      frame = requestAnimationFrame(tick);
      const t = now / 1000, dt = Math.min(.05, t - last); last = t;
      const moved = scrollY - lastScroll; lastScroll = scrollY;
      f.clearRect(0, 0, W, H);
      for (let i = sparks.length; i--;) {
        const s = sparks[i]; s.life -= dt * 1.4; if (s.life <= 0) { sparks.splice(i, 1); continue; }
        s.x += s.vx * dt; s.y += s.vy * dt - moved; f.globalAlpha = Math.sin(s.life * Math.PI); f.fillStyle = s.c; star(s.x, s.y, s.s * (.7 + Math.sin(s.life * Math.PI) * .9));
      }
      f.globalAlpha = 1;
    };
    const run = () => { cancelAnimationFrame(frame); if (!paused && !document.hidden) { last = performance.now() / 1000; frame = requestAnimationFrame(tick); } };
    document.addEventListener('visibilitychange', run);
    const hush = document.querySelector('.hush'); hush.hidden = false;
    hush.addEventListener('click', () => {
      paused = !paused; root.classList.toggle('quiet', paused); hush.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation'); hush.querySelector('span').textContent = paused ? 'Play animation' : 'Pause animation';
      if (paused) { sparks.length = 0; f.clearRect(0, 0, W, H); } run();
    });
    run();
  }
}
