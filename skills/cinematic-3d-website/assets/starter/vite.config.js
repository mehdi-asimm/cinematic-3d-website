import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fill, form, head, header } from './site/parts.mjs';

// The homepage becomes one file, dist/index.html, with everything inside it. It opens from a folder by double-click, from any host, and inside an artifact.
const pieces = { name: 'pieces', transformIndexHtml: { order: 'pre', handler: (html) => {
  const layout = JSON.parse(readFileSync('src/layout.json', 'utf8'));
  return fill(html.replace('<!-- head -->', head).replace('<!-- header -->', header('index')).replace('<!-- form -->', form({ short: true }))
    .replace(/<section ([^>]*)data-part="(\w+)"/g, (_, before, part) => { if (!layout[part]) throw new Error(`No height for "${part}" in src/layout.json`); return `<section ${before}data-part="${part}" style="--h:${layout[part]}"`; }));
} } };
export default defineConfig({ plugins: [pieces, viteSingleFile()], build: { chunkSizeWarningLimit: 3000 } });
