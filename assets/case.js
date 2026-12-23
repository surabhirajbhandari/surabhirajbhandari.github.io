// Section menu on long case studies: marks the section being read.
const links = new Map([...document.querySelectorAll('.case-nav a')].map(a => [a.hash.slice(1), a]));
const list = document.querySelector('.case-nav ol');
const reading = new IntersectionObserver(entries => {
  entries.filter(e => e.isIntersecting).forEach(e => {
    links.forEach(a => a.removeAttribute('aria-current'));
    const a = links.get(e.target.id);
    a.setAttribute('aria-current', 'true');
    if (list.scrollWidth > list.clientWidth) list.scrollLeft = a.offsetLeft - (list.clientWidth - a.offsetWidth) / 2;
  });
}, { rootMargin: '-25% 0px -70% 0px' });
links.forEach((a, id) => reading.observe(document.getElementById(id)));
