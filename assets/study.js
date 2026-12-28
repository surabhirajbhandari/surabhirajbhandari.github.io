// Case-study template: looping clips, the section list, and the blur-to-sharp reveal.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icons = '<svg class="s" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1h3v10H2zM7 1h3v10H7z"/></svg><svg class="p" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 1l8 5-8 5z"/></svg>';

  // Clips play muted and loop while they are on screen. The round button pauses one for good.
  document.querySelectorAll('video[data-loop]').forEach(video => {
    const button = document.createElement('button');
    let stopped = calm;
    const name = video.getAttribute('aria-label').split(':')[0];
    const show = () => { button.toggleAttribute('data-off', video.paused); button.setAttribute('aria-label', (video.paused ? 'Play' : 'Pause') + ' clip: ' + name); };
    button.type = 'button'; button.className = 'play'; button.innerHTML = icons;
    video.closest('.panel, .cover').append(button);
    video.loop = true; video.muted = true; show();
    ['play', 'pause'].forEach(e => video.addEventListener(e, show));
    button.addEventListener('click', () => { stopped = !video.paused; video.paused ? video.play().catch(() => {}) : video.pause(); });
    new IntersectionObserver(([e]) => { e.isIntersecting && !stopped ? video.play().catch(() => {}) : video.pause(); }, { threshold: .35 }).observe(video);
  });

  // Section list: mark the one being read. On small screens it opens from the Contents button.
  const toc = document.querySelector('.toc'), open = document.querySelector('.toc-btn');
  const links = [...toc.querySelectorAll('a')], marks = links.map(a => document.getElementById(a.hash.slice(1)));
  let queued = false;
  const read = () => {
    queued = false;
    let now = 0;
    marks.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) now = i; });
    if (innerHeight + scrollY > document.documentElement.scrollHeight - 4) now = links.length - 1;
    links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(read); } }, { passive: true });
  read();
  const set = on => { toc.classList.toggle('open', on); open.setAttribute('aria-expanded', on); };
  open.addEventListener('click', () => set(!toc.classList.contains('open')));
  toc.addEventListener('click', () => set(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && toc.classList.contains('open')) { set(false); open.focus(); } });

  // Reveal
  if (!calm) {
    const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('main > *:not(section), section > *').forEach(el => { el.classList.add('rise'); seen.observe(el); });
    document.documentElement.classList.add('js');
  }
}
