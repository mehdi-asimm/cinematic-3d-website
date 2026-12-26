// Smooth scrolling, and never losing the visitor's place.
import gsap from 'gsap';
import Lenis from 'lenis';

// Small notes that last as long as the tab is open. A private window may refuse them; everything still works without.
export const note = (key, value) => { try { if (value === undefined) return sessionStorage.getItem(key); if (value === null) sessionStorage.removeItem(key); else sessionStorage.setItem(key, value); } catch { /* refused */ } return null; };

export function createScroll({ story, total, calm, touch }) {
  history.scrollRestoration = 'manual'; scrollTo(0, 0);
  const lenis = new Lenis({ lerp: 0.085, smoothWheel: !calm }); // for the mouse wheel. Fingers keep the phone's own scrolling, which nothing beats
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); lenis.stop();

  let long = story.offsetHeight, goal = 0; const turned = [];
  const position = () => (scrollY / long) * total; // where we are in the story, in % of a screen
  const jump = (u) => { lenis.scrollTo((u / total) * long, { immediate: true, force: true }); goal = u; };
  addEventListener('scroll', () => { goal = position(); }, { passive: true });
  // Turning a phone makes the story taller or shorter. Stay at the same moment of it, or the visitor lands somewhere else.
  addEventListener('resize', () => { const h = story.offsetHeight; if (Math.abs(h - long) < 2) return; const u = goal; long = h; lenis.resize(); jump(u); turned.forEach((f) => f()); });

  // The Back button, or a phone that had put the page to sleep, continues where the visitor was
  const came = performance.getEntriesByType('navigation')[0]?.type, mended = note('mend'), was = +note('at') || 0; note('mend', null);
  const again = was > 60 && (mended || document.wasDiscarded || came === 'back_forward' || (came === 'reload' && touch)) ? was : 0;
  return { lenis, position, jump, again, measure: () => { long = story.offsetHeight; lenis.resize(); }, onTurn: (f) => turned.push(f) };
}
