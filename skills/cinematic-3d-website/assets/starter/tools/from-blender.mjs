// npm run from-blender   Packs blender/out/ into public/models/object.js, a small script the page loads. (Not a .glb: a page opened from a folder may not fetch files, but it may run a script next to it.)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { launch } from '../checks/lib.mjs';

const glb = 'blender/out/object.glb', png = 'blender/out/shade.png'; if (!existsSync(glb) || !existsSync(png)) { console.log('Run blender/refine.py first'); process.exit(1); }
const b = await launch(), p = await b.newPage(), webp = (size) => p.evaluate(async ([src, size]) => { const i = new Image(); i.src = src; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: size, height: size }); c.getContext('2d').drawImage(i, 0, 0, size, size); return c.toDataURL('image/webp', 0.8); }, [`data:image/png;base64,${readFileSync(png).toString('base64')}`, size]);
const text = `(window.MODELS??={}).object={shape:"${gzipSync(readFileSync(glb), { level: 9 }).toString('base64')}",shade:"${await webp(1024)}"};`; await b.close();
mkdirSync('public/models', { recursive: true }); writeFileSync('public/models/object.js', text); console.log(`public/models/object.js  ${Math.round(text.length / 1024)} KB. Set REFINED to true in src/world.js, then npm run look home`);
