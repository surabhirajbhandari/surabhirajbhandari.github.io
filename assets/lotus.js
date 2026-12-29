// The lotus on the home screen. On a first visit it is a closed bud, big in the middle of the pond, that waits for a tap (.gate).
// Then glitter circles it, it opens, the glitter flies on and writes the greeting, the lotus shrinks into its place, and the page is there.
// Later visits skip that: the bud opens by itself.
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
  // 48 moments from closed to open: the Blender frames of hero-bloom.webp, cleaned and twice as big (mockups/lotus/clean.py, pack.py). PLACES: x, y, width, height on the sheet, then the same on a 1280 by 960 picture
  const PLACES = [[0,2767,269,419,508,187,269,419],[273,2767,269,419,508,187,269,419],[546,2767,269,419,508,187,269,419],[819,2767,273,419,506,187,273,419],[1096,2767,284,419,501,187,284,419],[3769,2298,295,423,496,183,295,423],[2856,2298,316,443,488,163,316,443],[0,2298,340,465,477,142,340,465],[1975,0,361,485,467,124,361,485],[1578,0,393,510,450,102,393,510],[1145,0,429,534,429,82,429,534],[1765,3190,261,315,412,68,458,552],[1474,3190,287,325,381,55,503,571],[1157,3190,313,335,348,47,549,587],[808,3190,345,344,312,43,606,603],[426,3190,378,348,283,46,664,610],[0,3190,422,353,248,54,740,620],[3543,2767,463,357,216,68,813,627],[3047,2767,492,360,194,82,863,632],[2517,2767,526,380,170,72,922,667],[1959,2767,554,403,151,58,972,707],[1384,2767,571,418,140,50,1002,733],[3176,2298,589,434,130,42,1034,762],[2246,2298,606,446,117,38,1064,782],[1624,2298,618,451,106,38,1085,792],[988,2298,632,455,92,40,1108,799],[344,2298,640,459,84,48,1123,806],[3265,1816,644,467,78,54,1130,820],[2614,1816,647,475,75,65,1135,833],[654,1816,648,477,74,78,1137,836],[1306,1816,650,477,72,86,1140,837],[3270,1332,650,478,72,90,1140,838],[1960,1816,650,477,71,91,1141,837],[0,1816,650,478,71,92,1141,838],[2994,0,650,483,71,94,1141,847],[2340,0,650,484,71,97,1141,849],[0,846,650,482,71,100,1141,846],[654,846,650,481,71,102,1141,844],[1308,846,650,480,71,104,1141,842],[1962,846,650,480,71,104,1141,842],[2616,846,650,480,71,104,1141,842],[3270,846,650,480,71,104,1141,842],[0,1332,650,480,71,104,1141,842],[654,1332,650,480,71,104,1141,842],[1308,1332,650,480,71,104,1141,842],[1962,1332,650,480,71,104,1141,842],[2616,1332,650,480,71,104,1141,842],[0,0,1141,842,71,104,1141,842]];
  const heroFrames = new Image();
  heroFrames.src = new URL('lotus-frames.webp', document.currentScript.src).href;
  const flower = (g, x, y, S, open, frames) => {
    g.save(); g.translate(x, y);
    const heat = clamp(open * 1.6) * (1 - .55 * clamp((open - .75) / .25)), halo = g.createRadialGradient(0, -S * .2, 0, 0, -S * .2, S * 1.5);
    halo.addColorStop(0, `rgba(255,120,190,${.55 * heat})`); halo.addColorStop(1, 'rgba(255,120,190,0)'); g.fillStyle = halo; g.fillRect(-S * 1.6, -S * 1.8, S * 3.2, S * 3.2);
    if (frames?.naturalWidth) {
      const [sx, sy, sw, sh, x0, y0, w, h] = PLACES[Math.round(open * 47)], k = 2.4 * S / 1280;
      g.imageSmoothingQuality = 'high'; g.drawImage(frames, sx, sy, sw, sh, x0 * k - 1.2 * S, y0 * k - 1.068 * S, w * k, h * k);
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
  const PADS = [['#8fa07c', '#5d7a6a', '#c9d3b4'], ['#8b84a6', '#4f6a86', '#c7bcd4'], ['#7f9a52', '#48662f', '#c3cf8e'], ['#6f8fa0', '#3f5f7c', '#b4ccd2'], ['#48682c', '#294620', '#6d8d40'], ['#7a9c62', '#466a48', '#bcd98c']];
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

  // the bright head of the glitter
  const head = (g, x, y, r, lean) => {
    const halo = g.createRadialGradient(x, y, 0, x, y, r); halo.addColorStop(0, '#fff'); halo.addColorStop(.18, '#ffe9f6'); halo.addColorStop(1, 'rgba(255,233,246,0)');
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = halo; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.translate(x, y); g.rotate(lean); g.scale(1, .035); g.beginPath(); g.arc(0, 0, r * 1.5, 0, TAU); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(); g.restore();
  };
  // A smooth line through the points [x, y, behind the flower], walked at an even speed. `leg` is the number of the point just passed
  const route = points => {
    const line = [], at = i => points[Math.min(points.length - 1, Math.max(0, i))]; let total = 0;
    for (let i = 0; i < points.length - 1; i++) for (let j = 0; j < 36; j++) {
      const t = j / 36, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], f = n => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t), x = f(0), y = f(1), last = line[line.length - 1];
      if (last) total += Math.hypot(x - last.x, y - last.y); line.push({ x, y, total, behind: !!b[2], leg: i });
    }
    return p => { const want = clamp(p) * total; let lo = 0, hi = line.length - 1; while (lo < hi) { const m = lo + hi >> 1; line[m].total < want ? lo = m + 1 : hi = m; } return line[lo]; };
  };

  /* ---------- the scene ---------- */
  const BLOOM = 1.15, START = .6; // seconds: how long the bud takes to open, and when it starts by itself
  const TRIP = 2, GLIDE = [.95, .8], AWAKE = 2700; // after a tap: the flight of the glitter, when the lotus moves to its place and for how long, and when all is done (ms)
  const scene = (box, { layout, paint }) => {
    const back = box.querySelector('.still'), over = box.querySelector('.pads'), live = box.querySelector('.live'), g = live.getContext('2d'), button = box.querySelector('.wake');
    let W = 0, H = 0, D = 1, plan = null, dust = [], frame = 0, start = 0, last = 0, seen = false, state = root.classList.contains('gate') ? 'gate' : 'bud', cache = null, leaf = null, path = null, trip = 0, near = 0, over_ = false, dropped = false;
    const fit = c => { c.width = W * D; c.height = H * D; const q = c.getContext('2d'); q.setTransform(D, 0, 0, D, 0, 0); return q; };
    const measure = () => {
      W = live.clientWidth; H = live.clientHeight; if (!W || !H) return false;
      D = Math.min(2, devicePixelRatio || 1); fit(live); plan = layout(W, H); cache = null;
      // the pad under the lotus travels with it, so it is a picture of its own
      const r = Math.max(plan.home.s, state === 'gate' ? plan.gate.s : 0) * 1.12; leaf = document.createElement('canvas'); leaf.width = r * 2.3 * D; leaf.height = r * 1.1 * D; leaf.r = r;
      const q = leaf.getContext('2d'); q.scale(D, D); pad(q, r * 1.15, r * .46, r, .5, seeded(7), 2);
      if (button) for (const k of ['x', 'y', 's']) button.style.setProperty('--' + k, plan.gate[k] + 'px');
      if (back && paint) { paint(fit(back), W, H, plan, seeded(7), over && fit(over)); at(state === 'gate' ? plan.gate : plan.home); box.dispatchEvent(new Event('painted')); } return true;
    };
    // ripple.js draws the rings around this place
    const at = f => { box.lotusAt = [f.x, f.y + f.s * .2, f.s * 1.12]; };
    // A slow load can finish after Pause or the reduced-motion still was drawn.
    heroFrames.addEventListener('load', () => { cache = null; if (plan && (state === 'bud' || state === 'open')) still(state === 'bud' ? 0 : 1); }, { once: true });
    const bloom = (f, open) => {
      const k = f.s * 1.12 / leaf.r; g.drawImage(leaf, f.x - leaf.r * 1.15 * k, f.y + f.s * .2 - leaf.r * .46 * k, leaf.r * 2.3 * k, leaf.r * 1.1 * k);
      if (open < 1 || f !== plan.home) return flower(g, f.x, f.y, f.s, Math.min(1, open), heroFrames);
      const w = f.s * 3.4; if (!cache) { cache = document.createElement('canvas'); cache.width = cache.height = w * D; const q = cache.getContext('2d'); q.scale(D, D); flower(q, w / 2, w / 2, f.s, 1, heroFrames); }
      g.drawImage(cache, f.x - w / 2, f.y - w / 2, w, w);
    };
    const still = open => { g.clearRect(0, 0, W, H); bloom(state === 'gate' ? plan.gate : plan.home, open); };
    const finish = () => { cancelAnimationFrame(frame); frame = 0; dust = []; const gated = state === 'gate' || state === 'wake'; state = 'open'; if (gated) awake(); if (plan) { at(plan.home); still(1); } };
    const puff = (x, y, o) => { if (dust.length < 3800) dust.push({ x, y, vx: 0, vy: 0, life: 1, fade: 1, s: 1, c: '#fff', ...o }); };
    const twinkle = (f, k, push) => { const a = rand(0, TAU), q = Math.sqrt(Math.random()) * f.s * k; puff(f.x + Math.cos(a) * q, f.y - f.s * .28 + Math.sin(a) * q * .62, { vx: Math.cos(a) * push, vy: Math.sin(a) * push * .7 - 5, fade: rand(.9, 1.6), s: rand(1.6, 3.2) * Math.min(1, f.s / 70), star: true, c: pick(['#fff', '#fff', '#ffc4ec', '#fff3b8']) }); };
    const glitter = (now, behind) => { for (const d of dust) if (!!d.behind === behind) { g.globalAlpha = clamp(d.life * 1.5) * (d.star ? .55 + .45 * Math.sin(now / 60 + d.x) : 1); g.fillStyle = d.c; if (d.star) star(g, d.x, d.y, d.s * 1.7); else g.fillRect(d.x - d.s / 2, d.y - d.s / 2, d.s, d.s); } g.globalAlpha = 1; };
    const draw = now => {
      frame = 0; if (!moving()) return finish();
      const t = now / 1000 - start, dt = Math.min(.05, now / 1000 - last); last = now / 1000;
      let f = plan.home, open = 1, busy = true, tail = null;
      if (state === 'gate') { // the bud breathes, and loosens a little when the cursor comes near
        near += ((over_ ? .16 : 0) - near) * Math.min(1, dt * 7); const s = plan.gate.s * (1 + .014 * Math.sin(t * 1.9)); f = { ...plan.gate, s }; open = near;
        if (Math.random() < dt * (over_ ? 9 : 2.6)) twinkle(f, 1.15, 8);
      } else if (state === 'wake') {
        const k = clamp((t - GLIDE[0]) / GLIDE[1]), e = k * k * k * (k * (k * 6 - 15) + 10), a = plan.gate, b = plan.home; f = e < 1 ? { x: mix(a.x, b.x, e), y: mix(a.y, b.y, e), s: mix(a.s, b.s, e) } : b; at(f);
        open = Math.max(near, clamp((t - .25) / BLOOM)); if (t > .25 && t < 1.5 && Math.random() < dt * 34) twinkle(f, clamp(t), 14);
        if (!dropped && t > .3) { dropped = true; box.dispatchEvent(new CustomEvent('plunge', { detail: [a.x, a.y] })); }
        const next = clamp(t / TRIP), q = path(next), soon = path(Math.min(1, next + .01)), steps = Math.max(1, Math.ceil((next - trip) * 620)), n = W < 760 ? 5 : 8, S = b.s;
        if (trip < 1) for (let i = 0; i < steps; i++) { const o = path(mix(trip, next, i / steps)); for (let j = 0; j < n; j++) puff(o.x + bell() * S * .13, o.y + bell() * S * .13, { vx: rand(-9, 9), vy: rand(-3, 17), fade: rand(.8, 1.7), s: rand(.8, 1.8) * (Math.random() < .06 ? 1.9 : 1), c: pick(['#ffffff', '#ffffff', '#fff3b8', '#ffd3ec']), behind: o.behind }); }
        trip = next; if (next < 1) tail = [q.x, q.y, S * .34, Math.atan2(soon.y - q.y, soon.x - q.x), q.behind];
        plan.write(q.leg >= plan.sweep ? q.x : -1e4); busy = t < AWAKE / 1000;
      } else { const u = t - START; open = clamp(u / BLOOM); busy = u <= BLOOM + .5; if (u > .1 && u < 1 && Math.random() < dt * 14) twinkle(f, clamp(u * 1.3), 12); }
      for (let i = dust.length; i--;) { const d = dust[i]; d.life -= dt * d.fade; if (d.life <= 0) { dust[i] = dust[dust.length - 1]; dust.pop(); continue; } d.x += d.vx * dt; d.y += d.vy * dt; }
      g.clearRect(0, 0, W, H);
      glitter(now, true); if (tail?.[4]) head(g, ...tail); bloom(f, open); glitter(now, false); if (tail && !tail[4]) head(g, ...tail);
      if (seen && (busy || dust.length)) frame = requestAnimationFrame(draw);
    };
    const go = () => { start = last = performance.now() / 1000; cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
    const play = () => { if (state === 'run') return; state = 'run'; go(); };
    // what the closed bud keeps back: nothing below it can be reached with the keyboard until it opens
    const rest = () => document.querySelectorAll('.hello-in,.wrap,.foot,.dock,.fay');
    const awake = () => { history.scrollRestoration = 'auto'; root.classList.remove('gate', 'waking'); plan?.write(null); rest().forEach(e => { e.inert = false; }); };
    const wake = e => {
      if (state !== 'gate') return; if (!plan || !moving()) return finish();
      const byKey = document.activeElement === button && !e?.detail; state = 'wake'; trip = 0; dropped = false; path = route(plan.flight()); plan.write(-1e4);
      root.classList.replace('gate', 'waking'); rest().forEach(e => { e.inert = false; }); if (byKey) { const h = box.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
      go(); setTimeout(() => { if (state !== 'wake') return; state = 'open'; awake(); at(plan.home); if (!frame) still(1); }, AWAKE);
    };
    if (!measure()) { new ResizeObserver((_, me) => { if (measure()) { me.disconnect(); finish(); } }).observe(live); if (!plan) return; }
    if (state === 'gate') {
      addEventListener('DOMContentLoaded', () => { if (state === 'gate') rest().forEach(e => { e.inert = true; }); });
      button.addEventListener('pointerenter', () => { over_ = true; }); button.addEventListener('pointerleave', () => { over_ = false; });
      // the whole pond counts as the lotus. Scrolling, swiping and the page keys open it too
      box.addEventListener('click', wake); addEventListener('hashchange', wake); addEventListener('wheel', wake, { passive: true, once: true }); addEventListener('touchmove', wake, { passive: true, once: true });
      addEventListener('keydown', e => { if (['ArrowDown', 'PageDown', 'End'].includes(e.key) || e.key === ' ' && e.target === document.body) wake(); });
    }
    if (!moving()) finish(); else if (state === 'gate') { still(0); go(); } else still(0);
    // the seat can move a little once the fonts are here
    document.fonts?.ready.then(() => { if (state !== 'run' && state !== 'wake' && measure()) still(state === 'open' ? 1 : 0); });
    // It blooms when it comes into view, and goes back to a bud once it has scrolled completely away.
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting; if (!plan) return;
      if (e.intersectionRatio > .42) { if (moving() && state === 'bud') play(); }
      else if (!seen && moving() && (state === 'run' || state === 'open')) { cancelAnimationFrame(frame); frame = 0; dust = []; state = 'bud'; still(0); }
      if (seen && !frame && (state === 'run' || state === 'gate' || state === 'wake')) { last = performance.now() / 1000; frame = requestAnimationFrame(draw); }
    }, { threshold: [0, .1, .45, .7] }).observe(box);
    let width = innerWidth, height = innerHeight, timer = 0;
    addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (innerWidth === width && (state !== 'gate' || innerHeight === height)) return; width = innerWidth; height = innerHeight; if (measure() && state !== 'gate') finish(); }, 160); });
    document.querySelector('.hush').addEventListener('click', () => { if (!root.classList.contains('quiet')) finish(); /* pausing always leaves the flowers open */ });
    box.addEventListener('click', e => {
      if (!moving() || state !== 'open' || e.target.closest('a,button')) return; const r = live.getBoundingClientRect(), q = plan.home;
      if (Math.hypot(e.clientX - r.left - q.x, e.clientY - r.top - q.y + q.s * .3) < q.s) { state = 'bud'; play(); }
    });
  };

  const hero = document.querySelector('.hero');
  if (hero) scene(hero, {
    layout: (W, H) => {
      const o = hero.getBoundingClientRect(), seat = hero.querySelector('.seat').getBoundingClientRect(), s = seat.width / 2.15, name = [...hero.querySelectorAll('.hi')].find(e => e.getBoundingClientRect().width);
      const home = { x: seat.left - o.left + seat.width / 2, y: seat.bottom - o.top - s * .56, s }, tall = Math.min(H, innerHeight), big = Math.min(W * .42, tall * .29, 320), gate = { x: W / 2, y: tall * .5 + big * .32, s: big };
      return {
        home, gate, sweep: 8,
        // once round the bud, up to the first letter, along the greeting and away
        flight: () => {
          const n = name.getBoundingClientRect(), two = name.classList.contains('two'), X = k => n.left - o.left + n.width * k, Y = k => n.top - o.top + n.height * k, a = (x, y, b) => [gate.x + x * gate.s, gate.y + y * gate.s, b];
          return [a(-.1, -.95, 0), a(.75, -.55, 1), a(1.25, -.1, 1), a(.95, .32, 0), a(0, .5, 0), a(-.95, .3, 0), a(-1.35, -.25, 0), [X(-.06), Y(two ? .6 : 1.02), 0], [X(.02), Y(two ? .38 : .72), 0], [X(.25), Y(two ? .28 : .46), 0], [X(.5), Y(two ? .3 : .38), 0], [X(.76), Y(two ? .4 : .5), 0], [X(1), Y(.72), 0], [X(1.12), Y(.95), 0], [X(1.3), Y(.8), 0]];
        },
        // shows the greeting up to a place on the pond; null shows all of it
        write: x => { const n = name.getBoundingClientRect(); if (x === null) name.style.removeProperty('--w'); else name.style.setProperty('--w', Math.min(130, Math.max(-20, (x - n.left + o.left) / n.width * 100)).toFixed(1) + '%'); }
      };
    },
    paint: (g, W, H, plan, rnd, over) => {
      water(g, W, H, [[0, '#16383a'], [.55, '#2c6059'], [1, '#558676']], ['#0f2c33', '#3f7a6c', '#5f9a86', '#1c4648', '#74a98c', '#2a5f66'], rnd);
      g = over || g; // the pads go on their own layer, so ripple.js can move the water beneath them
      const wide = matchMedia('(min-width:800px) and (min-height:560px) and (orientation:landscape)').matches;
      // three leaves at the sides, as in her picture
      (wide ? [[.985, .2, .07, .6, 2], [.05, .64, .072, 1.75, 2], [.925, .8, .1, 2.75, 2]] : [[1, .155, .09, 1.4, 2], [-.02, .425, .13, 1.75, 2], [.99, .84, .16, 2.8, 2]]).forEach(([x, y, r, a, c]) => pad(g, x * W, y * H, r * W, a, rnd, c));
      // Ends in one flat color, the first color of the fade to sage in pond.css, so there is no hard line.
      const fade = g.createLinearGradient(0, H * .7, 0, H); fade.addColorStop(0, 'rgba(85,134,118,0)'); fade.addColorStop(.55, 'rgba(85,134,118,.42)'); fade.addColorStop(1, '#558676'); g.fillStyle = fade; g.fillRect(0, H * .7, W, H * .3);
    }
  });

}
