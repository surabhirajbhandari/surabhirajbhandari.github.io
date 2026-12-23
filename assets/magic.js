// Motion for the homepage: things appear as you scroll, and the cursor leaves a trail of glitter.
// Nothing here runs for visitors who ask their device for less motion. "Pause animation" stops everything.
{
  const root = document.documentElement, footer = document.querySelector('.foot'), knock = footer.querySelector('.knock');
  const toggleNight = () => {
    const night = footer.classList.toggle('dusk');
    knock.setAttribute('aria-pressed', night); knock.textContent = night ? 'Say goodnight' : 'Knock on the door';
  };
  knock.addEventListener('click', toggleNight); footer.querySelector('.house').addEventListener('click', toggleNight);

  if (root.classList.contains('anim')) {
    const seen = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in'); seen.unobserve(entry.target);
    }), { rootMargin: '0px 0px -9% 0px' });
    document.querySelectorAll('.garden h2, .page h2, .plain h2, .foot h2, .entry, .spec, .memo, .job, .school, .kit').forEach(el => {
      el.style.setProperty('--d', Math.min(5, [...el.parentElement.children].indexOf(el))); el.classList.add('see'); seen.observe(el);
    });

    const front = document.querySelector('.magic'), f = front.getContext('2d');
    const small = innerWidth < 760, rand = (lo, hi) => lo + Math.random() * (hi - lo), pick = list => list[Math.random() * list.length | 0];
    let W, H, last = 0, frame = 0, paused = false, lastScroll = scrollY;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; front.width = W * d; front.height = H * d; f.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
    // The glitter: a dense ribbon of fine dust behind the cursor, with a few larger stars in it.
    const sparks = [], dust = []; let from = null, tip = null, tipTime = -9;
    const DARK = ['#ffffff', '#ffffff', '#fff6c9', '#ffd9ea'], LIGHT = ['#d6336c', '#e2679a', '#c98a10', '#a5173f', '#e8a417'];
    const inks = target => target.closest?.('.garden, .right, .left, .page, .plain, .foot:not(.dusk), .dock') ? LIGHT : DARK;
    const bell = () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
    const sparkle = (x, y, ink, n = 1, push = 22) => { while (n-- && sparks.length < 120) { const a = rand(0, 6.3), v = rand(.2, 1) * push; sparks.push({ x: x + rand(-5, 5), y: y + rand(-5, 5), vx: Math.cos(a) * v, vy: Math.sin(a) * v + 12, life: 1, s: rand(1.6, 4), c: pick(ink) }); } };
    addEventListener('pointermove', e => {
      const ink = inks(e.target), x = e.clientX, y = e.clientY, now = performance.now() / 1000;
      if (paused) return;
      if (!from || now - tipTime > .25) from = [x, y];
      const far = Math.hypot(x - from[0], y - from[1]), n = Math.min(70, Math.ceil(far * (small ? .7 : 1.5)));
      for (let i = 0; i < n && dust.length < 1800; i++) { const k = i / n, wide = 7; dust.push({ x: from[0] + (x - from[0]) * k + bell() * wide, y: from[1] + (y - from[1]) * k + bell() * wide, vx: rand(-9, 9), vy: rand(-2, 24), life: 1, fade: rand(.95, 2.2), s: rand(.7, 1.9), c: pick(ink) }); }
      if (Math.random() < far * .022) sparkle(x, y, ink);
      from = [x, y]; tipTime = now; tip = e.pointerType === 'mouse' ? { x, y, c: ink === LIGHT ? '#d6336c' : '#ffffff' } : null;
    }, { passive: true });
    addEventListener('pointerdown', e => { if (!paused) sparkle(e.clientX, e.clientY, inks(e.target), 18, 90); });
    const star = (x, y, k) => { f.beginPath(); f.moveTo(x, y - k); f.quadraticCurveTo(x, y, x + k, y); f.quadraticCurveTo(x, y, x, y + k); f.quadraticCurveTo(x, y, x - k, y); f.quadraticCurveTo(x, y, x, y - k); f.fill(); };

    const tick = now => {
      frame = requestAnimationFrame(tick);
      const t = now / 1000, dt = Math.min(.05, t - last); last = t;
      const moved = scrollY - lastScroll; lastScroll = scrollY;
      f.clearRect(0, 0, W, H);
      if (footer.classList.contains('dusk')) {
        const r = footer.getBoundingClientRect();
        for (let i = 0; i < 26; i++) { const x = W * ((i * .137 + .03 * Math.sin(t * .5 + i)) % 1), y = r.bottom - 40 - ((i * 53) % 300) - 22 * Math.sin(t * .8 + i * 1.7), on = .5 + .5 * Math.sin(t * 2 + i * 2.3); f.globalAlpha = on; f.fillStyle = '#fff3a0'; f.shadowColor = '#ffe95c'; f.shadowBlur = 14; f.beginPath(); f.arc(x, y, 2.8, 0, 7); f.fill(); }
        f.shadowBlur = 0; f.globalAlpha = 1;
      }
      for (let i = sparks.length; i--;) {
        const s = sparks[i]; s.life -= dt * 1.15; if (s.life <= 0) { sparks.splice(i, 1); continue; }
        s.x += s.vx * dt; s.y += s.vy * dt - moved; f.globalAlpha = s.life; f.fillStyle = s.c; star(s.x, s.y, s.s * (.9 + s.life * 1.3));
      }
      for (let i = dust.length; i--;) {
        const d = dust[i]; d.life -= dt * d.fade; if (d.life <= 0) { dust[i] = dust[dust.length - 1]; dust.pop(); continue; }
        d.x += d.vx * dt; d.y += d.vy * dt - moved; f.globalAlpha = Math.min(1, d.life * 1.4); f.fillStyle = d.c; f.fillRect(d.x, d.y, d.s, d.s);
      }
      // The glint at the head of the trail.
      const glint = tip ? 1 - (t - tipTime) / .3 : 0;
      if (glint > 0) { f.globalAlpha = glint; f.fillStyle = tip.c; star(tip.x, tip.y, 11 * glint + 2); }
      f.globalAlpha = 1;
    };
    const run = () => { cancelAnimationFrame(frame); if (!paused && !document.hidden) { last = performance.now() / 1000; frame = requestAnimationFrame(tick); } };
    document.addEventListener('visibilitychange', run);
    const hush = document.querySelector('.hush'); hush.hidden = false;
    hush.addEventListener('click', () => {
      paused = !paused; root.classList.toggle('quiet', paused); hush.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation'); hush.querySelector('span').textContent = paused ? 'Play animation' : 'Pause animation';
      if (paused) { sparks.length = dust.length = 0; f.clearRect(0, 0, W, H); } run();
    });
    run();
  }
}
