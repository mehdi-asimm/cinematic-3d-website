# Checks: how to test, and how to read the results

```bash
npm run look home                      # the whole story on one sheet, computer
npm run look home 390 664              # on a phone. Also 844 340 (sideways) and 320 454 (small)
npm run look home 1440 810 140,220,5   # one stretch, closely: for transitions
npm run look pages                     # every inner page
npm run look contact 390 664           # one page
npm run check                          # everything, a few minutes
npm run check fit 390                  # one check, on screens whose name or width matches
npm run check touch turn,type          # single situations: menu, early, turn, type, back, lost, calm, no3d
```
Pictures land in `checks/out/`. **Open them and look.** Most of the work of making this good is looking.

| Check | Finds |
| --- | --- |
| `links` | Broken links, missing pictures, words not written yet, a form that loses a message. The mail service is played by the script: nothing real is ever sent |
| `fit` | On 17 phones and tablets and 4 computers: words cut off, covering each other or under the header, small targets, pages wider than the screen |
| `read` | On 6 screens, words that are hard to read against the 3D picture behind them, measured on the picture itself. `checks/out/hard-to-read.jpg` shows where |
| `touch` | Menu, swiping during the opening, turning, typing, Back, lost graphics, reduced motion, no 3D |
| `speed` | The opening on film, shaders compiled too late, the heaviest moment, inner pages on a processor four times slower |

If a check reports something that is fine to the eye, look twice before changing the check.

## Without a graphics chip
Cloud machines usually have none. Pictures are right, frame rates mean nothing, and everything 3D is slow. So: judge looks and layout here, judge smoothness only from the client's own "Test smoothness" result, and count draw calls, triangles and late shaders instead. Each `look` of the whole story takes about 15 seconds to a minute.

## Mistakes that cost hours
- **Judging a transition from two pictures.** Take every fifth step.
- **`page.evaluate` that returns a GSAP timeline** hangs forever. Put the call in braces so nothing is returned.
- **Playwright's own scroll gestures** do not scroll these pages. `drag()` in `checks/lib.mjs` sends real touches.
- **Reading the canvas** works only right after drawing, in the same step. Use `site.view.still(u)` and read at once.
- **GSAP's `fromTo` inside a scrubbed timeline** puts elements back to a remembered state when time runs backwards, and words vanish. That is why `words.js` places words itself.
- **GSAP cancels the CSS `translate` property** on whatever it moves. Position with layout, not `translate`.
- **A CSS rule for phones that loses** to a longer selector further up. When a phone layout ignores you, check the specificity first.
- **Colours caught in the middle of a transition** are judged wrongly. Switch transitions off before measuring.
- **Old pictures** on inner pages after changing the object: run `npm run photos` again.
- **Building checks into one long command.** Run them one at a time, so a slow one does not hide the rest.

## Before you say it is done
`npm run check` is clean. You have looked at the whole story at 1440x810, 390x664 and 844x340, every page at 1440x810 and 390x664, and every transition in small steps. The build reports no words left to write, or you have told the client exactly which ones.
