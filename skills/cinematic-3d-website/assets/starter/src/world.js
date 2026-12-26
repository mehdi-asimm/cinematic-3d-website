// The scene itself: what stands where, how it is lit, and where the camera is, for any moment of the story.
import { Color, DirectionalLight, Group, HemisphereLight, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Scene, ShadowMaterial, SpotLight, Vector3 } from 'three';
import { createFilm } from './engine/film.js';
import { contactShadow, wear, whiteRoom } from './engine/light.js';
import { buildLamp } from './scene/lamp.js';
import { at, state } from './story.js';

const REFINED = false; // true after a Blender pass: npm run to-blender, blender/refine.py, npm run from-blender
const { clamp, degToRad, lerp } = MathUtils, WHITE = new Color('#ffffff'), NIGHT = new Color('#050403');

export async function buildWorld({ renderer, small, calm, touch, progress }) {
  const brand = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
  const scene = new Scene(), camera = new PerspectiveCamera(24, 1, 0.5, 120), film = createFilm(renderer), veil = document.querySelector('#veil');
  scene.background = WHITE.clone(); scene.environment = whiteRoom(renderer); progress(0.3);
  const lamp = buildLamp({ brand }), turn = new Group(); turn.add(lamp.group); scene.add(turn);
  if (REFINED) await (await import('./engine/models.js')).dress(lamp.group); progress(0.7);

  // the white world: no walls, no horizon, only the object and its shadow
  const hemi = new HemisphereLight('#ffffff', '#d9dcd6', 0.55), sun = new DirectionalLight('#fff3e2', 2.7); sun.position.set(-7, 13, 8); sun.target.position.set(0, 2, 0); scene.add(hemi, sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 34 }); sun.shadow.normalBias = 0.02; sun.shadow.bias = -0.0002; sun.shadow.radius = 9;
  const floor = new Mesh(new PlaneGeometry(120, 80), new ShadowMaterial({ color: '#2a1a14', opacity: 0.17 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  const contact = new Mesh(new PlaneGeometry(3.3, 3.3), new MeshBasicMaterial({ map: contactShadow(), color: '#1a100c', transparent: true, opacity: 0.6, depthWrite: false })); contact.rotation.x = -Math.PI / 2; contact.position.y = 0.006; scene.add(floor, contact);

  // the dark world: a table and a wall that only exist where the lamp reaches them
  const room = new Group(), grain = wear([16, 4], 12, 1.6);
  const table = new Mesh(new PlaneGeometry(140, 40), new MeshStandardMaterial({ color: '#4a3a30', roughness: 0.62, roughnessMap: grain, bumpMap: grain, bumpScale: 0.5 })); table.rotation.x = -Math.PI / 2; table.receiveShadow = true;
  const wall = new Mesh(new PlaneGeometry(140, 24), new MeshStandardMaterial({ color: '#7a6a5e', roughness: 0.9, bumpMap: wear([20, 4], 5, 1.4), bumpScale: 0.6 })); wall.position.set(0, 12, -5.2); wall.receiveShadow = true;
  const paper = new Mesh(new PlaneGeometry(4.6, 6.2), new MeshStandardMaterial({ color: '#fffdf8', roughness: 0.9, bumpMap: wear([2, 3], 8), bumpScale: 0.15 })); paper.rotation.set(-Math.PI / 2, 0, -0.09); paper.position.set(3.2, 0.012, 0); paper.receiveShadow = true;
  room.add(table, wall, paper); scene.add(room);
  const beam = new SpotLight('#ffd6a0', 0, 30, 0.86, 0.75, 1.4); beam.castShadow = true; beam.shadow.mapSize.setScalar(small ? 1024 : 2048); beam.shadow.bias = -0.0006; beam.shadow.normalBias = 0.02; beam.shadow.radius = 5; beam.shadow.camera.near = 0.5; beam.shadow.camera.far = 16;
  const halo = new PointLight('#ff9a4a', 0, 16, 1.7); turn.add(beam, beam.target, halo); progress(1);

  let aspect = 1, W = 1, H = 1, V = 1; const aim = { x: 0, y: 0 }, lean = { x: 0, y: 0 }, down = new Vector3(), look = new Vector3();
  if (!touch && !calm) addEventListener('pointermove', (e) => { aim.x = e.clientX / innerWidth * 2 - 1; aim.y = 1 - e.clientY / innerHeight * 2; }, { passive: true });

  return {
    object: lamp.group, // what goes to Blender, if the client wants that step
    size(w, h, visible, dpr) { W = w; H = h; V = visible; aspect = W / V; film.size(w, h, dpr); },
    views: [0, at('hero', 140), at('made', 60), at('parts', 180), at('night', 40), at('night', 200), at('end', 90)], // drawn once before opening, so their pictures and shapes are on the graphics chip. Changes of light are found and rehearsed by themselves
    busy: () => state.dusk >= 1 && Math.abs(aim.x - lean.x) + Math.abs(aim.y - lean.y) > 0.004,
    draw({ dt, tweak }) {
      const s = tweak ? { ...state, ...tweak } : state, k = s.dusk, day = 1 - k, night = k >= 1, portrait = clamp((1.35 - aspect) / 0.75, 0, 1); // 0 on a wide screen, 1 on an upright phone
      const ease = Math.min(1, dt * 3); lean.x += (aim.x - lean.x) * ease; lean.y += (aim.y - lean.y) * ease;
      lamp.apart(s.apart); lamp.light(s.lamp); turn.rotation.y = degToRad(s.yaw);

      // lights: white fades out, the lamp takes over
      sun.visible = day > 0; sun.intensity = 2.7 * day * day; hemi.intensity = lerp(0.03, 0.55, day); scene.environmentIntensity = lerp(0.03 + s.lamp * 0.08, 0.66, day * day);
      scene.background.copy(NIGHT).lerp(WHITE, day * day * (3 - 2 * day)); floor.visible = contact.visible = !night; floor.material.opacity = 0.17 * day; contact.material.opacity = 0.6 * day;
      room.visible = night; paper.visible = s.paper > 0; beam.visible = halo.visible = night && s.lamp > 0; beam.intensity = 190 * s.lamp; halo.intensity = 9 * s.lamp;
      const mouth = lamp.head; down.set(Math.sin(lamp.tilt), -Math.cos(lamp.tilt), 0); beam.position.copy(mouth).addScaledVector(down, 0.45); beam.target.position.copy(mouth).addScaledVector(down, 5); halo.position.copy(mouth).addScaledVector(down, 1.0);

      // the camera. Upright screens step back and set the object lower, under the words
      const tight = portrait * clamp((600 - V) / 150, 0, 1) * (s.el > 60 ? 0 : 1); // very short phones: smaller and lower, so the words have room
      const az = degToRad(s.az), el = degToRad(s.el), dist = s.dist * (1 + tight * 0.4) * (aspect < 1.35 ? lerp(Math.pow(1.35 / aspect, 0.72), 1, s.el > 60 ? 0.7 : 0) : 1), sway = night ? 0.35 : 0;
      look.set(s.side, s.look, 0); camera.fov = s.fov; camera.aspect = aspect;
      camera.position.set(look.x + Math.sin(az) * Math.cos(el) * dist + lean.x * sway, Math.max(0.35, look.y + Math.sin(el) * dist + lean.y * sway * 0.4), Math.cos(az) * Math.cos(el) * dist); camera.lookAt(look);
      camera.setViewOffset(W, V, -s.sx * (1 - portrait) * W, -(s.py + tight * 0.08) * portrait * V, W, H); // composed for the part of a phone screen that is always visible; the picture simply continues below it

      if (s.backdrop) { scene.background.set(s.backdrop); floor.visible = contact.visible = lamp.cable.visible = false; } // cut out, for photographs
      veil.style.opacity = s.veil;
      if (k > 0) film.draw(scene, camera, k); else { renderer.setRenderTarget(null); renderer.render(scene, camera); }
    },
  };
}
