---
brand: Keelwright (proposed name, fictional Compass Digital concept)
colors:
  ground: "#F6F6F3"        # drafting paper
  raised: "#FFFFFF"        # cards, inputs, footer
  hairline: "#DEDDD6"      # borders, rules
  grid: "rgba(20,33,61,0.05)"  # faint drafting grid on the ground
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

# Keelwright design notes

**Product.** A concept crewed sailing-yacht charter for day sails and short nights at anchor off
Sri Lanka's south and east coasts, for couples, families and small groups.

**Character.** Measured, sun-warm, precise.

**World.** The shipwright's lines plan: drafting paper, navy ink, brass instruments. Candidates
considered: a sunset deck (the obvious one, dropped), a marina pontoon, a sail loft, a chandlery,
a nautical chart, a ship's log, the lines plan. The lines plan won because it carries an exploded
technical story and passes the org difference test (first light, brass and Bodoni page).

**Moment.** The 3D yacht: it rises in on load, then comes apart into hull, deck, cabin and rig as
you scroll, and goes back together beside the charter form.

**Signature.** Draught marks: a thin brass ruler numbered 0 to 5 on the left edge that fills as the
story moves, like the depth marks painted on a hull. Used once, nowhere else.

**Scroll story.** 0 hero (whole boat, three-quarter bow view) → 1 hull (keel, brass boot stripe) →
2 deck (teak, brass wheel and winches) → 3 cabin (coach roof) → 4 rig (mast, sails; the monsoon
seasons) → 5 reassembled beside "Plan your charter".

**Main action.** Plan a charter (form writes a WhatsApp or email message; nothing is booked).

## Choices

- Hero: object-led (copy left, the 3D yacht large on the right).
- 3D: three.js r187, one procedural yacht (lofted hull, extruded keel, rudder and coach roof,
  cambered sail meshes), PBR materials lit by RoomEnvironment, one soft shadow on the ground.
- Scroll story: exploded object (pattern 3). Native scroll; cards are sticky, the scene is damped
  toward a scroll-mapped state. No scroll-jacking.
- Fallback: without WebGL, under reduced motion or on low-power phones, the page shows the
  line-drawing poster (`assets/img/scene-poster.svg`) and plain stacked chapters.

## Do

- Keep navy for text only; brass for rules, marks, focus and the 3D fittings.
- Keep chrome quiet: one brass button per view, everything else ink on paper.
- Sentence case everywhere; headings are statements that contain a noun.

## Don't

- No photos posing as the brand's boat or crew; no prices, ratings or reviews.
- No gradients, glows, glass blur, eyebrow labels or uppercase tracked labels.
- Don't reuse Bodoni Moda as a display face on another org page.
