// No 3D on this device, or its graphics keep failing: the same words and links, over photographs of the scenes (npm run photos).

export function plain() {
  document.documentElement.classList.add('flat');
  for (const el of document.querySelectorAll('[data-show], [data-hide], [data-p], [data-ink], .hero h1, .hero .side, header')) { el.removeAttribute('style'); el.classList.remove('ink'); }
  const parts = [...document.querySelectorAll('main > section')];
  for (const s of parts) s.querySelector('.pin').style.setProperty('--pic', `url(${new URL(`img/${s.dataset.part}${innerWidth < innerHeight ? '-tall' : ''}.webp`, location.href)})`);
  const tone = () => { const s = parts.find((e) => { const r = e.getBoundingClientRect(); return r.top <= 44 && r.bottom > 44; }); document.body.classList.toggle('dark', !!s && 'dark' in s.dataset); };
  addEventListener('scroll', tone, { passive: true }); tone();
}
