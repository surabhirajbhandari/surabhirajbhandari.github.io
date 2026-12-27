// The lotus in the intro. The little fairy (fairy.js) touches the closed bud, the bud opens, and she flies once around the flower
// with a pinch of pixie dust, then down to her corner. When the lotus opens again later, she stays where she is.
// Each petal is a small curved sheet in 3D, so the flower really opens instead of just growing.
// Without motion (reduced motion or Pause) the flowers are simply drawn open.
{
  const root = document.documentElement, moving = () => root.classList.contains('anim') && !root.classList.contains('quiet');
  const TAU = Math.PI * 2, RAD = Math.PI / 180, TILT = 37 * RAD, CT = Math.cos(TILT), ST = Math.sin(TILT);
  const clamp = n => Math.min(1, Math.max(0, n)), mix = (a, b, n) => a + (b - a) * n, rand = (a, b) => a + Math.random() * (b - a), pick = list => list[Math.random() * list.length | 0];
  const bell = () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
  const seeded = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const tone = (a, b, n) => a.map((v, i) => mix(v, b[i], n)), css = (c, a = 1) => `rgba(${c.map(v => v | 0)},${a})`;

  /* ---------- the flower ---------- */
  // open: [angle at the base, angle at the tip] away from straight up. shut: the same while it is a bud.
  const RINGS = [
    { n: 5, turn: .3, size: 1, wide: .37, open: [97, 93], shut: [46, -41], late: 0, green: true },
    { n: 9, turn: .25, size: 1.04, wide: .27, open: [90, 66], shut: [43, -38], late: .06 },
    { n: 9, turn: .74, size: .98, wide: .26, open: [73, 45], shut: [38, -34], late: .13 },
    { n: 8, turn: .25, size: .86, wide: .24, open: [58, 28], shut: [32, -29], late: .2 },
    { n: 7, turn: .7, size: .62, wide: .19, open: [52, 16], shut: [24, -22], late: .27 }];
  const PETALS = RINGS.flatMap((ring, r) => Array.from({ length: ring.n }, (_, i) => {
    const wob = Math.sin(i * 12.9 + r * 4.1), at = (i + ring.turn) / ring.n * TAU + wob * .05;
    return { ring, at, wob, depth: Math.sin(at) * (ring.green ? 1.2 : 1 - r * .16) };
  })).sort((a, b) => a.depth - b.depth);
  const DEEP = [176, 34, 92], ROSE = [238, 98, 146], PALE = [255, 205, 219], LEAF = [92, 112, 44], LEAFD = [48, 66, 26], LIME = [158, 172, 84], PLUM = [96, 18, 66], LIT = [255, 240, 240];
  const settle = n => { n = clamp(n); const e = n * n * (3 - 2 * n); return e + Math.sin(n * Math.PI) * .05 * n; };
  const STEPS = 18;

  const petal = (g, p, open, S) => {
    const { ring, at, wob } = p, k = settle((open - ring.late) / .7), a0 = mix(ring.shut[0], ring.open[0] + wob * 4, k) * RAD, a1 = mix(ring.shut[1], ring.open[1] + wob * 7, k) * RAD;
    const size = ring.size * mix(.93, ring.green ? .42 : 1, k) * (1 + wob * .035), cx = Math.cos(at), cy = Math.sin(at), wrap = 1 - clamp(k * 1.7), cup = mix(.1, .34, k);
    const rows = [[], [], [], [], []]; let r = .035, z = 0, facing = 0, lightness = 0;
    for (let i = 0; i <= STEPS; i++) {
      const s = Math.sin(i / STEPS * TAU / 4), ds = s - (i ? Math.sin((i - 1) / STEPS * TAU / 4) : 0), a = mix(a0, a1, s), w = ring.wide * 1.62 * Math.pow(s, .7) * Math.pow(1 - s, .58) + (i === 0 ? .03 : 0);
      if (i) { r += Math.sin(a) * size * ds; z += Math.cos(a) * size * ds; }
      const nr = -Math.cos(a), nz = Math.sin(a);
      if (i === (STEPS >> 1)) { facing = nr * cy * CT + nz * ST; lightness = nr * cx * -.45 + nr * cy * .1 + nz * .8; }
      rows.forEach((row, j) => {
        const u = (j - 2) / 2 * w, lift = cup * u * u / ring.wide, flatR = r + nr * lift, zz = z + nz * lift;
        let x = flatR * cx - u * cy, y = flatR * cy + u * cx;
        if (wrap > 0) { const R = Math.max(.1, r), b = at + u / Math.max(R, .17); x = mix(x, R * Math.cos(b), wrap); y = mix(y, R * Math.sin(b), wrap); }
        row.push([x * S, (y * ST - zz * CT) * S]);
      });
    }
    const [L, l, m, rr, R] = rows, tip = m[STEPS], base = m[0], inside = facing > 0;
    const run = (row, back) => { for (let i = 0; i <= STEPS; i++) { const q = row[back ? STEPS - i : i]; g.lineTo(q[0], q[1]); } };
    const glow = clamp(.5 + lightness * .42 - (inside ? 0 : .1));
    let c0, c1, c2;
    if (ring.green) { c0 = tone(LEAFD, LEAF, glow); c1 = tone(LEAF, LIME, glow * .55); c2 = tone(LIME, PALE, .35); }
    else if (inside) { c0 = tone(PLUM, DEEP, .55 + glow * .45); c1 = tone(DEEP, ROSE, .45 + glow * .6); c2 = tone(ROSE, PALE, .3 + glow * .62); }
    else { c0 = tone(DEEP, ROSE, .35 + glow * .5); c1 = tone(ROSE, PALE, .12 + glow * .45); c2 = tone(ROSE, PALE, .1 + glow * .5); }
    const fill = g.createLinearGradient(base[0], base[1], tip[0] + .01, tip[1]);
    fill.addColorStop(0, css(c0)); fill.addColorStop(.48, css(c1)); fill.addColorStop(1, css(c2));
    g.beginPath(); run(L); run(R, true); g.closePath(); g.fillStyle = fill; g.fill();
    // One half sits in shade, which gives the petal its fold.
    g.beginPath(); if (cx > -.1) { run(m); run(R, true); } else { run(L); run(m, true); } g.closePath(); g.fillStyle = css(ring.green ? LEAFD : PLUM, .15); g.fill();
    g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = Math.max(.4, S * .006);
    g.strokeStyle = css(ring.green ? LIME : inside ? LIT : DEEP, ring.green ? .3 : .22); g.beginPath();
    for (const row of [l, m, rr]) for (let i = 1; i < STEPS - 1; i++) g[i === 1 ? 'moveTo' : 'lineTo'](row[i][0], row[i][1]); g.stroke();
    g.beginPath(); run(L); run(R, true); g.closePath(); g.strokeStyle = ring.green ? css(LEAFD, .4) : css(inside ? LIT : DEEP, inside ? .5 : .28); g.lineWidth = Math.max(.5, S * .009); g.stroke();
  };
  const stamens = (g, open, S) => {
    const k = settle((open - .4) / .55); if (k <= .02) return;
    const dots = [];
    for (let i = 0; i < 38; i++) { const a = i * 2.39996, lean = Math.sqrt(i / 38) * 58 * RAD * k, h = (.4 - i * .002) * mix(.5, 1, k); dots.push([Math.cos(a) * Math.sin(lean) * h * S, (Math.sin(a) * Math.sin(lean) * h * ST - Math.cos(lean) * h * CT) * S, Math.sin(a)]); }
    dots.sort((a, b) => a[2] - b[2]).forEach(([x, y, d]) => {
      g.strokeStyle = d > 0 ? '#f4b631' : '#d98a1c'; g.lineWidth = S * .017; g.beginPath(); g.moveTo(x * .12, -S * .05); g.quadraticCurveTo(x * .55, y * .75, x, y); g.stroke();
      g.fillStyle = d > 0 ? '#ffe37a' : '#f7c545'; g.beginPath(); g.ellipse(x, y, S * .019, S * .03, 0, 0, TAU); g.fill();
    });
  };
  // Transparent Blender frames in eight columns, following the existing bloom clock.
  const heroFrames = new Image();
  heroFrames.src = new URL('hero-bloom.webp', document.currentScript.src).href;
  const flower = (g, x, y, S, open, frames) => {
    g.save(); g.translate(x, y);
    const heat = clamp(open * 1.6) * (1 - .55 * clamp((open - .75) / .25)), halo = g.createRadialGradient(0, -S * .2, 0, 0, -S * .2, S * 1.5);
    halo.addColorStop(0, `rgba(255,120,190,${.55 * heat})`); halo.addColorStop(1, 'rgba(255,120,190,0)'); g.fillStyle = halo; g.fillRect(-S * 1.6, -S * 1.8, S * 3.2, S * 3.2);
    if (frames?.naturalWidth) {
      const frame = Math.round(open * 47);
      g.drawImage(frames, frame % 8 * 640, Math.floor(frame / 8) * 480, 640, 480,
        -1.2 * S, -1.068 * S, 2.4 * S, 1.8 * S);
      g.restore();
      return;
    }
    let centre = false;
    // Once open, the green outer leaves lie flat underneath.
    if (open > .45) for (const p of PETALS) if (p.ring.green) petal(g, p, open, S);
    for (const p of PETALS) { if (open > .45 && p.ring.green) continue; if (!centre && p.depth > .12) { stamens(g, open, S); centre = true; } petal(g, p, open, S); }
    g.restore();
  };

  /* ---------- painted water and lily pads ---------- */
  // Broad, soft patches of light and shade, no lines. Mixed by hand at a third of the size and enlarged, because stacking
  // see-through gradients leaves fine stripes.
  const water = (g, W, H, sky, tints, rnd) => {
    const w = Math.ceil(W / 3), h = Math.ceil(H / 3), hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), stops = sky.map(([at, c]) => [at, hex(c)]);
    const blots = Array.from({ length: 46 }, () => { const r = (.16 + rnd() * .3) * Math.max(W, 700) / 3, c = hex(tints[rnd() * tints.length | 0]); return { c, r, x: rnd() * w, y: rnd() * h, ry: r * (.2 + rnd() * .16), a: .07 + rnd() * .11 }; });
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'), img = q.createImageData(w, h), d = img.data;
    for (let y = 0, i = 0; y < h; y++) {
      const at = y / (h - 1), n = Math.max(1, stops.findIndex(s => s[0] >= at)), [a, ca] = stops[n - 1], [b, cb] = stops[n], base = tone(ca, cb, (at - a) / (b - a)), near = blots.filter(o => Math.abs(y - o.y) < o.ry);
      for (let x = 0; x < w; x++, i += 4) {
        let [R, G, B] = base;
        for (const o of near) { const dx = (x - o.x) / o.r, dy = (y - o.y) / o.ry, m = 1 - dx * dx - dy * dy; if (m > 0) { const k = o.a * m * m; R += (o.c[0] - R) * k; G += (o.c[1] - G) * k; B += (o.c[2] - B) * k; } }
        const grain = Math.random(); d[i] = R + grain; d[i + 1] = G + grain; d[i + 2] = B + grain; d[i + 3] = 255;
      }
    }
    q.putImageData(img, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, W, H);
  };
  const PADS = [['#8fa07c', '#5d7a6a', '#c9d3b4'], ['#8b84a6', '#4f6a86', '#c7bcd4'], ['#7f9a52', '#48662f', '#c3cf8e'], ['#6f8fa0', '#3f5f7c', '#b4ccd2'], ['#5c7b3d', '#36532a', '#a9c47c']];
  // tip: how far from the middle the cut ends. The pad with words on it has a short cut and fainter marks
  const pad = (g, x, y, r, notch, rnd, set, tip = 0) => {
    const [mid, edge, light] = PADS[set % PADS.length]; g.save(); g.translate(x, y); g.scale(1, .34);
    const shape = grow => { g.beginPath(); g.moveTo(Math.cos(notch) * r * tip, Math.sin(notch) * r * tip); for (let i = 0; i <= 90; i++) { const a = notch + .13 + (TAU - .26) * i / 90, q = r * grow * (1 + .022 * Math.sin(a * 7 + r)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); };
    g.save(); g.translate(0, r * .16); shape(1.03); g.fillStyle = 'rgba(12,22,40,.4)'; g.fill(); g.restore();
    const fill = g.createRadialGradient(-r * .3, -r * .4, r * .05, 0, 0, r * 1.05); fill.addColorStop(0, light); fill.addColorStop(.5, mid); fill.addColorStop(1, edge);
    shape(1); g.fillStyle = fill; g.fill(); g.save(); g.clip(); g.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const a = rnd() * TAU, q = r * Math.sqrt(rnd()); g.strokeStyle = rnd() < .55 ? light : edge; g.globalAlpha = (.1 + rnd() * .2) * (tip ? .6 : 1); g.lineWidth = 2 + rnd() * r * .09; const X = Math.cos(a) * q, Y = Math.sin(a) * q; g.beginPath(); g.moveTo(X, Y); g.lineTo(X * 1.12 + 6, Y * 1.12); g.stroke(); }
    g.globalAlpha = tip ? .28 : .45; g.strokeStyle = light; g.lineWidth = Math.max(1, r * .014); for (let i = 1; i < 12; i++) { const a = notch + TAU * i / 12; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + .08) * r * .5, Math.sin(a + .08) * r * .5, Math.cos(a) * r * .92, Math.sin(a) * r * .92); g.stroke(); }
    g.restore(); g.globalAlpha = .6; shape(.99); g.strokeStyle = light; g.lineWidth = Math.max(1, r * .016); g.stroke(); g.restore();
  };

  /* ---------- glitter ---------- */
  const star = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a + TAU / 8) * r * .16, y + Math.sin(a + TAU / 8) * r * .16); } g.closePath(); g.fill(); };
  // A smooth line through the points, walked at an even speed.
  const route = points => {
    const line = [], at = i => points[Math.min(points.length - 1, Math.max(0, i))]; let total = 0;
    for (let i = 0; i < points.length - 1; i++) for (let j = 0; j < 36; j++) {
      const t = j / 36, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], f = n => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t), x = f(0), y = f(1), last = line[line.length - 1];
      if (last) total += Math.hypot(x - last.x, y - last.y); line.push({ x, y, total, behind: !!b[2] });
    }
    return p => { const want = clamp(p) * total; let lo = 0, hi = line.length - 1; while (lo < hi) { const m = lo + hi >> 1; line[m].total < want ? lo = m + 1 : hi = m; } return line[lo]; };
  };

  /* ---------- one scene ---------- */
  const BLOOM = 1.15, START = .4, TRIP = 3.1; // seconds: how long the bud takes to open, when she sets off, how long she flies
  const scene = (box, { layout, paint }) => {
    const back = box.querySelector('.still'), over = box.querySelector('.pads'), live = box.querySelector('.live'), g = live.getContext('2d');
    let W = 0, H = 0, D = 1, plan = null, dust = [], frame = 0, start = 0, last = 0, seen = false, state = 'bud', spark = Infinity, path = null, cache = [];
    const fit = c => { c.width = W * D; c.height = H * D; const q = c.getContext('2d'); q.setTransform(D, 0, 0, D, 0, 0); return q; };
    const measure = () => {
      W = live.clientWidth; H = live.clientHeight; if (!W || !H) return false;
      D = Math.min(2, devicePixelRatio || 1); fit(live); plan = layout(W, H); cache = [];
      if (back && paint) { paint(fit(back), W, H, plan, seeded(7), over && fit(over)); box.dispatchEvent(new Event('painted')); } return true;
    };
    const frames = box === hero ? heroFrames : null;
    // A slow load can finish after Pause or the reduced-motion still was drawn.
    frames?.addEventListener('load', () => {
      cache = [];
      if (plan && state !== 'run') still(state === 'bud' ? 0 : 1);
    }, { once: true });
    const bloom = (f, i, open) => {
      if (open < 1) return flower(g, f.x, f.y, f.s, open, frames);
      if (!cache[i]) { const c = document.createElement('canvas'), w = f.s * 3.4; c.width = c.height = w * D; const q = c.getContext('2d'); q.scale(D, D); flower(q, w / 2, w / 2, f.s, 1, frames); cache[i] = c; }
      const w = f.s * 3.4; g.drawImage(cache[i], f.x - w / 2, f.y - w / 2, w, w);
    };
    const still = open => { g.clearRect(0, 0, W, H); plan.flowers.forEach((f, i) => bloom(f, i, open)); };
    const finish = () => { cancelAnimationFrame(frame); frame = 0; dust = []; state = 'open'; if (plan) still(1); box.fairy?.land(); };
    const puff = (x, y, o) => { if (dust.length < 3800) dust.push({ x, y, vx: 0, vy: 0, life: 1, fade: 1, s: 1, c: '#fff', ...o }); };
    // a gentle start and a soft landing
    const pace = u => { u = clamp(u); return u < .75 ? u * 1.12 : .84 + .16 * (1 - (1 - (u - .75) / .25) ** 2.1); };
    const fly = (t, dt) => {
      const u = (t - START) / TRIP; if (u < 0) return;
      const her = box.fairy;
      if (!path) {
        if (!her || her.done) { spark = Math.min(spark, t + .1); return; }
        path = route(plan.path(her.rest())); const f = plan.flowers[0]; let best = 1e9, at = 0;
        for (let i = 0; i < 120; i++) { const q = path(pace(i / 200)), d = Math.hypot(q.x - f.x, q.y - f.y + f.s * 1.2); if (d < best) { best = d; at = i / 200; } } spark = START + at * TRIP;
      }
      if (her.done) return;
      const q = path(pace(u)), S = plan.flowers[0].s; her.move(q.x, q.y, q.behind, dt, clamp((u - .7) / .3));
      if (u >= 1) return her.land();
      if (Math.random() < dt * 34 * (1 - u * .6)) puff(q.x + bell() * S * .16, q.y + S * .12 + bell() * S * .16, { vx: rand(-7, 7), vy: rand(6, 22), fade: rand(.7, 1.3), s: Math.random() < .3 ? 3 : 2, c: pick(['#ffffff', '#fff3b8', '#ffd9ea']), behind: q.behind });
    };
    const draw = now => {
      frame = 0; if (!moving()) return finish();
      const t = now / 1000 - start, dt = Math.min(.05, now / 1000 - last); last = now / 1000;
      fly(t, dt); const u = t - spark, busy = !(u > BLOOM + .5) || path && !box.fairy.done;
      const opens = plan.flowers.map(f => {
        const S = f.s;
        if (u > .1 && u < 1 && Math.random() < dt * 14) { const a = rand(0, TAU), q = Math.sqrt(Math.random()) * S * clamp(u * 1.3); puff(f.x + Math.cos(a) * q, f.y - S * .28 + Math.sin(a) * q * .62, { vx: Math.cos(a) * 12, vy: Math.sin(a) * 8 - 5, fade: rand(.9, 1.6), s: rand(1.6, 3.2) * Math.min(1, S / 70), star: true, c: pick(['#fff', '#fff', '#ffc4ec', '#fff3b8']) }); }
        return clamp(u / BLOOM);
      });
      g.clearRect(0, 0, W, H);
      const glitter = behind => { for (const d of dust) if (!!d.behind === behind) { g.globalAlpha = clamp(d.life * 1.5) * (d.star ? .55 + .45 * Math.sin(now / 60 + d.x) : 1); g.fillStyle = d.c; if (d.star) star(g, d.x, d.y, d.s * 1.7); else g.fillRect(d.x - d.s / 2, d.y - d.s / 2, d.s, d.s); } g.globalAlpha = 1; };
      for (let i = dust.length; i--;) { const d = dust[i]; d.life -= dt * d.fade; if (d.life <= 0) { dust[i] = dust[dust.length - 1]; dust.pop(); continue; } d.x += d.vx * dt; d.y += d.vy * dt; }
      glitter(true); opens.forEach((open, i) => bloom(plan.flowers[i], i, open)); glitter(false);
      if (seen && (busy || dust.length)) frame = requestAnimationFrame(draw);
    };
    const play = () => { if (state === 'run') return; state = 'run'; start = last = performance.now() / 1000; path = null; spark = Infinity; cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
    if (!measure()) { new ResizeObserver((_, me) => { if (measure()) { me.disconnect(); state = 'open'; still(1); } }).observe(live); if (!plan) return; }
    if (moving()) still(0); else finish();
    // It blooms when it comes into view, and goes back to a bud once it has scrolled completely away.
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting; if (!plan) return;
      if (e.intersectionRatio > .42) { if (moving() && state === 'bud') play(); }
      else if (!seen && moving()) { cancelAnimationFrame(frame); frame = 0; dust = []; state = 'bud'; still(0); box.fairy?.land(); }
      if (seen && state === 'run' && !frame) { last = performance.now() / 1000; frame = requestAnimationFrame(draw); }
    }, { threshold: [0, .1, .45, .7] }).observe(box);
    let width = innerWidth, timer = 0;
    addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (innerWidth === width) return; width = innerWidth; if (measure()) finish(); }, 160); });
    document.querySelector('.hush').addEventListener('click', () => { if (!root.classList.contains('quiet')) finish(); /* pausing always leaves the flowers open */ });
    box.addEventListener('click', e => {
      if (!moving() || e.target.closest('a,button')) return; const r = live.getBoundingClientRect(), f = plan.flowers.find(q => Math.hypot(e.clientX - r.left - q.x, e.clientY - r.top - q.y + q.s * .3) < q.s);
      if (f) { state = 'bud'; play(); }
    });
  };

  // Her way: in from the left, down to the tip of the bud, and straight on to her corner
  const around = (f, [x, y]) => [[-3.1, -1.15], [-1.4, -1.5], [-.05, -1.27], [1.3, -1.2]].map(([a, b]) => [f.x + a * f.s, f.y + b * f.s]).concat([[mix(f.x + 1.3 * f.s, x, .72), mix(f.y - 1.2 * f.s, y, .3)], [x + Math.min(6, f.s * .1), mix(f.y, y, .72)], [x, y]]);

  const hero = document.querySelector('.hero');
  if (hero) scene(hero, {
    layout: (W, H) => {
      const o = hero.getBoundingClientRect(), seat = hero.querySelector('.seat').getBoundingClientRect(), s = seat.width / 2.15, f = { x: seat.left - o.left + seat.width / 2, y: seat.bottom - o.top - s * .56, s };
      return { flowers: [f], path: rest => around(f, rest) };
    },
    paint: (g, W, H, plan, rnd, over) => {
      water(g, W, H, [[0, '#16383a'], [.55, '#2c6059'], [1, '#558676']], ['#0f2c33', '#3f7a6c', '#5f9a86', '#1c4648', '#74a98c', '#2a5f66'], rnd);
      g = over || g; // the pads go on their own layer, so ripple.js can move the water beneath them
      const f = plan.flowers[0], small = W < 760;
      [[.03, .87, .13, .4, 2], [.16, .95, .1, 2.2, 0], [.97, .84, .14, 2.8, 2], [.83, .94, .1, .9, 0], [.93, .12, .06, 1.4, 2]].forEach(([x, y, r, a, c]) => pad(g, x * W, y * H, r * W * (small ? 1.7 : 1), a, rnd, c));
      pad(g, f.x, f.y + f.s * .2, f.s * 1.12, .5, rnd, 2);
      // Ends in one flat color, the first color of the fade to sage in pond.css, so there is no hard line.
      const fade = g.createLinearGradient(0, H * .7, 0, H); fade.addColorStop(0, 'rgba(85,134,118,0)'); fade.addColorStop(.55, 'rgba(85,134,118,.42)'); fade.addColorStop(1, '#558676'); g.fillStyle = fade; g.fillRect(0, H * .7, W, H * .3);
    }
  });

  /* ---------- “More about me”: a lily pad with a bud that opens ---------- */
  // Opens while the mouse or the keyboard is on it. Without a mouse it opens once by itself, after the fairy has landed.
  const more = hero?.querySelector('.more-me'), leaf = more?.querySelector('canvas');
  if (leaf) {
    const g = leaf.getContext('2d'), touch = matchMedia('(hover: none)').matches; let at = 0, want = 0, frame = 0, last = 0;
    const draw = () => {
      const w = leaf.clientWidth, k = w / 300 * Math.min(3, (devicePixelRatio || 1) * 1.25); if (!w) return;
      if (leaf.width !== Math.round(300 * k)) { leaf.width = Math.round(300 * k); leaf.height = Math.round(160 * k); }
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, 300, 160); pad(g, 150, 86, 120, -2.3, seeded(7), 4, .42);
      if (!heroFrames.naturalWidth) return;
      const n = Math.round(at * 47), S = 52 - 19 * clamp(at * 2.4), x = 248 + 6 * clamp(at * 2.4), y = 84 - 9 * at;
      g.fillStyle = 'rgba(20,34,18,.35)'; g.beginPath(); g.ellipse(x, y + S * (.03 + .27 * at), S * (.3 + .62 * at), S * (.1 + .18 * at), 0, 0, TAU); g.fill();
      g.drawImage(heroFrames, n % 8 * 640, Math.floor(n / 8) * 480, 640, 480, x - 1.2 * S, y - 1.068 * S, 2.4 * S, 1.8 * S);
    };
    const step = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; at = want > at ? Math.min(want, at + dt / 1.1) : Math.max(want, at - dt / .7); draw(); frame = at === want ? 0 : requestAnimationFrame(step); };
    const go = open => { if (!moving()) return; want = open; if (!frame && at !== want) { last = performance.now(); frame = requestAnimationFrame(step); } };
    const held = () => more.matches(':focus-visible') || !touch && more.matches(':hover');
    if (touch) setTimeout(() => go(1), 7500); else { more.addEventListener('pointerenter', () => go(1)); more.addEventListener('pointerleave', () => go(+held())); more.addEventListener('focus', () => go(+held())); more.addEventListener('blur', () => go(+held())); }
    // Pause (this runs just before the page turns quiet): a bud again, or fully open where it opened by itself
    document.querySelector('.hush').addEventListener('click', () => { if (!moving()) return; cancelAnimationFrame(frame); frame = 0; at = want = touch ? want : 0; draw(); });
    heroFrames.addEventListener('load', draw, { once: true }); new ResizeObserver(draw).observe(leaf); draw();
  }
}
