# The Blender pass

Only after the site is built and the client said yes. The aim is better surfaces, not a new site: scroll, camera, words and layout stay.

## Where Blender can run
- **On your own machine without a screen:** `pip install bpy` gives Blender as a Python module (about 400 MB; the version must match your Python). Then `python blender/refine.py -- ...` works. This is the usual way in a cloud session.
- **On the client's computer:** `blender --background --python blender/refine.py -- ...`, or through a Blender connection if one is set up.

Graphics cards are not needed. Baking the demo at full size takes a few minutes on two processor cores.

## The short way: refine what the code made
```bash
npm run to-blender                                            # writes blender/object.glb
blender --background --python blender/refine.py -- --size 1024 --samples 32     # quick try
npm run from-blender                                          # writes public/models/object.js
# src/world.js: const REFINED = true
npm run look home
```
Then again without the options for the final quality (`--size 2048 --samples 96`), `npm run photos`, `npm run check`.

`refine.py` rounds hard edges, in proportion to each part, and bakes the shade that gathers in corners and joints. `engine/models.js` puts the results back by name, onto the same parts and materials, so everything still moves. If the file is missing the site falls back to the shapes made in code.

`world.object` is the group that travels to Blender. For more objects, repeat with other names in the three tools and call `dress(group, 'name')` for each.

Look at before and after side by side, close up: `site.view.still(u, { dist: 5 })`. Specks and ragged dark lines mean the quick settings were too rough: never judge below `--size 1024`. Black or dirty patches at full quality mean the parts sit inside each other, or a surface faces the wrong way. Baked shade belongs to the assembled object; if a scene takes it apart, check that joints do not look burnt, and lower `aoMapIntensity` if they do.

## The longer way: model it properly
For cloth, castings, machine faces, plants, food: open `blender/object.glb`, replace single meshes with better ones and **keep the mesh names and origins**, then run `refine.py`. Photographs of the real product from the client help more than anything.

- Keep each mesh to what the camera sees. The whole object under about 150k triangles.
- Colour, gloss and metal stay in the website's materials. Bake only shade, and at most one sheet of wear.
- Aim for under 2 MB for `public/models/`.

## Afterwards
Show the client the same three moments before and after. Run all checks again: a heavier object changes loading and speed, so ask for one more "Test smoothness" on their phone.
