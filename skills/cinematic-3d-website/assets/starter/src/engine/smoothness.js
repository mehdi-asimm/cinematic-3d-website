// Scrolls the whole page at a steady speed and times every frame.
const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
const frame = () => new Promise(requestAnimationFrame);

export async function measure({ lenis, seconds = 14, onProgress, signal, hold = () => {} }) {
  lenis.scrollTo(0, { immediate: true, force: true });
  await new Promise((r) => setTimeout(r, 900));
  hold(true); // stop drawing for a moment, so this reads the screen and not the scene
  await frame(); await frame();
  const idle = [];
  let last = await frame();
  for (let i = 0; i < 45; i++) { const t = await frame(); idle.push(t - last); last = t; }
  const screen = Math.round(1000 / median(idle));
  hold(false);

  const times = [], begin = last;
  let done = false;
  lenis.scrollTo('bottom', { duration: seconds, easing: (t) => t, force: true, lock: true, onComplete: () => { done = true; } });
  while (!done && !signal.aborted && last - begin < (seconds + 6) * 1000) {
    const t = await frame();
    times.push(t - last); last = t;
    onProgress(Math.min(1, (t - begin) / (seconds * 1000)));
  }
  if (signal.aborted) { lenis.scrollTo(lenis.scroll, { immediate: true, force: true }); return null; }

  const total = times.reduce((a, b) => a + b, 0);
  const slow = [...times].sort((a, b) => b - a).slice(0, Math.max(1, Math.ceil(times.length / 100)));
  return {
    average: Math.round((times.length / total) * 1000),
    slowest: Math.round(1000 / (slow.reduce((a, b) => a + b, 0) / slow.length)),
    hitches: times.filter((t) => t > 25).length, // long enough to notice on a 60 Hz screen
    frames: times.length, screen,
  };
}

export function judge({ average, hitches, frames, screen }) {
  const share = hitches / frames;
  if (screen < 50 && average > screen * 0.9) return ['Limited by the screen', `This device is only refreshing ${screen} times a second, often because battery saver is on. Turn that off and test again.`];
  if (average >= 57 && share <= 0.01) return ['Smooth', 'It held 60 frames a second or better. This meets our target.'];
  if (average >= 50 && share <= 0.05) return ['Nearly smooth', 'Mostly steady, with a few visible hitches. Close other tabs and test again. If it stays the same, we lighten the scene.'];
  return ['Not smooth yet', 'Too many frames arrived late on this device. Copy the result and send it over so we can tune for it.'];
}
