# Cinematic 3D website

A free skill for Claude that builds a scroll-driven 3D website for a real business. One object from that business travels through a story while you scroll, and the last scene is the contact form.

It is the method from the video "So I asked Claude Opus 5.6 to build me a 3D website".

## Install

```bash
npx skills add mehdi-asimm/cinematic-3d-website
```

Or download this repository, zip the folder `skills/cinematic-3d-website`, and add the zip as a skill in Claude.

You need a Claude that can write and run code. Node.js is needed for the website project itself.

## Use it

Say what the business does. The skill asks for the rest.

```
Build a 3D scroll website for my bakery.
Follow one object: a loaf of bread.
Its journey: mixed, kneaded, baked, sliced, delivered.
I love the feel of this website: (add a link or a screen recording)
Our color is warm red.
Show me two scenes first.
```

## What is inside

| Part | What it does |
| --- | --- |
| `SKILL.md` | The seven steps, and where Claude stops to show you its work |
| `assets/starter` | A complete working 3D website to start from: engine, inner pages, contact form |
| `assets/starter/checks` | Automatic checks for links, touch, speed and layout on 21 screen sizes |
| `references` | Guides for design, 3D scenes, phones, checks, delivery and Blender |

Blender is optional. The website works without it.

## Good to know

- This is not one click. Expect to look at drafts and give feedback, scene by scene.
- Claude cannot feel how smooth a page is on your phone. Open "Test smoothness" in the menu and try it yourself.
- Use your own objects, words and pictures. Do not copy another website's models or text.

## License

MIT. Use it for your own business or for clients.

Not connected to Anthropic.
