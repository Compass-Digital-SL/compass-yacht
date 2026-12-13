# Keelwright (compass-yacht)

A Compass Digital portfolio concept: a landing page for a fictional sailing yacht charter on
Sri Lanka's south and east coasts. Keelwright is not a real business; nothing on the page can be
booked or paid.

Live: https://compass-yacht.vercel.app

## What it is

Static HTML, CSS and JS with no build step. A procedural three.js yacht comes apart into hull,
deck, cabin and rig as you scroll, then reassembles beside the charter form. Without WebGL or under
reduced motion it falls back to a line drawing and plain sections.

## Run locally

```bash
python3 -m http.server 4173 --bind 127.0.0.1
# open http://127.0.0.1:4173/
npm test
```

## Files

- `index.html`, `style.css`, `script.js`: the page (contacts live in `CONFIG` at the top of script.js)
- `DESIGN.md`: tokens and design rules
- `assets/vendor/`: GSAP, ScrollTrigger and a tree-shaken three.js bundle (see CREDITS.md)
- `tools/three-entry.js`: how the three.js bundle was built
- `PROJECT-HANDOVER.md`: what to replace before a real launch

Deployed on Vercel (team NUVIRA); every push to `main` deploys.
