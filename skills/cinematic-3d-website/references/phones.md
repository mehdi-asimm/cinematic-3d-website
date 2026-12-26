# Phones: rules, and why each exists

Every rule here was once a fault on a finished website.

## Heights
- `svh` is the height that is surely visible, `lvh` the whole glass once the address bar has gone. Pins, menus and anything with words use `svh`. The canvas and section lengths use `lvh`. **Never plain `vh`:** it jumps when the bar comes and goes.
- The camera is composed for the visible height (`V` in `world.js`) and the picture continues below it. Composed for the whole glass, the bottom of the scene hides behind the address bar.
- Emulated phones have no address bar. `checks/lib.mjs` therefore serves pages with `svh` and `lvh` written out as they are on a real phone. Test through it, not through plain emulation.

## Three layouts, not one
| Screen | Query | Composition |
| --- | --- | --- |
| Upright | `(max-width: 760px) and (max-aspect-ratio: 3/2), (max-aspect-ratio: 4/5)` | Words above, object below (`py` in `story.js`); on the opening the other way round |
| Sideways | `(max-height: 540px) and (min-aspect-ratio: 3/2)` | Words left, object right, everything smaller |
| Too short for a form | under 600 px upright, or sideways | Buttons instead of the form |

Both small layouts place the words of every scene, new ones included. On very short upright phones the object also steps back a little and secondary buttons leave (`tight` in `world.js`).

Use the shorter side to judge size, not only the width: 320x454 (small iPhone, bar showing) and 640x280 (small Android, sideways) are the hard ones. Type is sized by width **and** height: `clamp(34px, min(10vw, 7svh), 88px)`.

## Touch
- Leave finger scrolling to the phone. Lenis only smooths the wheel. The 3D follows the finger with a very short glide, which hides the uneven steps of touch scrolling.
- Nothing depends on hovering. Hover styles sit in `@media (hover: hover)`.
- 44 px or more for buttons, 16 px or more in inputs, or iPhones zoom in and stay there.
- The menu scrolls by itself (`overscroll-behavior: contain`, `align-content: safe end`) and the page behind does not move. Plain `end` makes the first links unreachable on short screens.
- `env(safe-area-inset-*)` keeps things away from the notch.

## Things people do
- **Turn the phone.** The story gets a different length; `scroll.js` stays at the same moment.
- **Type.** The keyboard covers half the screen, and some browsers shorten the page. The form keeps its place and the field moves up.
- **Leave and come back.** Phones throw away pages and graphics memory. The page returns to the same spot.
- **Scroll while it loads.** The page holds still without fighting the finger, and hurries the opening.
- **Battery saver.** 30 pictures a second is the phone's choice, not a fault.
- **Reduced motion.** The opening must be complete and lit without its show.

## Wide things
`main { overflow-x: clip }`. One shade or gradient reaching past the edge makes the whole page wider on a phone and pushes the menu button out of sight. `clip`, not `hidden`: `hidden` breaks sticky scenes.

## On a real phone
No emulator draws like a phone. Send the client the link and ask for two things: scroll through once, then menu, "Test smoothness", and send the copied result with the phone's name. "Smooth" is 57 pictures a second or more with under 1% late. If it is not, lower shadows and glow first (`small` in `world.js`), then pixels, then the scene.
