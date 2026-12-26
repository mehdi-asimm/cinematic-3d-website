// Runs the 3D: prepares it out of sight, keeps it smooth on any device, and draws only when something has changed.
import gsap from 'gsap';
import { MathUtils, NeutralToneMapping, PCFShadowMap, WebGLRenderer } from 'three';

const { clamp } = MathUtils, breathe = () => new Promise((r) => setTimeout(r));

// world(ctx) builds the scene and returns { size(w, h, visible, dpr), draw(frame), views: [moments to draw once before opening], busy?(), object? }
export async function createStage({ canvas, world: build, tell, marks, total, sure, position, calm, touch, progress, onLost, onTone }) {
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); api.held = true; onLost(); }); // phones take the graphics memory from pages in the background
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.setClearColor('#000');
  progress(0.15); await breathe();
  const small = touch || Math.min(screen.width, screen.height) < 700, start = Math.min(devicePixelRatio, small ? 1.5 : 2);
  const world = await build({ renderer, small, calm, touch, progress: (v) => progress(0.15 + v * 0.55) }); progress(0.7); await breathe();

  let quality = start, W = 0, H = 0, V = 0, dirty = true, page = 0, shown = -1, slow = 0, count = 0, rest = 16.7, eased = false; const pace = [], api = { held: false };
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; V = Math.min(H, sure.offsetHeight || H); // V: the height that stays visible while a phone shows its address bar
    renderer.setPixelRatio(quality); renderer.setSize(W, H, false); world.size(W, H, V, Math.min(quality, 1.5)); dirty = true;
  };
  const draw = (u, dt) => { tell(clamp(u, 0, total - 100)); world.draw({ u, dt }); };

  const loop = (_, delta) => {
    if (api.held) return;
    const dt = clamp(delta / 1000, 0.004, 0.05), t = position();
    page = touch && !calm ? page + (t - page) * (1 - Math.exp(-dt * 14)) : t; if (Math.abs(t - page) < 0.02) page = t;
    const moving = page !== shown || api.playing || (!calm && world.busy?.());
    if (!moving && !dirty) { // resting: learn how fast this screen is when nothing is drawn. A phone on battery saver halves it, which is not our doing
      slow = count = 0; pace.push(delta);
      if (pace.length === 30) { rest = [...pace].sort((x, y) => x - y)[15]; pace.length = 0; if (rest > 26 && rest < 40 && quality < start && !eased) { eased = true; quality = start; resize(); } }
      return;
    }
    if (count++ > 12) { // too many late pictures in a row: draw fewer pixels
      slow = Math.max(0, slow + (delta > Math.max(21, rest * 1.28) ? 1 : -0.6));
      if (slow > 22 && quality > 0.8) { quality = Math.max(0.8, quality * 0.82); slow = count = 0; resize(); }
    }
    shown = page; dirty = false;
    if (api.playing) world.draw({ u: page, dt }); else draw(page, dt); // the opening moves the state itself
    onTone();
  };

  resize(); // a new size empties the picture, so it is drawn again in the same breath
  new ResizeObserver(() => { if (canvas.clientWidth === W && canvas.clientHeight === H) return; resize(); if (!api.held) { shown = -1; loop(0, 4); } }).observe(canvas);

  // Every part of the story has shaders of its own. First ask for all of them, so the device can prepare them side by side, and note where the lights change
  const { render } = renderer, walk = [...marks], rehearse = new Set(world.views); for (let u = 0; u <= total - 100; u += 20) walk.push(u); walk.sort((x, y) => x - y); let lights = '', before = null;
  renderer.render = (s, c) => { s.traverseVisible((o) => { if (o.isLight) lights += `${o.type}${o.castShadow} `; }); s.traverse = s.traverseVisible; try { renderer.compile(s, c); } finally { delete s.traverse; } };
  for (const [i, u] of walk.entries()) { lights = ''; draw(u, 0.016); if (before && before[1] !== lights) { rehearse.add(before[0]); rehearse.add(u); } before = [u, lights]; if (i % 12 === 0) await breathe(); } renderer.render = render;
  for (let i = 0; i < 400 && !renderer.info.programs.every((p) => p.isReady()); i++) await new Promise((r) => setTimeout(r, 15)); progress(0.9);
  // Then draw every change of light once, unseen, there and back: the first shadow after a change is made with the lights of the picture before it
  const there = [...rehearse].sort((x, y) => x - y); for (const u of [...there, ...[...there].reverse()]) { draw(u, 0.016); await breathe(); }
  draw(0, 0.016); progress(1);

  return Object.assign(api, {
    renderer, world, playing: false, redraw: () => { dirty = true; }, start: () => gsap.ticker.add(loop), page: () => page,
    resolution: () => `${Math.round(W * quality)} × ${Math.round(H * quality)}`,
    still: (u, tweak) => { api.held = true; if (quality < start) { quality = start; resize(); } tell(u); world.draw({ u, dt: 0.016, tweak }); }, // for photographs
  });
}
