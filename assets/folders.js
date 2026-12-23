// The Design and Engineering folders. Arrow keys, Home and End move between the tabs, as people expect from tabs.
// Without this script both folders simply show one after the other.
{
  const desk = document.querySelector('.desk'), tabs = [...desk.querySelectorAll('[role=tab]')], root = document.documentElement;
  const files = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const moving = () => root.classList.contains('anim') && !root.classList.contains('quiet');
  const ease = 'cubic-bezier(.45,.05,.25,1)';

  const open = (next, animate = true) => {
    const before = tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true');
    if (next === before) return;
    [...tabs, ...files].forEach(el => el.getAnimations().forEach(a => a.cancel()));
    tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', i === next); tab.tabIndex = i === next ? 0 : -1; });
    files.forEach((file, i) => { file.inert = i !== next; });
    // A video in the folder that just went to the back shouldn't keep playing.
    files[before]?.querySelectorAll('video').forEach(video => video.pause());
    if (!animate || !moving()) return;
    const behind = getComputedStyle(desk).getPropertyValue('--behind').trim();
    // The chosen folder is pulled up from behind, then laid on top. The other one settles back.
    const forward = z => [
      { transform: behind, zIndex: 1, easing: 'cubic-bezier(.3,0,.3,1)' },
      { transform: 'translate(3px,-58px) rotate(-.7deg)', zIndex: 1, offset: .42, easing: 'steps(1,start)' },
      { transform: 'translate(3px,-58px) rotate(-.7deg)', zIndex: z, offset: .43, easing: 'cubic-bezier(.4,0,.2,1)' },
      { transform: 'none', zIndex: z }];
    const back = z => [{ transform: 'none', zIndex: z }, { transform: 'translate(2px,5px)', zIndex: z, offset: .42 }, { transform: behind, zIndex: 2 }];
    files[next].animate(forward(5), { duration: 720 }); tabs[next].animate(forward(6), { duration: 720 });
    files[before].animate(back(3), { duration: 720, easing: ease }); tabs[before].animate(back(4), { duration: 720, easing: ease });
    files[next].querySelectorAll('.spec').forEach((spec, i) => spec.animate([{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' }],
      { duration: 420, delay: 300 + Math.min(i, 5) * 60, easing: 'ease-out', fill: 'backwards' }));
    files[next].querySelectorAll('.entry').forEach((entry, i) => entry.animate([
      { opacity: 0, translate: `${i % 2 ? 34 : -34}px 46px`, rotate: `${i % 2 ? 6 : -6}deg` }, { opacity: 1, offset: .55 }, { opacity: 1, translate: '0 0', rotate: '0deg' }
    ], { duration: 640, delay: 300 + Math.min(i, 5) * 80, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' }));
  };

  desk.classList.add('ready');
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => open(i));
    tab.addEventListener('keydown', e => {
      const to = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); tabs[to].focus(); open(to);
    });
  });
  const fromLink = animate => { const i = files.findIndex(file => '#' + file.id === location.hash); if (i >= 0) { open(i, animate); desk.scrollIntoView(); } };
  files.forEach((file, i) => { file.inert = i !== 0; });
  fromLink(false); addEventListener('hashchange', () => fromLink(true));
  // Pausing in the middle of a swap jumps straight to the end of it.
  document.querySelector('.hush').addEventListener('click', () => [...tabs, ...files, ...desk.querySelectorAll('.entry, .spec')].forEach(el => el.getAnimations().forEach(a => { if (!(a instanceof CSSTransition) && !(a instanceof CSSAnimation)) a.finish(); })));
}

// "Read more" on the engineering projects. Close button, Escape or a click outside closes it.
document.querySelectorAll('[data-brief]').forEach(button => {
  const brief = document.getElementById(button.dataset.brief), inside = brief.querySelector('.brief-in');
  button.addEventListener('click', () => { brief.showModal(); inside.scrollTop = 0; });
  brief.querySelector('.shut').addEventListener('click', () => brief.close());
  brief.addEventListener('click', e => { if (e.target === brief) brief.close(); });
});
