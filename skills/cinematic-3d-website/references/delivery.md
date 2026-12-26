# Delivery

## The finished website is `dist/`
Upload its contents to any host. Nothing runs on a server. The homepage also opens by double-click.

- **To show it:** if you can publish pages for the client, publish everything in `dist/`, keeping the folders (`assets/`, `img/`, `models/` if there is one). Private until they decide otherwise. Every new stage goes to the same address.
- **Their folder:** put the built site and the project in separate folders, without `node_modules`. If you write into a folder on their computer, never delete or overwrite what is not yours.
- **Hosting:** Vercel, Netlify, Cloudflare Pages: build command `npm run build`, folder `dist`. Set long caching for `img/` and `assets/`, and no caching for the `.html` files.

## The contact form
It sends `{ name, email, phone, subject, message }` as JSON to the address in `formService` in `src/content.json`, and expects `{ "success": true }` back. The company name is put at the top of the message. If a service wants other fields, change that one line in `src/engine/form.js`.

- Without a service, the form writes the message out and offers WhatsApp or email. Nothing is lost.
- If the client's old site has a form, look at what it calls and ask before using the same service.
- Never send a real test message yourself. Ask the client to send one from the finished site and tell you whether it arrived.
- Service addresses that are public by design are fine in the project. Keys and passwords are not: they belong with the host.
- The Privacy page must say what really happens to the details. Have the client confirm it.

## Search and sharing
Fill `title` and `description` in `content.json` and for each page in `pages.mjs`. If the site has its final address, add `og:image` with the full address of one of the photographs.

## GitHub, if they want it
Make the repository private. `.gitignore` already leaves out `node_modules`, `dist` and secrets. If you have no right to create repositories, ask the client to make an empty one and to give your GitHub connection access to it, then push. Say what was pushed and where.

## What to tell the client
Two or three sentences on what is finished, the link, and a short list of what only they can give: real texts not yet confirmed, licence numbers, addresses, the test message, the smoothness result from their phone. Then ask the Blender question from SKILL.md.
