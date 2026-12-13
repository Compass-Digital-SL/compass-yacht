# Halyard House (compass-yacht)

A Compass Digital portfolio concept: a landing page for a fictional sailing yacht charter on
Sri Lanka's south and east coasts. Halyard House is not a real business; nothing on the page can be
booked or paid.

Live: https://compass-yacht.vercel.app

## What it is

Static HTML, CSS and JS with no build step. A realistic three.js yacht rides a moving, reflective
sea under a physically based sky. Drag to turn it; scroll and it comes apart into hull, deck, cabin
and rig, then reassembles beside the charter form. Without WebGL the chapters stack over a still
sky-and-sea backdrop.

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
