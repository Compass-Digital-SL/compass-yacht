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
- No stock photographs are used. Nothing on the page shows a real boat, crew or premises.

## Method

Built with the compass-landing-page skill, which condenses guidance from voltagent/awesome-design-md,
pbakaus/impeccable, leonxlnx/taste-skill, heydamir/unslop (CC BY 4.0, Damir Sokolovsky),
vercel-labs/web-interface-guidelines, greensock/gsap, microsoft/playwright-cli and
AgricIDaniel/claude-seo.
