// Demo videos: play once when they come into view, with a Play/Pause button. Never autoplay for reduced motion.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('video[data-demo]').forEach(video => {
  const button = video.closest('.card, .cs-cover').querySelector('.play');
  const label = () => { button.textContent = video.paused ? 'Play' : 'Pause'; };
  ['play', 'pause', 'ended'].forEach(type => video.addEventListener(type, label));
  button.hidden = false;
  button.addEventListener('click', () => { video.paused ? video.play() : video.pause(); });
  if (calm) return;
  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    video.play().catch(() => {});
    seen.disconnect();
  }, { threshold: 0.5 });
  seen.observe(video);
});
