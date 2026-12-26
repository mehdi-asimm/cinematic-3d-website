// Everything that moves on the inner pages. Only position, size and opacity change, so it stays smooth on slow phones.
import './site.css';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { liveButtons } from '../src/engine/buttons.js';
import { ring } from '../src/engine/cursor.js';
import { contactForm } from '../src/engine/form.js';
import { shell } from '../src/engine/shell.js';

gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, lenis = calm ? null : new Lenis({ lerp: 0.1 });
if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const { open, arrived } = shell({ calm, lock: (on) => (on ? lenis?.stop() : lenis?.start()) });
liveButtons(calm); contactForm();
const intro = gsap.timeline({ paused: true }), first = arrived ? 0.3 : 0; // plays once, when the page is complete behind the shutter
const scrub = (trigger, start, end, more = {}) => ({ trigger, start, end, scrub: true, invalidateOnRefresh: true, ...more });

// --- the header follows the tone of whatever is behind it, and turning a phone keeps your place ---
const tones = $$('section, footer'), bar = $('meta[name=theme-color]'); let asked = 0, spot = null;
const isDark = (s) => !!s && (s.matches('.list') ? !s.classList.contains('lit') : 'dark' in s.dataset);
const tone = () => {
  const mid = innerHeight / 2, boxes = tones.map((e) => [e, e.getBoundingClientRect()]), now = boxes.find(([, r]) => r.top <= mid && r.bottom > mid), top = boxes.find(([, r]) => r.top <= 44 && r.bottom > 44);
  if (now) spot = { e: now[0], at: (mid - now[1].top) / now[1].height, w: innerWidth };
  const dark = isDark(top?.[0]); document.body.classList.toggle('dark', dark); bar.content = dark ? '#17120f' : '#ffffff';
};
addEventListener('scroll', () => { if (!asked) asked = requestAnimationFrame(() => { asked = 0; tone(); }); }, { passive: true }); tone();
addEventListener('resize', () => { const s = spot; if (s && s.w !== innerWidth && scrollY > 10) { ScrollTrigger.refresh(); const r = s.e.getBoundingClientRect(), to = r.top + scrollY + s.at * r.height - innerHeight / 2; lenis?.resize(); lenis ? lenis.scrollTo(to, { immediate: true, force: true }) : scrollTo(0, to); } tone(); });
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a || !lenis) return; const to = $(a.getAttribute('href')); if (!to) return; e.preventDefault(); lenis.scrollTo(to, { offset: -innerHeight * 0.13, duration: 1.3 }); });

// --- the big word always reaches from edge to edge ---
for (const w of $$('.word span')) w.innerHTML = [...w.textContent].map((c) => `<i>${c}</i>`).join('');
const fit = () => { for (const w of $$('.word span')) { w.style.fontSize = '100px'; const wide = [...w.children].reduce((a, i) => a + i.offsetWidth, 0); w.style.fontSize = `${Math.min(w.clientWidth / wide * 97, innerHeight * (innerWidth > innerHeight ? 0.8 : 0.5))}px`; } };
addEventListener('resize', fit);
for (const p of $$('.ink-in')) p.innerHTML = p.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' ');

