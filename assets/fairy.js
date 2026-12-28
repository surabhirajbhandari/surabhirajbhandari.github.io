// The little pixel fairy in the bottom right corner of every page.
// Hover: she smiles and waves. Click: she talks. Lines are written for this site. With less motion or Pause she keeps still.
{
  const root = document.documentElement, base = new URL('..', document.currentScript.src);
  // She is drawn here, pixel by pixel. Each letter below is one color.
  const COLORS = { o: '#4a2035', h: '#4b2c22', H: '#7d5140', s: '#e6ae86', S: '#cc8f69', c: '#f08f98', m: '#b3475a', e: '#2b1319', w: '#ffffff', p: '#f48fb5', d: '#d94f86', l: '#ffd3e2', g: '#8fae5a', W: '#fff4fa', V: '#f0a3c4', v: '#f9cfe0' };
  const both = rows => rows.map(r => r + '.'.repeat(30 - 2 * r.length) + [...r].reverse().join('')); // the wings are the same on both sides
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
  const home = document.body.classList.contains('home');
  const make = (tag, name) => { const el = document.createElement(tag); el.className = name; return el; };
  const bot = make('div', 'fay'), face = make('button', 'fay-face'), body = make('span', 'fay-body'), card = make('div', 'fay-card'); body.append(pic);
  face.type = 'button'; face.setAttribute('aria-label', 'Lotus fairy. Click to talk'); face.setAttribute('aria-expanded', 'false'); face.append(body);
  card.hidden = true; card.setAttribute('role', 'status'); bot.append(card, face); document.body.append(bot);
  const lively = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !root.classList.contains('quiet');
  // The homepage has a Pause button. The other pages do not, so there she only moves for a few seconds.
  let nap = 0; const wake = () => { bot.classList.add('awake'); clearTimeout(nap); if (!home) nap = setTimeout(() => bot.classList.remove('awake'), 4600); }; wake();

  /* ---------- talking ---------- */
  const CV = new URL('images/SurabhiR_Resume.pdf', base).href, to = id => home ? id : new URL(id, base).href;
  const DAY = { Good: 'Yay!', Long: 'Oh, come sit with me a minute.', 'Just started': 'A whole new day, how lovely.' };
  const MINE = 'I watered my plants and helped Subi tidy her pixels.';
  const twirl = () => { if (lively()) body.animate([1, -1, 1, -1, 1].map((x, i) => ({ transform: `translateY(${[0, -6, -10, -6, 0][i]}px) scaleX(${x})`, easing: 'steps(1)' })), { duration: 1000 }); };
  let at = 0;
  const say = (text, ...acts) => {
    const p = document.createElement('p'), row = make('div', 'fay-acts'), shut = make('button', 'fay-close'); p.textContent = text; p.tabIndex = -1;
    shut.type = 'button'; shut.setAttribute('aria-label', 'Close'); shut.addEventListener('click', () => { hush(); face.focus({ preventScroll: true }); });
    acts.forEach(([label, does]) => { const a = document.createElement(typeof does === 'string' ? 'a' : 'button'); a.textContent = label; if (a.tagName === 'A') { a.href = does; if (!does.includes('#')) { a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', label + ' (opens in a new tab)'); } } else a.type = 'button'; a.addEventListener('click', typeof does === 'string' ? () => { if (!touring) at++; hush(); } : does); row.append(a); });
    const first = card.hidden; card.replaceChildren(shut, p, row); card.hidden = false; face.setAttribute('aria-expanded', 'true'); bot.classList.add('talks'); wake();
    if (lively() && first) card.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' });
  };
  const hush = () => { touring = false; if (card.hidden) return; card.hidden = true; bot.classList.remove('talks'); face.setAttribute('aria-expanded', 'false'); };
  // After a button inside the card is used, the card is redrawn, so the keyboard is taken to the new words.
  const read = () => card.querySelector('p').focus({ preventScroll: true }), next = () => { on(); read(); };
  const mine = hello => { at = 2; say((hello ? hello + ' ' : '') + MINE, ['And Subi?', next]); };
  // The little tour: two case studies, without the one that is open now. On the homepage she also brings you to the card
  const WORK = [
    ['drumheller-wishes', 'Toss a Wish is an AR coin toss at a campus fountain. Her team surveyed 38 people and tested a prototype with five.'],
    ['lantern-library', 'Lantern Library helps families find a book, and comes with a card game. It began in a three-hour design jam.'],
    ['ballot-ready-wa', 'Ballot Ready WA turns the voters’ pamphlet into one short ballot in plain English.']
  ].filter(([name]) => !location.pathname.includes(name)).slice(0, 2);
  let touring = false, wished = false;
  // A wish: a twirl, a little pixie dust, and the coin toss from Toss a Wish. After it she skips the line about not granting one
  const COIN = 'https://surabhirajbhandari.github.io/toss-a-coin/';
  const bye = () => { hush(); face.focus({ preventScroll: true }); };
  const dust = () => { if (lively()) for (let i = 0; i < 12; i++) {
    const s = make('i', 'fay-dust'), a = i / 12 * Math.PI * 2, far = 24 + i % 3 * 9; s.style.background = ['#ffd76a', '#ff9ecb', '#fff6dc'][i % 3]; bot.append(s);
    s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px,${Math.sin(a) * far}px)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * far}px,${Math.sin(a) * far + 16}px)`, opacity: 0 }], { duration: 1100, delay: i % 4 * 70, easing: 'ease-out', fill: 'backwards' }).finished.catch(() => {}).then(() => s.remove());
  } };
  const wish = () => { at = 1; touring = wished = true; say('One wish, coming up! Sign a coin and toss it into the fountain.', ['Toss a coin', COIN], ['Maybe later', bye]); read(); twirl(); dust(); };
  const tour = i => {
    const [name, words] = WORK[i], link = home && document.querySelector(`#projects a[href*="${name}"]`), paper = link && link.closest('article,li');
    at = 1; touring = true;
    say(words, ['Open it', new URL(`projects/${name}/index.html`, base).href], i < WORK.length - 1 ? ['One more', () => tour(i + 1)] : ['Thank you', bye]); read();
    if (!paper) return;
    document.querySelector(`[aria-controls="${paper.closest('[role=tabpanel]').id}"][aria-selected=false]`)?.click();
    scrollTo({ top: paper.getBoundingClientRect().top + scrollY - 100, behavior: lively() ? 'smooth' : 'instant' });
    if (lively()) paper.animate([{ translate: '0 0' }, { translate: '0 -8px' }, { translate: '0 0' }], { duration: 500, delay: 500, easing: 'ease-in-out' });
  };
  // The conversation, in order, said once. After the goodbye she only offers the way to the resume, the projects and the letter
  const TALK = [
    () => say('Hi, I’m Subi’s fairy! Got a minute?', ['Show me her best work', () => tour(0)], ['Resume', CV], ['Grant me a wish', wish], ['Just saying hi', next]),
    () => say('How was your day?', ...Object.keys(DAY).map(k => [k, () => { mine(DAY[k]); read(); if (k === 'Good') twirl(); }])),
    () => mine(''),
    () => say('Subi is looking for internships in PM, UI/UX, Data and Engineering.', ['Check her resume', CV], ['Next', next]),
    () => say('She’s hard-working, dedicated and endlessly curious.', ['Check her projects', to('#projects')], ['Next', next]),
    () => say('Go say hi to her!', ['Contact her', to('#contact')], ['Next', next]),
    () => say('Lotuses grow out of mud. Imagine what you can do with a messy day.', ['Ahh, I see', () => { if (wished) { at = TALK.length - 1; bye(); } else next(); }]),
    () => { say('I’d grant you a wish, but you’re already doing the hard part.', ['Aww, thank you', () => { at++; hush(); face.focus({ preventScroll: true }); }]); twirl(); },
    () => say('Hi again! Where to?', ['Resume', CV], ['Projects', to('#projects')], ['Say hi', to('#contact')])
  ];
  const talk = () => TALK[at = Math.min(at, TALK.length - 1)](), on = () => { at++; talk(); };
  face.addEventListener('pointerenter', wake);
  face.addEventListener('click', () => card.hidden ? talk() : touring ? (touring = false, talk()) : at < TALK.length - 1 ? on() : hush()); // closed: she goes on where she was
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden && !document.querySelector('dialog[open]')) { const inside = card.contains(document.activeElement); hush(); if (inside) face.focus({ preventScroll: true }); } });
  document.addEventListener('pointerdown', e => { if (!bot.contains(e.target)) hush(); });
  document.querySelector('.hush')?.addEventListener('click', () => { if (!lively()) bot.querySelectorAll('.fay-dust').forEach(s => s.remove()); if (!lively()) body.getAnimations().forEach(a => a.cancel()); });
}
