// Words over the 3D. They are placed by the same number that moves the camera, so the two can never drift apart.
// All of it is set in the HTML, in % of a screen after the element's section reaches the top (negative: before):
//   data-show="20 45"    comes in          data-hide="180 200"   goes out (an element may have both)
//   data-ink="10 50"     a heading inked in by a passing edge of light
//   data-p="90 140"      --p runs from 0 to 1: lines that draw themselves, rows that light up
// The CSS must not give these elements a transform of its own: this file writes it.
import { at } from '../story.js';

const part = (u, [a, b]) => Math.max(0, Math.min(1, (u - a) / (b - a)));

export function followWords() {
  const jobs = [...document.querySelectorAll('[data-show], [data-hide], [data-ink], [data-p]')].map((el) => {
    const start = at(el.closest('section').dataset.part), range = (key) => el.dataset[key]?.split(' ').map((n) => start + +n);
    if (el.dataset.ink) el.classList.add('ink');
    return { el, show: range('show'), hide: range('hide'), ink: range('ink'), p: range('p'), was: '' };
  });
  return (u) => {
    for (const j of jobs) {
      const s = j.show ? part(u, j.show) : 1, h = j.hide ? part(u, j.hide) : 0, i = j.ink ? part(u, j.ink) : 0, p = j.p ? part(u, j.p) : 0, now = `${s.toFixed(3)} ${h.toFixed(3)} ${i.toFixed(4)} ${p.toFixed(4)}`;
      if (now === j.was) continue; j.was = now; const { style } = j.el, seen = s * (1 - h);
      if (j.show || j.hide) { style.opacity = seen; style.visibility = seen > 0 ? '' : 'hidden'; style.transform = seen === 1 ? '' : `translateY(${(26 * (1 - s) - 26 * h).toFixed(2)}px)`; }
      if (j.ink) style.backgroundPosition = `${100 - i * 100}% 0`; if (j.p) style.setProperty('--p', p);
    }
  };
}
