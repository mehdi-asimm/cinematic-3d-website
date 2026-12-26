// npm run to-blender   Writes the website's object, assembled, to blender/object.glb
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { homeReady, launch, open, OUT, serve, TOP } from '../checks/lib.mjs';

await build({ logLevel: 'warn' });
await build({ configFile: false, publicDir: false, logLevel: 'warn', build: { outDir: OUT, emptyOutDir: false, lib: { entry: 'tools/exporter.js', formats: ['iife'], name: 'Exporter', fileName: () => 'exporter.js' } } });
const b = await launch(), s = await serve(), p = await open(b, { w: 800, h: 600, calm: true }); await p.goto(`${s.url}/index.html`); await homeReady(p); await p.addScriptTag({ content: readFileSync(`${OUT}/exporter.js`, 'utf8') });
const data = await p.evaluate(async (u) => { site.view.still(u); return Exporter.take(site.view.world.object); }, TOP.made + 20);
writeFileSync('blender/object.glb', Buffer.from(data, 'base64')); console.log(`blender/object.glb  ${Math.round(data.length * 0.75 / 1024)} KB`); await b.close(); s.close();
