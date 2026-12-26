// The icon bar at the bottom: marks the section you are in. The top bar turns to paper once you leave the top. The links work without this script.
{
  const links = [...document.querySelectorAll('.dock a')], places = links.map(a => document.querySelector(a.getAttribute('href')));
  let frame = 0;
  const bar = document.querySelector('.top');
  const mark = () => {
    frame = 0; bar.classList.toggle('clear', scrollY < 24);
    // The current section is the last one, in page order, whose top has passed the middle of the screen.
    let best = -1, top = -Infinity;
    places.forEach((place, i) => { const y = place.getBoundingClientRect().top; if (y < innerHeight * .5 && y > top) { top = y; best = i; } });
    links.forEach((a, i) => i === best ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  const ask = () => { frame ||= requestAnimationFrame(mark); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); mark();
}
