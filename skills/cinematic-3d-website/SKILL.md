---
name: cinematic-3d-website
description: Build a premium, scroll-driven 3D website with three.js for a real business. One object from the client's world travels through a story as you scroll, with matching inner pages, a contact form, and full support for phones and tablets. Ships with a tested starter project and automatic checks on 21 screen sizes. Use it whenever someone wants a 3D website, a three.js site, a scroll animation or scrollytelling site, an Awwwards-style, Apple-style or "very smooth" company website, or says "like the Marshal website", "make it like this reference site", or "a site with a 3D product that moves when you scroll", even if they never say three.js. Also use it to add scenes to, fix, or speed up a site built this way. Not for plain landing pages without 3D, dashboards, 3D printing, or games.
---

# Cinematic 3D website

One object from the client's world, one journey, told by scrolling. The visitor starts somewhere dark and striking, follows the object through five to seven scenes, and ends inside its world at a contact form. Inner pages are light and fast, and use photographs of the same scenes, so the whole site feels like one place.

Two things make these sites good, and both are easy to lose: **a single idea carried all the way through**, and **total smoothness on ordinary phones**. When a decision is unclear, choose what protects those.

## What is in this skill

`assets/starter/` is a complete working website: a desk lamp that lights a dark room, turns in a white studio, comes apart into its parts, works at night, and ends on the sheet of paper where the contact form is written. It is a demo of the engine, not a template to recolour. Keep the engine, replace the object, the story, the words, the type and the colours.

Read a reference file when you reach its stage, not before:

| File | Read it when |
| --- | --- |
| `references/design.md` | Before the storyboard: finding the object and the journey, type, colour, words, what makes a page look generic |
| `references/engine.md` | Before writing code: how the starter works and how to add a scene |
| `references/scenes.md` | Before modelling: building objects in code, light, materials, changing worlds without a jump, budgets |
| `references/phones.md` | Before layout work, and whenever something is wrong on a phone |
| `references/checks.md` | Before testing: what each check means, and mistakes that waste hours |
| `references/delivery.md` | Before handing over: folder, hosting, form service, GitHub |
| `references/blender.md` | Only after the site is built and the client has said yes to a Blender pass |

## How to work

Show progress at the marked points and wait for an answer there. The client is buying a look, and each of these is cheap to change now and expensive later. In between, decide and keep going.

### 1. Learn the business
Find out: what they do and for whom, the brand name, logo and colour, any existing website or documents, any site they admire. Look things up yourself first (their old website, their files) and ask only what is left, in one go, four questions at most. If there is no content yet, go on with marked placeholders.

If they give a reference site or video, study it closely: pacing, how it opens, buttons, type, white space, transitions, what the last screen does. Take its principles. Never take its models, pictures, code or text.

### 2. Storyboard. Show it, wait for approval
Read `references/design.md`. Choose the object and the journey and write the storyboard: for each scene, one line for what is seen, one for what moves as you scroll, one for the words. Add type, colours and the list of inner pages. Offer one strong idea and say why; add an alternative only if it is really different.

### 3. Set up, and prove the object
```bash
cp -r <this skill>/assets/starter <project> && cd <project> && chmod -R u+w .
npm install          # with PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 in front if Chrome is on the machine (CHROME=/path/to/it if it is not found)
npm run build        # the website, in dist/
npm run look home    # the whole story on one sheet of pictures
```
Read `references/engine.md` and `references/scenes.md`. Set type and colours, build the object, and make the opening scene plus one more.

**Show it, wait for approval.** Ask them to press "Test smoothness" in the menu, on their own computer and phone, and send the result. Your machine may have no graphics chip, so theirs is the only true measurement. Do not build seven scenes on an object that is not liked or not smooth.

### 4. Build the journey
Scene by scene, in order. Look at every scene yourself with `npm run look home`, then again at `390 664`, before moving on: phones get their own composition, not a cropped desktop. **Show the finished homepage.**

### 5. Inner pages
Services, one page per main service, About, Contact, Privacy, from the section types in `site/pages.mjs`. Choose the pictures in `SHOTS` at the top of `tools/photos.mjs`; `npm run photos` takes them from the 3D scenes. No live 3D here: these pages exist to be read, and to open at once. **Show them.**

### 6. Real words and facts
Replace every placeholder with what the client has confirmed. `npm run build` counts what is left. Never invent numbers, clients, years, certificates or reviews; an empty spot is better, and the client can be asked. Read `references/delivery.md` for the contact form.

### 7. Check everything
```bash
npm run check        # links, fit, read, touch, speed: about ten minutes without a graphics chip
```
Read `references/checks.md` and fix until it is clean, then look through the sheets with your own eyes: the checks find what is broken, not what is ugly.

### 8. Hand over
Follow `references/delivery.md`. Say what is done and what only they can supply, in plain words.

### 9. Then, and only then, ask about Blender
Once the site is built, checked and delivered, ask one question: would they like a Blender pass on the 3D?

- **What it gives:** rounder edges, real shade in corners and joints, and shapes that code cannot make well. The scroll, layout and words stay the same.
- **What it costs:** more work, a somewhat larger download, another round of checks.
- **Options:** the main object only (usually the best value), every object, or leave it as it is.

Do not start it, prepare it or recommend installing Blender before that answer. Models made in code are enough for a finished, good-looking site, and until the story is approved nobody knows which shapes deserve the work. If the client brings Blender up earlier, say it comes last and why, and follow their wish if they insist. On a yes, read `references/blender.md`.

## Rules that keep it good

- **Scrolling is the only clock.** Every scene is a pure function of the scroll position, forward and backward. Nothing important plays on its own after the opening.
- **No jumps.** The object is never swapped, resized or moved unseen unless something covers it. `references/scenes.md` lists the ways to change worlds.
- **Nothing half-ready is ever shown.** The page stays covered until type, shaders and pictures are ready.
- **Every section has something to look at.** If a section is only words on white, move the object there, or cut the section.
- **Phones are half the visitors.** A scene is not finished until it works at 320 wide, sideways, with the address bar showing.
- **Real things, honestly made.** Right proportions, softened edges, two or three materials. A simple object done well beats a complex one done roughly.
- **No secrets in the project**, and no real test message through the client's form.
