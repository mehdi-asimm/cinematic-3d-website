// The smoothness test: a button (data-run) that scrolls the whole page, times every frame, and gives a result to copy and send.
import { judge, measure } from './smoothness.js';

export function meter({ brand, lenis, touch, view, ready }) {
  const $ = (s) => document.querySelector(s); let test = null, report = '';
  const run = async () => {
    if (test || !ready()) return;
    test = new AbortController(); const seconds = touch ? 24 : 40; // phones lock their screen after half a minute
    $('#running span').textContent = `Measuring. Leave the page alone for ${seconds} seconds.`; $('#result').hidden = true; $('#running').hidden = false;
    const awake = await navigator.wakeLock?.request('screen').catch(() => null), bar = $('#running i');
    const r = await measure({ lenis, seconds, signal: test.signal, hold: (v) => { if (view()) view().held = v; }, onProgress: (p) => { bar.style.transform = `scaleX(${p})`; } });
    test = null; awake?.release().catch(() => {}); $('#running').hidden = true; bar.style.transform = ''; if (!r) return;
    const [verdict, meaning] = judge(r), gl = view()?.renderer.getContext(), ext = gl?.getExtension('WEBGL_debug_renderer_info');
    const chip = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL).replace(/^ANGLE \([^,]+, |\s*(\(0x|Direct3D|vs_|OpenGL).*$/g, '') : 'Not reported';
    const rows = [['Average', `${r.average} fps`], ['Slowest moments', `${r.slowest} fps`], ['Visible hitches', `${r.hitches} of ${r.frames} frames`], ['Screen refresh', `${r.screen} Hz`], ['Resolution drawn', view()?.resolution() ?? 'None'], ['Graphics', chip]];
    $('#verdict').textContent = verdict; $('#meaning').textContent = meaning;
    $('#result dl').replaceChildren(...rows.flatMap(([a, b]) => ['dt', 'dd'].map((t, i) => Object.assign(document.createElement(t), { textContent: [a, b][i] }))));
    report = `${brand} smoothness test: ${verdict}\n${rows.map((x) => x.join(': ')).join('\n')}`; $('#result').hidden = false; $('[data-close]').focus({ preventScroll: true });
  };
  document.addEventListener('visibilitychange', () => document.hidden && test?.abort());
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { test?.abort(); $('#result').hidden = true; } });
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if ('run' in b.dataset) run(); if ('stop' in b.dataset) test?.abort(); if ('close' in b.dataset) $('#result').hidden = true;
    if ('copy' in b.dataset) (b.querySelector('span') ?? b).textContent = await navigator.clipboard.writeText(report).then(() => 'Copied', () => 'Couldn’t copy');
  });
  return { busy: () => !!test };
}
