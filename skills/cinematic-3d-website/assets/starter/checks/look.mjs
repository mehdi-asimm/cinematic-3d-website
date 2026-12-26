// npm run look [home|pages|page-name] [width] [height] [from,to,step]   Pictures of the site to look at, on one sheet.
//   npm run look home                 the whole story, desktop
//   npm run look home 390 664         the whole story, on a phone
//   npm run look home 1440 900 0,260,20    one part of it, closely
//   npm run look pages 390 664        every inner page, top to bottom
import { goTo, launch, LAYOUT, open, PAGES, serve, sheet, skipIntro, TOP, TOTAL } from './lib.mjs';

const [what = 'home', w = 1440, h = 810, range] = process.argv.slice(2), touch = +w < 1100, b = await launch(), s = await serve(), root = touch ? `${s.url}/~${h}-${Math.round(h * 1.2)}` : s.url;
const p = await open(b, { w: +w, h: +h, touch });
if (what === 'home') {
  await p.goto(`${root}/index.html`); await skipIntro(p); const [from, to, step] = (range ?? `0,${TOTAL - 100},${Math.ceil(TOTAL / 24)}`).split(',').map(Number), shots = [];
  for (let u = from; u <= to; u += step) { await goTo(p, u); const [part] = Object.entries(TOP).filter(([, t]) => t <= u).at(-1); shots.push([`${u}: ${part} ${u - TOP[part]} of ${LAYOUT[part]}`, await p.screenshot({ type: 'jpeg', quality: 80 })]); }
  await sheet(b, `home-${w}x${h}${range ? `-${from}` : ''}.jpg`, shots, touch && +h > +w ? 8 : 4);
} else for (const name of what === 'pages' ? PAGES() : [what]) {
  await p.goto(`${root}/${name}.html`); await p.waitForFunction(() => document.documentElement.classList.contains('ready')); await p.evaluate(() => { site.intro.progress(1); }); const shots = [], max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let y = 0; ; y = Math.min(max, y + h * 0.8)) { await p.evaluate((y) => { site.lenis.scrollTo(y, { immediate: true, force: true }); }, y); await p.waitForTimeout(650); shots.push([`${name} ${Math.round(y)}`, await p.screenshot({ type: 'jpeg', quality: 80 })]); if (y >= max) break; }
  await sheet(b, `${name}-${w}x${h}.jpg`, shots, touch && +h > +w ? 8 : 4);
}
if (p.errors.size) console.log('  errors:', [...p.errors]); await b.close(); s.close();
