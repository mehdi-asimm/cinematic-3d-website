# Scenes: objects, light, materials, transitions

## Build the object in code
Look up the real thing first: its dimensions, how it is put together, what it is made of. Wrong proportions are what people notice, even if they cannot say what is wrong. Work in one consistent unit and keep the object about 3 to 6 units tall.

- **Turned things** (bottles, lamps, wheels, cups): `LatheGeometry`. The outline must run upwards for the surface to face outward.
- **Boxes of any kind**: `RoundedBoxGeometry` from `three/examples/jsm/geometries/RoundedBoxGeometry.js`. A perfectly sharp edge catches no light and looks like a drawing.
- **Panels, letters, plates with holes**: `ExtrudeGeometry` with a small bevel.
- **Cables, pipes, springs, handles**: `TubeGeometry` along a `CatmullRomCurve3`.
- **Many of the same** (bolts, bricks, windows, leaves): `InstancedMesh`. Hundreds cost as much as one.
- **Print, labels, logos**: draw them on a canvas and use `CanvasTexture`. Fonts are already loaded when the world is built. Use the client's own logo file, never a redrawn one.

Details that make it believable: a gap where two parts meet, screws where screws would be, a slightly different roughness for each material, one sign of use. Group what can move, so it can open, turn or come apart later. `part()` in the demo shows a simple way.

## Materials
| | colour | metalness | roughness | |
| --- | --- | --- | --- | --- |
| Paint | brand | 0 | 0.35 to 0.5 | `MeshPhysicalMaterial`, clearcoat 0.4 to 0.6 |
| Steel, aluminium | #b8bcbf | 1 | 0.25 to 0.4 | needs something to mirror |
| Dark plastic, rubber | #1c1a19 | 0 | 0.55 to 0.85 | never pure black |
| Paper, plaster, cloth | #f4efe6 | 0 | 0.9 | tiny bump |
| Wood | brown, varied by canvas | 0 | 0.55 | long thin grain |
| Glass | white | 0 | 0.05 | transparent, opacity 0.15 to 0.3. Avoid `transmission`: it draws the scene twice and phones suffer |

Add `wear()` as `roughnessMap`. Uneven gloss is what separates a real surface from a computer one.

## Light
- **White studio.** `whiteRoom()` gives shiny things a dark band to mirror; without it metal disappears on white. One sun with a soft shadow, `ShadowMaterial` for the floor, `contactShadow()` under the object. No visible horizon.
- **Dark.** One warm source inside the scene, everything else almost off. `film.js` adds glow, vignette and grain. The object should be found by its edges, not lit from the front.
- **Colour.** `NeutralToneMapping` keeps the brand colour true. Film uses the same curve, which is why moving between both ways of drawing cannot be seen.
- **Shadows.** One shadow light at a time. 2048 on computers, 1024 on phones. Fit its camera tightly around the object.

## Change worlds without a jump
1. **Into the light.** Move towards a bright thing until the screen is white (`veil`), change everything, come out. (Demo: hero to made.)
2. **Dusk.** Fade daylight and background together, then switch on the scene's own lamps one by one, with `strike` for the flicker. (Demo: parts to night.) At `dusk` 1 the dark world's walls and ground are already there.
3. **Through something.** A door, a hatch, the side of a truck passing close to the camera covers the change.
4. **Hand it over.** The object is put on something that is already in the next scene. Object and camera keep the same speed on both sides of the change.
5. **Same shape, other place.** The object stays exactly where it is on the screen while the world behind it changes.

Whatever covers the change must cover the **whole** screen, on phones too. Look at every transition in steps of five: `npm run look home 1440 810 140,220,5`. If position, size, angle or light of the object differs between two neighbouring pictures more than the camera explains, that is the jump people will feel, even if they cannot name it.

## Words need ground
Plan the empty part of each picture before placing words: the object on one side, calm on the other. Bars, trees, crowds and bright pools of light under words are the usual trouble. Move the camera first, use the `haze` class second.

## Movement
Slow in, slow out for anything heavy. Let two things overlap instead of queueing: the camera starts to leave before the object has finished. A hanging or carried object swings a little, following its own speed. Water, smoke and flags move by themselves, but only while they are in the picture.

## Budgets
Aim for under 260 draw calls and 900k triangles in the heaviest moment, one shadow map, no `transmission`, no reflections drawn live, no more than about 100 shaders. `npm run check speed` measures them. To save: merge what never moves, `InstancedMesh`, hide groups that are out of the picture, fewer different materials. Shadows and glow cost the most on phones: make them smaller before you make the object simpler.
