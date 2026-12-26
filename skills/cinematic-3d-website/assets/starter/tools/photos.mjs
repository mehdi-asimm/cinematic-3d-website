// npm run photos   Photographs the 3D scenes for the inner pages, the menu and the version without 3D. Run it again whenever the object changes.
// npm run photos s1,cut   only these
import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { homeReady, launch, open, serve, TOP } from '../checks/lib.mjs';

// name: [moment of the story, another camera or state (anything from state in story.js), sizes]
// both: 1920x1080 and an upright one, name-tall. square: 1200x1200. cut: the object alone, with nothing behind it
const SHOTS = {
  hero: [TOP.hero, {}, 'both'],
  made: [TOP.made + 100, {}, 'both'],
  parts: [TOP.parts + 180, {}, 'both'],
  night: [TOP.night + 190, {}, 'both'],
  end: [TOP.end + 110, { el: 46, dist: 16, side: 1.6, look: 1.2, az: 20, sx: 0.2, py: 0.2 }, 'both'],
  s1: [TOP.night + 190, { az: 30, el: 6, dist: 8.5, look: 4, side: 1.4, sx: 0, py: 0 }, 'square'],
  s2: [TOP.made + 20, { az: -34, el: 10, dist: 9, look: 2.6, side: -0.8, sx: 0, py: 0 }, 'square'],
  s3: [TOP.night + 190, { az: 8, el: 22, dist: 11, look: 0.8, side: 0.8, sx: 0, py: 0 }, 'square'],
  s4: [TOP.parts + 180, { az: 22, el: 6, dist: 17, look: 3.6, side: 0, sx: 0, py: 0 }, 'square'],
  cut: [TOP.made + 20, { yaw: 0, az: -20, el: 4, dist: 19, look: 2.5, side: 0, sx: 0, py: 0 }, 'cut'],
};
const SIZES = { wide: [1920, 1080], tall: [1080, 1440], square: [1200, 1200], cut: [1500, 1500] };

const only = process.argv[2]?.split(','), out = 'public/img'; mkdirSync(out, { recursive: true });
execSync('npm run build', { stdio: 'ignore' }); const b = await launch(), s = await serve();
for (const size of Object.keys(SIZES)) {
  const list = Object.entries(SHOTS).filter(([n, [, , kind]]) => (!only || only.includes(n)) && (kind === size || (kind === 'both' && size !== 'square' && size !== 'cut'))); if (!list.length) continue;
  const [w, h] = SIZES[size], p = await open(b, { w, h, calm: true }); await p.goto(`${s.url}/index.html`); await homeReady(p);
  for (const [name, [u, tweak]] of list) {
    const data = await p.evaluate(([u, tweak, cut]) => {
      const { view } = site, canvas = document.querySelector('#stage'), copy = () => { const c = Object.assign(document.createElement('canvas'), { width: canvas.width, height: canvas.height }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(canvas, 0, 0); return [c, g]; };
      if (!cut) { view.still(u, tweak); return copy()[0].toDataURL('image/webp', 0.84); }
      // Photograph it on black and on white: the difference between the two is how see-through every point is
      const on = (back) => { view.still(u, { ...tweak, backdrop: back }); return copy(); }, [c, g] = on('#000000'), [, light] = on('#ffffff'), A = g.getImageData(0, 0, c.width, c.height), B = light.getImageData(0, 0, c.width, c.height).data, a = A.data;
      let x0 = c.width, x1 = 0, y0 = c.height, y1 = 0;
      for (let i = 0; i < a.length; i += 4) { const k = 1 - Math.max(0, Math.min(255, (B[i] - a[i] + B[i + 1] - a[i + 1] + B[i + 2] - a[i + 2]) / 3)) / 255; for (let j = 0; j < 3; j++) a[i + j] = k > 0.004 ? Math.min(255, a[i + j] / k) : 0; a[i + 3] = k < 0.02 ? 0 : k * 255; if (k > 0.05) { const x = (i / 4) % c.width, y = (i / 4 / c.width) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
      g.putImageData(A, 0, 0); const t = Object.assign(document.createElement('canvas'), { width: x1 - x0 + 1, height: y1 - y0 + 1 }); t.getContext('2d').drawImage(c, -x0, -y0); return t.toDataURL('image/webp', 0.9);
    }, [u, tweak, size === 'cut']);
    const file = `${name}${size === 'tall' ? '-tall' : ''}.webp`, bytes = Buffer.from(data.split(',')[1], 'base64'); writeFileSync(`${out}/${file}`, bytes); console.log(`  ${file}  ${Math.round(bytes.length / 1024)} KB`);
  }
  if (p.errors.size) console.log('  errors:', [...p.errors]); await p.context().close();
}
await b.close(); s.close(); execSync('npm run build', { stdio: 'inherit' });
