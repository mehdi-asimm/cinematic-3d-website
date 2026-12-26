// Every page except the homepage: its words and its layout, built from a few section types.
// They carry no live 3D. The pictures are photographs of the homepage's scenes (npm run photos), so the whole site is one world.
import { form, picture, SERVICES, TOPICS } from './parts.mjs';

// --- section types ----------------------------------------------------------------------------
// An opening with the object standing in front of a word as wide as the screen
export const depth = ({ word, name, text, img, alt }) => `<section class="depth" data-dark><div class="stage">
  <div class="word" aria-hidden="true"><span>${word}</span></div><img class="cut" src="img/${img}.webp" alt="${alt}" fetchpriority="high" data-first>
  <div class="foot"><h1>${name}</h1><div><p>${text}</p><div class="actions"><a class="btn fill" href="contact.html#write">Get in touch</a></div></div></div></div></section>`;
// A photograph from edge to edge, with words on it
export const full = ({ heading, text, img, alt, first = false, low = false }) => `<section class="full${low ? ' low' : ''}" data-dark>${picture(img, alt, { eager: first })}<div class="foot">${first ? `<h1>${heading}</h1>` : `<h2>${heading}</h2>`}<p>${text}</p></div></section>`;
// One statement, inked word by word as you scroll
export const says = (text) => `<section class="says"><p class="ink-in">${text}</p></section>`;
// Services: the index stays, the picture changes, the room turns from dark to light. [name, lead, text, picture, page?]
export const list = (items) => `<section class="list"><div class="side"><nav aria-label="On this page">${items.map(([n], i) => `<a href="#i${i}"${i ? '' : ' class="on"'}>${n}</a>`).join('')}</nav><div class="shots">${items.map(([, , , p], i) => `<img src="img/${p}.webp" alt=""${i ? ' loading="lazy"' : ' class="on"'}>`).join('')}</div></div>
  <div class="items">${items.map(([n, lead, text, p, file], i) => `<article id="i${i}" style="--shot:url(../img/${p}.webp)"><h2>${n}</h2><p class="lead">${lead}</p><p>${text}</p>${file ? `<a class="btn" href="${file}.html">See more</a>` : ''}</article>`).join('')}</div></section>`;
// Ruled columns, for three or four things of equal weight
export const columns = (heading, items) => `<section class="columns"><h2>${heading}</h2><div style="--n:${items.length}">${items.map(([h, t]) => `<article><h3>${h}</h3><p>${t}</p></article>`).join('')}</div></section>`;
// Steps in order, along a line drawn as you scroll
export const way = (heading, items) => `<section class="route"><div class="stick"><h2>${heading}</h2></div><div class="way"><div class="rail" aria-hidden="true"><i></i></div><ol>${items.map(([h, t]) => `<li><h3>${h}</h3><p>${t}</p></li>`).join('')}</ol></div></section>`;
// Picture on one side, words on the other
export const split = ({ img, alt, heading, items, flip = false }) => `<section class="split${flip ? ' flip' : ''}"><img src="img/${img}.webp" alt="${alt}" loading="lazy"><div><h2>${heading}</h2>${items.map(([h, t]) => `<article><h3>${h}</h3><p>${t}</p></article>`).join('')}</div></section>`;
// Questions people really ask
export const faq = (heading, items) => `<section class="ask"><div><h2>${heading}</h2></div><div>${items.map(([q, a]) => `<details><summary>${q}<i aria-hidden="true"></i></summary><div><p>${a}</p></div></details>`).join('')}</div></section>`;
// The last thing on a page: talk to us, over the homepage's final scene
export const call = (heading = 'Talk to us', text = '{{endText}}') => `<section class="call" data-dark>${picture('end', '')}<div class="say"><h2>${heading}</h2><p>${text}</p><div class="actions"><a class="btn fill" href="contact.html#write">Get in touch</a><a class="btn" href="https://wa.me/{{whatsappDigits}}" target="_blank" rel="noopener">WhatsApp</a></div></div></section>`;

// --- the pages ----------------------------------------------------------------------------------
const P = 'PLACEHOLDER: ';
export const PAGES = [
  { file: 'services', title: 'Services', description: 'What {{brand}} does.', dark: true, body: [
    full({ first: true, heading: 'What we do', text: `${P}one sentence covering all of it.`, img: 'night', alt: 'The object at work' }),
    says(`${P}the promise behind every service, in one or two sentences that a customer would repeat to a colleague. Real facts only.`),
    list([1, 2, 3, 4].map((n) => [`{{part${n}}}`, `{{part${n}Text}}`, `${P}how it works, for whom, and what they no longer have to worry about.`, `s${n}`, SERVICES[n - 1]?.[0]])),
    call()].join('\n') },
  { file: 'first-service', title: '{{part1}}', description: '{{part1Text}}', dark: true, body: [
    depth({ word: 'First', name: '{{part1}}', text: '{{part1Text}}', img: 'cut', alt: 'The object this service is about' }),
    says(`${P}what this service does for the customer, in two sentences.`),
    columns('What you get', [['First thing', `${P}one sentence.`], ['Second thing', `${P}one sentence.`], ['Third thing', `${P}one sentence.`]]),
    way('From first call to finished', [['You tell us', `${P}what happens first.`], ['We plan', `${P}what happens next.`], ['We do it', `${P}and then.`], ['It’s done', `${P}how it ends.`]]),
    faq('Good to know', [['A question customers ask?', `${P}a plain answer.`], ['Another one?', `${P}a plain answer.`]]),
    call()].join('\n') },
  { file: 'about', title: 'About', description: 'Who {{brand}} is.', dark: true, body: [
    full({ first: true, heading: 'Who we are', text: `${P}since when, where, and for whom.`, img: 'hero', alt: 'The object, just switched on' }),
    says(`${P}the story in two or three sentences, with dates and places the client has confirmed.`),
    split({ img: 's3', alt: 'A detail of the object', heading: 'How we work', items: [['First principle', `${P}one sentence.`], ['Second principle', `${P}one sentence.`]] }),
    call()].join('\n') },
  { file: 'contact', title: 'Contact', description: 'How to reach {{brand}}.', body: `<section class="meet"><div class="open"><h1>{{endHeading}}</h1><p>{{endText}}</p></div>
    <div class="cols"><div class="left"><h2>Reach us</h2><dl class="facts"><dt>Call</dt><dd><a href="tel:{{phoneLink}}">{{phone}}</a></dd><dt>WhatsApp</dt><dd><a href="https://wa.me/{{whatsappDigits}}" target="_blank" rel="noopener">{{whatsapp}}</a></dd><dt>Email</dt><dd><a href="mailto:{{email}}">{{email}}</a></dd></dl></div>
    <div class="mid">${form()}</div>
    <div class="right"><h2>Visit us</h2><address>{{address}}</address></div></div></section>` },
  { file: 'privacy', title: 'Privacy', description: 'What {{brand}} does with your details.', body: `<section class="plainly"><h1>Privacy</h1><div class="prose">
    <h2>What we collect</h2><p>Only what you write in the contact form: your name, company, email, phone number and message.</p>
    <h2>What we do with it</h2><p>We use it to answer you. ${P}who receives it, which mail service carries it, and how long it is kept. Have the client confirm this page.</p>
    <h2>What we don’t do</h2><p>This website sets no advertising or tracking cookies.</p>
    <h2>Ask us</h2><p>To see or delete what we hold about you, write to <a href="mailto:{{email}}">{{email}}</a>.</p></div></section>` },
];
