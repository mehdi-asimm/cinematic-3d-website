// npm run check read [width]   Can every word on the homepage be read against the picture behind it? Measured on the real picture, with the words taken out.
import { launch, LAYOUT, open, OUT, serve, sheet, skipIntro, TOP, TOTAL } from './lib.mjs';

const screens = [['computer', 1440, 810, 810], ['wide', 2560, 1080, 1080], ['phone', 390, 664, 844], ['small phone', 320, 454, 568], ['sideways', 844, 340, 390], ['tablet', 744, 1040, 1133]].filter(([, w]) => !process.argv[2] || w === +process.argv[2]);
const moments = Object.entries(TOP).flatMap(([part, t]) => { const stay = LAYOUT[part] - 100; return [0.02, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map((k) => Math.round(t + stay * k)); }).filter((u) => u <= TOTAL - 100), b = await launch(), s = await serve(), judge = await b.newPage(); let bad = 0, n = 0; const shots = [];
for (const [device, w, sv, lv] of screens) {
  const p = await open(b, { w, h: sv, touch: w < 1100 }); await p.goto(`${s.url}/~${sv}-${lv}/index.html`); await skipIntro(p); await p.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' }); const found = new Map(); // a colour caught halfway would be judged wrongly
  for (const u of moments) {
    const words = await p.evaluate(([u, total]) => { // every line of words that is there now: where, what colour, what size
      site.lenis.scrollTo(document.querySelector('main').offsetHeight * u / total, { immediate: true, force: true }); site.view.still(u); document.body.classList.toggle('dark', site.state.dark > 0.5);
      const seen = (e) => { let o = 1; for (let k = e; k && k !== document.body; k = k.parentElement) { const c = getComputedStyle(k); if (c.display === 'none' || c.visibility === 'hidden') return 0; o *= +c.opacity; } return o; }, out = [];
      for (const e of document.querySelectorAll('main :is(h1, h2, h3, p, li, dt, dd, .btn, .more, .legal a, .legal button, .legal span, .line > span), header :is(.mark span, nav a, .btn)')) { if (seen(e) < 0.9 || !e.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(e); const c = getComputedStyle(e), ink = e.classList.contains('ink'); if (ink && !c.backgroundPosition.startsWith('0%')) continue; // still being inked in
        for (const r of g.getClientRects()) if (r.width > 8 && r.height > 6 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth) out.push({ x: r.left, y: r.top, w: r.width, h: r.height, big: parseFloat(c.fontSize) >= 24, colour: ink ? getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() : c.color, text: e.textContent.trim().slice(0, 30) }); }
      return out;
    }, [u, TOTAL]);
    if (!words.length) continue; n++;
    const hide = await p.addStyleTag({ content: 'main *, header * { color: transparent !important; text-decoration-color: transparent !important; } main .ink { background-image: none !important; } .btn::before { opacity: 0; }' }); await p.evaluate((u) => { site.view.still(u); }, u); await p.waitForTimeout(60); const picture = await p.screenshot({ type: 'jpeg', quality: 92 }); await hide.evaluate((e) => e.remove());
    const weak = await judge.evaluate(async ([src, words, w]) => {
      const i = new Image(); i.src = src; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), g = c.getContext('2d', { willReadFrequently: true }), k = i.width / w; g.drawImage(i, 0, 0);
      const lin = (v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, lum = (r, gr, bl) => 0.2126 * lin(r) + 0.7152 * lin(gr) + 0.0722 * lin(bl), read = document.createElement('canvas').getContext('2d'), rgb = (col) => { read.fillStyle = '#000'; read.fillStyle = col; const v = read.fillStyle; if (v[0] === '#') return [1, 3, 5].map((a) => parseInt(v.slice(a, a + 2), 16)); return v.match(/[\d.]+/g).map(Number); }, out = [];
      for (const t of words) { const [r, gr, bl, a = 1] = rgb(t.colour), d = g.getImageData(t.x * k, t.y * k, Math.max(1, t.w * k), Math.max(1, t.h * k)).data, ratios = []; for (let j = 0; j < d.length; j += 4 * 5) { const back = lum(d[j], d[j + 1], d[j + 2]), front = lum(...[r, gr, bl].map((v, q) => v * a + d[j + q] * (1 - a))); ratios.push((Math.max(back, front) + 0.05) / (Math.min(back, front) + 0.05)); } ratios.sort((x, y) => x - y); const worst = ratios[Math.floor(ratios.length * 0.12)]; if (worst < (t.big ? 3 : 4.5)) out.push([t.text, +worst.toFixed(1)]); }
      return out;
    }, [`data:image/jpeg;base64,${picture.toString('base64')}`, words, w]);
    if (weak.length) { for (const [t, r] of weak) if (!found.has(t) || found.get(t)[1] > r) found.set(t, [u, r]); if (shots.length < 24) shots.push([`${device} ${u}: ${weak.map(([t]) => t).join(' / ').slice(0, 80)}`, await p.screenshot({ type: 'jpeg', quality: 80 })]); }
  }
  if (found.size) { bad += found.size; console.log(`  ${device} ${w}x${sv}\n${[...found].map(([t, [u, r]]) => { const [part, top] = Object.entries(TOP).filter(([, a]) => a <= u).at(-1); return `     "${t}" is hard to read at ${part} ${u - top} (contrast ${r})`; }).slice(0, 12).join('\n')}`); }
  await p.context().close();
}
if (shots.length) await sheet(b, 'hard-to-read.jpg', shots, 4); await b.close(); s.close(); console.log(`read: ${n} moments looked at, ${bad} words hard to read`); process.exitCode = bad ? 1 : 0;
