// What every page shares: the menu, and the shutter that closes over one page and opens on the next.
import { note } from './scroll.js';

const root = document.documentElement, $ = (s) => document.querySelector(s);

export function shell({ calm, lock = () => {}, ready = () => true }) {
  // Arriving from another of our pages, the shutter is closed. The page opens it once there is something finished to show.
  const open = () => { note('shutter', null); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('still', 'shut'))); };
  const shut = () => { note('shutter', '1'); root.classList.add('still', 'below'); void $('#shutter').offsetHeight; root.classList.remove('still'); root.classList.add('shut'); root.classList.remove('below'); };
  addEventListener('pageshow', (e) => { if (e.persisted) { root.classList.add('still'); root.classList.remove('shut'); note('shutter', null); } });

  // While the menu or the opening has the page it must not scroll. The scrollbar stays, so nothing changes width.
  let held = null; addEventListener('scroll', () => { if (held !== null && Math.abs(scrollY - held) > 1) scrollTo(0, held); }, { passive: true });
  const hold = (on) => { held = on ? scrollY : null; };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const href = a.getAttribute('href'); if (!/^[\w-]+\.html(#[\w-]+)?$/.test(href)) return; // only our own pages
    const [file, hash] = href.split('#'), here = location.pathname.split('/').pop() || 'index.html';
    if (file === here) { if (!hash) { e.preventDefault(); menu(false); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); } return; }
    if (calm) return;
    e.preventDefault(); shut(); setTimeout(() => { location.href = href; }, 520);
  });

  const burger = $('.burger'), panel = $('#menu');
  const menu = (show) => {
    if (panel.hidden === !show) return;
    panel.hidden = !show; burger.setAttribute('aria-expanded', show); burger.setAttribute('aria-label', show ? 'Close menu' : 'Menu'); document.body.classList.toggle('menu', show); hold(show); lock(show);
    (show ? panel.querySelector('a') : burger).focus({ preventScroll: true });
  };
  burger.addEventListener('click', () => ready() && menu(panel.hidden));
  panel.addEventListener('keydown', (e) => { // the keyboard stays inside while it is open
    if (e.key !== 'Tab') return; const items = [burger, ...panel.querySelectorAll('a, button')], i = items.indexOf(document.activeElement); e.preventDefault(); items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
  });
  addEventListener('keydown', (e) => e.key === 'Escape' && menu(false)); addEventListener('orientationchange', () => menu(false));
  return { menu, open, shut, hold, arrived: root.classList.contains('shut') };
}
