// The contact form, on the homepage and on the contact page. It asks who the visitor is and what they need, nothing more.
// It posts to the mail service named in content.json (formService). If that can't be reached, nothing is lost:
// the message is written out, ready to send by WhatsApp or email instead.
import content from '../content.json';

const HELP = { name: 'Your name, please', email: 'An email we can reply to', phone: 'A number we can call', message: 'A line or two is enough' };

export function contactForm() {
  const box = document.querySelector('.contact-form'); if (!box) return { focus() {} };
  const form = box.querySelector('form'), after = box.querySelector('.after'), title = after.querySelector('h3'), text = after.querySelector('p'), note = after.querySelector('pre'), ways = after.querySelector('.ways'), send = form.querySelector('[type=submit]');
  const needed = ['name', 'email', 'phone', 'message'], field = (n) => form.elements[n], value = (n) => field(n)?.value.trim() ?? '';
  const wrong = (n) => !value(n) ? HELP[n] : n === 'email' && !/^\S+@\S+\.\S{2,}$/.test(value(n)) ? 'Check the email address' : n === 'phone' && value(n).replace(/\D/g, '').length < 7 ? 'That looks too short' : '';
  const mark = (n) => { const m = wrong(n); field(n).setAttribute('aria-invalid', !!m); field(n).closest('.line').querySelector('em').textContent = m; return m; };
  for (const l of form.querySelectorAll('.line:not(.pickme)')) { const f = l.querySelector('input, textarea'), full = () => l.classList.toggle('full-of', !!f.value); f.addEventListener('input', () => { full(); if (f.getAttribute('aria-invalid') === 'true') mark(f.name); }); f.addEventListener('change', full); full(); }

  const label = send.querySelector('span') ?? send, say = (t) => { label.textContent = t; send.setAttribute('aria-label', t); };
  const show = (done, heading, words) => { form.hidden = done; after.hidden = !done; if (done) { title.textContent = heading; text.textContent = words; title.focus({ preventScroll: true }); } };
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (send.disabled) return;
    const bad = needed.filter(mark); if (bad.length) { field(bad[0]).focus({ preventScroll: true }); return; }
    if (value('website')) { show(true, 'Thank you', 'Your message is on its way.'); return; } // only a robot fills in the hidden box
    const first = value('name').split(' ')[0], subject = value('subject') || 'General question', company = value('company');
    const facts = [`Name: ${value('name')}`, ...(company ? [`Company: ${company}`] : []), `Email: ${value('email')}`, `Phone: ${value('phone')}`, `About: ${subject}`], whole = `${facts.join('\n')}\n\n${value('message')}`;
    send.disabled = true; say('Sending');
    const sent = await (content.formService ? fetch(content.formService, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout?.(20000), body: JSON.stringify({ name: value('name'), email: value('email'), phone: value('phone'), subject, message: company ? `Company: ${company}\n\n${value('message')}` : value('message') }) }).then((r) => r.json()).then((r) => !!r.success).catch(() => false) : false);
    send.disabled = false; say('Send message');
    note.hidden = ways.hidden = sent; box.classList.toggle('sent', sent);
    if (sent) { show(true, `Thank you, ${first}`, `We have your message, and we’ll reply to ${value('email')}.`); form.reset(); form.querySelectorAll('.full-of').forEach((l) => l.classList.remove('full-of')); return; }
    note.textContent = whole; const [wa, mail] = ways.querySelectorAll('a');
    wa.href = `https://wa.me/${content.whatsappDigits}?text=${encodeURIComponent(whole)}`; mail.href = `mailto:${content.email}?subject=${encodeURIComponent(`${subject}: ${value('name')}`)}&body=${encodeURIComponent(whole)}`;
    wa.hidden = !content.whatsappDigits; mail.hidden = !content.email;
    if (content.formService) show(true, 'Not sent yet', 'We couldn’t reach our mail service just now. Your message is ready to send another way:');
    else show(true, 'One more tap', 'Your message is ready. Choose how you’d like to send it:');
  });
  // While someone is typing, the scene keeps the height it had, even if the keyboard makes the page shorter
  const pin = box.closest('.pin'); if (pin) { form.addEventListener('focusin', () => { if (!pin.style.minHeight) pin.style.minHeight = `${pin.offsetHeight}px`; }); form.addEventListener('focusout', () => setTimeout(() => { if (!form.contains(document.activeElement)) pin.style.minHeight = ''; }, 600)); }
  // When the phone's keyboard opens over the field being typed in, bring the field up. A pinned scene only starts to move once its section has been scrolled through (held)
  window.visualViewport?.addEventListener('resize', () => setTimeout(() => { const f = document.activeElement, v = window.visualViewport; if (!form.contains(f) || v.height > 520) return; const under = f.getBoundingClientRect().bottom + 24 - v.offsetTop - v.height; const held = pin ? pin.parentNode.getBoundingClientRect().bottom - pin.getBoundingClientRect().bottom : 0; if (under > 0) window.scrollBy(0, under + Math.max(0, held)); }, 350));
  after.querySelector('[data-back]').addEventListener('click', () => { show(false); field('name').focus({ preventScroll: true }); });
  return { focus: () => field('name').focus({ preventScroll: true }) };
}
