# Engine: how the starter works

## Files
```
index.html            the homepage's sections and words' positions
src/content.json      every word that changes from client to client, and contact details
src/layout.json       how long each scene is, in % of a screen (used by the page and by the 3D)
src/story.js          what happens when: camera, light, object            <- most of the work
src/world.js          what exists, how it is lit, how the state is drawn  <- most of the work
src/scene/lamp.js     the demo object. Replace it
src/fonts.css, base.css, home.css     type; shared look; the homepage and its phone versions
src/engine/           scrolling, drawing, loading, words, menu, form, cursor, smoothness test. Rarely changes
site/pages.mjs        the inner pages; site/parts.mjs header, menu, footer, form; site/site.js and site.css motion and look
tools/photos.mjs      photographs of the scenes for the inner pages
checks/               see checks.md
```
`npm run build` writes `dist/`. `index.html` carries everything inside itself, so it opens by double-click, on any host, and in an artifact. The inner pages share `assets/site.css`, `assets/site.js` and `img/`.

## One number runs everything
The scroll position becomes `u`: how far down the story we are, in % of a screen. `at('parts', 90)` is the moment 90% of a screen after the section "parts" reaches the top. The camera, the light, the object and the words all read `u`, so they cannot drift apart and everything runs backwards as well as forwards.

- `story.js` moves the numbers in `state` along a paused GSAP timeline: `to('parts', 0, 90, { apart: 1 })`.
- `world.js` turns `state` into a picture. It holds no memory of its own, except small physical extras (a swing, a wave) that must look right from any starting point.
- Words follow through attributes in the HTML: `data-show="20 45"`, `data-hide="150 178"`, `data-ink`, `data-p`. No code needed. The CSS must not put a `transform` on those elements.

A section of height 250 stands still from 0 to 150 and then scrolls away with its words. Let words leave around that moment, or they slide under the header.

## Add a scene
1. `src/layout.json`: a name and a length. The order must match the sections in `index.html`.
2. `index.html`: `<section class="name" data-part="name">` with a `.pin` inside. Add `data-dark` if the picture behind it is dark, and `data-land="60"` if links should arrive 60% in.
3. `src/story.js`: the moves, starting from where the last scene left the camera.
4. `src/world.js`: what is needed for it, visible only while it is needed. Add one moment to `views` if it brings large new pictures or shapes.
5. `src/home.css`: where the words sit on wide screens. Upright and sideways phones place the words of every scene by themselves.
   Busy picture behind the words? Give `.words` the class `haze`, which clears the ground behind them, and set `--haze: 96%` on white scenes. Moving the object or the words apart is better still.
6. `npm run look home`, then `npm run look home 390 664`.

The colour of the header is a value too: `cut('night', 34, { dark: 1 })` turns its words white from there on. Set it wherever the picture behind the header changes from light to dark.

New values go in `state` with a comment and a starting value. The starting values are the first picture after the opening: people who prefer reduced motion, and people arriving by the Back button, see exactly those.

## The camera
`az` angle around, `el` height, `dist` distance, `look` height of the point looked at, `side` how far to the right that point is, `fov` lens (24 to 28; small numbers look expensive). `sx` moves the object to the right on wide screens. `py` moves it down on upright phones. Use `sx` and `py` for composition and leave the camera for storytelling.

## What the engine already does, so do not rebuild it
- **Loading.** The page is covered until fonts, all shaders and the first pictures are ready and frames arrive evenly. The line on the cover is moved by CSS, because the page itself is busy.
- **Shaders.** It walks the whole story once with `renderer.compile`, for visible things only, stopping just before and after every moment where something starts or ends, and waits until all programs are ready. Then it really draws every change of light, there and back, because the first shadow after a lamp goes on is made with the lights of the picture before it. A shader compiled during scrolling is a visible hitch, so `npm run check speed` counts them: the number must be 0.
- **Quality.** Up to 2x pixels on computers, 1.5x on phones, lowered in steps only when frames keep coming late. It learns the screen's own speed first, so a phone in battery saver (30 pictures a second) is not mistaken for a slow one.
- **Rest.** Nothing is drawn while nothing changes. Return `true` from `busy()` in `world.js` only while something really moves by itself.
- **Coming back.** The Back button, a page the phone put to sleep, and lost graphics memory all return to the same moment. If graphics keep failing or are missing, `plain.js` tells the same story over photographs, so run `npm run photos` before delivery.
- **Reduced motion.** No opening show, no smoothing, no sway. Everything is there at once.

`window.site` exists for the checks and for you: `site.view.still(u, { az: 40 })` draws any moment with any camera, `site.state`, `site.page()`.

## When the world changes completely
Use one `world.js` with groups that are switched on and off. Fetching 3D files does not work when a page is opened from a folder or inside some hosted frames, so shapes are made in code, or packed as a script (see blender.md). The same goes for textures: make them with a canvas (`wear()` and `contactShadow()` in `engine/light.js` show how) or import small ones so the build puts them inside the page.
