// DEMO OBJECT. Replace it with the thing the client's business is about.
// What to copy from it: real proportions, rounded edges everywhere, parts that could be taken apart, two or three materials, and small honest details (screws, a spring, a cable).
import { CatmullRomCurve3, Color, CylinderGeometry, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { wear } from '../engine/light.js';

const turned = (points, segments = 72) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), segments);
const between = (a, b, radius) => { const d = b.clone().sub(a), g = new CylinderGeometry(radius, radius, d.length(), 20); const m = new Mesh(g); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()); return m; };

export function buildLamp({ brand }) {
  const paint = new MeshPhysicalMaterial({ color: brand, roughness: 0.42, roughnessMap: wear([2, 1], 3), clearcoat: 0.5, clearcoatRoughness: 0.22 });
  const steel = new MeshStandardMaterial({ color: '#c3c6c8', metalness: 1, roughness: 0.28 }), dark = new MeshStandardMaterial({ color: '#1c1a19', roughness: 0.6 });
  const inner = new MeshStandardMaterial({ color: '#f6efe4', roughness: 0.75, emissive: new Color('#ffb25c'), emissiveIntensity: 0, side: 1 }); // the inside of the shade
  const glass = new MeshStandardMaterial({ color: '#fff6e6', roughness: 0.3, emissive: new Color('#ffd9a0'), emissiveIntensity: 0 });
  const group = new Group(), parts = {}, part = (name, away, ...meshes) => { const g = new Group(); for (const m of meshes) { m.castShadow = m.receiveShadow = true; g.add(m); } g.userData.away = new Vector3(...away); group.add(g); parts[name] = g; return g; };
  const put = (geometry, material, x = 0, y = 0, z = 0) => { const m = new Mesh(geometry, material); m.position.set(x, y, z); return m; }, tint = (m, material) => { m.material = material; return m; };

  const foot = new Vector3(0, 0.44, 0), elbow = new Vector3(-1.0, 2.75, 0), head = new Vector3(1.25, 4.35, 0), z = new Vector3(0, 0, 1);
  part('base', [0, 0, 0],
    put(turned([[0, 0], [1.02, 0], [1.10, 0.03], [1.13, 0.09], [1.10, 0.16], [1.0, 0.21], [0.30, 0.27], [0.21, 0.31], [0.19, 0.44], [0, 0.45]], 96), paint),
    put(turned([[0.98, -0.012], [1.04, -0.012], [1.04, 0.01], [0.98, 0.01]], 72), dark));
  const pivot = (p, r = 0.17) => { const m = put(new CylinderGeometry(r, r, 0.40, 36), steel, p.x, p.y, p.z); m.rotation.x = Math.PI / 2; const c = put(new CylinderGeometry(r * 0.62, r * 0.62, 0.46, 6), dark, p.x, p.y, p.z); c.rotation.x = Math.PI / 2; return [m, c]; };
  const rods = (a, b, gap, r = 0.052) => [-1, 1].map((s) => tint(between(a.clone().addScaledVector(z, s * gap), b.clone().addScaledVector(z, s * gap), r), steel));
  const spring = (a, b, turns, r) => { const d = b.clone().sub(a), n = d.clone().normalize(), u = new Vector3(-n.y, n.x, 0), pts = Array.from({ length: turns * 14 + 1 }, (_, i) => { const t = i / (turns * 14), w = t * turns * Math.PI * 2; return a.clone().addScaledVector(d, t).addScaledVector(u, Math.cos(w) * r).addScaledVector(z, Math.sin(w) * r); }); return put(new TubeGeometry(new CatmullRomCurve3(pts), turns * 14, 0.016, 8), steel); };
  part('lower', [-0.55, 0.95, 0], ...pivot(foot, 0.15), ...rods(foot, elbow, 0.115), spring(foot.clone().lerp(elbow, 0.08), foot.clone().lerp(elbow, 0.42), 16, 0.075));
  part('upper', [-0.35, 1.95, 0], ...pivot(elbow), ...rods(elbow, head, 0.115), spring(elbow.clone().lerp(head, 0.08), elbow.clone().lerp(head, 0.38), 16, 0.075));

  // the head: tilted, with its light inside
  const tilt = 0.52, shade = part('shade', [1.0, 2.15, 0]), bulb = part('bulb', [1.55, 0.55, 0]); // the bulb hangs out from under the shade when the lamp comes apart
  for (const g of [shade, bulb]) { g.position.copy(head); g.rotation.z = tilt; g.userData.home = head.clone(); }
  const wall = [[0.17, 0.34], [0.22, 0.36], [0.30, 0.33], [0.36, 0.24], [0.42, 0.06], [0.52, -0.16], [0.70, -0.42], [0.88, -0.66], [0.99, -0.86], [1.02, -0.92], [1.03, -0.96]].reverse(); // from the rim up: a turned shape faces outward when its outline runs upward
  const outside = put(turned(wall, 96), paint), inside = put(turned(wall.map(([r, y]) => [r - 0.03, y]), 96), inner); inside.castShadow = false;
  const rim = put(new TorusGeometry(1.015, 0.022, 12, 96), paint, 0, -0.955, 0); rim.rotation.x = Math.PI / 2; // a rolled edge closes the gap between the two walls
  const cap = put(new CylinderGeometry(0.13, 0.17, 0.2, 36), dark, 0, 0.42, 0);
  for (const m of [outside, inside, rim, cap, ...pivot(new Vector3(0, 0.12, 0), 0.15)]) { m.receiveShadow = true; m.castShadow = m !== inside; shade.add(m); }
  bulb.add(put(new SphereGeometry(0.25, 32, 24), glass, 0, -0.40, 0), put(turned([[0, 0.02], [0.13, 0.0], [0.14, -0.06], [0.11, -0.2], [0, -0.22]], 32), steel, 0, 0.02, 0));
  const cable = put(new TubeGeometry(new CatmullRomCurve3([[-1.0, 0.1, 0], [-1.35, 0.05, 0.05], [-2.1, 0.035, 0.35], [-3.1, 0.035, 0.05], [-4.4, 0.035, -0.7], [-6.2, 0.035, -1.1]].map((p) => new Vector3(...p))), 60, 0.035, 8), dark); cable.castShadow = cable.receiveShadow = true; group.add(cable);

  const from = new Vector3();
  return {
    group, parts, tilt, head, cable,
    apart(k) { for (const g of Object.values(parts)) { from.copy(g.userData.home ?? from.set(0, 0, 0)); g.position.copy(from).addScaledVector(g.userData.away, k); } cable.visible = k < 0.02; },
    light(k) { inner.emissiveIntensity = k * 1.5; glass.emissiveIntensity = k * 9; },
  };
}
