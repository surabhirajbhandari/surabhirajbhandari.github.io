// Photos can be picked up and moved with a mouse. The vine grows down beside the projects as you scroll.
{
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let top = 5;
    document.querySelectorAll('.scrap').forEach(scrap => {
      let x = 0, y = 0, start = null;
      scrap.addEventListener('pointerdown', e => { start = [e.clientX - x, e.clientY - y]; scrap.setPointerCapture(e.pointerId); scrap.classList.add('held'); scrap.style.zIndex = ++top; });
      scrap.addEventListener('pointermove', e => { if (!start) return; x = e.clientX - start[0]; y = e.clientY - start[1]; scrap.style.translate = `${x}px ${y}px`; });
      ['pointerup', 'pointercancel'].forEach(t => scrap.addEventListener(t, () => { start = null; scrap.classList.remove('held'); }));
    });
  }
  const garden = document.querySelector('.garden'), vine = garden.querySelector('.vine'), NS = 'http://www.w3.org/2000/svg';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const add = (parent, name, attrs) => { const el = document.createElementNS(NS, name); for (const k in attrs) el.setAttribute(k, attrs[k]); parent.append(el); return el; };
  let stem = null, length = 0, height = 0, buds = [], now = 0, frame = 0;
  const draw = () => {
    if (!vine.getClientRects().length || garden.clientHeight === height) return;
    height = garden.clientHeight; vine.replaceChildren(); buds = [];
    let d = 'M52 6', y = 6, side = 1;
    while (y < height - 170) { d += ` C${52 + side * 52} ${y + 50} ${52 + side * 52} ${y + 110} 52 ${y + 160}`; y += 160; side = -side; }
    stem = add(vine, 'path', { class: 'stem', d }); length = stem.getTotalLength(); stem.style.strokeDasharray = length;
    // Leaves follow the direction of the stem and switch sides. Every fifth one is a lily, pink then white.
    for (let at = 60, i = 0; at < length - 6; at += 58, i++) {
      const p = stem.getPointAtLength(at), q = stem.getPointAtLength(at + 1), lily = i % 5 === 3;
      const turn = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + (i % 2 ? 54 : -54);
      const g = add(vine, 'g', { transform: `translate(${p.x} ${p.y})` + (lily ? '' : ` rotate(${turn}) scale(.9)`) });
      const bud = add(g, 'g', { class: lily ? 'flower' + (i % 10 === 8 ? ' white' : '') : 'leaf' });
      add(bud, 'use', lily ? { href: '#lily', transform: `rotate(${i % 10 === 8 ? 14 : -14}) scale(1.15)` } : { href: '#leaf' }); buds.push([at, bud]);
    }
    vine.append(...[...vine.querySelectorAll('.flower')].map(flower => flower.parentNode)); // lilies sit in front of the leaves
    wake();
  };
  const step = () => {
    frame = 0; if (!stem) return;
    const box = garden.getBoundingClientRect(), goal = still ? 1 : Math.min(1, Math.max(0, (innerHeight * .74 - box.top) / box.height));
    now += (goal - now) * .14; if (Math.abs(goal - now) < .0006) now = goal;
    stem.style.strokeDashoffset = length * (1 - now); stem.style.visibility = now > .002 ? 'visible' : 'hidden';
    buds.forEach(([at, el]) => el.classList.toggle('on', at <= length * now));
    if (now !== goal) wake();
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(step); };
  const watch = new ResizeObserver(draw); watch.observe(garden);
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake);
}