if (!calm) {
  for (const p of $$('.ink-in')) gsap.to($$('span', p), { opacity: 1, stagger: 0.5, duration: 1, ease: 'none', scrollTrigger: scrub(p, 'top 78%', 'bottom 45%') });
  for (const h of $$('.columns h2, .stick h2, .ask h2, .items h2')) { h.classList.add('inked'); gsap.fromTo(h, { backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', ease: 'none', scrollTrigger: scrub(h, 'top 88%', 'top 48%') }); }
  for (const d of $$('.depth')) {
    const cut = $('.cut', d), word = $('.word', d), run = () => scrub(d, 'top top', 'bottom bottom');
    intro.from($('span', word), { yPercent: 40, opacity: 0, duration: 1.3, ease: 'power3.out' }, first).from($('.stage', d), { '--rise': '16%', duration: 1.7, ease: 'power3.out' }, first).from($('.foot', d), { opacity: 0, y: 30, duration: 1, ease: 'power3.out' }, first + 0.7);
    gsap.fromTo(cut, { yPercent: 4, scale: 1 }, { yPercent: -5, scale: 1.12, ease: 'none', scrollTrigger: run() }); gsap.fromTo(word, { yPercent: 0 }, { yPercent: -12, ease: 'none', scrollTrigger: run() });
  }
  for (const f of $$('.full')) {
    const pic = $('picture', f), top = f === $('main > section');
    gsap.fromTo(pic, { yPercent: top ? 0 : -6 }, { yPercent: top ? 11 : 6, ease: 'none', scrollTrigger: scrub(f, top ? 'top top' : 'top bottom', 'bottom top') });
    if (top) intro.from($('img', pic), { scale: 1.16, duration: 2.6, ease: 'power3.out' }, 0).from($$('.foot > *', f), { opacity: 0, y: 44, duration: 1.2, stagger: 0.14, ease: 'power3.out' }, first + 0.2);
  }
  // Words on a picture step back before they reach the menu, each at its own moment
  for (const s of $$('.depth, .full, .call')) for (const e of $('.foot, .say', s).children) { const up = () => $('.foot, .say', s).parentNode.getBoundingClientRect().bottom - e.getBoundingClientRect().top; gsap.fromTo(e, { '--away': 1 }, { '--away': 0, ease: 'none', scrollTrigger: scrub(s, () => `bottom ${up() + 150}px`, () => `bottom ${up() + 66}px`) }); }
  for (const c of $$('.call')) gsap.fromTo($('picture', c), { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: scrub(c, 'top bottom', 'bottom bottom') });
  for (const o of $$('.meet .open, .plainly')) intro.from([...o.children], { opacity: 0, y: 44, duration: 1.2, stagger: 0.12, ease: 'power3.out' }, first);
  if ($('.cols')) intro.from($$('.cols > *'), { opacity: 0, duration: 1.1, stagger: 0.1, ease: 'power2.out' }, first + 0.45);
}

// --- lists that light up as they reach the middle of the screen (these work without motion too) ---
for (const r of $$('.route')) { const w = $('.way', r); ScrollTrigger.create({ trigger: w, start: 'top 58%', end: 'bottom 70%', scrub: true, onUpdate: (s) => w.style.setProperty('--p', calm ? 1 : s.progress) }); for (const li of $$('li', r)) ScrollTrigger.create({ trigger: li, start: 'top 66%', onEnter: () => li.classList.add('on'), onLeaveBack: () => li.classList.remove('on') }); }
for (const list of $$('.list')) {
  const arts = $$('article', list), links = $$('.side nav a', list), shots = $$('.shots img', list); let on = 0, tidy;
  const show = (i) => { if (i === on) return; shots.forEach((s, k) => { s.classList.toggle('was', k === on); s.classList.toggle('on', k === i); }); links.forEach((l, k) => l.classList.toggle('on', k === i)); on = i; clearTimeout(tidy); tidy = setTimeout(() => shots.forEach((s) => s.classList.remove('was')), 900); };
  arts.forEach((a, i) => ScrollTrigger.create({ trigger: a, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && show(i) }));
  const lit = (v) => { list.classList.toggle('lit', v); tone(); }; ScrollTrigger.create({ trigger: arts[Math.floor(arts.length / 2)], start: 'top 60%', onEnter: () => lit(true), onLeaveBack: () => lit(false) });
}
if (!calm) for (const q of $$('details')) { const body = $('div', q); $('summary', q).addEventListener('click', (e) => { e.preventDefault(); if (!q.open || q.dataset.shut) { delete q.dataset.shut; q.open = true; gsap.fromTo(body, { height: 0 }, { height: 'auto', duration: 0.5, ease: 'power3.out', overwrite: true, onComplete: () => ScrollTrigger.refresh() }); } else { q.dataset.shut = 1; gsap.to(body, { height: 0, duration: 0.4, ease: 'power3.inOut', overwrite: true, onComplete: () => { q.open = false; delete q.dataset.shut; ScrollTrigger.refresh(); } }); } }); }
addEventListener('load', () => ScrollTrigger.refresh());

let far = 1; const long = () => { far = Math.max(1, root.scrollHeight - innerHeight); }; long(); new ResizeObserver(long).observe(document.body);
ring({ calm, progress: () => scrollY / far, light: (e) => !!e?.closest && (!!e.closest('#menu') || (!!e.closest('header') && document.body.matches('.dark, .menu')) || isDark(e.closest('section'))) });

// --- the page appears once, finished: type and first picture ready ---
const needs = [...['700 80px Display', '400 16px Text'].map((f) => document.fonts.load(f).catch(() => {})), ...$$('[data-first]').map((i) => i.decode().catch(() => {}))];
Promise.race([Promise.all(needs), new Promise((r) => setTimeout(r, 2500))]).then(() => {
  fit(); root.classList.add('ready'); ScrollTrigger.refresh();
  if (location.hash.length > 1) { const to = document.getElementById(location.hash.slice(1)); if (to) scrollTo(0, to.getBoundingClientRect().top + scrollY - innerHeight * 0.13); }
  requestAnimationFrame(() => requestAnimationFrame(() => { open(); intro.play(); }));
});
window.site = { lenis, ScrollTrigger, intro };
