// The pieces every page is built from. Words and layout only; motion is in site.js.
import { existsSync, readFileSync } from 'node:fs';

export const fill = (html) => { const text = { year: new Date().getFullYear(), ...JSON.parse(readFileSync('src/content.json', 'utf8')) }; for (let i = 0; i < 2; i++) html = html.replace(/\{\{(\w+)\}\}/g, (_, k) => text[k] ?? `[missing: ${k}]`); return html; };
const here = (file, now) => (file === now ? ' aria-current="page"' : '');

// [file, name, picture]. A service with a page of its own appears in the menu, the footer and the services list
export const SERVICES = [['first-service', '{{part1}}', 's1']];
export const TOPICS = ['{{part1}}', '{{part2}}', '{{part3}}', '{{part4}}', 'Something else'];

// The logo: put the client's own file at src/logo.svg. Until then the name is set in type
export const logo = existsSync('src/logo.svg') ? readFileSync('src/logo.svg', 'utf8').replace('<svg', '<svg aria-hidden="true"') : '';
const icon = logo || '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#d8a21b"/></svg>';

// Runs before anything is painted: if we came from another of our pages, the shutter is already closed when this one appears
export const head = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(icon)}">
<script>{const r=document.documentElement;r.classList.add('js','still');try{if(sessionStorage.shutter&&!matchMedia('(prefers-reduced-motion: reduce)').matches)r.classList.add('shut')}catch{}}</script>`;

export const header = (now) => `<div id="shutter" aria-hidden="true">{{brand}}<i></i></div>
<header>
  <a class="mark" href="index.html" aria-label="{{brand}}, home">${logo}<span aria-hidden="true">{{brand}}</span></a>
  <nav aria-label="Main"><a href="services.html"${here('services', now) || (SERVICES.some(([f]) => f === now) ? ' aria-current="true"' : '')}>Services</a><a href="about.html"${here('about', now)}>About</a><a href="contact.html"${here('contact', now)}>Contact</a></nav>
  <a class="btn fill" href="${now === 'index' ? '#contact' : 'contact.html#write'}">Get in touch</a>
  <button class="burger" aria-expanded="false" aria-controls="menu" aria-label="Menu"><i></i><i></i></button>
</header>
<div id="menu" role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent hidden>
  <nav aria-label="Pages"><a href="index.html"${here('index', now)}>Home</a><a href="services.html"${here('services', now)}>Services</a><a href="about.html"${here('about', now)}>About</a><a href="contact.html"${here('contact', now)}>Contact</a></nav>
  <div><nav class="also" aria-label="Services">${SERVICES.map(([f, n]) => `<a href="${f}.html"${here(f, now)}>${n}</a>`).join('')}</nav>
    <div class="actions"><a class="btn fill" href="https://wa.me/{{whatsappDigits}}" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="tel:{{phoneLink}}">Call</a>${now === 'index' ? '<button class="plain-button" data-run>Test smoothness</button>' : ''}</div></div>
</div>`;

// name.webp for wide screens, name-tall.webp for upright ones
export const picture = (name, alt, { eager = false } = {}) => `<picture><source media="(max-aspect-ratio: 4/5)" srcset="img/${name}-tall.webp"><img src="img/${name}.webp" alt="${alt}"${eager ? ' fetchpriority="high" data-first' : ' loading="lazy"'}></picture>`;

// The contact form: who you are and what you need. short: on the homepage, where the subject is a list instead of buttons
const line = (name, label, attrs, { tag = 'input', wide = false } = {}) => `<label class="line${wide ? ' wide' : ''}"><span>${label}</span>${tag === 'textarea' ? `<textarea name="${name}" ${attrs}></textarea>` : `<input name="${name}" ${attrs}>`}<em role="status"></em></label>`;
export const form = ({ short = false } = {}) => `<div class="contact-form" id="write"><form novalidate aria-label="Contact {{brand}}">
  ${short ? '' : `<fieldset><legend>What is it about?</legend><div class="topics">${TOPICS.map((t, i) => `<label><input type="radio" name="subject" value="${t}"${i === TOPICS.length - 1 ? ' checked' : ''}>${t}</label>`).join('')}</div></fieldset>`}
  <fieldset${short ? '' : ' class="yours"'}><legend${short ? ' hidden' : ''}>Your details</legend><div class="grid">
    ${line('name', 'Full name', 'autocomplete="name"')}${line('company', 'Company (optional)', 'autocomplete="organization"')}
    ${line('email', 'Email', 'type="email" inputmode="email" autocomplete="email"')}${line('phone', 'Phone', 'type="tel" inputmode="tel" autocomplete="tel"')}
    ${short ? `<label class="line wide pickme"><span>About</span><select name="subject">${[...TOPICS].reverse().map((t) => `<option>${t}</option>`).join('')}</select></label>` : ''}
    ${line('message', 'How can we help?', `rows="${short ? 2 : 4}"`, { tag: 'textarea', wide: true })}
    <label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    <div class="foot-row"><p>We use your details only to answer you. <a href="privacy.html">Privacy</a></p><button class="btn fill" type="submit">Send message</button></div>
  </div></fieldset></form>
  <div class="after" hidden><h3 tabindex="-1"></h3><p></p><pre data-lenis-prevent hidden></pre><div class="actions"><span class="ways actions"><a class="btn fill" target="_blank" rel="noopener">Send by WhatsApp</a><a class="btn">Send by email</a></span><button class="btn" type="button" data-back>Back to the form</button></div></div></div>`;

export const footer = `<footer>
  <div class="rows">
    <div class="who">${logo || '<b>{{brand}}</b>'}<p>{{description}}</p></div>
    <nav aria-label="Pages"><h3>Pages</h3><a href="index.html">Home</a><a href="services.html">Services</a><a href="about.html">About</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy</a></nav>
    <div><h3>Reach us</h3><p><a href="tel:{{phoneLink}}">{{phone}}</a></p><p><a href="mailto:{{email}}">{{email}}</a></p><p>{{address}}</p></div>
  </div>
  <div class="base"><span>© {{year}} {{company}}</span></div>
</footer>`;

export const page = ({ file, title, description, body, dark = false, foot = true }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title} | {{brand}}</title>
<meta name="description" content="${description}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="${dark ? '#17120f' : '#ffffff'}">
${head}
<link rel="stylesheet" href="assets/site.css">
</head>
<body${dark ? ' class="dark"' : ''}>
<a class="skip" href="#main">Skip to the content</a>
${header(file)}
<main id="main">
${body}
</main>
${foot ? footer : ''}
<script src="assets/site.js"></script>
</body>
</html>
`;
