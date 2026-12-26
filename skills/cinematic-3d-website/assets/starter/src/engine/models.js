// After a Blender pass: puts the refined shapes and their baked shade onto the object that was made in code.
// The parts, their movement and their materials stay as they are in code. Only the surfaces get better.
import { NoColorSpace, Texture } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';

const script = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(`Could not load ${src}`)); document.head.append(s); });

export async function dress(root, name = 'object') {
  try {
    await script(`models/${name}.js`); const { shape, shade } = window.MODELS[name]; delete window.MODELS[name];
    const raw = atob(shape), bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    const { scene } = await new GLTFLoader().parseAsync(gunzipSync(bytes).buffer, ''), image = new Image(); image.src = shade; await image.decode();
    const map = new Texture(image); map.colorSpace = NoColorSpace; map.flipY = false; map.channel = 1; map.anisotropy = 4; map.needsUpdate = true;
    const found = {}; scene.traverse((o) => { if (o.isMesh) found[o.name.replace('_inside', '')] = o.geometry; });
    let i = 0; const made = new Map(); root.traverse((o) => { if (!o.isMesh) return; const g = found[`mesh_${i++}`]; if (!g) return; o.geometry.dispose(); o.geometry = g; if (!made.has(o.material)) { const m = o.material; m.aoMap = map; m.aoMapIntensity = 1.3; made.set(m, true); } });
  } catch (e) { console.warn('The refined model is missing, so the one made in code is used.', e); }
}
