# Project handover: Halyard House (compass-yacht)

Concept landing page for the Compass Digital showcase. Built 2026-12-13.

## Replace before a real launch

- Brand name "Halyard House" (English name, Harsha's call on 2026-12-13): `index.html` (title,
  meta, JSON-LD, header, footer), `script.js` (message text), `DESIGN.md`, `assets/og.jpg`.
- Contacts: `script.js` lines 6-11, the `CONFIG` object (`whatsapp`, `email`, `phone`, `address`).
  They hold Compass Digital's own details (Harsha, 2026-12-13: use Compass Digital details on all
  landing pages). Social links are left out until real ones exist.
- Sample data marked `data-sample` in `index.html`: the hull, deck and cabin spec lines (13 m sloop,
  up to eight guests, two double cabins) and the three charter formats in the form. Replace with the
  real boat's figures and the real offer.
- Season line ("south coast about November to April, east coast about May to September") is general
  monsoon guidance; confirm with the operator's own season.
- Logbook photos are Unsplash samples (see `CREDITS.md`). Swap them for photos of the real boat,
  crew and anchorages, keep the `data-full` and `data-credit` attributes, and update the credits.
- Logo: `assets/favicon.svg` is a placeholder sail mark.
- If a real model of the boat exists (glTF under 2 MB), it can replace the procedural yacht in
  `script.js` `buildYacht()`; keep the four part groups (hull, deck, cabin, rig) for the story.

## Notes

- Canonical and Open Graph URLs point to https://compass-yacht.vercel.app/.
- `npm test` checks structure, SEO tags, asset paths, empty CONFIG and the absence of invented
  contacts. CI runs it on Node 20 and 22.
