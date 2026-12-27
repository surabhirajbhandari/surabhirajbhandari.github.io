// Stickers that peel off their sheet. The corner curls under the mouse, the sticker folds back as it is pulled, its
// shape stays on the sheet, and a fresh one takes its place. peel() is used by the sticker pack in Beyond Class (below)
// and by the letter in the typewriter (letter.js). The drawings come from pixels.svg.
{
  const root = document.documentElement, FILE = new URL('pixels.svg', document.currentScript.src);
  const moves = () => root.classList.contains('anim') && !root.classList.contains('quiet');
  const N = 240, HALF = N / 2, CURL = [-.8, -.6]; // N: pixels in one finished drawing. CURL: which way a corner folds by itself
  const blank = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
  const tint = (from, color) => { const c = blank(N), g = c.getContext('2d'); g.drawImage(from, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, N, N); return c; };
  const file = fetch(FILE).then(r => r.ok ? r.text() : Promise.reject(r.status)).then(t => new DOMParser().parseFromString(t, 'image/svg+xml'));

  // One sticker: the front with a thin cut line around it, the back, the mark it leaves, and points along its shape
  const made = {};
  const make = name => made[name] ||= file.then(async doc => {
    const s = doc.getElementById(name), pic = new Image();
    pic.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="${s.getAttribute('viewBox')}" shape-rendering="crispEdges">${s.innerHTML}</svg>`); await pic.decode();
    const art = blank(N), a = art.getContext('2d', { willReadFrequently: true }), m = 6; a.drawImage(pic, m, m, N - 2 * m, N - 2 * m);
    const line = tint(art, '#cdc3b3'), front = blank(N), g = front.getContext('2d'); for (let i = 0; i < 8; i++) g.drawImage(line, Math.cos(i * Math.PI / 4) * 1.6, Math.sin(i * Math.PI / 4) * 1.6); g.drawImage(art, 0, 0);
    const d = a.getImageData(0, 0, N, N).data, points = []; for (let y = 0; y < N; y += 6) for (let x = 0; x < N; x += 6) if (d[(y * N + x) * 4 + 3] > 99) points.push([x - HALF, y - HALF]);
    return { front, back: tint(art, '#fffefb'), mark: tint(art, '#e3ddd1'), points };
  });
  const reach = (cut, [dx, dy]) => { let lo = 1e9, hi = -1e9; for (const [x, y] of cut.points) { const p = x * dx + y * dy; if (p < lo) lo = p; if (p > hi) hi = p; } return [lo, hi - lo]; };

  // Draws a sticker folded back by “lift” (0 flat, 1 turned over) toward d. The canvas is twice the sticker’s size, so a fold has room
  const spare = blank(N * 2);
  const half = (g, [dx, dy], f, side) => { const L = N * 3, far = f + side * L; g.beginPath(); g.moveTo(dx * f - dy * L, dy * f + dx * L); g.lineTo(dx * f + dy * L, dy * f - dx * L); g.lineTo(dx * far + dy * L, dy * far - dx * L); g.lineTo(dx * far - dy * L, dy * far + dx * L); g.closePath(); g.clip(); };
  const draw = (canvas, cut, d, lift, { mark = 0, show = 1, high = 0 } = {}) => {
    const g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N * 2, N * 2); g.translate(N, N);
    if (mark) { g.globalAlpha = mark; g.drawImage(cut.mark, -HALF, -HALF); }
    if (!show) return; g.globalAlpha = show;
    const shade = (blur, y, dark) => { g.shadowColor = `rgba(58,31,10,${dark})`; g.shadowBlur = blur; g.shadowOffsetY = y; };
    if (lift <= .002) { if (high) shade(6 + 20 * high, 3 + 13 * high, .34); g.drawImage(cut.front, -HALF, -HALF); g.shadowColor = 'transparent'; g.globalAlpha = 1; return; }
    const [lo, span] = reach(cut, d), f = lo + span * lift, [dx, dy] = d;
    g.save(); half(g, d, f, 1); if (high) shade(26, 16, .3); g.drawImage(cut.front, -HALF, -HALF); g.restore();
    const s = spare.getContext('2d'); s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, N * 2, N * 2); s.translate(N, N); s.save();
    s.transform(1 - 2 * dx * dx, -2 * dx * dy, -2 * dx * dy, 1 - 2 * dy * dy, 2 * f * dx, 2 * f * dy); half(s, d, f, -1); s.drawImage(cut.back, -HALF, -HALF); s.restore();
    const wide = Math.max(14, Math.min(span * lift, span)), light = s.createLinearGradient(dx * f, dy * f, dx * (f + wide), dy * (f + wide));
    [[0, '#b9b0a1'], [.13, '#e9e3d8'], [.34, '#ffffff'], [.62, '#f6f2ea'], [1, '#ddd6c9']].forEach(([at, c]) => light.addColorStop(at, c));
    s.globalCompositeOperation = 'source-atop'; s.fillStyle = light; s.fillRect(-N, -N, N * 2, N * 2);
    g.shadowColor = 'rgba(58,31,10,.36)'; g.shadowBlur = 16; g.shadowOffsetX = dx * 5; g.shadowOffsetY = dy * 5 + 5; g.drawImage(spare, -N, -N); g.shadowColor = 'transparent'; g.shadowOffsetX = 0; g.globalAlpha = 1;
  };
  const run = (time, step) => new Promise(done => { if (!moves()) { step(1); done(); return; } let t0; const tick = t => { t0 ??= t; const k = Math.min(1, (t - t0) / time); step(1 - (1 - k) ** 3); if (k < 1) requestAnimationFrame(tick); else done(); }; requestAnimationFrame(tick); });

  // peel(button, name, { size: () => px once it is off, host, drop(x, y, turn) → true if it stuck, tap(button) })
  const peel = async (button, name, { size, host = document.body, drop, tap }) => {
    const cut = await make(name), canvas = blank(N * 2); canvas.className = 'peel'; canvas.setAttribute('aria-hidden', true); button.replaceChildren(canvas); button.classList.add('peels');
    let d = CURL, lift = 0, turn = 0, away = false, busy = false, over = false, down = null, held = null, dragged = false;
    const paint = o => draw(canvas, cut, d, lift, { mark: lift > .002 ? 1 : 0, ...o }); paint();
    const glide = (to, time = 240) => { const me = ++turn, from = lift; return run(time, k => { if (me === turn && !away) { lift = from + (to - from) * k; paint(); } }); };
    const refill = async () => { await new Promise(r => setTimeout(r, moves() ? 420 : 0)); lift = 0; d = CURL; await run(320, k => draw(canvas, cut, d, 0, { mark: 1, show: k })); away = busy = false; paint(); if (over && moves()) glide(.24); };
    const hold = (x, y) => {
      const c = blank(N * 2), w = size(), was = button.offsetWidth; c.className = 'peel-held'; c.style.width = c.style.height = w * 2 + 'px'; host.append(c); const way = d, tilt = Math.random() * 18 - 9;
      const at = (x, y) => { c.style.transform = `translate(${x - w}px,${y - w}px)`; }; at(x, y);
      run(300, k => { draw(c, cut, way, .7 * (1 - k), { high: 1 }); c.style.rotate = tilt * k + 'deg'; c.style.scale = was / w + (1.06 - was / w) * k; }); return { c, at, tilt, x, y };
    };
    const lie = async h => { await run(150, k => draw(h.c, cut, d, 0, { high: 1 - k })); h.c.remove(); };
    const back = async h => { const r = button.getBoundingClientRect(), x = h.x, y = h.y; await run(320, k => { h.at(x + (r.x + r.width / 2 - x) * k, y + (r.y + r.height / 2 - y) * k); h.c.style.opacity = 1 - k * .6; }); h.c.remove(); };

    button.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; over = true; if (!down && !busy && moves()) { d = CURL; glide(.24); } });
    button.addEventListener('pointerleave', () => { over = false; if (!down && !busy) glide(0); });
    button.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary || busy) return; down = [e.clientX, e.clientY]; dragged = false; button.setPointerCapture(e.pointerId); });
    button.addEventListener('pointermove', e => {
      if (!down) return; if (held) { held.x = e.clientX; held.y = e.clientY; held.at(e.clientX, e.clientY); return; }
      const vx = e.clientX - down[0], vy = e.clientY - down[1], far = Math.hypot(vx, vy); if (far < 5) return; dragged = true; turn++;
      const k = lift < .06 ? 1 : .3, mx = d[0] * (1 - k) + vx / far * k, my = d[1] * (1 - k) + vy / far * k, m = Math.hypot(mx, my) || 1; d = [mx / m, my / m]; // the fold swings after the hand
      lift = Math.min(.7, (far - 4) / (button.offsetWidth * .82)); paint();
      if (lift >= .7) { away = busy = true; held = hold(e.clientX, e.clientY); draw(canvas, cut, d, 0, { mark: 1, show: 0 }); }
    });
    const end = async e => {
      if (!down) return; down = null; const h = held; held = null; if (dragged) setTimeout(() => { dragged = false; }, 60); if (!h) { if (dragged) glide(over && moves() ? .24 : 0); return; }
      if (e.type === 'pointerup' && drop(h.x, h.y, h.tilt)) lie(h); else await back(h); refill();
    };
    button.addEventListener('pointerup', end); button.addEventListener('pointercancel', end);
    // a tap or the Enter key peels it too
    button.addEventListener('click', async () => {
      if (dragged || busy) return; busy = true; d = CURL; await glide(.7, 300); away = true; draw(canvas, cut, d, 0, { mark: 1, show: 0 });
      await tap(button, (x, y) => { const r = button.getBoundingClientRect(), h = hold(r.x + r.width / 2, r.y + r.height / 2), x0 = h.x, y0 = h.y; return run(520, k => h.at(x0 + (x - x0) * k, y0 + (y - y0) * k - Math.sin(k * Math.PI) * 46)).then(() => { lie(h); return h.tilt; }); }); refill();
    });
  };
  window.peel = peel;

  // The sticker pack on the cork board. Stickers go anywhere on the board, can be moved again, and go back on the sheet
  const sheet = document.querySelector('.pack'), board = document.querySelector('.page');
  if (sheet && board) {
    const NAMES = { pup: 'Puppy', lotus: 'Lotus', momo: 'Momo', needle: 'Space Needle', bow: 'Bow', heart: 'Heart', berry: 'Strawberry' };
    const list = sheet.querySelector('.pack-list'), clear = sheet.querySelector('.pack-clear'), said = sheet.querySelector('[role=status]'), tidy = board.querySelector('.tidy'), stuck = new Set(); let top = 20;
    const size = () => list.querySelector('.pack-one').offsetWidth, inside = (el, x, y) => { const r = el.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; };
    const count = () => { clear.hidden = !stuck.size; };
    const remove = (b, soft) => { stuck.delete(b); count(); if (soft && moves()) b.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .6 }], { duration: 180 }).finished.then(() => b.remove()); else b.remove(); };
    const stick = async (name, x, y, tilt) => {
      const b = document.createElement('button'), c = blank(N * 2), w = size(), r = board.getBoundingClientRect(); let px = x - r.left - r.width / 2, py = y - r.top;
      const put = () => { px = Math.max(w / 2 - r.width / 2, Math.min(board.offsetWidth / 2 - w / 2, px)); py = Math.max(w / 2, Math.min(board.offsetHeight - w / 2, py)); b.style.left = `calc(50% + ${px - w / 2}px)`; b.style.top = py - w / 2 + 'px'; };
      b.type = 'button'; b.className = 'stuck'; b.setAttribute('aria-label', NAMES[name] + ' sticker. Arrow keys move it, Delete takes it off'); b.style.width = b.style.height = w + 'px'; b.style.rotate = tilt + 'deg'; b.style.zIndex = ++top; c.className = 'peel'; b.append(c); put();
      const cut = await make(name), paint = high => draw(c, cut, CURL, 0, { high }); paint(.04); board.append(b); stuck.add(b); count();
      let from = null;
      b.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary) return; from = [e.clientX - px, e.clientY - py]; b.setPointerCapture(e.pointerId); b.style.zIndex = ++top; b.classList.add('held'); paint(1); });
      b.addEventListener('pointermove', e => { if (from) { px = e.clientX - from[0]; py = e.clientY - from[1]; put(); } });
      const end = e => { if (!from) return; from = null; b.classList.remove('held'); paint(.04); if (e.type === 'pointerup' && inside(sheet, e.clientX, e.clientY)) remove(b, true); };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
      b.addEventListener('keydown', e => { const go = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (go) { e.preventDefault(); px += go[0] * 12; py += go[1] * 12; put(); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(b); said.textContent = NAMES[name] + ' sticker taken off.'; list.querySelector(`[data-name=${name}]`).focus(); } });
    };
    const full = () => { if (stuck.size < 40) return false; said.textContent = 'The board is full of stickers. Put some back first.'; return true; };
    // where a tapped sticker lands: beside the sheet, on whichever side has room
    const spot = () => { const s = sheet.getBoundingClientRect(), b = board.getBoundingClientRect(), w = size(), r = Math.random, sides = []; if (s.left - b.left > w * 1.1) sides.push(() => [s.left - w * (.62 + r() * .3), s.top + r() * s.height]); if (b.right - s.right > w * 1.1) sides.push(() => [s.right + w * (.62 + r() * .3), s.top + r() * s.height]); if (!sides.length) sides.push(() => [s.left + w / 2 + r() * (s.width - w), s.bottom + w * (.2 + r() * .5)]); return sides[Math.floor(r() * sides.length)](); };
    for (const name in NAMES) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pack-one'; b.dataset.name = name; b.setAttribute('aria-label', `Peel off a sticker: ${NAMES[name]}`); list.insertBefore(b, clear.parentElement);
      peel(b, name, { size, drop: (x, y, tilt) => { if (!inside(board, x, y) || inside(sheet, x, y) || full()) return false; stick(name, x, y, tilt); return true; },
        tap: async (_, fly) => { if (full()) return; const [x, y] = spot(), tilt = await fly(x, y); stick(name, x, y, tilt); said.textContent = NAMES[name] + ' sticker added to the board.'; } }).catch(() => { sheet.hidden = true; });
    }
    const all = () => [...stuck].forEach(b => remove(b, true)); clear.addEventListener('click', () => { all(); said.textContent = 'All stickers are back on the sheet.'; list.querySelector('.pack-one').focus({ preventScroll: true }); }); tidy?.addEventListener('click', all);
    sheet.hidden = false;
  }
}
