// npm run check links   Every link and picture exists, nothing is left unwritten, and the form behaves. No real message is ever sent: the mail service is played by this script.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { DIST, launch, open, serve } from './lib.mjs';

let bad = 0; const say = (ok, text) => { if (!ok) bad++; console.log(`  ${ok ? 'ok ' : 'NO '} ${text}`); };
const html = Object.fromEntries(readdirSync(DIST).filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(`${DIST}/${f}`, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '')])); let links = 0;
for (const [f, t] of Object.entries(html)) {
  for (const [, h] of t.matchAll(/href="([^"]+)"/g)) { if (/^(assets|https?:|data:|tel:|mailto:)/.test(h)) continue; links++; const [file, id] = h.split('#'), to = html[file || f]; if (!to || (id && !to.includes(`id="${id}"`))) say(false, `${f} links to ${h}, which does not exist`); }
  for (const [, i] of t.matchAll(/(?:src|srcset)="(img\/[^"]+)"/g)) if (!existsSync(`${DIST}/${i}`)) say(false, `${f} shows ${i}, which does not exist (npm run photos)`);
  if (/\[missing: \w+\]|\{\{\w+\}\}/.test(t)) say(false, `${f} has words missing in content.json`);
}
say(true, `${links} links followed`);
const left = Object.entries(html).filter(([, t]) => /PLACEHOLDER|example\.com/.test(t)).map(([f]) => f); console.log(left.length ? `  still to be written with the client: ${left.join(', ')}` : '  no placeholder words left');

const b = await launch(), s = await serve(), p = await open(b, { w: 1280, h: 800 }), service = JSON.parse(readFileSync('src/content.json', 'utf8')).formService; let works = false; const sent = [];
await p.route((u) => !u.href.startsWith(s.url) && !u.href.startsWith('data:'), (r) => { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }); sent.push(r.request().postData()); return works ? r.fulfill({ json: { success: true }, headers: { 'access-control-allow-origin': '*' } }) : r.abort(); });
await p.goto(`${s.url}/contact.html#write`); await p.waitForTimeout(2200); const press = async () => { await p.click('.contact-form [type=submit]'); await p.waitForTimeout(900); }, errors = () => p.evaluate(() => [...document.querySelectorAll('.contact-form em')].map((e) => e.textContent).filter(Boolean).length);
await press(); say(await errors() === 4 && await p.evaluate(() => document.activeElement.name) === 'name', 'an empty form explains what is missing, and goes to the first gap');
for (const [k, v] of [['name', 'Test Person'], ['company', 'Test Company'], ['email', 'person@'], ['phone', '+00 000 0000000'], ['message', 'A test message.']]) await p.fill(`.contact-form [name=${k}]`, v); await press(); say(await errors() === 1, 'a mistyped email is noticed');
await p.fill('.contact-form [name=email]', 'person@example.com'); await press(); say((await p.textContent('.after pre')).includes('A test message.') && /^https:\/\/wa\.me\//.test(await p.getAttribute('.after .ways a', 'href')), 'when the mail service fails, the message is kept and can go by WhatsApp or email');
if (service) { works = true; await p.click('[data-back]'); await press(); say(/^Thank you/.test(await p.textContent('.after h3')) && sent.length > 1, 'when it works, the visitor is thanked'); console.log(`  what the service receives: ${sent.at(-1)}`); } else console.log('  no mail service yet (formService in content.json): messages go by WhatsApp or email');
if (p.errors.size) say(false, [...p.errors].join(', ')); await b.close(); s.close(); console.log(`links: ${bad} problems`); process.exitCode = bad ? 1 : 0;
