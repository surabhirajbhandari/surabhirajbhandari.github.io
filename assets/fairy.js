// The fairy in the bottom right corner of the homepage. The picture is Subi's own, in two layers so that the wings can move.
// She sways, blinks and lets a little dust rise from her open hand. Hover: she smiles, her wings beat a bit faster. Click: she talks. Lines are written for this site. With less motion or Pause she keeps still.
{
  const root = document.documentElement, base = new URL('..', document.currentScript.src);
  const home = document.body.classList.contains('home');
  const make = (tag, name) => { const el = document.createElement(tag); el.className = name; return el; };
  const bot = make('div', 'fay'), face = make('button', 'fay-face'), body = make('span', 'fay-body'), card = make('div', 'fay-card'); for (const part of ['wings', 'body']) { const i = new Image(400, 588); i.src = new URL(`assets/fairy-${part}.webp`, base); i.alt = ''; i.draggable = false; i.className = 'fay-' + (part === 'body' ? 'self' : part); body.append(i); }
  face.type = 'button'; face.setAttribute('aria-label', 'Lotus fairy. Click to talk'); face.setAttribute('aria-expanded', 'false'); face.append(body);
  card.hidden = true; card.setAttribute('role', 'status'); bot.append(card, face); document.body.append(bot);
  const lively = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !root.classList.contains('quiet');
  // The homepage has a Pause button. The other pages do not, so there she only moves for a few seconds.
  let nap = 0; const wake = () => { bot.classList.add('awake'); clearTimeout(nap); if (!home) nap = setTimeout(() => bot.classList.remove('awake'), 4600); }; wake();

  // How she moves: her picture on a small WebGL canvas, bent softly by one clock, so that everything belongs together. She sways
  // from the hips, her head, hair, skirt and legs follow a little later, the wings fold at her back. She blinks, and her smile is
  // her own mouth and eyes, pulled a little. Numbers are places in the picture (400 by 588). Without WebGL the CSS floating stays
  const still = [...body.children], ease = (now, goal, dt, speed) => now + (goal - now) * (1 - Math.exp(-dt * speed)); let sway = () => {};
  const SHOW = `precision highp float;varying vec2 p;uniform sampler2D pic,wing,map;uniform float s,f,smile,blink;
    float up(float a,float b,float v){return smoothstep(a,b,v);}
    vec2 lid(vec2 q,vec2 c,float w,float b){float u=(c.y-q.y)/15.;b*=1.-up(w*.72,w,abs(q.x-c.x));if(u<0.||u>1.||b<.01)return q;float e=mix(.75,.13,b);q.y=c.y-15.*(u<e?u*.75/e:.75+(u-e)*.25/(1.-e));return q;}
    void main(){vec2 q=p*vec2(400.,588.);float y=q.y,hip=1.-up(120.,330.,y),low=max(0.,(y-330.)/258.);
      float lean=sin(s)*7.*hip+sin(s-.55)*2.6*up(225.,320.,y)*(1.-up(330.,385.,y))-sin(s-.8)*7.*low*low;
      vec2 w=q-vec2(sin(s)*5.,0.);float side=w.x-204.,fold=f-abs(w.y-150.)*.0035,c=.9+.1*cos(fold);
      vec2 wq=vec2(204.+side/c,w.y+abs(side)*(1.-c)*.55);vec4 back=texture2D(wing,wq/vec2(400.,588.),-.6);
      float turn=(sin(s-.45)*.028+smile*.03)*(1.-up(96.,150.,y)),hair=texture2D(map,p).r;
      q.x-=lean-turn*(y-124.);q.y-=turn*(q.x-206.);
      q.x-=hair*(sin(s-1.15-(y-90.)*.005)*8.+sin(s*.62+1.+y*.008)*3.);q.y+=hair*cos(s-1.4)*1.6;
      q=lid(lid(q,vec2(190.,74.),14.,max(blink,smile*.3)),vec2(230.,80.),16.,max(blink,smile*.3));
      vec2 m=q-vec2(206.4,96.6);float near=exp(-m.x*m.x/210.-m.y*m.y/52.)*smile;q-=vec2(m.x*.44,2.2-m.x*m.x*.066)*near;
      vec4 her=texture2D(pic,q/vec2(400.,588.),-.6);vec2 l=(q-vec2(187.,81.))/vec2(10.,6.5),r=(q-vec2(229.,86.))/vec2(12.,7.);
      her.rgb=mix(her.rgb,vec3(.93,.42,.42)*her.a,(exp(-dot(l,l))+exp(-dot(r,r)))*.34*smile);
      gl_FragColor=her+back*(1.-her.a);}`;
  const animate = async () => {
    const map = new Image(); map.src = new URL('assets/fairy-hair.webp', base); await Promise.all([map, ...still].map(i => i.decode()));
    const cv = make('canvas', 'fay-self'), gl = cv.getContext('webgl2', { premultipliedAlpha: true, antialias: false }), air = make('canvas', 'fay-air'), pen = air.getContext('2d'); if (!gl) return;
    const pro = gl.createProgram(), part = (kind, code) => { const sh = gl.createShader(kind); gl.shaderSource(sh, code); gl.compileShader(sh); gl.attachShader(pro, sh); };
    part(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}'); part(gl.FRAGMENT_SHADER, SHOW);
    gl.bindAttribLocation(pro, 0, 'a'); gl.linkProgram(pro); if (!gl.getProgramParameter(pro, gl.LINK_STATUS)) return; gl.useProgram(pro);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const at = n => gl.getUniformLocation(pro, n), U = ['s', 'f', 'smile', 'blink'].map(at);
    [['wing', still[0]], ['pic', still[1]], ['map', map]].forEach(([name, img], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.uniform1i(at(name), i); });
    // as many dots as the screen shows, so she stays sharp. The air around her is 1.5 times as wide and high as she is
    let high = 0, wide = 0, dpr = 1; const fit = () => { dpr = devicePixelRatio; high = face.offsetHeight; wide = face.offsetWidth; const h = Math.min(588, Math.round(high * dpr)); if (!h) return; cv.height = h; cv.width = Math.round(h * 400 / 588); gl.viewport(0, 0, cv.width, cv.height); air.width = wide * 1.5 * dpr; air.height = high * 1.5 * dpr; };
    // fairy dust: small soft grains that rise from her open hand
    const COLOR = ['238,176,47', '246,196,84', '240,127,174', '165,138,230'], grains = []; let due = .6;
    const puff = (dt, joy) => {
      due -= dt * (1 + joy * 3); if (due < 0) { due = .3 + Math.random() * .35; const k = high / 172; grains.push({ x: wide * (.25 + .2 + Math.random() * .07), y: high * (.25 + .17), vx: (-5 + Math.random() * 11) * k, vy: (-17 - Math.random() * 11) * k, r: (.8 + Math.random() * 1.1) * Math.max(k, .62), age: 0, life: 2 + Math.random() * 1.1, turn: Math.random() * 6, c: COLOR[Math.random() * 4 | 0] }); }
      pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, air.width, air.height);
      for (let i = grains.length; i--;) { const g = grains[i]; g.age += dt; if (g.age > g.life) { grains.splice(i, 1); continue; } const a = g.age / g.life; g.vy *= 1 - dt * .35; g.x += (g.vx + Math.sin(g.age * 2.6 + g.turn) * 5) * dt; g.y += g.vy * dt; const show = Math.min(1, a * 6) * (1 - a) ** .8 * (.8 + .2 * Math.sin(g.age * 9 + g.turn)), r = g.r * (1 - a * .35); for (const [size, dim] of [[2.6, .16], [1.6, .28], [1, 1]]) { pen.fillStyle = `rgba(${g.c},${show * dim})`; pen.beginPath(); pen.arc(g.x, g.y, r * size, 0, 7); pen.fill(); } }
    };
    let id = 0, last = 0, t = 0, f = 0, smile = 0, joy = 0, blink = 3, lost = false;
    const draw = () => { const shut = blink < 0 ? Math.sin(Math.min(1, -blink / .2) * Math.PI) : 0; [t * 1.45, f, smile, shut].forEach((v, i) => gl.uniform1f(U[i], v)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); body.style.translate = `0 ${(Math.sin(t * 1.45 * .5 + .6) * -.017 * high).toFixed(2)}px`; };
    const step = now => {
      id = lively() && !lost ? requestAnimationFrame(step) : 0; const dt = Math.min(.05, (now - last) / 1000); last = now; if (!id) return pen.clearRect(0, 0, air.width, air.height);
      const near = bot.matches(':hover,.talks'); joy = ease(joy, +near, dt, 2.2); smile = ease(smile, +(near || bot.matches('.smiles')), dt, 4.5);
      t += dt; f += dt * (2.6 + joy * 3.4); blink -= dt; if (blink < -.2) blink = 2.6 + Math.random() * 3.4; draw(); puff(dt, joy);
    };
    cv.addEventListener('webglcontextlost', () => { lost = true; cv.remove(); air.remove(); body.style.translate = ''; body.append(...still); bot.classList.remove('sways'); }, { once: true });
    fit(); draw(); addEventListener('resize', () => { if (!lost) { fit(); draw(); } }); body.replaceChildren(cv); face.append(air); bot.classList.add('sways');
    sway = () => { if (lost) return; if (!lively()) return pen.clearRect(0, 0, air.width, air.height); if (!id) { last = performance.now(); id = requestAnimationFrame(step); } }; sway();
  };
  if (lively()) animate().catch(() => {});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => sway());
  // Now and then she smiles by herself, so phones see it too
  setInterval(() => { if (!lively() || document.hidden) return; bot.classList.add('smiles'); setTimeout(() => bot.classList.remove('smiles'), 2800); }, 11000);

  /* ---------- talking ---------- */
  const CV = new URL('images/SurabhiR_Resume.pdf', base).href, to = id => home ? id : new URL(id, base).href;
  const DAY = { Good: 'Yay!', Long: 'Oh, come sit with me a minute.', 'Just started': 'A whole new day, how lovely.' };
  const MINE = 'I watered my plants and helped Surabhi tidy her pixels.';
  const twirl = () => { if (lively()) body.animate(['none', 'translateY(-14px) rotate(-7deg)', 'translateY(-4px) rotate(5deg)', 'translateY(-9px) rotate(-3deg)', 'none'].map(transform => ({ transform })), { duration: 1200, easing: 'ease-in-out' }); };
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
  const mine = hello => { at = 2; say((hello ? hello + ' ' : '') + MINE, ['And Surabhi?', next]); };
  // The little tour: two case studies, without the one that is open now. On the homepage she also brings you to the card
  const WORK = [
    ['drumheller-wishes', 'Toss a Wish is an AR coin toss at a campus fountain. Her team surveyed 38 people and tested a prototype with five.'],
    ['lantern-library', 'Lantern Library helps families find a book, and comes with a card game. It began in a three-hour design jam.'],
    ['ballot-ready-wa', 'Ballot Ready WA turns the voters’ pamphlet into one short ballot in plain English.']
  ].filter(([name]) => !location.pathname.includes(name)).slice(0, 2);
  let touring = false;
  // Her last line grants a wish: a little hop, a little pixie dust, and the coin toss from Toss a Wish
  const COIN = 'https://surabhirajbhandari.github.io/toss-a-coin/';
  const bye = () => { hush(); face.focus({ preventScroll: true }); };
  const dust = () => { if (lively()) for (let i = 0; i < 12; i++) {
    const s = make('i', 'fay-dust'), a = i / 12 * Math.PI * 2, far = 24 + i % 3 * 9; s.style.background = ['#ffd76a', '#ff9ecb', '#fff6dc'][i % 3]; bot.append(s);
    s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px,${Math.sin(a) * far}px)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * far}px,${Math.sin(a) * far + 16}px)`, opacity: 0 }], { duration: 1100, delay: i % 4 * 70, easing: 'ease-out', fill: 'backwards' }).finished.catch(() => {}).then(() => s.remove());
  } };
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
    () => say('Hi, I’m Surabhi’s fairy! Got a minute?', ['Show me her best work', () => tour(0)], ['Resume', CV], ['Just saying hi', next]),
    () => say('How was your day?', ...Object.keys(DAY).map(k => [k, () => { mine(DAY[k]); read(); if (k === 'Good') twirl(); }])),
    () => mine(''),
    () => say('Surabhi is looking for internships in PM, UI/UX, Data and Engineering.', ['Check her resume', CV], ['Next', next]),
    () => say('She’s hard-working, dedicated and endlessly curious.', ['Check her projects', to('#projects')], ['Next', next]),
    () => say('Go say hi to her!', ['Contact her', to('#contact')], ['Next', next]),
    () => say('Lotuses grow out of mud. Imagine what you can do with a messy day.', ['Ahh, I see', next]),
    () => { say('Let me grant you a wish.', ['Yes, please', COIN]); twirl(); dust(); },
    () => say('Hi again! Where to?', ['Resume', CV], ['Projects', to('#projects')], ['Say hi', to('#contact')])
  ];
  const talk = () => TALK[at = Math.min(at, TALK.length - 1)](), on = () => { at++; talk(); };
  face.addEventListener('pointerenter', wake);
  face.addEventListener('click', () => card.hidden ? talk() : touring ? (touring = false, talk()) : at < TALK.length - 1 ? on() : hush()); // closed: she goes on where she was
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden && !document.querySelector('dialog[open]')) { const inside = card.contains(document.activeElement); hush(); if (inside) face.focus({ preventScroll: true }); } });
  document.addEventListener('pointerdown', e => { if (!bot.contains(e.target)) hush(); });
  document.querySelector('.hush')?.addEventListener('click', () => { sway(); if (!lively()) bot.querySelectorAll('.fay-dust').forEach(s => s.remove()); if (!lively()) body.getAnimations().forEach(a => a.cancel()); });
}
