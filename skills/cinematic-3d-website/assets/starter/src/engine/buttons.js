// Letters scramble and settle; the whole button leans a little toward the pointer.
import gsap from 'gsap';

const LETTERS = 'ABCDEFGHJKLMNPRSTUVXYZ0123456789';
export function liveButtons(calm) {
  document.querySelectorAll('.btn').forEach((b) => {
    const text = b.textContent.trim();
    b.setAttribute('aria-label', text);
    b.innerHTML = `<span aria-hidden="true">${text}</span>`;
    if (calm) return;
    const label = b.firstChild; let timer;
    const scramble = () => {
      clearInterval(timer); const from = performance.now();
      timer = setInterval(() => {
        const step = (performance.now() - from) / 44;
        label.textContent = [...text].map((c, i) => (c === ' ' || i < step - 3 ? c : LETTERS[(Math.random() * LETTERS.length) | 0])).join('');
        if (step - 3 >= text.length || step > 24) { clearInterval(timer); label.textContent = text; }
      }, 24);
    };
    b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && scramble());
    b.addEventListener('focus', () => b.matches(':focus-visible') && scramble());
    const x = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
    b.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.14); y((e.clientY - r.top - r.height / 2) * 0.22); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}
