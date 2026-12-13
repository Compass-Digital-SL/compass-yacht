# Credits

## Libraries (copied from the official npm packages, no CDN)

| Library | Version | Licence | Files |
|---|---|---|---|
| GSAP | 3.15.1 | GreenSock standard licence (free) | assets/vendor/gsap.min.js, ScrollTrigger.min.js |
| three.js | 0.187.0 | MIT | assets/vendor/three.custom.min.js (tree-shaken with esbuild from `tools/three-entry.js`, licence comments kept at the end of the file) |

## Fonts (self-hosted WOFF2 from Fontsource, SIL Open Font License 1.1)

- Bodoni Moda 5.3.1 (400, 500, 400 italic)
- Hanken Grotesk 5.3.1 (400, 500)

## Icons

Lucide (lucide-static 1.91.0, ISC licence): arrow-right, arrow-down, wind, message-circle, mail,
move-horizontal, inlined as SVG.

## 3D

- Sky and Water shaders from three.js examples (`examples/jsm/objects/Sky.js`, `Water.js`, MIT),
  bundled into the three.js file above.

## Images

- `assets/img/water-normals.jpg`: water normal map generated for this concept (summed sine waves).
- `assets/og.jpg`, `assets/favicon.svg`: made for this concept, no third-party imagery.
- Teak and sailcloth textures are drawn in the browser at load time.
- Logbook photos: free stock from Unsplash under the Unsplash License (free to use, no
  permission needed). Each licence was checked on the photo's own page on 2026-12-13. They are
  samples of a charter day, not Halyard House's boat, crew or trips, and the page says so. Each
  photo is credited on the card that shows it.

| File | Photographer | Source | Licence | Checked | Used for |
|---|---|---|---|---|---|
| assets/photos/deck-sail.webp | Andrea Zignin | https://unsplash.com/photos/ZdMgEFcIdSw | Unsplash License | 2026-12-13 | Logbook 01, morning |
| assets/photos/swim-stop.webp (+ -640) | Margo Evardson | https://unsplash.com/photos/HAj6WQ0-ujU | Unsplash License | 2026-12-13 | Logbook 02, swim stop |
| assets/photos/lunch-on-deck.webp (+ -640) | Quan Nguyen | https://unsplash.com/photos/SzYmiYn9NBk | Unsplash License | 2026-12-13 | Logbook 03, lunch on deck |
| assets/photos/quiet-bay.webp (+ -640) | Jagdeep Singh | https://unsplash.com/photos/JMTNldvwjkI | Unsplash License | 2026-12-13 | Logbook 04, a quiet bay |
| assets/photos/sunset-sail.webp (+ -640) | Markos Mant | https://unsplash.com/photos/0nKRq0IknHw | Unsplash License | 2026-12-13 | Logbook 05, sunset run |
| assets/photos/at-anchor.webp | Florian van Schreven | https://unsplash.com/photos/ZFMJ5xECg2I | Unsplash License | 2026-12-13 | Logbook 06, at anchor |

The files are cropped and re-encoded as WebP; nothing else is changed.

## Method

Built with the compass-landing-page skill, which condenses guidance from voltagent/awesome-design-md,
pbakaus/impeccable, leonxlnx/taste-skill, heydamir/unslop (CC BY 4.0, Damir Sokolovsky),
vercel-labs/web-interface-guidelines, greensock/gsap, microsoft/playwright-cli and
AgricIDaniel/claude-seo.
