// npm run check            everything (a few minutes)
// npm run check fit 390    one of them, with its own options: links, fit, read, touch, speed
import { spawnSync } from 'node:child_process';
const [one, ...rest] = process.argv.slice(2), all = one ? [one] : ['links', 'fit', 'read', 'touch', 'speed']; let failed = [];
for (const c of all) { console.log(`\n${c}`); if (spawnSync(process.execPath, [`checks/${c}.mjs`, ...rest], { stdio: 'inherit' }).status) failed.push(c); }
console.log(failed.length ? `\nNeeds work: ${failed.join(', ')}` : '\nAll good'); process.exitCode = failed.length ? 1 : 0;
