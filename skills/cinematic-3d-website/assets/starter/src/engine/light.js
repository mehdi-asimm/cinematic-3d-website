// Light, without any image files: a white studio to reflect, a soft shadow to stand on, and surfaces that look used.
import { BackSide, CanvasTexture, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, RepeatWrapping, Scene, SphereGeometry } from 'three';

export const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sheet = (w, h, paint) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); paint(c.getContext('2d'), w, h); return new CanvasTexture(c); };

// What shiny things mirror. The dark band at eye level is what gives paint, chrome and glass their shape on a white page
export function whiteRoom(renderer) {
  const s = new Scene(), dome = new SphereGeometry(50, 24, 48), p = dome.getAttribute('position'), c = new Float32Array(p.count * 3);
  const bands = [[-1, 0.92], [-0.16, 0.80], [-0.03, 0.34], [0.10, 0.20], [0.30, 0.34], [0.55, 0.70], [1, 0.80]];
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 50; let k = 1; while (h > bands[k][0] && k < bands.length - 1) k++; const [[a, u], [b, v]] = [bands[k - 1], bands[k]]; c.fill(u + (v - u) * Math.max(0, Math.min(1, (h - a) / (b - a))), i * 3, i * 3 + 3); }
  dome.setAttribute('color', new Float32BufferAttribute(c, 3)); s.add(new Mesh(dome, new MeshBasicMaterial({ vertexColors: true, side: BackSide })));
  const card = (w, h, x, y, z, colour, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(k), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  card(60, 50, 0, 34, 0, '#ffffff', 3.2); card(22, 16, -28, 12, 24, '#fff4e4', 5.5); card(14, 26, 32, 10, 12, '#f2f7f6', 4); card(80, 5, 0, 3, -36, '#ffffff', 2.4);
  const pm = new PMREMGenerator(renderer), t = pm.fromScene(s, 0.02).texture; pm.dispose(); return t;
}

// The soft darkness where an object meets the ground. Without it, things float
export const contactShadow = () => sheet(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 8, 128, 128, 126); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });

// Fine unevenness for roughnessMap or bumpMap: smudges and hairlines, so light breaks up as it does on real things
export const wear = (repeat = [1, 1], seed = 1, strength = 1) => {
  const t = sheet(512, 512, (g, w, h) => {
    const r = rng(seed); g.fillStyle = 'rgb(200,200,200)'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 10 + r() * 70, d = r() < 0.5 ? 0 : 255, k = g.createRadialGradient(x, y, 0, x, y, s); k.addColorStop(0, `rgba(${d},${d},${d},${0.07 * strength})`); k.addColorStop(1, `rgba(${d},${d},${d},0)`); g.fillStyle = k; g.fillRect(x - s, y - s, s * 2, s * 2); }
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '40,40,40' : '255,255,255'},${0.10 * strength * r()})`; g.lineWidth = 0.6 + r(); g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 120, y + (r() - 0.5) * 30); g.stroke(); }
  }); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 4; return t;
};
