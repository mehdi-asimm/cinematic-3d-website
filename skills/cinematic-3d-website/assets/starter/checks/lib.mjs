// What every check needs: a browser, a small server that can pretend a phone's address bar is showing, and the list of screens.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

export const DIST = path.resolve('dist'), OUT = path.resolve('checks/out'); mkdirSync(OUT, { recursive: true });
export const LAYOUT = JSON.parse(readFileSync('src/layout.json', 'utf8')), TOTAL = Object.values(LAYOUT).reduce((a, b) => a + b, 0);
let sum = 0; export const TOP = Object.fromEntries(Object.entries(LAYOUT).map(([k, h]) => { const at = sum; sum += h; return [k, at]; }));
export const PAGES = () => readFileSync('site/pages.mjs', 'utf8').match(/file: '([\w-]+)'/g).map((m) => m.slice(7, -1));

// name, width, height with the address bar showing, height without it
export const PHONES = [['iPhone SE 1st', 320, 454, 568], ['Fold, closed', 344, 700, 882], ['Small Android', 360, 560, 640], ['Galaxy S', 360, 660, 780], ['iPhone SE 3rd', 375, 553, 667], ['iPhone 14', 390, 664, 844], ['iPhone 16 Pro', 402, 695, 874], ['Pixel', 412, 765, 915], ['iPhone Pro Max', 440, 762, 956],
  ['iPhone SE, sideways', 667, 325, 375], ['Small Android, sideways', 640, 280, 360], ['Galaxy S, sideways', 780, 300, 360], ['iPhone 14, sideways', 844, 340, 390], ['Pro Max, sideways', 956, 390, 440], ['Fold, open', 673, 740, 841], ['iPad mini', 744, 1040, 1133], ['iPad, sideways', 1024, 690, 768]];
export const DESKTOPS = [['Laptop', 1280, 720, 720], ['Desktop', 1440, 900, 900], ['Large', 1920, 1080, 1080], ['Wide', 2560, 1080, 1080]];

const type = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2' };
// Emulated phones have no address bar, so svh and lvh would be equal and a whole class of phone bugs would stay hidden.
// /~664-844/page.html is served with svh, lvh and vh written out as they are on a phone whose bar is showing. A t (/~664-844t/) also makes the page believe it is touched by fingers.
export const serve = () => new Promise((done) => { const s = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]), bar = null, finger = false; const m = u.match(/^\/~(\d+)-(\d+)(t?)(\/.*)$/); if (m) { bar = [+m[1], +m[2]]; finger = !!m[3]; u = m[4]; }
  if (u.endsWith('/')) u += 'index.html'; const f = path.join(DIST, u), e = f.split('.').pop(); if (!f.startsWith(DIST) || !existsSync(f)) { r.writeHead(404); r.end(); return; }
  let b = readFileSync(f); if (bar && (e === 'css' || e === 'html')) b = b.toString().replace(/(?<![\w-])(\d*\.?\d+)(svh|lvh|dvh|vh)\b/g, (_, n, k) => `${(+n * bar[k === 'svh' || k === 'dvh' ? 0 : 1] / 100).toFixed(2)}px`).replace(/\*\s*1px/g, '*1px');
  if (finger && e === 'html') b = b.toString().replace('<head>', `<head><script>{const r=window.matchMedia.bind(window);window.matchMedia=(q)=>/coarse/.test(q)?r('all'):/hover: hover|fine/.test(q)?r('not all'):r(q)}</script>`);
  r.writeHead(200, { 'content-type': type[e] ?? 'application/octet-stream', 'cache-control': 'max-age=600' }); r.end(b); }); s.listen(0, '127.0.0.1', () => done({ url: `http://127.0.0.1:${s.address().port}`, close: () => { s.closeAllConnections?.(); s.close(); } })); });

const spots = { linux: ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'], win32: ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'], darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'] };
export const noGpu = process.platform === 'linux' && !existsSync('/dev/dri'); // drawn by the processor: right pictures, but frame rates mean nothing
export const launch = ({ no3d = false } = {}) => chromium.launch({ executablePath: process.env.CHROME ?? (existsSync(chromium.executablePath()) ? undefined : spots[process.platform]?.find(existsSync)),
  args: ['--no-sandbox', '--no-proxy-server', '--ignore-gpu-blocklist', ...(no3d ? ['--disable-gpu', '--disable-software-rasterizer', '--disable-3d-apis'] : noGpu ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [])] });

export const open = async (browser, { w, h, touch = false, dpr = 1, calm = false }) => {
  const c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: dpr, reducedMotion: calm ? 'reduce' : 'no-preference' }), p = await c.newPage(); p.setDefaultTimeout(180000);
  p.errors = new Set(); p.on('pageerror', (e) => p.errors.add(e.message)); p.on('response', (r) => r.status() >= 400 && !/favicon/.test(r.url()) && p.errors.add(`${r.status()} ${r.url().split('/').pop()}`)); p.cdp = await c.newCDPSession(p); return p;
};
export const homeReady = (p, played = true) => p.waitForFunction((played) => window.site?.view && (!played || window.site.entered()), played);
export const skipIntro = async (p) => { await homeReady(p, false); await p.waitForFunction(() => !document.documentElement.classList.contains('loading')); await p.evaluate(() => { const i = site.intro; i.progress(1); }); await homeReady(p); }; // never return the timeline itself: the browser would try to copy it, and hang
export const goTo = (p, u) => p.evaluate(async ([u, total]) => { site.lenis.scrollTo(document.querySelector('main').offsetHeight * u / total, { immediate: true, force: true }); for (let i = 0; i < 200 && Math.abs(site.page() - u) > 0.6; i++) await new Promise((r) => setTimeout(r, 30)); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, [u, TOTAL]);

// Several pictures on one sheet, each with a caption
export const sheet = async (browser, file, shots, columns = 4, width = 1800) => {
  const p = await browser.newPage({ viewport: { width, height: 800 } }); await p.setContent(`<style>body{margin:0;padding:10px;background:#777;display:grid;grid-template-columns:repeat(${columns},1fr);gap:10px;font:14px sans-serif;color:#fff;align-items:start}img{width:100%;display:block}</style>${shots.map(([name, b]) => `<div><img src="data:image/jpeg;base64,${b.toString('base64')}">${name}</div>`).join('')}`);
  await p.waitForFunction(() => [...document.images].every((i) => i.complete)); await p.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 86, fullPage: true }); await p.close(); console.log(`  picture: checks/out/${file}`);
};
export const drag = async (p, x, y0, dy, ms = 220) => { const n = Math.max(3, Math.round(ms / 16)), send = (type, y) => p.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await send('touchStart', y0); for (let i = 1; i <= n; i++) { send('touchMove', y0 + dy * i / n).catch(() => {}); await new Promise((r) => setTimeout(r, 15)); } await send('touchEnd'); };
