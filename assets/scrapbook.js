// Photos and loose stickers can be picked up and moved with a mouse, and put back with one button. The vine grows down beside the projects as you scroll.
{
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const tidy = document.querySelector('.tidy'), pieces = []; let top = 5;
    document.querySelectorAll('.scrap, .loose').forEach(piece => {
      let x = 0, y = 0, start = null; const lie = () => { piece.style.translate = x || y ? `${x}px ${y}px` : ''; };
      piece.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); start = [e.clientX - x, e.clientY - y]; piece.setPointerCapture(e.pointerId); piece.classList.remove('back'); piece.classList.add('held'); piece.style.zIndex = ++top; });
      piece.addEventListener('pointermove', e => { if (!start) return; x = e.clientX - start[0]; y = e.clientY - start[1]; lie(); tidy.hidden = false; });
      ['pointerup', 'pointercancel'].forEach(t => piece.addEventListener(t, () => { start = null; piece.classList.remove('held'); }));
      pieces.push(() => { x = y = 0; piece.classList.add('back'); lie(); });
    });
    tidy.addEventListener('click', () => { pieces.forEach(home => home()); tidy.hidden = true; });
  }
  const garden = document.querySelector('.garden'), vine = garden.querySelector('.vine'), NS = 'http://www.w3.org/2000/svg';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const add = (parent, name, attrs) => { const el = document.createElementNS(NS, name); for (const k in attrs) el.setAttribute(k, attrs[k]); parent.append(el); return el; };
  let stem = null, length = 0, height = 0, buds = [], now = 0, frame = 0;
  const draw = () => {
    if (!vine.getClientRects().length || garden.clientHeight === height) return;
    height = garden.clientHeight; vine.replaceChildren(); buds = [];
    // Waves of about 160px, stretched a little so the vine ends just above the lace.
    const waves = Math.max(1, Math.round((height - 190) / 160)), wave = (height - 190) / waves;
    let d = 'M52 6', y = 6, side = 1;
    for (let i = 0; i < waves; i++) { d += ` C${52 + side * 52} ${y + wave * .31} ${52 + side * 52} ${y + wave * .69} 52 ${y + wave}`; y += wave; side = -side; }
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
