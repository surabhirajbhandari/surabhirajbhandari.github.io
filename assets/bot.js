// The puppy in a frog hood, in the corner of every page. Point at it and it hops off and comes back. Click it and it talks:
// it asks about your day, says something kind, or tells you Surabhi is looking for an internship.
// It is drawn here, pixel by pixel. Each letter below is one color.
{
  const COLORS = { o: '#6b4032', a: '#fffaf1', b: '#e3aa6e', c: '#cf8f55', d: '#eddcc6', e: '#f7b3ae', f: '#4f6a28', g: '#b9d088', h: '#ffffff', i: '#d6e6af', j: '#94b05c', k: '#8a6a66', l: '#33201f', m: '#35432a', n: '#7a5446', p: '#f0899c', q: '#c9566f', r: '#5a3226', s: '#a4663f', t: '#c08155', u: '#8f3556', v: '#ee8fae', w: '#fbdbe5' };
  // name: x, y, rows. The whole puppy is 38 wide and 36 tall. Later parts are painted over earlier ones.
  const ART = {
    'tail a': [23, 20, ['..........ooo.', '.........oaaao', '.........oaaao', '........oaaaao', '........oaaaao', '........obaaao', '.......obbbbo.', '......obbbbbo.', '..oooobbbbbbo.', '.obbbbbbbbbo..', 'obbbbbbbbbo...', 'obbbbbbbbo....', '.obbbbooo.....', '..oooo........']],
    'tail b': [23, 20, ['......ooo..', '.....oaaao.', '.....oaaaao', '.....oaaaao', '......oaaao', '......oaabo', '......obbbo', '.....obbbbo', '..ooobbbbbo', '.obbbbbbbo.', 'obbbbbbbo..', 'obbbbbbbo..', '.obbbooo...', '..ooo......']],
    'sit': [8, 21, ['.........oooo.........', '......ooobbbbooo......', '.....obbbbbbbbbbo.....', '....obbbbaaaabbbbo....', '...obbbbaaaaaabbbbo...', '...obbbaaaaaaaabbbo...', '..obbbbaaaaaaaabbbbo..', '..obbbaaaaaaaaaabbbo..', '..obbbaaaaaaaaaabbbo..', '.ooobbaaaaooaaaabbooo.', 'occccoaaaaooaaaaocccco', 'occccoaaaaooaaaaocccco', 'occccoaaaaooaaaaocccco', '.occccaddaooaddacccco.', '..oooooooooooooooooo..']],
    'sit one': [8, 21, ['.........oooo.........', '......ooobbbbooo......', '.....obbbbbbbbbbo.....', '....obbbbaaaabbbbo....', '...obbbbaaaaaabbbbo...', '...obbbaaaaaaaabbbo...', '..obbbbaaaaaaaabbbbo..', '..obbbbaaaaaaaaabbbo..', '..obbbbaaaaaaaaabbbo..', '.ooobbbaaaaoaaaabbooo.', 'occccccaaaaoaaaaocccco', 'occccccaaaaoaaaaocccco', 'occccaaaaaaoaaaaocccco', '.occcaaaaaaoaddacccco.', '..oooooooooooooooooo..']],
    'hop': [7, 21, ['.........oooooo.........', '.......oobbbbbboo.......', '......obbbbbbbbbbo......', '...ooobbbbaaaabbbbooo...', '..oaaabbbaaaaaabbbaaao..', '.oaaaaabaaaaaaaabaaaaao.', 'oaaaaaabaaaaaaaabaaaaaao', 'oaaaaabbaaaaaaaabbaaaaao', '.oaaoobbaaaaaaaabbooaao.', '..oo.obbbaaaaaabbbo.oo..', '.....obbbbaaaabbbbo.....', '.....obbbboooobbbbo.....', '....oaaaaao..oaaaaao....', '....oaaaaao..oaaaaao....', '.....ooooo....ooooo.....']],
    'hood': [4, 0, ['...fffff..............fffff...', '..fgggggf............fgggggf..', '.fggghgggf...ffff...fggghgggf.', 'fgghhhhhggfffggggfffgghhhhhggf', 'fgghhhhhgggggggggggggghhhhhggf', 'fghhhhhhhgggggggggggghhhhhhhgf', 'fgghhhhhgggggggggggggghhhhhggf', 'fgghhhhhiiiiijggjggggghhhhhggf', '.fggiiiiiiiiiiggggggggggggggf.', '..fggiiiiiiiiggggggggggggggf..', '.fggggggggffffffffffgggggggjf.', '.fggggggffbbbbaabbbbffgggggjf.', '.fgggggfbbbbbbaabbbbbbfggggjf.', 'fgggggfbbbbbbbaabbbbbbbfgggjjf', 'fggggfbbbbbbbbaabbbbbbbbfggjjf', 'fggggfbbbbbbbbaabbbbbbbbfggjjf', '.fgggfbbbbbbbaaaabbbbbbbfggjf.', '.fgggfbbbbbbaaaaaabbbbbbfggjf.', '.fgggfbeebbaaklllaabbeebfggjf.', '..fggfbbbbaaallllaaabbbbfggf..', '..fggffbbbaaaallaaaabbbffggf..', '...fggffbbaalallalaabbffggf...', '....fjjffbbaalaalaabbffjjf....', '.....ffjjffbddddddbffjjff.....', '.......ffjjffffffffjjff.......', '.........fffjjjjjjfff.........', '............ffffff............']],
    'frog open': [8, 4, ['mmh................mmh', 'mmh................mmh', 'mmm................mmm', 'mmm................mmm']],
    'frog shut': [7, 6, ['mmmmm..............mmmmm']],
    'ears down': [6, 11, ['..rrr................rrr..', '.rssr................rssr.', 'rstsr................rstsr', 'rstsr................rstsr', 'rsssr................rsssr', 'rssr..................rssr', '.rr....................rr.']],
    'ears up': [4, 10, ['.rrr......................rrr.', 'rsssrrr................rrrsssr', 'rsttsssr..............rsssttsr', '.rrssssr..............rssssrr.', '...rrrr................rrrr...']],
    'eyes open': [13, 14, ['hll......hll', 'lll......lll', 'lln......lln']],
    'eyes shut': [13, 16, ['lll......lll']],
    'eyes glad': [12, 15, ['.ll........ll.', 'l..l......l..l']],
    'tongue': [17, 22, ['.pp.', 'qppq', 'qppq', '.qq.']],
    'bow': [12, 24, ['.uuu......uuu.', 'uvvvu.uu.uvvvu', 'uvwvvuwvuvvwvu', 'uvwvvuvvuvvwvu', 'uvvvu.uu.uvvvu', '.uuu......uuu.']],
    'paw up': [3, 19, ['..ooo......', '.oaaao.....', 'oaaeaao....', 'oaeaaao....', '.oaaabbo...', '.obbbbbo...', '..obbbbbo..', '...obbbbo..', '....obbbbo.', '.....obbbbo', '......obbo.', '.......oo..']]
  };
  const PRINT = [0, 0, ['.o.o.', 'o.o.o', '.ooo.', 'ooooo', '.o.o.']];
  const NS = 'http://www.w3.org/2000/svg', root = document.documentElement, base = new URL('../', document.currentScript.src);
  const node = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent?.append(n); return n; };
  const paint = ([x0, y0, rows], parent, one) => {
    const runs = {};
    rows.forEach((row, y) => { for (let x = 0; x < row.length;) { const c = row[x]; let n = 1; while (row[x + n] === c) n++; if (c !== '.') (runs[c] ||= []).push(`M${x0 + x} ${y0 + y}h${n}v1h-${n}z`); x += n; } });
    for (const c in runs) node('path', { d: runs[c].join(''), fill: one || COLORS[c] }, parent);
  };
  // Everything from the hood to the bow nods together, so it sits in a group of its own.
  const pic = node('svg', { viewBox: '0 0 38 36', 'aria-hidden': true, 'shape-rendering': 'crispEdges' }); let head = null;
  for (const name in ART) { if (name === 'hood') head = node('g', { class: 'pup-head' }, pic); if (name === 'paw up') head = null; paint(ART[name], node('g', { class: 'pup-' + name.replace(' ', '-') }, head || pic)); }

  const home = document.body.classList.contains('home');
  const bot = document.createElement('div'), face = document.createElement('button'), body = document.createElement('span'), card = document.createElement('div');
  bot.className = 'bot'; face.type = 'button'; face.className = 'bot-face'; face.setAttribute('aria-label', 'Puppy in a frog hood. Click to talk'); face.setAttribute('aria-expanded', 'false');
  body.className = 'bot-body'; body.append(pic); face.append(body);
  card.className = 'bot-card'; card.hidden = true; card.setAttribute('role', 'status'); bot.append(card, face); document.body.append(bot);

  const lively = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !root.classList.contains('quiet');
  const pose = p => { if (bot.dataset.pose !== p) bot.dataset.pose = p; };
  pose('stand');
  // On the homepage the tail keeps wagging until Pause is pressed. The other pages have no Pause button, so there the puppy only moves for a few seconds.
  let nap = 0; const wake = () => { bot.classList.add('awake'); clearTimeout(nap); if (!home) nap = setTimeout(() => bot.classList.remove('awake'), 4600); }; wake();

  /* ---------- hopping ---------- */
  let flight = null, last = -1e9, turn = 0;
  const fade = (el, frames, duration) => { document.body.append(el); el.animate(frames, { duration, easing: 'ease-in' }).finished.catch(() => {}).finally(() => el.remove()); };
  // a paw print where it lands
  const print = (x, y) => { const p = node('svg', { viewBox: '0 0 5 5', class: 'bot-print', 'aria-hidden': true, 'shape-rendering': 'crispEdges' }); paint(PRINT, p, '#e07f9f'); p.style.left = x + 'px'; p.style.top = y + 'px'; fade(p, [{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0 }], 1500); };
  // little puffs to both sides after a big fall
  const puff = (x, y, w) => { for (let i = 0; i < 8; i++) { const p = document.createElement('i'), side = i % 2 ? 1 : -1; p.className = 'bot-puff'; p.style.cssText = `left:${x + side * w * .3}px;top:${y - 6}px;--s:${4 + i % 3 * 2}px`; fade(p, [{ transform: 'none', opacity: 1 }, { transform: `translate(${side * (14 + i * 6)}px,${-6 - i % 4 * 7}px) scale(.4)`, opacity: 0 }], 520); } };
  // A trip is written as steps. trip() keeps where the puppy is, the picture frames, and when its feet are off the ground.
  const trip = () => {
    let t = 0, x = 0, y = 0; const frames = [], air = [];
    const put = (r = 0, sx = 1, sy = 1, dx = x, dy = y) => frames.push({ t, transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${sx},${sy})` });
    put();
    const T = {
      frames, air, get ms() { return t; },
      wait(ms, r) { t += ms; put(r); return T; },
      squash(ms, sx = 1.08, sy = .88) { t += ms * .4; put(0, sx, sy); t += ms * .6; put(); return T; },
      jump(nx, ny) { t += .01; x = nx; y = ny; put(); return T; },
      slide(nx, ms, r = 0) { t += ms; x = nx; put(r); return T; },
      hop(nx, ny, up, ms, mark = 'print') { const x0 = x, y0 = y, from = t, way = Math.sign(nx - x); for (let i = 1; i <= 10; i++) { const f = i / 10; t = from + ms * f; put(way * 7 * Math.cos(f * Math.PI) * -1 * (f < 1), 1, 1, x0 + (nx - x0) * f, y0 + (ny - y0) * f - 4 * up * f * (1 - f)); } x = nx; y = ny; air.push([from, t, from + ms * .5, mark]); return T; },
      leap(high, ms, away) { const from = t; t += ms * .1; for (let i = 0; i <= 12; i++) { const f = i / 12; t = from + ms * f; put(0, .95, 1.06, x, -high * (1 - (1 - f) ** 2)); } t += away; const top = t; for (let i = 0; i <= 12; i++) { const f = i / 12; t = top + ms * f; put(0, 1, 1, x, -high * (1 - f * f)); } air.push([from, t, from + ms, 'puff']); return T; }
    };
    return T;
  };
  // dir is 1 when the open side of the page is on its right. near and far are how much room there is to leave on each side.
  const WAYS = [
    // hops along the whole page, up on the icon bar if there is one, off one side and back in from the other
    ({ dir, far, near, floor }) => { const T = trip().squash(140), n = Math.max(3, Math.min(8, Math.round(far / 190))); for (let k = 1; k <= n; k++) { const x = dir * far * k / n; T.hop(x, k < n ? floor(x) : 0, 52, 330).squash(70); } return T.jump(-dir * near, 0).wait(240).hop(0, 0, 44, 400, '').squash(150); },
    // one big frog leap over the top of the page
    ({ tall }) => trip().squash(420, 1.14, .74).leap(tall + 30, 520, 480).squash(240, 1.18, .72).hop(.01, 0, 20, 240, '').squash(110),
    // runs off the near side, peeks in, and comes back
    ({ dir, near, wide }) => trip().squash(140).hop(-dir * near * .5, 0, 36, 260).squash(60).hop(-dir * near, 0, 36, 260, '').wait(520).slide(-dir * (near - wide * .8), 240, dir * 13).wait(760, dir * 13).slide(-dir * near, 170).wait(260).hop(0, 0, 46, 420, '').squash(150)
  ];
  const go = () => {
    if (flight || !lively()) return;
    const r = face.getBoundingClientRect(), dir = r.left + r.width / 2 < innerWidth / 2 ? 1 : -1, toRight = innerWidth - r.left + 20, toLeft = r.right + 20, bar = document.querySelector('.dock')?.getBoundingClientRect(), mid = r.left + r.width / 2;
    // The icon bar is only a step up when it is well above the feet. On phones the puppy already sits on it.
    const floor = x => bar && bar.bottom > 0 && r.bottom - bar.top > 24 && mid + x > bar.left - r.width * .1 && mid + x < bar.right + r.width * .1 ? bar.top - r.bottom + 3 : 0;
    const T = WAYS[turn++ % WAYS.length]({ dir, far: dir > 0 ? toRight : toLeft, near: dir > 0 ? toLeft : toRight, tall: r.bottom, wide: r.width, floor }), ms = T.ms;
    wake(); const now = flight = body.animate(T.frames.map(({ t, transform }) => ({ offset: Math.min(1, t / ms), transform })), { duration: ms });
    // The pose follows the same clock: ears up while the feet are off the ground.
    let up = null; const watch = () => {
      if (flight !== now) return; const t = now.currentTime || 0, a = T.air.find(([from, to]) => t >= from && t < to);
      if (a) pose(t < a[2] ? 'hop' : 'fall'); else { pose('stand'); if (up && up[3]) { const b = body.getBoundingClientRect(), x = b.left + b.width / 2; if (x > 0 && x < innerWidth) up[3] === 'puff' ? puff(x, b.bottom, r.width) : print(x, b.bottom); } } up = a; requestAnimationFrame(watch);
    }; requestAnimationFrame(watch);
    now.finished.then(() => { pose('glad'); setTimeout(() => bot.dataset.pose === 'glad' && card.hidden && pose('stand'), 1300); }, () => card.hidden && pose('stand')).finally(() => { flight = null; last = performance.now(); });
  };
  face.addEventListener('pointerenter', e => { wake(); if (e.pointerType !== 'touch' && card.hidden && performance.now() - last > 1500) { if (lively()) go(); else pose('glad'); } });
  face.addEventListener('pointerleave', () => { if (!flight && card.hidden) pose('stand'); });

  /* ---------- talking ---------- */
  const MAIL = 'mailto:surabhi1@uw.edu', CV = new URL('images/SurabhiR_Resume.pdf', base).href;
  const KIND = ['Lotuses grow out of mud. You can have a messy day too.', 'You don’t have to bloom every day.', 'Small steps still count. So do small hops.', 'Drink some water. I’ll sit and stay.', 'Be as gentle with yourself as you would be with a puppy.', 'I hope something makes you smile today.'].sort(() => Math.random() - .5);
  const DAY = { Good: 'Yay! My tail won’t stop wagging.', Long: 'Then sit with me a minute. I’m a good listener.', 'Just started': 'A whole day ahead, then. Go gently.' };
  let step = 0, kind = 0;
  const say = (text, ...acts) => {
    const p = document.createElement('p'), row = document.createElement('div'), shut = document.createElement('button'); p.textContent = text; p.tabIndex = -1; row.className = 'bot-acts';
    shut.type = 'button'; shut.className = 'bot-shut'; shut.setAttribute('aria-label', 'Close'); shut.addEventListener('click', () => { hush(); face.focus({ preventScroll: true }); });
    acts.forEach(([label, does]) => { const a = document.createElement(typeof does === 'string' ? 'a' : 'button'); a.textContent = label; if (a.tagName === 'A') a.href = does; else { a.type = 'button'; a.addEventListener('click', does); } row.append(a); });
    card.replaceChildren(shut, p, row); const first = card.hidden; card.hidden = false; face.setAttribute('aria-expanded', 'true'); pose(step % 2 ? 'wave' : 'glad'); wake();
    if (lively()) card.animate(first ? [{ opacity: 0, transform: 'translateY(10px) scale(.94)' }, { opacity: 1, transform: 'none' }] : [{ transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  };
  const hush = () => { if (card.hidden) return; card.hidden = true; face.setAttribute('aria-expanded', 'false'); if (!flight) pose('stand'); };
  // After a button inside the card is used, the card is redrawn, so the keyboard is taken to the new words.
  const next = () => { talk(); card.querySelector('p').focus({ preventScroll: true }); };
  const talk = () => {
    const at = step++ % 4;
    if (at === 0) say('Woof! I mean, hi. How was your day?', ...Object.keys(DAY).map(k => [k, () => { say(DAY[k], ['Tell me more', next]); card.querySelector('p').focus({ preventScroll: true }); }]));
    else if (at === 1) say('Surabhi is looking for a Summer 2027 internship in product design, UX or PM. Want to say hello?', ['Email Surabhi', MAIL], ['See the resume', CV]);
    else say(KIND[kind++ % KIND.length], ['Another one', next], ['Email Surabhi', MAIL]);
  };
  face.addEventListener('click', () => { flight?.cancel(); talk(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden && !document.querySelector('dialog[open]')) { const inside = card.contains(document.activeElement); hush(); if (inside) face.focus({ preventScroll: true }); } });
  document.addEventListener('pointerdown', e => { if (!bot.contains(e.target)) hush(); });
  document.querySelector('.hush')?.addEventListener('click', () => { flight?.cancel(); });
}
