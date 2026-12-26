# Design: the idea, the look, the words

## Find the object
Choose something the business handles every day, that a stranger recognises in a second, and that can **do** something as you scroll: open, turn, come apart, fill, travel, light up. A container for a freight company. Not a globe, not floating abstract shapes, not the logo in 3D; those say nothing and every other site has them.

Test it with three questions. Is it theirs? Would the site make no sense for another company? Can one visitor's question be answered by looking at it move?

| Business | Object | What the scroll does |
| --- | --- | --- |
| Freight | A container | From its dark inside, onto a truck, through a scanner, onto a ship at night, opened again as the contact room |
| Bakery | A loaf | Flour in the dark, dough rising, the oven's glow, cut open, wrapped for you |
| Dentist | A tooth, or the chair's lamp | Layers separate, the lamp swings in, the calm white room |
| Solar installer | One panel | Sunrise crosses it, it splits into its layers, it lands on a roof, windows light up at dusk |
| School or tuition | A desk or a notebook | Pages turn into subjects, the lamp stays on, the last page is the form |
| Property | A house model | Night windows, the roof lifts, rooms, daylight, the front door opens |
| Jeweller | One ring | Fire in the dark, the stone rises from its setting, the hand-cut facets, the box |
| Software | The physical thing it replaces | The pile of paper, the key, the switchboard, becoming simple |

## Shape the journey
Five to seven scenes. A shape that works, and that the starter follows:

1. **Dark and striking.** One light source, most of the picture black. Too much light is the most common mistake: if the whole object is visible at once there is nothing left to discover. The first scroll moves towards the light.
2. **Out into white.** The contrast is the first big moment. The object stands alone with a real shadow. This is where the company says what it believes.
3. **The object explains the services.** It comes apart, opens, or passes through something. One service at a time beside it, never four cards.
4. **It works.** The object doing its job, in motion, in its own place. Something moves here besides the camera.
5. **Night.** The same world with the lights on. The most beautiful scene belongs near the end, as a reward.
6. **Contact, inside the object's world.** The form is written on the paper under the lamp, on the wall of the container, on the last page of the notebook. Never a plain footer after a cinematic story.

Give each scene one job and one change. Land the object **on** something that is already moving, or hand it over, rather than fading it out. Scenes last 220 to 400 percent of a screen; shorter feels rushed, longer feels stuck.

## Look
- **Type.** One display face with character for headings, one quiet face for reading. Choose them for this client: a shipping company wants engineered and wide, a jeweller fine and calm. Simple but not default. All of it is set in `src/fonts.css`. Headings are large (up to 124 px), tight, and short enough for two lines.
- **Colour.** Ink, white, and one strong brand colour from the logo, used sparingly: the object, the dot in the buttons, thin lines, one full section. Take it from the real logo file, not from a guess, and check it on the lit object, where light washes it out. Change `--brand` and `--ink` in `src/base.css`; the object reads `--brand` too.
- **White space** is what makes the 3D feel expensive. Words sit at the left or at the foot, in a narrow column. If a screen feels empty, make the object larger; do not add boxes.
- **Buttons** are where people touch the brand. The starter's flood with colour from a dot, scramble their letters and lean towards the mouse. Keep that level of care, and give it a motif from the client's world if there is one.
- **The cursor ring** fills as you move down the page. It is quiet and people notice it.
- **The page change.** The starter lifts a shutter in the brand colour. Something from the client's world is better: container doors closing, a page turning, a curtain. It lives in `#shutter` in `src/base.css`; keep the class names, change the look.

The demo's yellow, its type and its order of scenes belong to the demo. If your site still looks like it, the client's own world has not come through yet.

Avoid what marks a page as generated: rows of identical rounded cards, small capital labels above every heading, one word of a heading in another colour, numbers like 01 02 03 on things that are not steps, gradients as decoration, icons in circles, everything fading up on scroll.

## Words
Plain and concrete, in the visitor's language. Say what happens, not how excellent it is. Headings of two to five words. One idea per section, two sentences at most on the homepage. Buttons say what they do: "Send message", not "Submit". The same thing has the same name everywhere.

Only facts the client has given or that stand on their existing website. No invented statistics, reviews, partners or years.

## Inner pages
They belong to the same world and are easier than the homepage: big photograph or a cut-out object in front of a giant word, one statement that inks itself in as you scroll, then the facts. Vary the rhythm from page to page with the section types in `site/pages.mjs`; do not give every page the same order. A small tool that answers a real question (a size guide, a calculator, a checklist) is worth more than another paragraph.

**Contact** is white, three columns: how to reach us, the form, where we are. The form asks who the visitor is and what they need: name, company, email, phone, subject, message. No prices, no long questionnaire. People reach out; the client does the rest.
