// The visitors' scrapbook at the end of the page. A visitor decorates the right page with stickers, tape, words and
// pens, then leaves it in the book, and it turns over to the left where everyone's pages are.
// A page is a small list of numbers and words, never a picture or HTML. Whatever comes in is checked by clean() before it is drawn.
{
  // Web address of the Google Apps Script that keeps the pages (tools/visitors-book.gs).
  // While this is empty, a page stays in the browser of the person who made it and nobody else can see it.
  const SHARED = '';

  const W = 800, H = 1000, CELL = 20, MOST = 40, INKS_MOST = 3500, SIZE_MOST = 45000;
  const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const STICKERS = { lotus: 'Lotus', frog: 'Frog', koi: 'Koi fish', bow: 'Bow', heart: 'Heart', star: 'Star', berry: 'Strawberry', moon: 'Moon', camera: 'Camera', peak: 'Mountain', cup: 'Cup', pencil: 'Pencil' };
  // name, file, width, height
  const TAPES = { rose: ['Pink check tape', 'tape-rose', 300, 80], sage: ['Green tape', 'tape-sage', 300, 80], blue: ['Blue tape', 'tape-blue', 300, 80], bloom: ['Flower tape', 'tape-bloom', 300, 80], clip: ['Brass clip', 'clip', 110, 127] };
  // name, width, height on the page. Pictures are in assets/bits. LOW ones are for writing on, so they stay under everything else.
  const EXTRAS = { flower: ['Flower button', 124, 120], daisy: ['Daisy button', 124, 125], star: ['Star button', 128, 127], apple: ['Apple button', 122, 113], smile: ['Smiling button', 118, 118], cloud: ['Cloud button', 146, 98], clip: ['Gold clip', 156, 121, 'clip-gold'], paperclip: ['Paper clip', 72, 160], binder: ['Pink binder clip', 126, 139], pin: ['Push pin', 112, 135], tag: ['Paper tag', 260, 244], oval: ['Oval frame', 408, 540] }, LOW = ['tag', 'oval'];
  const INKS = [['Wine', '#64122b'], ['Rose', '#d6336c'], ['Pink', '#f19ab4'], ['Butter', '#e9b93a'], ['Moss', '#59622a'], ['Leaf', '#8fae72'], ['Blue', '#3f6397'], ['White', '#fffdf7']];
  // name, letters on one line, line height
  const FONTS = { pixel: ['Pixel', 21, 76], serif: ['Serif', 24, 78], fancy: ['Fancy', 16, 118] };
  const PENS = { fine: ['Fine', 7], marker: ['Marker', 28], pixel: ['Pixel', 0] };
  // The first page of the book, made with the same things visitors get.
  const FIRST = { n: '', t: 0, i: [
    { k: 'w', s: 'Welcome', f: 'fancy', c: 0, x: 400, y: 330, r: 0, z: 1.35 }, { k: 'w', s: 'Make a page and leave it here', f: 'pixel', c: 4, x: 400, y: 480, r: 0, z: .9 },
    { k: 't', n: 'sage', x: 400, y: 86, r: -3, z: 1 }, { k: 's', n: 'lotus', x: 400, y: 730, r: 0, z: 1.8 }, { k: 's', n: 'frog', x: 176, y: 850, r: -8, z: 1 }, { k: 's', n: 'koi', x: 636, y: 856, r: 9, z: 1.1 }, { k: 'b', n: 'flower', x: 676, y: 160, r: 12, z: .9 }, { k: 'b', n: 'star', x: 122, y: 636, r: -10, z: .7 }] };

  /* ---------- checking a page ---------- */
  const num = (v, lo, hi, or) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or;
  const int = (v, lo, hi, or) => Math.round(num(v, lo, hi, or));
  const words = (v, most) => typeof v === 'string' ? [...v.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')].slice(0, most).join('').trim() : '';
  const cleanItem = o => {
    if (!o || typeof o !== 'object') return null;
    const spot = { x: int(o.x, 0, W, W / 2), y: int(o.y, 0, H, H / 2), r: int(o.r, -360, 360, 0), z: +num(o.z, .4, 3, 1).toFixed(2) };
    if (o.k === 's' && own(STICKERS, o.n)) return { k: 's', n: o.n, ...spot };
    if (o.k === 't' && own(TAPES, o.n)) return { k: 't', n: o.n, ...spot };
    if (o.k === 'b' && own(EXTRAS, o.n)) return { k: 'b', n: o.n, ...spot };
    if (o.k === 'w' && own(FONTS, o.f)) { const s = words(o.s, 80); return s ? { k: 'w', s, f: o.f, c: int(o.c, 0, INKS.length - 1, 0), ...spot } : null; }
    if (o.k === 'l' && own(PENS, o.w) && Array.isArray(o.d)) {
      const cell = o.w === 'pixel', d = o.d.slice(0, INKS_MOST * 2).map((v, i) => int(v, 0, cell ? (i % 2 ? H : W) / CELL - 1 : i % 2 ? H : W, 0));
      if (d.length % 2) d.pop(); return d.length ? { k: 'l', w: o.w, c: int(o.c, 0, INKS.length - 1, 0), d } : null;
    }
    return null;
  };
  const clean = raw => {
    if (!raw || typeof raw !== 'object') return null;
    let ink = 0; const list = (Array.isArray(raw.i) ? raw.i : []).slice(0, 400).map(cleanItem).filter(o => o && (o.k !== 'l' || (ink += o.d.length / 2) <= INKS_MOST));
    return { n: words(raw.n, 24), t: int(raw.t, 0, 4e12, 0), i: list };
  };

  /* ---------- drawing a page ---------- */
  let ids = 0;
  const svg = (tag, attrs = {}, ...kids) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const a in attrs) n.setAttribute(a, attrs[a]); n.append(...kids); return n; };
  // Every page is the same grid paper.
  const paper = () => {
    const id = 'vb-paper' + ++ids;
    return svg('g', {}, svg('pattern', { id, width: 40, height: 40, patternUnits: 'userSpaceOnUse' }, svg('rect', { width: 40, height: 40, fill: '#fffefb' }), svg('path', { d: 'M0 0H40M0 0V40', fill: 'none', stroke: '#d5dfea', 'stroke-width': 2 })),
      svg('rect', { width: W, height: H, fill: `url(#${id})` }));
  };
  const smooth = d => {
    if (d.length < 4) return `M${d[0]} ${d[1]}h.1`;
    let s = `M${d[0]} ${d[1]}`;
    for (let i = 2; i < d.length - 2; i += 2) s += `Q${d[i]} ${d[i + 1]} ${(d[i] + d[i + 2]) / 2} ${(d[i + 1] + d[i + 3]) / 2}`;
    return s + `L${d[d.length - 2]} ${d[d.length - 1]}`;
  };
  const cells = d => { let s = ''; for (let i = 0; i < d.length; i += 2) s += `M${d[i] * CELL} ${d[i + 1] * CELL}h${CELL}v${CELL}h-${CELL}z`; return s; };
  const wrap = (s, most) => {
    const out = ['']; for (let w of s.split(/\s+/)) {
      for (; [...w].length > most; w = [...w].slice(most).join('')) { if (out[out.length - 1]) out.push(''); out[out.length - 1] = [...w].slice(0, most).join(''); out.push(''); }
      const last = out[out.length - 1]; if (!last) out[out.length - 1] = w; else if ([...last].length + 1 + [...w].length <= most) out[out.length - 1] = last + ' ' + w; else out.push(w);
    }
    return out.filter(Boolean);
  };
  const sizeOf = o => o.k === 't' ? TAPES[o.n].slice(2) : o.k === 'b' ? EXTRAS[o.n].slice(1, 3) : [150, 150];
  const fileOf = o => o.k === 't' ? `assets/${TAPES[o.n][1]}.svg` : `assets/bits/${EXTRAS[o.n][3] || o.n}.webp`;
  const place = o => `translate(${o.x} ${o.y}) rotate(${o.r}) scale(${o.z})`;
  const draw = o => {
    if (o.k === 'l') return o.w === 'pixel' ? svg('path', { d: cells(o.d), fill: INKS[o.c][1] }) : svg('path', { d: smooth(o.d), fill: 'none', stroke: INKS[o.c][1], 'stroke-width': PENS[o.w][1], 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(o.w === 'marker' && { opacity: .72 }) });
    const g = svg('g', { transform: place(o) });
    if (o.k === 's') g.append(svg('use', { href: 'assets/pixels.svg#' + o.n, x: -75, y: -75, width: 150, height: 150 }));
    if (o.k === 't' || o.k === 'b') { const [w, h] = sizeOf(o); g.append(svg('image', { href: fileOf(o), x: -w / 2, y: -h / 2, width: w, height: h, preserveAspectRatio: 'none' })); }
    if (o.k === 'w') {
      const [, most, tall] = FONTS[o.f], lines = wrap(o.s, most), t = svg('text', { class: 'vb-' + o.f, fill: INKS[o.c][1], 'text-anchor': 'middle' });
      lines.forEach((s, i) => { const row = svg('tspan', { x: 0, y: (i - (lines.length - 1) / 2) * tall + tall * .27 }); row.textContent = s; t.append(row); }); g.append(t);
    }
    return g;
  };
  const name = o => o.k === 's' ? STICKERS[o.n] + ' sticker' : o.k === 't' ? TAPES[o.n][0] : o.k === 'b' ? EXTRAS[o.n][0] : `Words: ${o.s}`;
  const picture = p => {
    const says = p.i.filter(o => o.k === 'w').map(o => `“${o.s}”`), things = [...new Set(p.i.filter(o => o.k !== 'w' && o.k !== 'l').map(name))], drawn = p.i.some(o => o.k === 'l');
    return svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A page' + (says.length ? `. It says ${says.join(', ')}` : '') + (things.length || drawn ? `. With ${[...things, ...(drawn ? ['a drawing'] : [])].join(', ')}` : '') }, paper(), ...p.i.map(draw));
  };

  /* ---------- the open book ---------- */
  const root = document.documentElement, book = document.createElement('dialog'), pressed = (on) => `aria-pressed="${on}"`;
  const inkRow = '<div class="vb-inks" role="group" aria-label="Color">' + INKS.map(([n, c], i) => `<button type="button" data-ink="${i}" ${pressed(!i)} aria-label="${n}" style="--c:${c}"></button>`).join('') + '</div>';
  book.className = 'vb'; book.setAttribute('aria-labelledby', 'vb-h'); book.dataset.side = 'mine'; book.dataset.tab = 'stickers';
  book.innerHTML = `
  <div class="vb-room"></div><header class="vb-top"><h2 id="vb-h" tabindex="-1" autofocus>Visitors’ scrapbook</h2>
    <div class="vb-sides" role="group" aria-label="Choose a side of the book"><button type="button" data-side="mine" aria-pressed="true">Your page</button><button type="button" data-side="book" aria-pressed="false">Other pages</button></div>
    <button type="button" class="vb-shut"><span>Close the book</span></button></header>
  <div class="vb-desk"><div class="vb-book">
    <div class="vb-leaf vb-theirs"></div>
    <div class="vb-leaf vb-yours"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Your page"></svg>
      <div class="vb-tools" role="toolbar" aria-label="Change it" hidden><button type="button" data-do="turn" aria-label="Turn"><svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.2-5.1M17.5 2.8v4.6h-4.6"/></svg></button><button type="button" data-do="less" aria-label="Smaller"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><button type="button" data-do="more" aria-label="Bigger"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button><button type="button" data-do="off" aria-label="Take it off"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></div>
    <div class="coil" aria-hidden="true"></div>
    <div class="vb-cap vb-who"><div class="vb-turns"><button type="button" class="vb-prev" aria-label="Page before"></button><span class="vb-count"></span><button type="button" class="vb-next" aria-label="Next page"></button></div><p class="vb-by" tabindex="-1"></p><button type="button" class="vb-out" hidden>Take it out to change it</button></div>
    <p class="vb-cap vb-say" role="status" tabindex="-1"></p>
    <div class="vb-cover" aria-hidden="true"><div class="vb-cloth"><svg class="mark-l" viewBox="0 0 207 185"><use href="#lotus-line"/></svg><b>Visitors’ scrapbook</b></div><div class="vb-lining"></div></div>
  </div></div>
  <div class="vb-kit">
    <div class="vb-make">
      <div class="vb-tabs" role="group" aria-label="What to add">${[['stickers', 'Stickers'], ['extras', 'Extras'], ['tape', 'Tape'], ['words', 'Words'], ['pens', 'Pens']].map(([k, n]) => `<button type="button" data-tab="${k}" ${pressed(k === 'stickers')}>${n}</button>`).join('')}</div>
      <div class="vb-box" data-box="stickers">${Object.entries(STICKERS).map(([k, n]) => `<button type="button" data-add="s:${k}" aria-label="Add a sticker: ${n}"><svg aria-hidden="true"><use href="assets/pixels.svg#${k}"/></svg></button>`).join('')}</div>
      <div class="vb-box" data-box="extras">${Object.entries(EXTRAS).map(([k, [n]]) => `<button type="button" data-add="b:${k}" aria-label="Add: ${n}"><img src="${fileOf({ k: 'b', n: k })}" alt="" draggable="false" loading="lazy"></button>`).join('')}</div>
      <div class="vb-box" data-box="tape">${Object.entries(TAPES).map(([k, [n, file]]) => `<button type="button" data-add="t:${k}" aria-label="Add: ${n}"><img src="assets/${file}.svg" alt="" draggable="false"></button>`).join('')}</div>
      <form class="vb-box" data-box="words"><label class="sr-only" for="vb-text">Your words</label><input id="vb-text" type="text" maxlength="80" autocomplete="off" placeholder="Write something"><button type="submit">Add</button>
        <div class="vb-fonts" role="group" aria-label="Lettering">${Object.entries(FONTS).map(([k, [n]]) => `<button type="button" data-font="${k}" ${pressed(k === 'pixel')} aria-label="${n}" class="vb-${k}">Aa</button>`).join('')}</div>${inkRow}</form>
      <div class="vb-box" data-box="pens"><div class="vb-pens" role="group" aria-label="Pen">${Object.entries(PENS).map(([k, [n]]) => `<button type="button" data-pen="${k}" ${pressed(k === 'fine')}><i class="${k}"></i>${n}</button>`).join('')}</div>${inkRow}</div>
      <div class="vb-acts"><button type="button" class="vb-undo" disabled>Undo</button><button type="button" class="vb-clear" disabled>Start over</button><button type="button" class="vb-done btn">Finish my page</button></div>
    </div>
    <form class="vb-sign" hidden><label for="vb-name">Sign your page, if you like</label><input id="vb-name" type="text" maxlength="24" autocomplete="off" placeholder="Your name"><p>${SHARED ? 'Your page and name will be public. I look at each page before everyone can see it.' : 'For now, only you will see your page. It stays in this browser.'}</p>
      <div><button type="submit" class="btn">Leave it in the book</button><button type="button" class="vb-keep">Keep decorating</button></div></form>
  </div>`;
  document.body.append(book);
  const $ = s => book.querySelector(s), $$ = s => [...book.querySelectorAll(s)];
  const mine = $('.vb-yours>svg'), theirs = $('.vb-theirs'), tools = $('.vb-tools'), text = $('#vb-text'), nameBox = $('#vb-name'), sign = $('.vb-sign'), make = $('.vb-make');
  const say = t => { $('.vb-say').textContent = t; };
  const moves = () => root.classList.contains('anim') && !root.classList.contains('quiet');
  const wide = matchMedia('(min-width:1000px)');
  const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window: it lasts until the tab closes */ } };
  const kept = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };

  /* ---------- a page that bends as it turns ---------- */
  // The sheet is cut into thin slices. Each one leans a little more than the slice before it, and the loose edge leads, so together
  // they curl like paper. The fold lines fan out, which lifts the bottom corner first. t = 0 lies on the right, t = 1 on the left.
  const CURL = .62, FAN = 11, rad = Math.PI / 180, clamp = n => Math.min(1, Math.max(0, n)), ease = n => (n = clamp(n)) * n * (3 - 2 * n), plain = () => svg('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': true }, paper());
  let turning = null; // ends the turn that is under way at once
  const sheet = ({ front, back, from = 0, to = 1, ms = 950, wait = 0 }) => {
    turning?.();
    const host = $('.vb-book'), side = wide.matches ? $('.vb-yours') : theirs, pw = side.offsetWidth, gap = wide.matches ? 22 : 0, tall = side.offsetHeight, long = pw + gap, spine = side.offsetLeft - gap;
    const el = (name, parent) => { const n = document.createElement('div'); n.className = name; parent.append(n); return n; };
    const box = el('vb-sheet', host), cast = el('vb-cast', host), glow = document.createElement('i'), N = Math.round(clamp(pw / 460) * 8) + 10;
    Object.assign(box.style, { left: spine + 'px', top: side.offsetTop + 'px', width: long + 'px', height: tall + 'px' });
    Object.assign(cast.style, { left: (wide.matches ? theirs.offsetLeft : spine) + 'px', top: side.offsetTop + 'px', width: (wide.matches ? pw * 2 + gap * 2 : pw) + 'px', height: tall + 'px' }); cast.append(glow);
    const mid = tall / 2, reach = 1 + Math.tan(FAN * rad) * mid / long, folds = Array.from({ length: N + 1 }, (_, i) => { const s = i / N * reach; return { s, at: s * long, tan: Math.tan(FAN * i / N * rad) }; });
    const slices = folds.slice(0, -1).map((fold, i) => {
      const next = folds[i + 1], last = i === N - 1, a0 = fold.at + fold.tan * mid, a1 = fold.at - fold.tan * mid, b0 = last ? long + 99 : next.at + next.tan * mid, b1 = last ? long + 99 : next.at - next.tan * mid;
      const lo = Math.max(0, Math.floor(Math.min(a0, a1)) - 1), hi = Math.min(long, Math.ceil(Math.max(b0, b1)) + 1), size = hi - lo; if (size <= 0) return null;
      const node = el('vb-slice', box), face = (kind, pic, flip) => {
        const f = el('vb-face ' + kind, node), pane = el('', f), at = a => flip ? hi - a : a - lo, lap = flip ? -.8 : .8, shade = document.createElement('i');
        f.style.left = lo + 'px'; f.style.width = size + 'px'; pane.style.left = (flip ? hi - long : gap - lo) + 'px'; pane.style.width = pw + 'px';
        f.style.clipPath = `polygon(${at(a0) - lap}px 0,${at(b0) + lap}px 0,${at(b1) + lap}px 100%,${at(a1) - lap}px 100%)`; pane.append(pic.cloneNode(true)); f.append(shade); return shade;
      };
      return { node, fold, fore: face('fore', front, false), aft: face('aft', back, true) };
    }).filter(Boolean);
    const pose = t => {
      const curl = CURL * (1 - .4 * ease(t)); let m = new DOMMatrix(), before = 0, ridge = 0, high = 0;
      for (const { node, fold, fore, aft } of slices) {
        const angle = 180 * ease(t * (1 + curl) - curl * (1 - fold.s));
        m = m.translate(fold.at, mid).rotateAxisAngle(fold.tan, -1, 0, angle - before).translate(-fold.at, -mid); before = angle; node.style.transform = m.toString();
        const p = m.transformPoint(new DOMPoint(fold.at, mid)), tilt = 1 - Math.abs(m.m33); ridge = p.x; high = Math.max(high, p.z);
        fore.style.opacity = (.3 * tilt).toFixed(3); aft.style.opacity = (.22 * tilt + .1 * (1 - ease(t))).toFixed(3);
      }
      glow.style.transform = `translateX(${(wide.matches ? pw + gap : 0) + ridge}px)`; glow.style.opacity = clamp(high / (long * .45)).toFixed(3);
    };
    pose(from);
    return new Promise(done => {
      let frame = 0, start = 0; const end = () => { cancelAnimationFrame(frame); turning = null; box.remove(); cast.remove(); done(); };
      const tick = now => { start ||= now + wait; const n = clamp((now - start) / ms); if (n === 1) return end(); pose(from + (to - from) * ease(n)); frame = requestAnimationFrame(tick); };
      turning = end; frame = requestAnimationFrame(tick);
    });
  };
  const still = pic => { const n = pic.cloneNode(true); n.querySelectorAll('.vb-hit').forEach(h => h.remove()); n.querySelectorAll('[tabindex]').forEach(g => g.removeAttribute('tabindex')); n.classList.remove('busy'); return n; };

  /* ---------- your page ---------- */
  const HINTS = { stickers: 'Tap a sticker, or drag it onto your page.', extras: 'Tap a button, a clip or the frame, or drag it onto your page.', tape: 'Tap a piece of tape, or drag it onto your page.', words: 'Write something and add it, then move it around.', pens: 'Draw on your page.', paper: 'Pick the paper for your page.' };
  let page = clean(kept('visitor-page')) || { n: '', t: 0, i: [] }, past = [], sel = -1, tab = 'stickers', pen = 'fine', ink = 0, font = 'pixel', nodes = [], tag = '', tagAt = 0;
  const press = (key, value) => $$(`[data-${key}]`).forEach(b => b.hasAttribute('aria-pressed') && b.setAttribute('aria-pressed', b.dataset[key] === String(value)));
  // Remember the page as it was, so Undo can bring it back. Repeated small steps on one thing count as one.
  const remember = (t = '') => {
    const now = Date.now(); if (t && t === tag && now - tagAt < 900) { tagAt = now; return; }
    tag = t; tagAt = now; past.push(JSON.stringify(page)); if (past.length > 40) past.shift();
  };
  const store = () => { keep('visitor-page', page); $('.vb-undo').disabled = !past.length; $('.vb-clear').disabled = !page.i.length; };
  const frame = i => {
    const o = page.i[i], g = nodes[i]; let [w, h] = sizeOf(o), x = -w / 2, y = -h / 2;
    if (o.k === 'w') { const b = g.querySelector('text').getBBox(); x = b.x - 14; y = b.y - 6; w = b.width + 28; h = b.height + 12; }
    return { x, y, width: w, height: h };
  };
  const show = () => {
    nodes = page.i.map(draw); mine.replaceChildren(paper(), ...nodes);
    page.i.forEach((o, i) => {
      if (o.k === 'l') return;
      const g = nodes[i]; g.dataset.i = i; g.setAttribute('tabindex', 0); g.setAttribute('role', 'button'); g.setAttribute('aria-label', `${name(o)}. Arrow keys move it, plus and minus resize it, Delete takes it off`);
      g.append(svg('rect', { class: 'vb-hit', rx: 8, ...frame(i) }));
    });
    if (sel >= page.i.length || page.i[sel]?.k === 'l') sel = -1;
    pick(sel); store();
  };
  // The small tools sit above the picked thing, or under it near the top of the page.
  const seat = () => {
    tools.hidden = sel < 0; if (sel < 0) return;
    const a = nodes[sel].querySelector('.vb-hit').getBoundingClientRect(), b = mine.getBoundingClientRect(), w = tools.offsetWidth, h = tools.offsetHeight;
    tools.style.left = Math.min(b.width - w - 4, Math.max(4, a.left - b.left + a.width / 2 - w / 2)) + 'px';
    const over = a.top - b.top - h - 8, under = a.bottom - b.top + 8;
    tools.style.top = (over >= 4 ? over : under + h <= b.height ? under : 4) + 'px';
  };
  const pick = i => {
    sel = i; nodes.forEach((n, j) => n.classList.toggle('on', j === i)); seat();
    if (page.i[i]?.k === 'w' && tab === 'words') { const o = page.i[i]; text.value = o.s; font = o.f; ink = o.c; press('font', font); press('ink', ink); }
    $('[data-box=words] [type=submit]').textContent = page.i[i]?.k === 'w' && tab === 'words' ? 'Done' : 'Add';
  };
  // On top of the rest, or, for something to write on, above the other such things and under the rest.
  const low = o => o.k === 'b' && LOW.includes(o.n);
  const lay = o => { const to = low(o) ? page.i.filter(low).length : page.i.length; page.i.splice(to, 0, o); return to; };
  const add = (o, at) => {
    if (page.i.filter(q => q.k !== 'l').length >= MOST) { say('Your page is full. Take something off to add more.'); return; }
    const near = () => (Math.random() - .5) * 180; remember();
    sel = lay(cleanItem({ x: W / 2 + near(), y: H * .45 + near(), r: o.k === 'w' || low(o) ? 0 : Math.random() * 16 - 8, z: 1, ...o, ...at })); show();
    if (moves()) nodes[sel].firstChild.animate([{ scale: 1.5, opacity: .3 }, { scale: 1, opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' });
    say('Added. Drag it where you want it.');
  };
  const off = i => { remember(); const n = name(page.i[i]); page.i.splice(i, 1); sel = -1; show(); say(`${n} taken off.`); };
  const change = (i, by) => {
    const o = page.i[i]; remember('change' + i); if (by.x || by.y) { o.x = int(o.x + (by.x || 0), 0, W); o.y = int(o.y + (by.y || 0), 0, H); }
    if (by.r) o.r = (o.r + by.r) % 360; if (by.z) o.z = +num(o.z * by.z, .4, 3).toFixed(2);
    nodes[i].setAttribute('transform', place(o)); seat(); store();
  };
  const at = e => { const r = mine.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };

  // Pens: a line follows the pointer. The pixel pen fills the squares of the grid.
  const sketch = e => {
    const used = page.i.reduce((n, o) => n + (o.k === 'l' ? o.d.length / 2 : 0), 0); let left = INKS_MOST - used;
    if (left < 2) { say('That’s all the ink one page can hold. Undo a line to draw more.'); return; }
    remember(); const o = { k: 'l', w: pen, c: ink, d: [] }, seen = new Set(); let last = null;
    const dot = (x, y) => {
      if (left <= 0) return;
      if (pen !== 'pixel') { x = int(x, 0, W); y = int(y, 0, H); if (last && Math.hypot(x - last[0], y - last[1]) < 5) return; o.d.push(x, y); left--; last = [x, y]; return; }
      const from = last || [x, y], n = Math.ceil(Math.hypot(x - from[0], y - from[1]) / (CELL / 2)) || 1;
      for (let i = 1; i <= n && left > 0; i++) {
        const a = Math.floor((from[0] + (x - from[0]) * i / n) / CELL), b = Math.floor((from[1] + (y - from[1]) * i / n) / CELL), key = a + ',' + b;
        if (a < 0 || b < 0 || a >= W / CELL || b >= H / CELL || seen.has(key)) continue; seen.add(key); o.d.push(a, b); left--;
      }
      last = [x, y];
    };
    dot(...at(e)); page.i.push(o); let node = draw(o.d.length ? o : { ...o, d: [0, 0] }); mine.append(node);
    const move = e => { const all = e.getCoalescedEvents?.(); for (const p of all?.length ? all : [e]) dot(...at(p)); node.setAttribute('d', pen === 'pixel' ? cells(o.d) : smooth(o.d)); };
    const end = () => { mine.removeEventListener('pointermove', move); mine.removeEventListener('pointerup', end); mine.removeEventListener('pointercancel', end); if (!o.d.length) { page.i.pop(); past.pop(); } show(); if (left <= 0) say('That’s all the ink one page can hold. Undo a line to draw more.'); };
    mine.setPointerCapture(e.pointerId); mine.addEventListener('pointermove', move); mine.addEventListener('pointerup', end); mine.addEventListener('pointercancel', end);
  };
  const carry = (e, i) => {
    const o = page.i[i], from = at(e), x0 = o.x, y0 = o.y; let moved = false; pick(i);
    const move = e => {
      const [x, y] = at(e); if (!moved && Math.hypot(x - from[0], y - from[1]) < 8) return;
      if (!moved) { moved = true; remember(); tools.hidden = true; mine.classList.add('busy'); }
      o.x = int(x0 + x - from[0], 0, W); o.y = int(y0 + y - from[1], 0, H); nodes[i].setAttribute('transform', place(o));
    };
    const end = () => { mine.removeEventListener('pointermove', move); mine.removeEventListener('pointerup', end); mine.removeEventListener('pointercancel', end); mine.classList.remove('busy'); if (moved) { sel = lay(page.i.splice(i, 1)[0]); show(); } };
    mine.setPointerCapture(e.pointerId); mine.addEventListener('pointermove', move); mine.addEventListener('pointerup', end); mine.addEventListener('pointercancel', end);
  };
  mine.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return; if (tab === 'pens') { e.preventDefault(); if (sel >= 0) pick(-1); sketch(e); return; }
    const g = e.target.closest('[data-i]'); if (g) carry(e, +g.dataset.i); else pick(-1);
  });
  mine.addEventListener('focusin', e => { const g = e.target.closest('[data-i]'); if (g && +g.dataset.i !== sel) pick(+g.dataset.i); });
  mine.addEventListener('keydown', e => {
    const g = e.target.closest('[data-i]'); if (!g) return; const i = +g.dataset.i;
    const by = { ArrowLeft: { x: -16 }, ArrowRight: { x: 16 }, ArrowUp: { y: -16 }, ArrowDown: { y: 16 }, '+': { z: 1.12 }, '=': { z: 1.12 }, '-': { z: 1 / 1.12 } }[e.key];
    if (by) { e.preventDefault(); change(i, by); }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); off(i); $(`[data-tab=${tab}]`).focus(); }
  });
  tools.addEventListener('click', e => {
    const what = e.target.closest('[data-do]')?.dataset.do; if (!what || sel < 0) return;
    if (what === 'off') { off(sel); $(`[data-tab=${tab}]`).focus({ preventScroll: true }); } else change(sel, { turn: { r: 15 }, more: { z: 1.18 }, less: { z: 1 / 1.18 } }[what]);
  });

  /* ---------- the box of supplies ---------- */
  const open = t => { tab = t; book.dataset.tab = t; press('tab', t); if (t === 'pens') pick(-1); else pick(sel); say(HINTS[t]); };
  $$('[data-tab]').forEach(b => b.addEventListener('click', () => open(b.dataset.tab)));
  $$('[data-add]').forEach(b => {
    const [k, n] = b.dataset.add.split(':'); let dragged = false;
    b.addEventListener('click', () => { if (dragged) dragged = false; else add({ k, n }); });
    b.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary) return; const x0 = e.clientX, y0 = e.clientY; let held = null; dragged = false;
      const move = e => {
        if (!held) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return; dragged = true; held = b.firstElementChild.cloneNode(true); held.classList.add('vb-held'); const w = mine.getBoundingClientRect().width / W; const size = sizeOf({ k, n }); held.style.width = size[0] * w + 'px'; held.style.height = size[1] * w + 'px'; book.append(held); }
        held.style.left = e.clientX + 'px'; held.style.top = e.clientY + 'px';
      };
      const end = e => {
        b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', end); b.removeEventListener('pointercancel', end); if (!held) return;
        held.remove(); setTimeout(() => { dragged = false; }, 60); const [x, y] = at(e); if (e.type === 'pointerup' && x > 0 && y > 0 && x < W && y < H) add({ k, n }, { x, y });
      };
      b.setPointerCapture(e.pointerId); b.addEventListener('pointermove', move); b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
    });
  });
  const picked = () => tab === 'words' && page.i[sel]?.k === 'w' ? page.i[sel] : null;
  const restyle = by => { const o = picked(); if (!o) return; remember('words' + sel); Object.assign(o, by); show(); };
  $$('[data-ink]').forEach(b => b.addEventListener('click', () => { ink = +b.dataset.ink; press('ink', ink); restyle({ c: ink }); }));
  $$('[data-font]').forEach(b => b.addEventListener('click', () => { font = b.dataset.font; press('font', font); restyle({ f: font }); }));
  $$('[data-pen]').forEach(b => b.addEventListener('click', () => { pen = b.dataset.pen; press('pen', pen); }));
  text.addEventListener('input', () => { const s = words(text.value, 80); if (s) restyle({ s }); });
  $('[data-box=words]').addEventListener('submit', e => {
    e.preventDefault(); if (picked()) { text.value = ''; pick(-1); return; }
    const s = words(text.value, 80); if (!s) { say('Write something first.'); text.focus(); return; } text.value = ''; add({ k: 'w', s, f: font, c: ink }); text.value = page.i[sel]?.s || '';
  });
  $('.vb-undo').addEventListener('click', () => { if (!past.length) return; page = JSON.parse(past.pop()); tag = ''; sel = -1; show(); say('Undone.'); });
  $('.vb-clear').addEventListener('click', () => { remember(); page = { n: '', t: 0, i: [] }; sel = -1; show(); say('A clean page. Undo brings the old one back.'); });

  /* ---------- everyone's pages ---------- */
  let yours = (kept('visitor-pages') || []); yours = (Array.isArray(yours) ? yours : []).map(o => ({ id: String(o?.id || ''), page: clean(o?.page) })).filter(o => o.id && o.page).slice(0, 30);
  let others = [], leaf = 0, state = '';
  // Newest first, after the welcome page. A page of yours that is already in the shared book is shown once.
  const all = () => {
    const live = new Set(others.map(o => o.ref)); const list = [...others.map(o => ({ ...o, id: yours.find(y => y.id.startsWith(o.ref))?.id })), ...yours.filter(y => !live.has(y.id.slice(0, 8))).map(y => ({ ...y, waiting: true }))];
    return [{ page: FIRST, first: true }, ...list.sort((a, b) => (b.look ? 9e15 : b.page.t) - (a.look ? 9e15 : a.page.t))];
  };
  const date = t => new Date(t).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const look = (n, turn = 0) => {
    turning?.(); const list = all(), was = leaf, old = theirs.firstElementChild; leaf = Math.min(list.length - 1, Math.max(0, n)); const o = list[leaf], now = picture(o.page), flips = turn && old && moves() && was !== leaf;
    if (!flips || turn < 0) theirs.replaceChildren(now); $('.vb-count').textContent = `${leaf + 1} of ${list.length}`; $('.vb-prev').disabled = !leaf; $('.vb-next').disabled = leaf === list.length - 1;
    const who = o.page.n || 'A visitor';
    $('.vb-by').textContent = o.first ? state || (list.length > 1 ? 'The first page' : 'The first page. The next one could be yours.') : o.look ? `${who}, ${date(o.page.t)}. Waiting for your OK in the sheet.` : `${who}, ${date(o.page.t)}` + (o.waiting ? SHARED ? '. Yours. Everyone sees it once I’ve looked at it.' : '. Yours. Only you can see it for now.' : o.id ? '. Yours.' : '');
    $('.vb-out').hidden = !o.id; $('.vb-out').onclick = () => takeOut(o.id);
    if (!flips) return;
    // Both pages in view: the sheet has your page on its front and the other visitor's page on its back. One page in view: it turns away to the left, or comes back.
    const two = wide.matches, on = turn > 0, lands = () => theirs.replaceChildren(now);
    if (two) on ? sheet({ front: still(mine), back: now }).then(lands) : sheet({ front: still(mine), back: old, from: 1, to: 0 });
    else on ? (theirs.replaceChildren(now), sheet({ front: old, back: plain(), ms: 750 })) : (theirs.replaceChildren(old), sheet({ front: now, back: plain(), from: 1, to: 0, ms: 750 }).then(lands));
  };
  $('.vb-prev').addEventListener('click', () => look(leaf - 1, -1)); $('.vb-next').addEventListener('click', () => look(leaf + 1, 1));
  const side = s => { book.dataset.side = s; press('side', s); if (s === 'mine') show(); };
  $$('[data-side]').forEach(b => b.tagName === 'BUTTON' && b.addEventListener('click', () => side(b.dataset.side)));
  const send = async body => { const r = await fetch(SHARED, { method: 'POST', body: JSON.stringify(body) }), a = await r.json(); if (!a.ok) throw Error(a.why || 'refused'); return a; };

  const signing = on => { make.hidden = on; sign.hidden = !on; if (on) { pick(-1); nameBox.value = nameBox.value || page.n; nameBox.focus(); } };
  $('.vb-done').addEventListener('click', () => { if (!page.i.length) { say('Your page is still empty. Add a sticker or draw something first.'); return; } signing(true); say('Last step: sign it, or leave it as it is.'); });
  $('.vb-keep').addEventListener('click', () => { signing(false); say(HINTS[tab]); $('.vb-done').focus(); });
  sign.addEventListener('submit', async e => {
    e.preventDefault(); const button = $('.vb-sign [type=submit]'); if (button.disabled) return;
    const done = clean({ ...page, n: nameBox.value, t: Date.now() }); let id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    if (JSON.stringify(done).length > SIZE_MOST) { say('Your page is too full to save. Take a few things off and try again.'); signing(false); return; }
    if (SHARED) {
      button.disabled = true; button.textContent = 'Leaving it…';
      try { id = (await send({ page: done })).id; } catch { say('Your page didn’t go in. Check your connection and try again. It’s still here.'); return; } finally { button.disabled = false; button.textContent = 'Leave it in the book'; }
    }
    yours.unshift({ id, page: done }); keep('visitor-pages', yours);
    const turns = moves() && wide.matches && [still(mine), picture(done)];
    page = { n: '', t: 0, i: [] }; past = []; sel = -1; nameBox.value = ''; text.value = ''; show(); signing(false);
    if (turns) await sheet({ front: turns[0], back: turns[1], ms: 1100 });
    side(wide.matches ? 'mine' : 'book'); look(all().findIndex(o => o.id === id));
    say(SHARED ? 'Thank you! Your page is in the book. Everyone sees it once I’ve looked at it.' : 'Your page is in the book. Only you can see it for now.'); $(wide.matches ? '.vb-say' : '.vb-by').focus({ preventScroll: true }); // not a button: the Return key that left the page would press it
  });
  // Taking a page out puts it back on the right to change it. What was there before is one Undo away.
  const takeOut = async id => {
    const o = all().find(q => q.id === id); if (!o) return;
    if (SHARED) try { await send({ remove: id }); } catch { say('Your page didn’t come out. Check your connection and try again.'); return; }
    remember(); page = clean(o.page); page.t = 0; nameBox.value = page.n; yours = yours.filter(q => q.id !== id); others = others.filter(q => q.ref !== id.slice(0, 8)); keep('visitor-pages', yours); sel = -1; signing(false); side('mine'); show(); look(Math.min(leaf, all().length - 1)); say('Your page is back on this side. Change it, then leave it again.'); $('.vb-done').focus({ preventScroll: true });
  };

  /* ---------- opening and closing ---------- */
  const fetchPages = async peek => {
    if (!SHARED) return; state = 'Getting everyone’s pages…'; look(leaf);
    try {
      const get = async q => (await fetch(SHARED + q)).json(), [a, b] = await Promise.all([get(''), peek ? get('?look=' + peek) : null]);
      others = (a.pages || []).map(o => ({ ref: String(o?.ref || ''), page: clean(o?.page) })).filter(o => o.page); const one = clean(b?.page); if (one) others.unshift({ ref: 'look', look: true, page: one }); state = '';
    } catch { state = 'The other pages didn’t load. You can still make yours.'; }
    look(all().length > 1 ? 1 : 0);
  };
  // The closed book lifts off the page, comes to the middle and opens. The cover swings over like a board, a loose sheet follows it.
  // Closing runs the same way back, faster.
  const closed = document.querySelector('.gbook'), room = $('.vb-room'), cover = $('.vb-cover'), whole = $('.vb-book'), extras = ['.vb-top', '.vb-kit'].map(q => $(q));
  let moving = [], busy = false;
  const flight = () => {
    const a = closed.getBoundingClientRect(), b = whole.getBoundingClientRect(), x = cover.offsetLeft + cover.offsetWidth / 2, y = cover.offsetTop + cover.offsetHeight / 2;
    const seen = a.width && a.bottom > 0 && a.top < innerHeight, middle = wide.matches ? b.width / 2 - x : 0;
    return { origin: `${x}px ${y}px`, home: seen ? `translate(${a.left + a.width / 2 - b.left - x}px,${a.top + a.height / 2 - b.top - y}px) scale(${closed.offsetWidth / cover.offsetWidth}) rotate(-3deg)` : `translate(${middle}px,40px) scale(.8) rotate(-3deg)`, middle: `translate(${middle}px,0) scale(1) rotate(0deg)` };
  };
  const play = (el, frames, options) => { const a = el.animate(frames, { fill: 'both', ...options }); moving.push(a); return a.finished.catch(() => {}); };
  const settle = () => { moving.forEach(a => a.cancel()); moving = []; turning?.(); book.classList.remove('opening-up', 'past', 'landed'); cover.style.display = ''; whole.style.transformOrigin = ''; busy = false; };
  const SOFT = 'cubic-bezier(.3,.05,.15,1)', SWING = 'cubic-bezier(.5,.02,.2,1)';
  const openBook = async peek => {
    book.showModal(); signing(false); side(peek ? 'book' : 'mine'); open(tab); look(all().length > 1 ? 1 : 0); fetchPages(peek);
    if (!moves()) return;
    busy = true; cover.style.display = 'block'; book.classList.add('opening-up'); const two = wide.matches, f = flight(); whole.style.transformOrigin = f.origin;
    play(room, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' }); extras.forEach((el, i) => play(el, [{ opacity: 0, translate: i ? two ? '46px 0' : '0 60px' : '0 -14px' }, { opacity: 1, translate: '0 0' }], { duration: 520, delay: two ? 980 : 760, easing: SOFT }));
    play(whole, [{ transform: f.home, easing: SOFT }, { transform: f.middle, offset: .42, easing: SWING }, { transform: 'none' }], { duration: two ? 1450 : 900 });
    const swing = play(cover, two ? [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }] : [{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(-140deg)', opacity: 1, offset: .8 }, { transform: 'rotateY(-175deg)', opacity: 0 }], { duration: two ? 980 : 800, delay: two ? 470 : 420, easing: SWING });
    // Once it is past upright the cover belongs under the loose sheet.
    if (two) { setTimeout(() => busy === true && book.classList.add('past'), 900); swing.then(() => busy === true && book.classList.add('landed')); }
    // It lands on the pages everyone left, so that side is only shown once the sheet is down.
    const page2 = two && theirs.firstElementChild, loose = page2 ? sheet({ front: plain(), back: page2, ms: 1000, wait: 680 }) : null;
    await Promise.all([swing, loose]); if (busy !== true || !book.open) return;
    settle(); $$('.vb-cap').forEach(el => el.animate([{ opacity: 0 }, { opacity: 1 }], 260)); seat();
  };
  const closeBook = async () => {
    if (!book.open || busy === 'closing') return; settle(); if (!moves()) { book.close(); return; }
    busy = 'closing'; pick(-1); const two = wide.matches; cover.style.display = 'block'; book.classList.add('opening-up'); const f = flight(); whole.style.transformOrigin = f.origin;
    extras.forEach(el => play(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 180 })); play(room, [{ opacity: 1 }, { opacity: 0 }], { duration: 360, delay: two ? 460 : 380, easing: 'ease-in' });
    play(cover, two ? [{ transform: 'rotateY(-180deg)' }, { transform: 'rotateY(0deg)' }] : [{ transform: 'rotateY(-140deg)', opacity: 0 }, { transform: 'rotateY(-120deg)', opacity: 1, offset: .2 }, { transform: 'rotateY(0deg)', opacity: 1 }], { duration: two ? 560 : 420, easing: SWING });
    await play(whole, [{ transform: 'none', easing: SWING }, { transform: f.middle, offset: .55, easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: f.home }], { duration: two ? 900 : 760 });
    if (book.open) book.close();
  };
  book.addEventListener('close', settle);
  book.addEventListener('cancel', e => { if (busy !== 'closing' && moves()) { e.preventDefault(); closeBook(); } });
  const opener = document.querySelector('[data-guestbook]');
  opener.addEventListener('click', () => openBook()); closed.addEventListener('click', () => { opener.focus({ preventScroll: true }); openBook(); });
  $('.vb-shut').addEventListener('click', closeBook);
  document.querySelector('.hush').addEventListener('click', () => { if (busy || turning) settle(); });
  addEventListener('resize', () => { if (busy !== 'closing') { if (busy || turning) settle(); if (book.open) seat(); } }); document.fonts?.ready.then(() => { if (book.open) show(); });
  const peek = SHARED && location.hash.match(/^#look=([0-9a-f-]{8,40})$/i); if (peek) openBook(peek[1]);
}
