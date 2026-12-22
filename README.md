# Breathe Strong website

Static site with no build step. Served by GitHub Pages at `breathestrong.com.au` (the `CNAME` file), with DNS and email forwarding on Cloudflare, the same arrangement as lotwarden.com.au. Setup steps: `docs/domain-and-email.md`. All paths are relative.

- `index.html`: homepage
- `privacy.html`: draft Privacy Policy (see `LAUNCH-CHECKLIST.md` for what is still to be confirmed)
- `about.html`: privacy summary, medical disclaimer, tester limitations, contact, about
- `program.html`: redirect to the homepage (old address)
- `site.css`: shared styles
- `docs/membership-architecture.md`: proposed payment and access set-up (not built)
- `img/`: app screenshots and exercise illustrations taken from the tester app

All links and asset paths are relative. Open items are tracked in `LAUNCH-CHECKLIST.md` and as `TODO (owner)` comments in the pages.

## Redesign branch (website-redesign-v2)

This branch holds the redesigned site: `index.html`, `science.html`, `story.html`, with `about.html` and
`privacy.html` carried over in the new page frame. Styles are in `style.css`, behaviour in `app.js`, fonts
(Inter, SIL Open Font License, see `fonts/OFL.txt`) in `fonts/`. The pages are edited directly as HTML.
Nothing on this branch is live until it is merged into `main`.
