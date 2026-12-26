// npm run build: makes the whole website in dist/
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { PAGES } from './pages.mjs';
import { fill, page } from './parts.mjs';

// Every picture gets its size written into the page, so nothing jumps while it loads
const missing = new Set(), sizes = {}, size = (name) => (sizes[name] ??= (() => {
  const f = `public/${name}`; if (!existsSync(f)) { missing.add(name); return [1600, 900]; }
  const b = readFileSync(f), kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 16383), 1 + ((n >> 14) & 16383)]; }
  return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383];
})());
const sized = (html) => html.replace(/<img ([^>]*?)src="(img\/[^"]+\.webp)"/g, (_, before, src) => { const [w, h] = size(src); return `<img ${before}src="${src}" width="${w}" height="${h}"`; });

await build({ logLevel: 'warn' }); // the 3D homepage, and everything in public/
await build({ configFile: false, publicDir: false, logLevel: 'warn', build: { outDir: 'dist/assets', emptyOutDir: true, assetsInlineLimit: 200000, lib: { entry: 'site/site.js', formats: ['iife'], name: 'Site', fileName: () => 'site.js', cssFileName: 'site' } } });
for (const p of PAGES) { const html = sized(fill(page(p))); for (const [, s] of html.matchAll(/srcset="(img\/[^"]+)"/g)) size(s); writeFileSync(`dist/${p.file}.html`, html); }

console.log(`Built ${PAGES.length + 1} pages in dist/`);
if (missing.size) console.log(`Pictures still to be made (npm run photos): ${[...missing].join(', ')}`);
const left = ['index', ...PAGES.map((p) => p.file)].map((f) => [f, (readFileSync(`dist/${f}.html`, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').match(/PLACEHOLDER|\[missing: \w+\]|\{\{\w+\}\}|example\.com/g) ?? []).length]).filter(([, n]) => n);
if (left.length) console.log(`Words still to be written: ${left.map(([f, n]) => `${f} ${n}`).join(', ')}`);
