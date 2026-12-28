// The typewriter at the end of the page. A click opens it big: it types “Dear Subi,” by itself, the keys go down while a
// visitor writes, stickers can be stuck on the paper, and the letter is sent to Subi’s email address.
{
  // Where letters go. data-send on the footer is the web address of the script in tools/letters.gs, which emails them.
  // The visitor stays on the page. While it is empty, letters cannot be sent yet and the paper says so.
  const foot = document.querySelector('.letters'), TO = 'surabhi1@uw.edu', HELLO = 'Dear Subi,', MOST = 3000, STICKERS_MOST = 14;
  const root = document.documentElement, small = foot.querySelector('.tw'), line = foot.querySelector('.tw-line'), opener = foot.querySelector('.tw-open');
  const moves = () => root.classList.contains('anim') && !root.classList.contains('quiet');
  const wait = t => new Promise(r => setTimeout(r, t));

  /* ---------- the machine ---------- */
  // [letters, middle of the first key, top], in the pixels of the first picture: the machine is 664 wide and 512 high
  const ROWS = [['QWERTYUIOP’', 122, 293], ['?ASDFGHJKL!', 104, 337], [',ZXCVBNM.;-', 128, 381]], NEAR = { "'": '’', '"': '’', ':': ';', 1: 'Q', 2: 'W', 3: 'E', 4: 'R', 5: 'T', 6: 'Y', 7: 'U', 8: 'I', 9: 'O', 0: 'P', '@': '?', '–': '-', '_': '-' };
  const keysOf = tw => {
    const box = tw.querySelector('.tw-keys'), by = {};
    ROWS.forEach(([row, x, y]) => [...row].forEach((c, i) => { const k = document.createElement('i'); k.textContent = c; k.dataset.c = c; k.style.left = (x + 42.1 * i - 23) / 6.64 + '%'; k.style.top = y / 5.12 + '%'; box.append(by[c] = k); }));
    const bar = document.createElement('i'); bar.className = 'bar'; bar.dataset.c = ' '; box.append(by[' '] = bar);
    const arm = tw.querySelector('.tw-arm');
    return c => {
      const k = by[c.toUpperCase()] || by[NEAR[c]] || (/\s/.test(c) ? bar : null); if (!k) return;
      k.classList.add('down'); clearTimeout(k.up); k.up = setTimeout(() => k.classList.remove('down'), 110);
      if (k !== bar) { arm.classList.remove('hit'); void arm.offsetWidth; arm.classList.add('hit'); }
    };
  };

  // On the page it types its greeting once, when you get there
  const tap = keysOf(small), little = document.querySelector(".sub .tw"); if (little) keysOf(little); small.classList.add('ready');
  if (moves()) {
    line.textContent = '\u200b'; line.setAttribute('aria-label', HELLO);
    new IntersectionObserver(async ([e], eye) => {
      if (!e.isIntersecting) return; eye.disconnect(); line.classList.add('on'); await wait(500);
      for (let i = 1; i <= HELLO.length; i++) { if (!moves()) { line.textContent = HELLO; break; } line.textContent = HELLO.slice(0, i); tap(HELLO[i - 1]); await wait(90 + Math.random() * 80); }
    }, { threshold: .6 }).observe(line);
  }

  /* ---------- opened big ---------- */
  const NAMES = { momo: 'Momo', lotus: 'Lotus', pup: 'Puppy', fairy: 'Fairy', peak: 'Mountain', matcha: 'Matcha', heart: 'Heart', berry: 'Strawberry' };
  let big, press, text, feed, paper, sheet, say, stuck = [], typing = 0, art;
  const $ = q => big.querySelector(q);

  const build = () => {
    big = document.createElement('dialog'); big.className = 'lt'; big.setAttribute('aria-labelledby', 'lt-t');
    big.innerHTML = `<div class="lt-back"></div>
      <button class="lt-shut" type="button">Close</button>
      <div class="tw"><div class="lt-feed"><div class="tw-paper"><h2 id="lt-t">Say hello</h2>
        <textarea aria-label="Your letter to Subi" maxlength="${MOST}" spellcheck="true"></textarea>
        <label class="lt-sign">From <input name="name" type="text" maxlength="60" autocomplete="name" placeholder="your name"></label>
        <label class="lt-sign lt-mail">Email <input name="email" type="email" maxlength="120" autocomplete="email" placeholder="your email" required></label></div></div>
        <div class="tw-m">${small.querySelector('.tw-m').innerHTML}</div></div>
      <div class="lt-side"><div class="lt-pack" role="group" aria-label="Stickers for your letter"><p>Add sticker</p></div><button class="btn lt-send" type="button">Send letter</button></div>
      <p class="lt-say" role="status"></p>`;
    $('.tw-keys').replaceChildren(); document.body.append(big); press = keysOf($('.tw'));
    [text, feed, paper, sheet, say] = ['textarea', '.lt-feed', '.tw-paper', '.lt-pack', '.lt-say'].map($);

    // the paper comes up as the letter gets longer
    const grow = () => { const was = paper.offsetHeight; text.style.height = 'auto'; text.style.height = text.scrollHeight + 'px'; const more = paper.offsetHeight - was; if (more > 0 && more < 90 && moves()) paper.animate([{ translate: `0 ${more}px` }, { translate: '0 0' }], { duration: 140, easing: 'ease-out' }); };
    big.grow = grow;
    text.addEventListener('beforeinput', () => { if (typing) finish(); });
    text.addEventListener('input', e => { grow(); if (e.data) press(e.data.slice(-1)); else if (e.inputType === 'insertLineBreak') press(' '); if (text.selectionStart === text.value.length) feed.scrollTop = feed.scrollHeight; });
    big.addEventListener('input', e => { if (e.target !== text) { e.target.removeAttribute('aria-invalid'); if (e.data) press(e.data.slice(-1)); } note(''); });
    // the drawn keys write too
    $('.tw-keys').addEventListener('pointerdown', e => {
      const c = e.target.dataset?.c; if (!c || big.classList.contains('sent')) return; e.preventDefault(); if (typing) finish(); if (text.value.length >= MOST) return;
      const at = text.selectionStart, start = !at || /[.!?\n]\s*$/.test(text.value.slice(0, at)); text.setRangeText(start ? c : c.toLowerCase(), at, text.selectionEnd, 'end'); press(c); grow(); note('');
    });
    $('.lt-shut').addEventListener('click', close); big.addEventListener('cancel', e => { e.preventDefault(); close(); });
    $('.lt-send').addEventListener('click', send);
    if (window.visualViewport) { const fit = () => { const v = visualViewport, low = v.height < innerHeight - 140 && v.scale < 1.05; big.classList.toggle('low', low); big.style.height = low ? v.height + 'px' : ''; big.style.top = low ? v.offsetTop + 'px' : ''; }; visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
    pack();
  };

  // it types the greeting; writing or a click finishes it at once
  const finish = () => { typing = 0; if (!text.value.startsWith(HELLO)) { text.value = HELLO + '\n'; text.setSelectionRange(text.value.length, text.value.length); } big.grow(); };
  const greet = async () => {
    const me = typing = Date.now(); await wait(620);
    for (let i = 1; i <= HELLO.length; i++) { if (typing !== me) return; if (!moves()) break; text.value = HELLO.slice(0, i); press(HELLO[i - 1]); await wait(85 + Math.random() * 70); }
    if (typing === me) { text.value = HELLO + '\n'; press(' '); finish(); if (matchMedia('(pointer:fine)').matches && document.activeElement !== $('[name=name]')) { text.focus({ preventScroll: true }); text.setSelectionRange(text.value.length, text.value.length); } }
  };

  const slide = async (opening) => {
    const back = $('.lt-back'), tw = $('.tw'), side = [$('.lt-side'), $('.lt-shut')]; if (!moves()) return;
    const a = small.querySelector('.tw-m').getBoundingClientRect(), b = $('.tw-m').getBoundingClientRect(), t = tw.getBoundingClientRect(), k = a.width / b.width;
    const from = { transform: `translate(${a.left - t.left}px,${a.top - t.top - (b.top - t.top) * k}px) scale(${k})` }, to = { transform: 'none' }, o = { duration: opening ? 560 : 360, easing: 'cubic-bezier(.3,.9,.3,1)', fill: 'backwards' }, way = l => opening ? l : [...l].reverse();
    back.animate(way([{ opacity: 0 }, { opacity: 1 }]), o); side.forEach(s => s.animate(way([{ opacity: 0 }, { opacity: 1 }]), { ...o, delay: opening ? 240 : 0, duration: 220, fill: 'both' }));
    await tw.animate(way([from, to]), { ...o, fill: 'both' }).finished.then(x => { if (opening) x.cancel(); else big.last = x; });
  };
  const open = async e => {
    e?.preventDefault(); if (big?.open) return; if (!big) build(); if (big.classList.contains('sent')) fresh();
    big.getAnimations({ subtree: true }).forEach(x => x.cancel()); note('');
    small.classList.add('away'); big.showModal(); big.grow(); feed.scrollTop = text.value.length > HELLO.length + 1 ? feed.scrollHeight : 0;
    const fine = matchMedia('(pointer:fine)').matches; if (fine) text.focus({ preventScroll: true }); else $('.lt-shut').focus({ preventScroll: true });
    slide(true); if (!text.value) { if (moves()) greet(); else finish(); }
  };
  const close = async () => { if (big.leaving) return; big.leaving = true; if (typing) finish(); await slide(false); big.close(); big.leaving = false; small.classList.remove('away'); opener.focus({ preventScroll: true }); };
  opener.setAttribute('role', 'button'); opener.setAttribute('aria-haspopup', 'dialog'); opener.addEventListener('keydown', e => { if (e.key === ' ') open(e); }); small.addEventListener('click', open);

  /* ---------- stickers ---------- */
  // their drawings, as pictures that a canvas can use too
  const drawings = () => art ||= fetch('assets/pixels.svg').then(r => r.text()).then(t => { const doc = new DOMParser().parseFromString(t, 'image/svg+xml'); return Object.fromEntries(Object.keys(NAMES).map(n => { const s = doc.getElementById(n); return [n, 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="${s.getAttribute('viewBox')}" shape-rendering="crispEdges">${s.innerHTML}</svg>`)]; })); });
  const on = (x, y) => { const r = paper.getBoundingClientRect(), f = feed.getBoundingClientRect(); return x > r.left && x < r.right && y > Math.max(r.top, f.top) && y < Math.min(r.bottom, f.bottom); };
  const wide = () => paper.offsetWidth * .17;
  // x and y are the middle of the sticker, in parts of the paper’s width
  const stick = async (name, x, y, r) => {
    const b = document.createElement('button'), pic = new Image(), o = { name, x, y, r, b }; pic.alt = ''; pic.src = (await drawings())[name];
    b.type = 'button'; b.className = 'lt-stuck'; b.style.rotate = r + 'deg'; b.append(pic); b.setAttribute('aria-label', NAMES[name] + ' sticker. Arrow keys move it, Delete takes it off');
    const put = () => { o.x = Math.max(.07, Math.min(.93, o.x)); o.y = Math.max(.07, Math.min(paper.offsetHeight / paper.offsetWidth - .1, o.y)); b.style.left = `${(o.x - .085) * 100}%`; b.style.top = `calc(${o.y - .085} * var(--w) * .658)`; }; put();
    const off = () => { stuck = stuck.filter(q => q !== o); b.remove(); };
    let from = null;
    b.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary) return; const w = paper.offsetWidth; from = [e.clientX - o.x * w, e.clientY - o.y * w, w]; b.setPointerCapture(e.pointerId); b.classList.add('held'); });
    b.addEventListener('pointermove', e => { if (from) { o.x = (e.clientX - from[0]) / from[2]; o.y = (e.clientY - from[1]) / from[2]; put(); } });
    const end = e => { if (!from) return; from = null; b.classList.remove('held'); if (e.type === 'pointerup' && !on(e.clientX, e.clientY)) off(); }; b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
    b.addEventListener('keydown', e => { const go = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (go) { e.preventDefault(); o.x += go[0] * .025; o.y += go[1] * .025; put(); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); off(); sheet.querySelector('button').focus(); } });
    stuck.push(o); paper.append(b);
  };
  const full = () => { if (stuck.length < STICKERS_MOST) return false; note('That’s a lot of stickers! Drag one off the paper to make room.'); return true; };
  const place = (x, y) => { const r = paper.getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.width]; };
  const pack = () => {
    for (const name in NAMES) {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Add a sticker: ${NAMES[name]}`); sheet.append(b);
      window.peel?.(b, name, { host: big, size: wide, drop: (x, y, r) => { if (!on(x, y) || full()) return false; stick(name, ...place(x, y), r); return true; },
        // a tap puts it in a free corner first, then along the right edge
        tap: async (_, fly) => {
          if (full()) return; feed.scrollTop = 0; const r = paper.getBoundingClientRect(), W = r.width, end = r.height / W;
          const spots = [[.89, .1], [.12, .12], [.93, .3], [.93, .46], [.93, .62]], free = spots.find(([x, y]) => !stuck.some(s => Math.hypot(s.x - x, s.y - y) < .12) && y < end - .38) || [.55 + Math.random() * .38, Math.min(end - .4, .12 + Math.random() * .4)];
          const x = r.left + free[0] * W, y = r.top + free[1] * W, t = await fly(x, y); stick(name, ...place(x, y), t);
        } });
    }
  };

  /* ---------- sending ---------- */
  const note = (words, extra) => { say.replaceChildren(...(words ? [words] : [])); if (words && extra) say.append(extra); };
  const link = (label, act) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', act); return b; };

  // a picture of the letter with its stickers, for the email
  const picture = async words => {
    const W = 900, k = W / paper.offsetWidth, P = paper.getBoundingClientRect(), T = text.getBoundingClientRect(), c = document.createElement('canvas'), g = c.getContext('2d'), size = parseFloat(getComputedStyle(text).fontSize) * k, step = size * 1.6; await document.fonts.ready;
    g.font = `${size}px "Courier Prime",Courier,monospace`; const lines = [], room = (T.width - 4) * k;
    for (const part of words.split('\n')) { let l = ''; for (const w of part.split(/(?<= )/)) { if (l && g.measureText((l + w).trimEnd()).width > room) { lines.push(l); l = ''; } let q = w; while (g.measureText(q.trimEnd()).width > room) { let n = q.length; while (g.measureText(q.slice(0, n)).width > room) n--; lines.push(q.slice(0, n)); q = q.slice(n); } l += q; } lines.push(l); }
    const top = (T.top - P.top) * k, h = Math.min(4000, Math.max(top + lines.length * step + 60, ...stuck.map(s => (s.y + .12) * W))); c.width = W; c.height = h; g.fillStyle = '#f6efe2'; g.fillRect(0, 0, W, h);
    g.fillStyle = '#64122b'; g.textAlign = 'center'; g.font = `500 ${parseFloat(getComputedStyle($('h2')).fontSize) * k}px Fraunces,Georgia,serif`; g.fillText('Say hello', W / 2, top * .6); g.fillRect(60, top * .8, W - 120, 1.5);
    g.textAlign = 'left'; g.fillStyle = '#2f1119'; g.font = `${size}px "Courier Prime",Courier,monospace`; lines.forEach((l, i) => g.fillText(l, (T.left - P.left + 2) * k, top + step * (i + .7)));
    const pics = await drawings(); for (const s of stuck) { const i = new Image(); i.src = pics[s.name]; await i.decode(); g.save(); g.translate(s.x * W, s.y * W); g.rotate(s.r * Math.PI / 180); g.drawImage(i, -.085 * W, -.085 * W, .17 * W, .17 * W); g.restore(); }
    return c.toDataURL('image/png').split(',')[1];
  };

  const send = async () => {
    if (typing) finish(); const words = text.value.trim(), name = $('[name=name]').value.trim(), box = $('[name=email]'), email = box.value.trim(), to = foot.dataset.send, button = $('.lt-send');
    if (big.classList.contains('sent')) { fresh(); finish(); text.focus(); return; } if (button.disabled) return;
    if (!words || words === HELLO) { note('Write a few words first.'); text.focus(); return; }
    if (!email || !box.checkValidity()) { note(email ? 'That email address doesn’t look complete.' : 'Add your email so I can write back.'); box.setAttribute('aria-invalid', true); box.focus(); return; }
    if (!to) {
      const whole = words + (name ? '\n\n' + name : '');
      const copy = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(whole); b.textContent = 'Copied'; } catch { note(`Copying didn’t work. Select your letter and send it to ${TO}.`); } };
      note(`My letterbox isn’t open yet. Your letter is still here: copy it and write to ${TO}.`, link('Copy my letter', copy)); return;
    }
    button.disabled = true; button.textContent = 'Sending…'; note('');
    try {
      const r = await fetch(to, { method: 'POST', body: JSON.stringify({ name, email, words, picture: stuck.length ? await picture(words) : '' }), signal: AbortSignal.timeout?.(30000) }), a = await r.json(); if (!a.ok) throw Error(a.why);
      leave(name); return;
    } catch (e) { note(e.message === 'busy' ? `My letterbox is full right now. Try again in an hour, or write to ${TO}.` : `Your letter didn’t go out. Check your connection and try again, or write to ${TO}.`); button.textContent = 'Send letter'; }
    button.disabled = false;
  };
  // the letter goes up and away, and a new sheet says thank you
  const leave = async name => {
    if (moves()) await paper.animate([{ translate: '0 0' }, { translate: '0 24px', offset: .2 }, { translate: `0 ${-innerHeight - paper.offsetHeight}px` }], { duration: 950, easing: 'ease-in' }).finished;
    big.classList.add('sent'); [...paper.children].forEach(x => { if (x.tagName !== 'H2') x.hidden = true; }); stuck.forEach(s => s.b.remove()); stuck = [];
    const p = document.createElement('p'); p.className = 'tw-thanks on'; paper.append(p); $('h2').textContent = 'Thank you'; $('.lt-send').textContent = 'Write another'; $('.lt-send').disabled = false; feed.scrollTop = 0;
    const words = `Thank you${name ? ', ' + name : ''}!\nYour letter is in my inbox.\n\nSubi`; note('Your letter was sent.'); setTimeout(() => { if (big.classList.contains('sent')) note(''); }, 4000);
    if (moves()) { await paper.animate([{ translate: '0 100%' }, { translate: '0 0' }], { duration: 600, easing: 'ease-out' }).finished; for (let i = 1; i <= words.length && big.classList.contains('sent'); i++) { if (!moves()) break; p.textContent = words.slice(0, i); press(words[i - 1]); await wait(55 + Math.random() * 40); } }
    p.textContent = words;
  };
  const fresh = () => { big.classList.remove('sent'); $('.tw-thanks')?.remove(); [...paper.children].forEach(x => { x.hidden = false; }); $('h2').textContent = 'Say hello'; $('.lt-send').textContent = 'Send letter'; text.value = ''; big.grow(); note(''); };
}
