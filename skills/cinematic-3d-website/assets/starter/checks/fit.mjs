// npm run check fit   Every scene and every page on every screen: words cut off, covering each other or under the header, things too small to tap, pages wider than the screen, errors.
import { DESKTOPS, launch, LAYOUT, open, PAGES, PHONES, serve, skipIntro, TOP, TOTAL } from './lib.mjs';

const inPage = async ({ moments, total, home, touch }) => { // runs inside the page
  const res = new Set(), nap = (ms) => new Promise((r) => setTimeout(r, ms)), W = Math.min(innerWidth, screen.width);
  const seen = (e) => { let o = 1; for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden') return 0; o *= +c.opacity; } return o; };
  const box = (e) => { if (e.matches('.btn, input, select, textarea, label')) return e.getBoundingClientRect(); const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
  const head = document.querySelector('header .mark').getBoundingClientRect().bottom, what = 'h1, h2, h3, p, li, dt, dd, legend, label, summary, address, input, select, textarea, .btn, .legal a, .legal button, td, th', name = (e) => (e.textContent || e.name || e.tagName).trim().slice(0, 26);
  const wide = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > W + 1 && seen(e)).slice(0, 3).map((e) => `${e.tagName.toLowerCase()}.${e.className}`); if (document.documentElement.scrollWidth > W + 1) res.add(`the page is wider than the screen (${wide.join(', ')})`);
  const max = document.documentElement.scrollHeight - innerHeight, story = document.querySelector('main').offsetHeight, places = home ? moments.map((u) => [u, story * u / total]) : Array.from({ length: Math.ceil(max / (innerHeight * 0.62)) + 2 }, (_, i) => { const y = Math.min(max, i * innerHeight * 0.62); return [Math.round(y), y]; });
  for (const [label, y] of places) {
    site.lenis.scrollTo(y, { immediate: true, force: true }); await nap(home ? 30 : 60); if (home) { site.view.held = true; site.tell(label); } // only the words matter here, so the 3D rests
    const items = [...document.querySelectorAll('main :is(' + what + '), footer :is(p, a)')].filter((e) => !e.closest('.trap, [hidden], [aria-hidden=true], details:not([open]) > div') && seen(e) > 0.55).map((e) => ({ e, r: box(e), t: name(e) })).filter(({ r }) => r.width && r.height && r.bottom > 0 && r.top < innerHeight);
    for (const { e, r, t } of items) {
      const fixed = home || (label === 0 && e.closest('.foot')); // what stands still must fit the screen: the homepage's words, and the opening of a page
      if (r.left < -1 || r.right > W + 1) res.add(`at ${label}: "${t}" is cut off at the side`);
      if (fixed && r.bottom > innerHeight + 1) res.add(`at ${label}: "${t}" is cut off at the bottom by ${Math.round(r.bottom - innerHeight)}px`);
      if (fixed && r.top < head - 6) res.add(`at ${label}: "${t}" is under the header`);
      if (parseFloat(getComputedStyle(e).fontSize) < 12) res.add(`"${t}" is set too small`);
    }
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i], c = items[j]; if (a.e.contains(c.e) || c.e.contains(a.e) || a.e.closest('label')?.contains(c.e) || c.e.closest('label')?.contains(a.e)) continue; if (Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left) > 3 && Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top) > 6) res.add(`at ${label}: "${a.t}" covers "${c.t}"`); }
  }
  if (touch) for (const e of document.querySelectorAll('header .btn, header .burger, main .btn, .legal :is(a, button), footer a, summary, .topics label')) { const r = e.getBoundingClientRect(); if (r.width && r.height && r.height < (e.matches('.btn, .burger, summary, label') ? 43 : 28)) res.add(`"${name(e) || 'menu button'}" is only ${Math.round(r.height)}px high to tap`); }
  return [...res];
};

const only = process.argv[2], b = await launch(), s = await serve(); let bad = 0, n = 0;
// Moments when each section's words are standing still
const moments = Object.entries(TOP).flatMap(([part, t]) => { const stay = LAYOUT[part] - 100; return [0.02, 0.2, 0.4, 0.6, 0.8, 0.97].map((k) => Math.round(t + stay * k)); }).filter((u) => u <= TOTAL - 100);
const screens = [...PHONES, ...DESKTOPS].filter(([device, w]) => !only || `${device} ${w}`.toLowerCase().includes(only.toLowerCase()));
const one = async ([device, w, sv, lv]) => {
  const touch = w < 1100, p = await open(b, { w, h: sv, touch }), root = `${s.url}/~${sv}-${lv}`;
  const report = (page, found) => { n++; if (found.length || p.errors.size) { bad++; console.log(`  ${device} ${w}x${sv}, ${page}\n     ${[...found, ...p.errors].slice(0, 9).join('\n     ')}`); p.errors.clear(); } };
  await p.goto(`${root}/index.html`); await skipIntro(p); report('homepage', await p.evaluate(inPage, { moments, total: TOTAL, home: true, touch }));
  for (const page of PAGES()) { await p.goto(`${root}/${page}.html`); await p.waitForFunction(() => document.documentElement.classList.contains('ready')); await p.evaluate(() => { site.intro.progress(1); }); report(page, await p.evaluate(inPage, { home: false, touch })); }
  await p.context().close();
};
await Promise.all([0, 1, 2].map(async () => { while (screens.length) await one(screens.shift()); }));
await b.close(); s.close(); console.log(`fit: ${n} pages looked at, ${bad} with problems`); process.exitCode = bad ? 1 : 0;
