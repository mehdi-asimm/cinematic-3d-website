// The homepage, put together. The story is in story.js, the scene in world.js, the words in index.html.
import './home.css';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import content from './content.json';
import { liveButtons } from './engine/buttons.js';
import { ring } from './engine/cursor.js';
import { contactForm } from './engine/form.js';
import { meter } from './engine/meter.js';
import { plain } from './engine/plain.js';
import { createScroll, note } from './engine/scroll.js';
import { shell } from './engine/shell.js';
import { createStage } from './engine/stage.js';
import { followWords } from './engine/words.js';
import { at, buildIntro, buildStory, state, TOTAL } from './story.js';
import { buildWorld } from './world.js';

const $ = (s) => document.querySelector(s), root = document.documentElement, story = $('main'), gate = $('#gate'), bar = $('meta[name=theme-color]');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
let view = null, entered = false;

const scroll = createScroll({ story, total: TOTAL, calm, touch }), { lenis } = scroll;
const page = shell({ calm, ready: () => entered, lock: (on) => { if (on) lenis.stop(); else if (entered) lenis.start(); } });
page.hold(true); // nothing scrolls until the opening has played
liveButtons(calm); const form = contactForm();
const tl = buildStory(), words = followWords(), tell = (u) => { tl.time(u); words(u); };
// Every moment at which something starts or stops: just before and just after it, the light may be of a kind of its own, even if only for a blink
const marks = [...new Set(tl.getChildren().flatMap((c) => [c.startTime() - 0.5, c.startTime() + 0.5, c.endTime() - 0.5, c.endTime() + 0.5]))].filter((u) => u > 0 && u < TOTAL - 100).sort((a, b) => a - b);
const test = meter({ brand: content.brand, lenis, touch, view: () => view, ready: () => entered });
ring({ calm, progress: () => (entered ? scroll.position() / (TOTAL - 100) : 0), light: () => document.body.matches('.dark, .menu') });
addEventListener('pagehide', () => note('at', entered ? scroll.position().toFixed(1) : null)); scroll.onTurn(() => view?.redraw());

// --- the first seconds ------------------------------------------------------------------------
const opening = ['header', '.hero h1', '.hero .side']; gsap.set(opening, { opacity: 0 });
const progress = (v) => { gate.style.setProperty('--v', v); $('#shutter i').style.transform = `scaleX(${v})`; }; // the browser moves these lines on its own, so they stay smooth however busy the page is
const unlock = () => { if (entered) return; entered = true; page.hold(false); lenis.start(); gate.hidden = true; };
// Wait until pictures come one after another without a stumble. Only then is it time to show them
const settle = () => new Promise((done) => { const begin = performance.now(); let last = begin, good = 0; const f = (t) => { good = t - last < 40 ? good + 1 : 0; last = t; if (good >= 5 || t - begin > 1200) done(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
const tone = (dark) => { if (document.body.classList.contains('dark') === dark && bar.content) return; document.body.classList.toggle('dark', dark); bar.content = dark ? '#0b0806' : '#ffffff'; };
const flat = () => { plain(); root.classList.remove('loading'); tone(true); unlock(); scroll.measure(); page.open(); };

// The device took the graphics memory away (phones do this to pages in the background): shut, and open again on the same spot
const onLost = () => {
  if (document.hidden) { document.addEventListener('visibilitychange', onLost, { once: true }); return; }
  if (Date.now() - (+note('mended') || 0) < 20000) { flat(); return; } // twice in a row: go on without 3D
  note('mended', Date.now()); note('mend', '1'); if (entered) { note('at', scroll.position().toFixed(1)); if (!calm) page.shut(); } setTimeout(() => location.reload(), entered ? 640 : 0);
};

async function begin() {
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, page.arrived ? 60 : 0))); // let the gate be painted first
  await Promise.all(['700 80px Display', '400 16px Text'].map((f) => document.fonts.load(f).catch(() => {})));
  view = await createStage({ canvas: $('#stage'), world: buildWorld, tell, marks, total: TOTAL, sure: $('.hero .pin'), position: scroll.position, calm, touch, progress, onLost, onTone: () => tone(state.dark > 0.5) });
  const place = !!(scroll.again || (location.hash.length > 1 && $(location.hash))); // arriving in the middle: no opening, be there at once
  const intro = calm || place ? gsap.timeline({ paused: true }) : buildIntro({ reveal: (t, when) => t.fromTo('.hero h1', { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }, when).to('header', { opacity: 1, duration: 0.9 }, when + 0.35).fromTo('.hero .side', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, when + 0.4) });
  window.site = { view, state, tell, marks, intro, lenis, total: TOTAL, page: view.page, entered: () => entered }; // for the checks and the photographs
  if (!calm && !place) { intro.time(0); view.playing = true; } view.redraw(); view.start(); // it runs behind the gate first, out of sight
  await settle(); root.classList.remove('loading');
  if (calm || place) { // no show: be there at once
    view.playing = false; gsap.set(opening, { opacity: 1, y: 0 }); unlock();
    if (scroll.again) scroll.jump(scroll.again); else if (place) go(location.hash, true);
    if (view.page() !== scroll.position()) await settle(); view.redraw(); await settle(); page.open(); return;
  }
  intro.eventCallback('onComplete', () => { view.playing = false; view.redraw(); unlock(); });
  if (page.arrived) { gate.hidden = true; page.open(); } else intro.fromTo(gate, { opacity: 1 }, { opacity: 0, duration: 0.7, ease: 'power1.inOut' }, 0.1);
  requestAnimationFrame(() => intro.play());
  for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, () => intro.timeScale(3.5), { once: true, passive: true }); // the impatient can hurry it along
}
begin().catch((e) => { console.error(e); flat(); });

// --- travelling to a part of the story: <a href="#contact">, with data-land on the section for how far into it ---
function go(hash, now = false) {
  const to = $(hash), u = to?.dataset.part ? at(to.dataset.part, +(to.dataset.land ?? 0)) : 0;
  if (now) { scroll.jump(u); return; }
  lenis.scrollTo((u / TOTAL) * story.offsetHeight, { duration: 2.6, easing: (t) => 1 - (1 - t) ** 4, onComplete: () => { if (hash === '#contact' && !touch) form.focus(); } });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('a[href^="#"], [data-top], [data-run]'); if (!b || test.busy()) return;
  if ('run' in b.dataset) { page.menu(false); return; }
  e.preventDefault(); if (!entered) return; page.menu(false); if ('top' in b.dataset) lenis.scrollTo(0, { duration: 3.2 }); else if (root.classList.contains('flat')) $(b.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' }); else go(b.getAttribute('href'));
});
