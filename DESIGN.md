---
brand: Halyard House (fictional Compass Digital concept; English name chosen 2026-12-13)
colors:
  night: "#061722"         # page ground under the scene
  paper: "#F7F4EC"         # text over the scene
  mist: "rgba(247,244,236,0.78)"   # secondary text over the scene
  glass-dark: "rgba(6,23,34,0.66)" # plan panel (backdrop blur 20px)
  line: "rgba(247,244,236,0.22)"   # rules over the scene
  text-on-input: "#14213D"
  accent: "#C9A15A"        # brass: rules, chapter numbers, focus rings, 3D fittings
  accent-fill: "#876628"   # primary button ground, white text
typography:
  display: { family: "Bodoni Moda", weights: [400, 500], italic: 400 }
  body: { family: "Hanken Grotesk", weights: [400, 500] }
  scale:
    display: "clamp(2.75rem, 1.2rem + 5.2vw, 7rem) / 0.98 / -0.025em"
    h2: "clamp(2.125rem, 1.3rem + 2.6vw, 3.75rem) / 1.02 / -0.02em"
    lead: "1.1875rem / 1.6"
    body: "1.0625rem / 1.6"
    caption: "0.875rem / 1.5"
spacing: [4, 8, 12, 16, 24, 32, 48, 64, 96]
radius: { control: 9px, panel: 18px }
motion: { fast: 160ms, mid: 320ms, easing: "cubic-bezier(0.16,1,0.3,1)", scrub: "linear, damped in JS" }
breakpoints: { phone: "<768px", tablet: "768-1023px", desktop: ">=1024px" }
---

# Halyard House design notes

**Product.** A concept crewed sailing-yacht charter for day sails and short nights at anchor off
Sri Lanka's south and east coasts, for couples, families and small groups.

**Character.** Measured, sun-warm, precise.

**World.** One day at sea on a real-looking yacht, sunrise to dusk, all in one full-screen 3D
scene. Harsha asked on 2026-12-13 for a real 3D look in place of a drawn one, then said the
page still read as a normal site: it must be an immersive 3D story from top to bottom. So there
is no site header, no cards and no footer block; the page is the sea.

**Moment.** The camera flies: from a low sunrise view out at sea, skimming the water up to the
hull, climbing over the rail to stand in the cockpit at midday, rising past the mast to look
down from the masthead in the afternoon, then down to dusk at anchor, where the sails come down,
the cabin lamps and the anchor light come on and the first stars appear.

**Signature.** The time of day: the sky, sun, sea colour and light change with every chapter.

**Scroll story.** 0 sunrise (hero, the boat small on a glittering sea) → 1 morning, under way
(the hull, wake and bow foam) → 2 midday, on deck (standing at the wheel looking forward) →
3 afternoon, up the mast (the monsoon seasons) → 4 dusk, at anchor (the cabin) → 5 blue hour,
"Request a charter booking" on dark glass. Between the cabin and the booking, a logbook: six real
photos of a charter day (credited Unsplash samples) that the scroll flies you through in CSS 3D,
one rushing past as the next arrives; tap one to open it full size.

**Main action.** Request a charter booking (the form writes a WhatsApp or email message to Compass
Digital; nothing is paid).

## Choices

- Hero: full-bleed scene, huge type set low on the left over a soft dark scrim.
- 3D: three.js r187. Sky and Water from three's examples; one environment light per chapter
  made from that chapter's own sky; one sun with soft shadows that follows the time of day.
  Procedural yacht: lofted hull in clearcoated navy gelcoat, canvas-drawn laid teak, polished
  stainless and alloy, cross-cut sailcloth. Foam strips for the wake and the bow wave, stars on a
  far dome, warm emissive windows, a cockpit lamp and a masthead anchor light.
- Interaction: drag to look around (outside views circle the boat, on-board views turn your
  head), a little pointer parallax, and a chapter rail on the right to jump through the day.
- Scroll story: camera flight (pattern 2) along one path through all keys, with via points so it
  climbs over the rail and never passes through the rigging (checked in tools). Native scroll;
  each chapter is a tall stretch whose words stay sticky while the camera flies.
- Fallback: without WebGL the same day plays as six skies (dawn, morning, midday, afternoon,
  dusk, night) that cross-fade behind the words. Reduced motion cuts between chapters instead of
  flying and stops the swell and the moving water.

## Do

- Keep the sea full-screen on every chapter; words float on soft dark scrims, never in cards.
- Paper-white text over the scene; brass for chapter numbers, rules, focus and fittings.
- Keep chrome quiet: the name, one brass action, the chapter rail.
- Sentence case everywhere; headings are statements that contain a noun.

## Don't

- No photos posing as the brand's boat or crew (the logbook photos are labelled samples); no prices, ratings or reviews.
- No eyebrow labels or uppercase tracked labels.
- Don't reuse Bodoni Moda as a display face on another org page.
