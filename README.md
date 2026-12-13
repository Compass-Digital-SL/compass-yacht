# Halyard House (compass-yacht)

A Compass Digital portfolio concept: a landing page for a fictional sailing yacht charter on
Sri Lanka's south and east coasts. Halyard House is not a real business; the booking request goes to
Compass Digital on WhatsApp or by email and nothing is paid. The logbook photos are credited Unsplash samples.

Live: https://compass-yacht.vercel.app

## What it is

Static HTML, CSS and JS with no build step. One day aboard a realistic three.js yacht, told as a
full-screen 3D scroll story: sunrise at sea, the hull under way, standing on deck, the view from the
masthead, then dusk at anchor with the lamps on. Drag to look around. Without WebGL the same day
plays as six cross-fading skies behind the words.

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
