// The little pixel fairy in the bottom right corner of every page. On the homepage she flies in first: she wakes the lotus and
// goes straight to her corner (lotus.js leads the way and calls hero.fairy). After that she stays there.
// Hover: she smiles and waves. Click: she talks. Lines are written for this site. With less motion or Pause she is simply in her corner.
{
  const root = document.documentElement, base = new URL('..', document.currentScript.src);
  // She is drawn here, pixel by pixel. Each letter below is one color.
  const COLORS = { o: '#4a2035', h: '#4b2c22', H: '#7d5140', s: '#e6ae86', S: '#cc8f69', c: '#f08f98', m: '#b3475a', e: '#2b1319', w: '#ffffff', p: '#f48fb5', d: '#d94f86', l: '#ffd3e2', g: '#8fae5a', W: '#fff4fa', V: '#f0a3c4', v: '#f9cfe0' };
  const ART = {
    'wings up': [0, 0, ['......................................', '......................................', '.VVVVVV........................VVVVVV.', '.VWWWWWVV....................VVWWWWWV.', '.VWvWWWWWVV................VVWWWWWvWV.', '.VWWvWWWWWWV..............VWWWWWWvWWV.', '.VWWvvWWWWWWV............VWWWWWWvvWWV.', '.VWWWvvWWWWWV............VWWWWWvvWWWV.', '.VWWWWvvWWWWWV..........VWWWWWvvWWWWV.', '..VWWWWvvWWWWV..........VWWWWvvWWWWV..', '..VWWWWWvvWWWV..........VWWWvvWWWWWV..', '...VWWWWWvvWWWV........VWWWvvWWWWWV...', '...VVWWWWWvvWWV........VWWvvWWWWWVV...', '.....VWWWWWvvWV........VWvvWWWWWV.....', '......VVWWWWvWWV......VWWvWWWWVV......', '........VVWWWWWV......VWWWWWVV........', '..........VVVWWV......VWWVVV..........', '.............VVWV....VWVV.............', '...............VV....VV...............', '.................V..V.................', '...............VVV..VVV...............', '........VVVVVVVWV....VWVVVVVVV........', '......VVWWWWvWWV......VWWvWWWWVV......', '.....VWWWWWvvWV........VWvvWWWWWV.....', '....VWWWWvvWWV..........VWWvvWWWWV....', '....VWWvvWWWWV..........VWWWWvvWWV....', '...VWvvvWWWWV............VWWWWvvvWV...', '...VWvWWWWWV..............VWWWWWvWV...', '...VVVVVVVV................VVVVVVVV...', '......................................', '......................................', '......................................', '......................................', '......................................', '......................................', '......................................']],
    'wings down': [0, 0, ['......................................', '......................................', '......................................', '......................................', '......................................', '......................................', '......................................', '......................................', '...VVVVVV....................VVVVVV...', '...VWvWWWVV................VVWWWvWV...', '...VWvvWWWWV..............VWWWWvvWV...', '....VWvvWWWWV............VWWWWvvWV....', '....VWWWvvWWWV..........VWWWvvWWWV....', '.....VWWWvvWWV..........VWWvvWWWV.....', '.....VWWWWvvWWV........VWWvvWWWWV.....', '......VVWWWvvWV........VWvvWWWVV......', '........VVWWWWWV......VWWWWWVV........', '..........VVVVWV......VWVVVV..........', '..............VVV....VVV..............', '.................V..V.................', '.................V..V.................', '..............VVV....VVV..............', '...........VVVWV......VWVVV...........', '.........VVWWvvV......VvvWWVV.........', '........VWWWvWV........VWvWWWV........', '.......VWWWvWWV........VWWvWWWV.......', '.......VWvvWWV..........VWWvvWV.......', '......VWvvWWV............VWWvvWV......', '......VWvWWV..............VWWvWV......', '......VVVVV................VVVVV......', '......................................', '......................................', '......................................', '......................................', '......................................', '......................................']],
    'body': [9, 3, ['......ooooo.........', '....oohhhhhoooo.....', '...ohhHHhhhhhhhoo...', '..ohhHHhhhhhhhhhho..', '..ohhHhhhhhhhhhhho..', '..ohhhhhhhhhhhhhho..', '..ohhhhsshhhhhhhho..', '..ohhsssssshhhhhho..', '..ohsssssssssshhho..', '..ohsssssssssshhho..', '..ohsssssssssshhho..', '..ohccsmssmscchhho..', '...ohsssmmssshhhho..', '....oossssssohhhho..', '......ooSSoohhhhho..', '.......oSSo.ohhhho..', '......odddddohhhho..', '......dppppddohhho..', '......oppppposohho..', '......ogggggosoho...', '.....odppdppdoso....', '....odpppdpppdo.....', '...odpplpdplppdo....', '...opplldpdllppo....', '..odplllopollppdo...', '..opllo.olo.ollpo...', '...ooo.ososo.ooo....', '.......osoSo........', '.......osooSo.......', '........osooSo......', '........osoodddo....', '........oddo.oo.....', '.........oo.........']],
    'arm rest': [11, 18, ['...oo', '..oso', '.oso.', 'oso..', '.o...']],
    'arm up': [8, 13, ['.oo....', 'osso...', 'osso...', '.osso..', '..ossoo', '...oss.', '....oo.']],
    'eyes open': [14, 12, ['we...we', 'ee...ee']],
    'eyes shut': [14, 13, ['ee...ee']],
    'eyes glad': [13, 12, ['.e.....e.', 'e.e...e.e']],
    'lotus': [20, 0, ['...l...', '.p.w.p.', 'dplwlpd', '.dplpd.', '..ddd..']]
  };
  const node = (tag, attrs, parent) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent?.append(n); return n; };
  const pic = node('svg', { viewBox: '0 0 38 36', 'aria-hidden': true, 'shape-rendering': 'crispEdges' });
  for (const name in ART) {
    const [x0, y0, rows] = ART[name], runs = {}, part = node('g', { class: 'fay-' + name.replace(' ', '-') }, pic);
    rows.forEach((row, y) => { for (let x = 0; x < row.length;) { const c = row[x]; let n = 1; while (row[x + n] === c) n++; if (c !== '.') (runs[c] ||= []).push(`M${x0 + x} ${y0 + y}h${n}v1h-${n}z`); x += n; } });
    for (const c in runs) node('path', { d: runs[c].join(''), fill: COLORS[c] }, part);
  }
  const hero = document.body.classList.contains('home') ? document.querySelector('.hero') : null, home = !!hero;
  const make = (tag, name) => { const el = document.createElement(tag); el.className = name; return el; };
  const bot = make('div', 'fay'), face = make('button', 'fay-face'), body = make('span', 'fay-body'), card = make('div', 'fay-card'); body.append(pic);
  face.type = 'button'; face.setAttribute('aria-label', 'Lotus fairy. Click to talk'); face.setAttribute('aria-expanded', 'false'); face.append(body);
  card.hidden = true; card.setAttribute('role', 'status'); bot.append(card, face); document.body.append(bot);
  const lively = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !root.classList.contains('quiet');
  // The homepage has a Pause button. The other pages do not, so there she only moves for a few seconds.
  let nap = 0; const wake = () => { bot.classList.add('awake'); clearTimeout(nap); if (!home) nap = setTimeout(() => bot.classList.remove('awake'), 4600); }; wake();

  /* ---------- the flight ---------- */
  if (home) {
    let flyer = null, wait = 0, turn = 1, from = null;
    const land = () => {
      if (hero.fairy.done) return; hero.fairy.done = true; clearTimeout(wait);
      const was = flyer?.getBoundingClientRect(); body.append(pic); flyer?.remove(); bot.classList.remove('away');
      if (!was || !lively()) return; const now = body.getBoundingClientRect(), x = was.left + was.width / 2 - now.left - now.width / 2, y = was.top + was.height / 2 - now.top - now.height / 2;
      if (Math.hypot(x, y) > 3) body.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,.7,.3,1)' });
    };
    hero.fairy = {
      done: false, land,
      // the middle of her corner, measured from the top left of the intro
      rest: () => { const a = bot.getBoundingClientRect(), b = hero.getBoundingClientRect(); return [a.left + a.width / 2 - b.left, a.top + a.height / 2 - b.top]; },
      move: (x, y, behind, dt, near) => {
        if (!flyer) { flyer = make('div', 'fay-fly'); flyer.setAttribute('aria-hidden', 'true'); flyer.style.width = face.offsetWidth + 'px'; flyer.style.height = face.offsetHeight + 'px'; flyer.append(pic); hero.append(flyer); }
        const vx = from ? (x - from[0]) / Math.max(dt, .008) : 0; from = [x, y];
        // she turns over when she flies to the left, and moves in whole pixels, so she stays crisp
        turn = near > .9 || vx > 30 ? 1 : vx < -30 ? -1 : turn;
        flyer.style.zIndex = behind ? -2 : 1; flyer.style.transform = `translate(${Math.round(x - face.offsetWidth / 2)}px,${Math.round(y - face.offsetHeight / 2)}px) scaleX(${turn})`;
      }
    };
    if (lively() && hero.getBoundingClientRect().bottom > innerHeight * .5) { bot.classList.add('away'); wait = setTimeout(land, 11000); } else hero.fairy.done = true;
  }

  /* ---------- talking ---------- */
  const CV = new URL('images/SurabhiR_Resume.pdf', base).href, to = id => home ? id : new URL(id, base).href;
  const DAY = { Good: 'Yay!', Long: 'Oh, come sit with me a minute.', 'Just started': 'A whole new day, how lovely.' };
  const MINE = 'I watered my plants and helped Subi tidy her pixels.';
  const twirl = () => { if (lively()) body.animate([1, -1, 1, -1, 1].map((x, i) => ({ transform: `translateY(${[0, -6, -10, -6, 0][i]}px) scaleX(${x})`, easing: 'steps(1)' })), { duration: 1000 }); };
  let at = 0;
  const say = (text, ...acts) => {
    const p = document.createElement('p'), row = make('div', 'fay-acts'), shut = make('button', 'fay-close'); p.textContent = text; p.tabIndex = -1;
    shut.type = 'button'; shut.setAttribute('aria-label', 'Close'); shut.addEventListener('click', () => { hush(); face.focus({ preventScroll: true }); });
    acts.forEach(([label, does]) => { const a = document.createElement(typeof does === 'string' ? 'a' : 'button'); a.textContent = label; if (a.tagName === 'A') { a.href = does; if (does === CV) { a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', label + ' (opens in a new tab)'); } } else a.type = 'button'; a.addEventListener('click', typeof does === 'string' ? () => { at++; hush(); } : does); row.append(a); });
    const first = card.hidden; card.replaceChildren(shut, p, row); card.hidden = false; face.setAttribute('aria-expanded', 'true'); bot.classList.add('talks'); wake();
    if (lively() && first) card.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' });
  };
  const hush = () => { if (card.hidden) return; card.hidden = true; bot.classList.remove('talks'); face.setAttribute('aria-expanded', 'false'); };
  // After a button inside the card is used, the card is redrawn, so the keyboard is taken to the new words.
  const read = () => card.querySelector('p').focus({ preventScroll: true }), next = () => { on(); read(); };
  const mine = hello => { at = 1; say((hello ? hello + ' ' : '') + MINE, ['And Subi?', next]); };
  // The conversation, in order, said once. After the goodbye she only offers the way to the resume, the projects and the letter
  const TALK = [
    () => say('How was your day?', ...Object.keys(DAY).map(k => [k, () => { mine(DAY[k]); read(); if (k === 'Good') twirl(); }])),
    () => mine(''),
    () => say('Subi is looking for internships in PM, UI/UX, Data and Engineering.', ['Check her resume', CV], ['Next', next]),
    () => say('She’s hard-working, dedicated and endlessly curious.', ['Check her projects', to('#projects')], ['Next', next]),
    () => say('Go say hi to her!', ['Contact her', to('#contact')], ['Next', next]),
    () => say('Lotuses grow out of mud. Imagine what you can do with a messy day.', ['Ahh, I see', next]),
    () => { say('I’d grant you a wish, but you’re already doing the hard part.', ['Aww, thank you', () => { at++; hush(); face.focus({ preventScroll: true }); }]); twirl(); },
    () => say('Hi again! Where to?', ['Resume', CV], ['Projects', to('#projects')], ['Say hi', to('#contact')])
  ];
  const talk = () => TALK[at = Math.min(at, TALK.length - 1)](), on = () => { at++; talk(); };
  face.addEventListener('pointerenter', wake);
  face.addEventListener('click', () => card.hidden ? talk() : at < TALK.length - 1 ? on() : hush()); // closed: she goes on where she was
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden && !document.querySelector('dialog[open]')) { const inside = card.contains(document.activeElement); hush(); if (inside) face.focus({ preventScroll: true }); } });
  document.addEventListener('pointerdown', e => { if (!bot.contains(e.target)) hush(); });
  document.querySelector('.hush')?.addEventListener('click', () => { if (!lively()) body.getAnimations().forEach(a => a.cancel()); });
}
