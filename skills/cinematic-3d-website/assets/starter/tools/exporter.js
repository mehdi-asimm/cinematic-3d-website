// Runs inside the page: hands the website's object to Blender as a GLB. Used by tools/to-blender.mjs.
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

export async function take(root) {
  let i = 0; root.traverse((o) => { if (o.isMesh) o.name = `mesh_${i++}${o.material.side === 1 ? '_inside' : ''}`; }); // src/engine/models.js counts the same way to find each one again. inside: a surface seen from within
  const copy = root.clone(true); copy.position.set(0, 0, 0); copy.rotation.set(0, 0, 0);
  copy.traverse((o) => { if (!o.isMesh) return; o.material = o.material.clone(); for (const k of Object.keys(o.material)) if (o.material[k]?.isTexture) o.material[k] = null; });
  const out = await new GLTFExporter().parseAsync(copy, { binary: true, onlyVisible: false }); let s = ''; const b = new Uint8Array(out); for (let k = 0; k < b.length; k += 32768) s += String.fromCharCode(...b.subarray(k, k + 32768)); return btoa(s);
}
