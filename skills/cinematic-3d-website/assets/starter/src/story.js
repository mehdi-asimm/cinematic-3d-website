// The whole homepage as one move. Nothing here runs on its own: scrolling is the only clock.
// Times are written per section, in % of a screen after that section reaches the top. Section heights are in layout.json.
import gsap from 'gsap';
import LAYOUT from './layout.json';

let sum = 0;
export const TOP = Object.fromEntries(Object.entries(LAYOUT).map(([name, h]) => { const at = sum; sum += h; return [name, at]; }));
export const TOTAL = sum;
export const at = (section, percent = 0) => TOP[section] + percent; // a moment of the story

// Everything the picture depends on. The world reads this; only the story writes it.
// These are the values it starts from: the first picture after the opening has played.
export const state = {
  dusk: 1,                                                  // 0 the white studio, 1 night
  dark: 1,                                                  // the header: 1 white words, for a dark picture behind it; 0 black words
  lamp: 1,                                                  // the lamp's own light
  yaw: 0, apart: 0,                                         // the object: how far it has turned, how far it has come apart
  az: 24, el: 3, dist: 19, look: 2.7, side: 0, fov: 24,     // the camera: angle around, height, distance, what it looks at
  sx: 0.17, py: -0.17,                                      // where the object sits: sx, how far right on a wide screen (0.2 = a fifth of it); py, how far down on an upright phone
  veil: 0,                                                  // white light in your eyes, used to change worlds unseen
  paper: 0,
};

// A light coming on: a flash, a stutter, then steady
export const strike = (p) => (p < 0.12 ? p * 5 : p < 0.3 ? 0.6 - (p - 0.12) * 2.9 : p < 0.42 ? 0.08 + (p - 0.3) * 5.8 : p < 0.55 ? 0.776 - (p - 0.42) * 2.2 : 0.49 + ((p - 0.55) / 0.45) ** 0.6 * 0.51);

export function buildStory() {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
  const to = (section, a, b, vars, ease) => tl.to(state, { ...vars, duration: b - a, ...(ease && { ease }) }, at(section, a));
  const cut = (section, a, vars) => tl.set(state, vars, at(section, a));

  // hero: towards the light until there is nothing else, then out into white
  to('hero', 8, 150, { az: 4, el: -7, dist: 8.5, look: 3.9, side: 1.5, sx: 0, py: 0 }, 'power2.in');
  to('hero', 86, 150, { veil: 1 }, 'power2.in');
  cut('hero', 122, { dark: 0 });
  cut('hero', 152, { dusk: 0, az: -46, el: 9, dist: 25, look: 2.4, side: 0, sx: 0.2, py: 0.17, lamp: 0 });
  to('hero', 156, 214, { veil: 0 }, 'power1.out');

  // made: one slow turn on white
  to('hero', 170, 260, { az: -20, dist: 22 }, 'power2.out');
  to('made', 0, 230, { yaw: 150, az: 6, el: 5 });

  // parts: it comes apart, and one part after another has its say
  to('made', 190, 250, { dist: 27, look: 3.1, py: 0.02 });
  to('parts', 0, 90, { apart: 1, yaw: 180, el: 7, az: 14 }, 'power2.inOut');
  to('parts', 90, 290, { yaw: 214, az: 22 }, 'none');
  to('parts', 290, 372, { apart: 0, yaw: 360, dist: 22, look: 2.6, py: 0.1 }, 'power2.inOut');

  // night: the light goes, the lamp comes on
  to('night', 0, 60, { dusk: 1 });
  cut('night', 34, { dark: 1 });
  to('night', 0, 80, { az: 32, el: 4, dist: 21, look: 2.3, sx: 0.18, py: 0.23 });
  to('night', 66, 84, { lamp: 1 }, strike);
  to('night', 90, 260, { az: 16, el: 9, dist: 18.5 }, 'none');

  // end: down onto the sheet of paper in the light, which is where the form is written
  cut('night', 61, { paper: 1 });
  to('night', 250, 320, { el: 40, dist: 15, look: 1.2, side: 1.6, sx: 0, py: 0 }, 'power1.in');
  cut('night', 312, { dark: 0 });
  to('end', 0, 74, { el: 84, dist: 6.4, look: 0, side: 3.1, az: 8, fov: 26 }, 'power2.out');
  tl.set({}, {}, TOTAL - 100); // keeps the story exactly as long as the page
  return tl;
}

// The first seconds, played once when everything is ready. It ends in the state the story starts from. reveal() brings in the heading, the text and the header.
export function buildIntro({ reveal }) {
  const tl = gsap.timeline({ paused: true });
  tl.fromTo(state, { lamp: 0 }, { lamp: 1, duration: 1.5, ease: strike }, 0.75).fromTo(state, { dist: 21.5, az: 30 }, { dist: 19, az: 24, duration: 3, ease: 'power2.out' }, 0.75);
  reveal(tl, 1.5);
  return tl;
}
