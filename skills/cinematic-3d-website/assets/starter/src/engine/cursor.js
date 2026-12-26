// A ring that follows the mouse. Its outline fills as you move down the page.
// progress(): 0 to 1. light(target): true when the ring sits on something dark.
export function ring({ calm, progress, light }) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const el = document.createElement('div'); el.id = 'ring'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<span><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="20"/><circle cx="22" cy="22" r="20" pathLength="1" stroke-dasharray="0 2"/></svg></span><i></i>';
  document.body.append(el);
  const arc = el.querySelector('circle:last-child'); let x = 0, y = 0, tx = 0, ty = 0, under = null, seen = false, shown = -1, last = 0;
  const kind = (t) => { const e = t?.closest?.('a, button, label, summary, input, textarea, select'); if (!e) return ''; return e.matches('.btn') || e.matches('input:not([type=radio], [type=checkbox], [type=range]), textarea, select') || (e.matches('label') && e.querySelector('input:not([type=radio], [type=checkbox], [type=range]), textarea, select')) ? 'away' : 'over'; };
  const look = () => { const k = kind(under); el.classList.toggle('over', k === 'over'); el.classList.toggle('away', k === 'away'); };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; tx = e.clientX; ty = e.clientY; if (!seen) { x = tx - 0.2; y = ty; seen = true; } el.classList.add('on'); if (e.target !== under) { under = e.target; look(); } }, { passive: true });
  addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && e.target !== under) { under = e.target; look(); } }, { passive: true });
  addEventListener('pointerdown', () => el.classList.add('press'), { passive: true }); addEventListener('pointerup', () => el.classList.remove('press'), { passive: true });
  document.documentElement.addEventListener('mouseleave', () => el.classList.remove('on'));
  const step = (now) => {
    requestAnimationFrame(step); if (!seen) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const k = calm ? 1 : 1 - Math.exp(-dt * 16);
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.05) { x += (tx - x) * k; y += (ty - y) * k; el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`; }
    const p = Math.round(Math.max(0, Math.min(1, progress())) * 500) / 500; if (p !== shown) { shown = p; arc.setAttribute('stroke-dasharray', `${p} 2`); }
    el.classList.toggle('light', !!light(under));
  };
  requestAnimationFrame(step);
}
