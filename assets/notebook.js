// The notebook: it rests near the end of the page, shut and small, and grows as it opens. A click on the cover opens it, or on Profile
// in the icon bar, and then it stays open.
// The turn is one soft sheet. Its front is the cover, its back is the photo page, and the bio is already underneath.
// The sheet is cut into thin slices that each tilt a little more than the last, so together they bend like paper.
// The fold lines fan out slightly, which makes the bottom corner lift first.
{
  const TURN = 1950, SLICES = 26, CURL = .42, FAN = 12;
  const root = document.documentElement, stage = document.querySelector('.stage'), copy = stage.querySelector('.copy');
  const left = copy.querySelector('.left'), right = copy.querySelector('.right'), rad = Math.PI / 180;
  const clamp = n => Math.min(1, Math.max(0, n)), smooth = n => (n = clamp(n)) * n * (3 - 2 * n), ease = n => (1 - Math.cos(Math.PI * clamp(n))) / 2, mix = (a, b, n) => a + (b - a) * n;
  const make = (name, parent) => { const el = document.createElement('div'); el.className = name; parent.append(el); return el; };
  const latch = copy.querySelector('.unlatch');
  const stacked = () => matchMedia('(max-width: 719px)').matches;
  const still = () => !root.classList.contains('anim') || root.classList.contains('quiet');
  let sheet = null, cast = null, flat = null, pose = null, frame = 0, size = 0;
  let state = root.classList.contains('opening') ? 'shut' : 'open'; // shut, turning or open
  // The shut book is far smaller than the open one, so the page below moves up to meet it. n = 1 is small, n = 0 full size.
  // hidden: how much of its height is still folded away (stacked layouts only).
  // Shut it is a tall book, about 3 wide and 4 high. Open, the pages need more room, so on laptops it widens on the way.
  const slim = () => stacked() ? 1 : Math.min(1, .74 * (left.offsetHeight + 40) / (left.offsetWidth + 20));
  const tuck = (n, hidden = n && stacked() ? right.offsetHeight - 8 : 0) => {
    const small = parseFloat(getComputedStyle(stage).getPropertyValue('--small')) || 1, whole = stage.offsetHeight;
    stage.style.setProperty('--shut', n); if (n === 1) stage.style.setProperty('--slim', slim()); stage.style.marginBottom = n || hidden ? (whole - hidden) * (1 - n * (1 - small)) - whole + 'px' : '';
  };

  const clear = () => {
    cancelAnimationFrame(frame); sheet?.remove(); cast?.remove(); sheet = cast = flat = pose = null;
    ['--shift', '--edge', '--tail', '--trim'].forEach(name => copy.style.removeProperty(name)); tuck(0);
  };

  // Returns pose(t, near): t turns the cover, 0 is shut and 1 is flat open. near brings the book closer, 0 is small and 1 is full size.
  const build = () => {
    const tall = stacked(), rim = tall ? 13 : 20;
    // "along" runs from the rings to the loose edge, "across" runs beside the rings.
    const along = (tall ? left.offsetHeight : left.offsetWidth) + rim, across = (tall ? copy.offsetWidth : copy.offsetHeight) + rim * 2;
    const tail = tall ? Math.max(0, right.offsetHeight - left.offsetHeight) : 0;
    sheet = make('sheet', copy); sheet.setAttribute('aria-hidden', 'true');
    sheet.style.setProperty('--whole', (tall ? copy.offsetHeight : copy.offsetWidth) + rim * 2 + 'px'); // so the back of the cover matches the board it lands on
    cast = make('cast', right);
    const box = (el, a, size) => Object.assign(el.style, tall ? { left: 0, top: a + 'px', width: across + 'px', height: size + 'px' } : { left: a + 'px', top: 0, width: size + 'px', height: across + 'px' });
    const cover = copy.querySelector('.front'), photos = left.querySelector('.photos');
    const reach = 1 + Math.tan(FAN * rad) * across / 2 / along, folds = [];
    for (let i = 0; i <= SLICES; i++) { const s = i / SLICES * reach; folds.push({ s, at: s * along, tan: i ? Math.tan(FAN * s / reach * rad) : 0 }); }
    const slices = [];
    folds.slice(0, -1).forEach((fold, i) => {
      const next = folds[i + 1], end = i === SLICES - 1, h = across / 2;
      const a0 = fold.at + fold.tan * h, a1 = fold.at - fold.tan * h, b0 = end ? along + 99 : next.at + next.tan * h, b1 = end ? along + 99 : next.at - next.tan * h;
      const from = Math.max(0, Math.floor(Math.min(a0, a1)) - 1), to = Math.min(along, Math.ceil(Math.max(b0, b1)) + 1), size = to - from;
      if (size <= 0) return;
      const el = make('slice', sheet), point = (a, b) => tall ? `${b}px ${a}px` : `${a}px ${b}px`;
      const face = (name, source, flip) => {
        const f = make('face ' + name, el), pane = make('pane', f), at = a => flip ? to - a : a - from, lap = flip ? -1.2 : 1.2;
        box(f, from, size);
        // The flipped face turns about its own middle, so "along" runs backwards on it.
        box(pane, flip ? to - along : -from, along);
        f.style.clipPath = `polygon(${point(at(a0) - lap, 0)},${point(at(b0) + lap, 0)},${point(at(b1) + lap, across)},${point(at(a1) - lap, across)})`;
        const page = source.cloneNode(true); page.querySelectorAll('img').forEach(img => { img.alt = ''; }); pane.append(page);
        return make('shade', f);
      };
      slices.push({ el, fold, front: face('fore', cover, false), back: face('aft', photos, true) });
    });
    // While it rests, one whole cover lies over the slices so no joins can show.
    flat = cover.cloneNode(true); flat.classList.add('flat'); box(flat, 0, along); sheet.append(flat);
    // The fold direction, pointing so that a positive turn lifts the loose edge towards the reader.
    for (const { fold } of slices) fold.axis = tall ? [1, -fold.tan] : [fold.tan, -1];
    const h = across / 2, view = parseFloat(getComputedStyle(stage).perspective) || 2000;
    // How far the rings sit from the viewer's eye line, once open and while still closed. Needed to place the shadow.
    const eye = tall ? copy.offsetTop + left.offsetHeight - stage.offsetHeight / 2 : 0, closed = tall ? 8 - left.offsetHeight : -copy.offsetWidth / 4;
    const small = parseFloat(getComputedStyle(stage).getPropertyValue('--small')) || 1, page = left.offsetHeight, above = copy.offsetTop, thin = slim();
    // How far the book still is from its open place. The rings travel in one straight, even line on the screen while the book grows,
    // so it never drifts one way and then back.
    const away = near => { const size = mix(small, 1, near); return tall ? (above + page - mix(small * (above + 8), above + page, near) / size) / (page - 8) : small * thin * (1 - near) / (size * mix(thin, 1, near)); };

    return (t, near) => {
      const curl = mix(CURL, CURL * .55, smooth(t)), lift = s => 180 * smooth(t * (1 + curl) - curl * (1 - s));
      let m = new DOMMatrix(), before = 0, ridge = 0, slant = 0, height = 0;
      const shift = away(near), rings = eye + closed * shift;
      slices.forEach(({ el, fold, front, back }, i) => {
        const angle = lift(fold.s), [px, py] = tall ? [h, fold.at] : [fold.at, h];
        m = m.translate(px, py).rotateAxisAngle(fold.axis[0], fold.axis[1], 0, angle - before).translate(-px, -py); before = angle;
        el.style.transform = m.toString();
        const p = m.transformPoint(new DOMPoint(px, py)), out = (rings + (tall ? p.y : p.x)) * view / (view - p.z) - rings;
        if (out > ridge) { ridge = out; slant = Math.atan(fold.tan) / rad; }
        height = Math.max(height, p.z);
        // Light comes from above: a slice darkens as it stands up, and the underside stays a touch darker until it lands.
        const tilt = 1 - Math.abs(m.m33);
        front.style.opacity = (.34 * tilt).toFixed(3);
        back.style.opacity = (.26 * tilt + .1 * (1 - smooth(t * 1.02))).toFixed(3);
      });
      const landed = clamp((t - .74) / .26);
      copy.style.setProperty('--shift', shift);
      // Shut, the page is a little smaller than the ragged cover, so no white shows through at its edges.
      copy.style.setProperty('--trim', 20 * (1 - smooth(t * 1.6)) + 'px');
      copy.style.setProperty('--edge', mix(8, along - 1, landed * landed * (3 - 2 * landed)) + 'px');
      // The long page only unfolds once the cover is well off it.
      const folded = tail * (1 - smooth((t - .25) / .75));
      copy.style.setProperty('--tail', folded + 'px');
      tuck(1 - near, tall ? folded + (right.offsetHeight - 8 - tail) * shift : 0);
      const high = clamp(height / (along * .4));
      cast.style.opacity = (high * .9 * clamp(ridge / 90)).toFixed(3);
      cast.style.transform = tall ? `translateY(${ridge - 70}px) rotate(${-slant}deg)` : `translateX(${ridge - 70}px) rotate(${slant}deg)`;
      return m;
    };
  };

  const rest = () => { flat.style.display = ''; pose(0, 0); state = 'shut'; right.inert = true; };
  const lay = () => { stage.classList.remove('turning'); clear(); root.classList.remove('opening'); right.inert = false; state = 'open'; dispatchEvent(new Event('notebook-open')); };
  const prepare = () => { clear(); root.classList.add('opening'); copy.classList.add('set'); pose = build(); rest(); };
  const turn = () => {
    state = 'turning'; stage.classList.add('turning'); flat.style.display = 'none';
    // The page scrolls to the book as part of the same movement, unless the visitor scrolls themself.
    let y = 14; for (let el = stage; el; el = el.offsetParent) y += el.offsetTop;
    const from = scrollY, to = y - (parseFloat(getComputedStyle(root).scrollPaddingTop) || 24); let led = Math.abs(to - from) > 2, last = 0, gone = 0;
    const free = () => { led = false; }, hands = ['wheel', 'touchstart', 'keydown'];
    hands.forEach(name => addEventListener(name, free, { passive: true, once: true }));
    const tick = now => {
      if (state !== 'turning') return;
      // A late frame slows the turn a little instead of making it jump.
      gone += Math.min(now - (last || now), 34); last = now;
      const n = clamp(gone / TURN), near = ease(n);
      if (n < 1) pose(n, near);
      if (led) scrollTo({ top: mix(from, to, near), behavior: 'instant' });
      if (n < 1) { frame = requestAnimationFrame(tick); return; }
      hands.forEach(name => removeEventListener(name, free)); lay();
    };
    frame = requestAnimationFrame(tick);
  };

  let wanted = location.hash === '#about';
  const open = () => {
    if (state !== 'shut') return;
    if (!pose) { wanted = true; return; }
    const byKey = latch.matches(':focus-visible');
    right.inert = false; if (byKey) right.focus({ preventScroll: true });
    still() ? lay() : turn();
  };
  latch.addEventListener('click', open);
  // From Profile it can be a long way down: it opens once it is on the screen and the page stands still, so nobody misses it.
  const arrive = () => {
    const eye = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      eye.disconnect(); let at = NaN, since = 0;
      const settle = now => {
        if (state !== 'shut') return;
        const top = stage.getBoundingClientRect().top;
        if (top > innerHeight || top < -innerHeight) return arrive();
        if (Math.abs(top - at) > 1 || !since) { at = top; since = now; }
        now - since > 260 ? open() : requestAnimationFrame(settle);
      };
      requestAnimationFrame(settle);
    }, { rootMargin: '0px 0px -45% 0px' });
    eye.observe(stage);
  };
  document.querySelectorAll('a[href="#about"]').forEach(a => a.addEventListener('click', arrive));
  // The words on the right page can still change height while the book is shut.
  new ResizeObserver(() => { if (state === 'shut') tuck(1); }).observe(right);
  // Only a new size of the pages matters: phones also "resize" when their address bar slides away.
  const measure = () => left.offsetWidth + 'x' + left.offsetHeight;
  addEventListener('resize', () => { const now = measure(); if (now === size) return; size = now; if (state === 'turning') lay(); else if (state === 'shut') pose ? prepare() : tuck(1); });
  size = measure();
  // Pause while it is turning: jump to the end of the turn.
  document.querySelector('.hush').addEventListener('click', () => { if (state === 'turning') lay(); });

  if (state === 'shut') {
    tuck(1);
    const ready = Promise.all([document.fonts?.ready, ...[...copy.querySelectorAll('.photos img, .front img')].map(img => img.decode().catch(() => {}))]);
    Promise.race([ready, new Promise(go => setTimeout(go, 1500))]).then(() => { prepare(); if (wanted) arrive(); });
  }
}
