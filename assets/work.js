// Experience: a company logo opens its job and closes the others. Clicking it again closes it.
{
  const pairs = [...document.querySelectorAll('.mark[aria-controls]')].map(logo => [logo, document.getElementById(logo.getAttribute('aria-controls'))]), root = document.documentElement;
  const calm = () => root.classList.contains('quiet') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Scrolls only as far as needed to show the open job between the top bar and the icon bar. A long job starts at its title.
  const show = job => {
    const { top, bottom } = job.getBoundingClientRect(), high = (document.querySelector('.top')?.getBoundingClientRect().bottom || 0) + 12, low = (document.querySelector('.dock')?.getBoundingClientRect().top || innerHeight) - 12;
    const by = top < high || bottom - top > low - high ? top - high : Math.max(0, bottom - low);
    if (Math.abs(by) > 1) scrollBy({ top: by, behavior: calm() ? 'auto' : 'smooth' });
  };
  for (const [logo, job] of pairs) {
    job.addEventListener('toggle', () => logo.setAttribute('aria-expanded', job.open));
    logo.addEventListener('click', () => {
      const open = !job.open; for (const [, other] of pairs) other.open = open && other === job;
      if (open) show(job);
    });
  }
}
