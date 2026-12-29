// Skills: a pink vintage TV. On its screen the logos turn slowly in level rows, like the front of a globe. Only the front shows:
// every logo in view is in full color with its name, the ones behind are hidden. A drag spins them.
// The buttons are the channels: one group stands side by side, the rest is hidden. The words come from the lists in index.html, which screen readers use.
(() => {
  const box = document.querySelector('.twl'); if (!box) return;
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => calm.matches || root.classList.contains('quiet');
  const make = (tag, cls, to, text) => { const el = document.createElement(tag); el.className = cls; if (text) el.textContent = text; to.append(el); return el; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = t => t * t * (3 - 2 * t);

  const groups = [...box.querySelectorAll('.twl-group')].map(el => ({ key: el.dataset.k, name: el.querySelector('h3').textContent, items: [...el.querySelectorAll('li')] }));
  make('div', 'twl-ears', box).setAttribute('aria-hidden', 'true');
  const tv = make('div', 'twl-tv', box), screen = make('div', 'twl-screen', tv), plate = make('div', 'twl-plate', tv);
  // moss on the TV (tv/moss-*.webp, painted by mockups/tv/grow.html)
  make('div', 'twl-feet', box);
  for (const k of ['moss-left', 'moss-right', 'moss-low-left', 'moss-low-right']) make('div', 'twl-grow twl-' + k, tv).setAttribute('aria-hidden', 'true');
  const knob = make('div', 'twl-knob', plate), round = make('div', 'twl-round', plate); const picks = make('div', 'twl-picks', plate); picks.setAttribute('role', 'group'); picks.setAttribute('aria-label', 'Show skills');
  const view = make('div', 'twl-view', screen); view.setAttribute('aria-hidden', 'true');
  // the screen shows the water of the home screen (lotus.js), a bit lighter and lying still. Dark enough for the cream names
  const lake = make('canvas', 'twl-lake', view), pond = window.pondKit;
  const pour = () => {
    const w = view.clientWidth, h = view.clientHeight, D = Math.min(2, devicePixelRatio || 1); if (!pond || !w || !h || lake.width === w * D && lake.height === h * D) return;
    lake.width = w * D; lake.height = h * D; const g = lake.getContext('2d'); g.scale(D, D);
    pond.water(g, w, h, [[0, '#407e74'], [.55, '#38756f'], [1, '#417f74']], ['#2f6b67', '#4a897b', '#4f8d7d', '#346f6a', '#458276'], pond.seeded(12));
  };
  const stars = groups.flatMap(g => g.items.map((li, i) => {
    const el = make('div', 'twl-one', view); el.append(li.querySelector('i').cloneNode()); make('span', '', el, li.textContent);
    return { el, key: g.key, i, n: g.items.length, near: 0, seen: 1 };
  }));
  const rad = Math.PI / 180, spread = a => .45 * Math.sin(a) + .449 * a;   // across: between a globe and a flat strip, so the sides don't crowd
  const angle = x => { let a = 0, b = 1.2; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (spread(m) < x) a = m; else b = m; } return a; };   // spread() backwards
  let W = 0, H = 0, big = true, R = 0, EDGE = 0, step = 0, fit = 1, sorted = 1;
  function size() {
    W = view.clientWidth; H = view.clientHeight; big = W >= 440; view.classList.toggle('twl-big', big); fit = big ? clamp(W / 560, .9, 1) : clamp(W / 290, .9, 1);
    // laptops: three rows, one each for Design, Data and engineering, and AI with Product management
    const low = W >= 370 && H < 360, rows = big || low ? [12, 12, 13] : W >= 270 ? [10, 9, 9, 9] : [8, 8, 7, 7, 7], deep = Math.min(big ? 150 : 124, (H - 16) / rows.length); fit *= clamp(deep / (big ? 108 : 98), .8, 1); step = deep;
    const half = W / 2 - 8 - (big ? 60 : 43) * fit;
    // names never touch: the narrower the screen, the fewer logos are in view
    R = Math.max(half / spread(61 * rad), (big ? 126 : 90) * fit / spread(360 / Math.max(...rows) * rad)); EDGE = angle(half / R);
    let r = 0, i = 0;
    stars.forEach(s => { s.lon = (i + (r % 2) / 2) * 360 / rows[r]; s.row = r - (rows.length - 1) / 2; if (++i === rows[r]) { i = 0; r++; } });
    // where a chosen group stands: rows in the middle, a shorter row is centered
    const wide = big || low ? 4 : 3, col = Math.min(big ? 168 : 118, (W - 14) / wide); sorted = Math.min(big ? 1.16 : 1.06, col / (big ? 122 : 92), (H - 16) / Math.ceil(12 / wide) / (big ? 96 : 84));
    stars.forEach(s => {
      const c = s.n === 6 ? 3 : wide, all = Math.ceil(s.n / c), row = Math.floor(s.i / c), inRow = row === all - 1 ? s.n - row * c : c;
      s.seat = [(s.i % c - (inRow - 1) / 2) * col, (row - (all - 1) / 2) * Math.min(big ? 128 : 108, (H - 16) / all)];
    });
  }

  const TURN = 9;                                 // degrees a second
  let yaw = 0, tilt = 0, speed = 0, chosen = 'all', time = 0, grow = 0, held = null, over = false, seen = false, raf = 0, last = 0;
  function draw() {
    const g = soft(clamp(grow, 0, 1)), sway = still() ? 0 : Math.sin(time * .7) * .16;
    for (const s of stars) {
      const a = ((s.lon + yaw) % 360 + 540) % 360 - 180, turn = a * rad, k = soft(s.near), front = Math.cos(turn);
      // turning: full color up to the sides, then it shrinks away without turning pale
      const inView = soft(clamp((EDGE - Math.abs(turn)) / (6 * rad) + .5, 0, 1));
      const bx = spread(turn) * R * (.35 + .65 * g), by = s.row * step * (.35 + .65 * g) + (1 - front) * tilt, bs = (.72 + .36 * front) * fit * (.1 + .9 * inView) * (.5 + .5 * g), bo = clamp((inView - .35) * 8, 0, 1) * g;
      // in the chosen group: side by side, swaying a little
      const deep = 1 + s.seat[0] / 1400 * sway, sx = s.seat[0] * Math.cos(sway) * deep, sy = s.seat[1] * deep, ss = sorted * deep;
      const X = bx + (sx - bx) * k, Y = by + (sy - by) * k, Z = bs + (ss - bs) * k, show = (bo + (1 - bo) * k) * s.seen;
      s.el.style.transform = `translate3d(${X.toFixed(2)}px,${Y.toFixed(2)}px,0) scale(${Z.toFixed(3)})`; s.el.style.opacity = show.toFixed(3); s.el.style.visibility = show < .02 ? 'hidden' : 'visible';
    }
  }
  function settle(t) {                            // glides to where the chosen group belongs; t of 1 jumps
    let busy = false;
    for (const s of stars) {
      const near = chosen === s.key ? 1 : 0, shown = chosen === 'all' || near ? 1 : 0;
      s.near = clamp(s.near + Math.sign(near - s.near) * t, 0, 1); s.seen = clamp(s.seen + Math.sign(shown - s.seen) * t * 1.6, 0, 1); if (t === 1) { s.near = near; s.seen = shown; }
      if (s.near !== near || s.seen !== shown) busy = true;
    }
    return busy;
  }
  // snow for the moment between two channels
  const snow = make('div', 'twl-snow', view), flakes = document.createElement('canvas'); flakes.width = flakes.height = 96;
  { const pen = flakes.getContext('2d'), dots = pen.createImageData(96, 96); for (let i = 0; i < dots.data.length; i += 4) { const v = 120 + Math.random() * 135; dots.data.set([v, v * .97, v * .9, 255], i); } pen.putImageData(dots, 0, 0); snow.style.backgroundImage = `url(${flakes.toDataURL()})`; }

  function choose(key) {
    chosen = key; buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === key)); view.classList.toggle('twl-sorted', key !== 'all'); speed = 0;
    knob.style.setProperty('--turn', buttons.findIndex(b => b.dataset.k === key) * 30 - 60 + 'deg'); if (!still()) { snow.classList.remove('go'); void snow.offsetWidth; snow.classList.add('go'); }
    if (still()) { settle(1); draw(); }
  }
  const buttons = [{ key: 'all', name: 'All' }, ...groups].map(g => {
    const b = make('button', 'twl-pick', picks, g.name); b.type = 'button'; b.dataset.k = g.key; b.setAttribute('aria-pressed', g.key === 'all');
    b.addEventListener('click', () => choose(b.getAttribute('aria-pressed') === 'true' ? 'all' : g.key)); return b;
  });

  knob.addEventListener('click', () => { const i = buttons.findIndex(b => b.dataset.k === chosen); choose(buttons[(i + 1) % buttons.length].dataset.k); });   // the knob goes to the next channel
  round.addEventListener('click', () => choose('all'));

  function frame(now) {
    const real = Math.max(0, (now - last) / 1000 || 0), s = Math.min(.05, real), quick = Math.min(.4, real); last = now;   // on a slow computer the opening and sorting still take their normal time
    if (!still()) {
      time += s; grow = Math.min(1, grow + quick / 1.5); settle(quick / .85);
      if (!held) {
        if (Math.abs(speed) > 1) { yaw += speed * s; speed *= Math.exp(-s * 1.7); }
        if (!over) yaw += TURN * s;
      }
      tilt = Math.sin(time * .35) * (big ? 22 : 12);   // the rows bend a little up and down
      draw();
    } else if (grow < 1) { grow = 1; settle(1); draw(); }
    raf = seen ? requestAnimationFrame(frame) : 0;
  }
  size(); pour(); if (still()) grow = 1; draw();
  new ResizeObserver(() => { size(); pour(); draw(); }).observe(view);
  let come = false;
  new IntersectionObserver(([e]) => {
    if (!come && e.intersectionRatio > .25) { come = true; box.classList.add('twl-lit'); if (!still()) speed = 110; }   // the TV goes on, the logos arrive with a twirl
    seen = come && e.isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }, { threshold: [0, .26] }).observe(screen);

  // Spins sideways only, so on a phone the page still scrolls.
  view.addEventListener('pointerdown', e => {
    if (e.button || chosen !== 'all') return; held = { x: e.clientX, at: e.timeStamp }; speed = 0; view.setPointerCapture(e.pointerId); view.classList.add('twl-held');
  });
  view.addEventListener('pointermove', e => {
    if (!held) return; const dx = (e.clientX - held.x) * 62 / R, dt = Math.max(8, e.timeStamp - held.at) / 1000;
    yaw += dx; speed = speed * .6 + dx / dt * .4; held = { x: e.clientX, at: e.timeStamp }; draw();
  });
  const drop = e => {
    if (!held) return; if (still() || e.timeStamp - held.at > 90) speed = 0; speed = clamp(speed, -170, 170); held = null; view.classList.remove('twl-held');
  };
  view.addEventListener('pointerup', drop); view.addEventListener('pointercancel', drop);
  view.addEventListener('pointerover', e => { over = e.pointerType === 'mouse' && !!e.target.closest('.twl-one'); }); view.addEventListener('pointerleave', () => { over = false; });
  box.classList.add('twl-on'); size(); draw();
})();
