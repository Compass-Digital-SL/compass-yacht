---
brand: Halyard House (fictional Compass Digital concept; English name chosen 2026-12-13)
colors:
  sky: "#B9D5E6"           # backdrop before the 3D loads and without WebGL
  horizon: "#E4EEF3"
  sea: "#0A3A4F"
  sea-deep: "#052231"
  raised: "#FFFFFF"        # inputs, footer
  glass: "rgba(255,255,255,0.82)"  # frosted cards over sky and sea (backdrop blur 18px)
  hairline: "#DEDDD6"      # borders, rules
  text-primary: "#14213D"  # navy ink, text only
  text-secondary: "#3E4A63"
  text-muted: "#5E6779"
  accent: "#A8823A"        # brass: rules, marks, focus rings, 3D fittings
  accent-text: "#7A5C22"   # brass dark enough for links and small text
  accent-fill: "#876628"   # primary button ground, white text
  accent-tint: "#F1EADB"   # selected option
  error: "#9B3B2A"
typography:
  display: { family: "Bodoni Moda", weights: [400, 500], italic: 400 }
  body: { family: "Hanken Grotesk", weights: [400, 500] }
  scale:
    display: "clamp(2.5rem, 1.4rem + 3.6vw, 5.25rem) / 1.02 / -0.02em"
    h2: "clamp(1.875rem, 1.3rem + 1.6vw, 2.75rem) / 1.08 / -0.015em"
    lead: "1.1875rem / 1.6"
    body: "1.0625rem / 1.6"
    caption: "0.875rem / 1.5"
spacing: [4, 8, 12, 16, 24, 32, 48, 64, 96]
radius: { control: 9px, card: 14px, panel: 18px }
elevation: { card: "0 1px 2px rgba(20,33,61,.05), 0 12px 32px -12px rgba(20,33,61,.14)" }
motion: { fast: 160ms, mid: 320ms, easing: "cubic-bezier(0.16,1,0.3,1)", scrub: "linear, damped in JS" }
breakpoints: { phone: "<768px", tablet: "768-1023px", desktop: ">=1024px" }
---

# Halyard House design notes

**Product.** A concept crewed sailing-yacht charter for day sails and short nights at anchor off
Sri Lanka's south and east coasts, for couples, families and small groups.

**Character.** Measured, sun-warm, precise.

**World.** Open water on a clear late morning: a real-looking yacht on a moving, reflective sea
under a physically based sky. Harsha asked on 2026-12-13 for a real 3D look in place of a drawn
one, and for the boat to be more interactive; the earlier lines-plan (drafting paper) world was
dropped for that reason.

**Moment.** The yacht rides the swell, rises in on load, can be dragged to turn it, then comes
apart into hull, deck, cabin and rig as you scroll and goes back together beside the charter form.

**Signature.** Draught marks: a thin brass ruler numbered 0 to 5 on the left edge that fills as the
story moves, like the depth marks painted on a hull. Used once, nowhere else.

**Scroll story.** 0 hero (whole boat, three-quarter bow view, horizon in frame) → 1 hull (navy
topsides, white boot top, gold cove stripe) → 2 deck (laid teak, wheel, winches, pulpits) →
3 cabin (coach roof, dark glass, teak grab rails) → 4 rig (mast, spreaders, cross-cut sails; the
monsoon seasons) → 5 reassembled beside "Plan your charter", backlit by the sun.

**Main action.** Plan a charter (form writes a WhatsApp or email message; nothing is booked).

## Choices

- Hero: object-led (copy on a frosted panel left, the yacht large on the right of the sea).
- 3D: three.js r187. Sky and Water from three's examples (sun glitter, reflections of the boat),
  environment light generated from the same sky, one sun with soft shadows. Procedural yacht:
  lofted hull in clearcoated navy gelcoat, canvas-drawn laid teak with caulked seams, polished
  stainless and alloy, cross-cut sailcloth texture. Water normal map generated for this page.
- Interaction: drag (mouse or finger, horizontally) to turn the boat, with inertia; it eases back
  to the story's view when you move to another chapter. Four markers on the whole boat jump to
  each chapter. The camera never goes below the sea.
- Scroll story: exploded object (pattern 3). Native scroll; cards are sticky, the scene is damped
  toward a scroll-mapped state. No scroll-jacking. The hull stays in the water; deck, cabin and
  rig lift above it.
- Fallback: without WebGL the chapters stack over a still sky-and-sea gradient. Reduced motion
  keeps the 3D but stops the swell, the moving water and the intro.

## Do

- Keep navy for text and the hull; brass for rules, marks, focus and fittings.
- Keep chrome quiet: one brass button per view, frosted panels for every block of text.
- Sentence case everywhere; headings are statements that contain a noun.

## Don't

- No photos posing as the brand's boat or crew; no prices, ratings or reviews.
- No eyebrow labels or uppercase tracked labels.
- Don't reuse Bodoni Moda as a display face on another org page.
