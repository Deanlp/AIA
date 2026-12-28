# Life AI Academy: design system

The public site (`public/*.html`, `public/css/styles.css`) and the learning area share one
stylesheet. This file is the source of truth for the visual system; change it here first.
The December 2026 redesign ("Strike the hype") is the last block of `styles.css`.

## Brief

- **Subject:** Life AI Academy, free and practical AI courses for South African individuals.
- **Audience:** people who are new to AI or afraid of it, mostly on a phone and paid data.
  Not technical. Many have been put off by hype or worried by scams.
- **Job:** get a wary visitor to start "AI without the fear", then keep learning with a free
  account that saves progress.
- **Constraints:** no build step, plain HTML and CSS, Cloudflare Worker. No JavaScript on
  marketing pages, one self-hosted font file, images in WebP. Owner's palette: black, grey,
  navy and chocolate (bright and pastel palettes were rejected).
- **Stack decision:** stay in the existing static project. GSAP, Lenis and WebGL are rejected
  on purpose: visitors pay for data. Motion is CSS only (keyframes, scroll-driven
  animations where supported, view transitions).

## Concepts considered

| Concept | Territory | Signature | Orig | Fit | Feas | Portability (lower is better) |
|---|---|---|---|---|---|---|
| **Strike the hype**: hype claims get crossed out by a chocolate line, the plain answer settles in beside them | The course's own method (no hype, plain answers) | Hero: "AI is ~~magic~~. A tool." The struck word keeps cycling through hype claims | 4 | 5 | 5 | 2 |
| The queue ticket: lessons sized for a wait at the clinic or Home Affairs, "now serving 047" | Place and routine | A ticket counter that ticks as lessons finish | 4 | 3 | 4 | 2 |
| Green, amber, red: the safe-to-type traffic light as wayfinding | The safety rule | A light that changes per section | 3 | 4 | 4 | 3 |

**Chosen: strike the hype.** Its anchor is the academy's promise to show how AI works
"without the hype", and the yes-man lesson that AI says what you want to hear. The traffic
light needs green and amber, which break the owner's palette; the queue ticket fits the
lesson length but not the fear the site has to answer first.

## Concept card

```
Idea:        Cross out the hype about AI and say the plain thing instead.
Metaphor:    An editor's pen striking a claim out of a draft.
Signature:   Hero h1 "AI is ~~magic.~~ A tool." The struck word cycles every 3.2 s
             (magic, a genius, your friend, always right, coming for you), each one struck as
             it lands. "Hype or plain?" rows get struck as they scroll into view.
Emotion:     Calm relief: "someone is finally being straight with me".
Motion verb: Strike and settle: a line draws across left to right, plain words settle up.
Screenshot:  The hero with "always right." struck through in chocolate, "A tool." below.
```

## Palette

| Role | Hex | Use |
|---|---|---|
| ink | `#141518` | Text, headings, primary buttons, rules |
| ground | `#efefed` | Page ground (grey) |
| paper | `#ffffff` | Alternate sections, cards, forms |
| navy | `#1c2847` | Dark field (habits), links |
| chocolate | `#5b3a29` | The strike, accent text, button fill on hover, the free-account field |
| milk chocolate | `#d4ae92` | Chocolate on dark grounds (focus, strike, icons) |
| curtain | `#0e0f12` | Header and footer |

The old amber and manila tokens are kept as names for compatibility but now hold chocolate
and grey values.

## Type

- **Display:** Schibsted Grotesk, variable 400 to 900, self-hosted. h1
  `clamp(2.7rem, 8.4vw, 6.4rem)`, tracking -0.055em, leading 0.94, weight 850. h2
  `clamp(2rem, 5vw, 3.6rem)`, -0.045em.
- **Body:** the device's own UI sans, 17 px, 1.6 leading.

## Logo

The round Life WithAI Academy logo, in WithAI ink `#0B2230` and protea `#C42D61`. Those two
colours belong to the logo only; the rest of the site keeps the palette above.

| File in `public/img/` | Use |
|---|---|
| `logo.svg` | Header (48 px, beside the name) and footer (112 px). Has its own white disc, so it works on dark |
| `favicon.svg` | Browser tab: the centre of the logo only, because the lettering can't be read that small |
| `apple-touch-icon.png` | Home-screen icon on iPhones |
| `logo-512.png` | Search engines (structured data) and the link-preview pictures |

Don't recolour, stretch or redraw it.

## Grid, rhythm, shape

- Max width 1160 px, 16 px gutter on phones, 24 px from 700 px.
- Sections open with a split head (h2 left, lead right) from 900 px.
- **Radius rule:** 4 px on buttons and cards, 3 px on tags; round only the course row arrows.
- Lists of courses are index rows under a 3 px ink rule, never three equal cards.

## Motion

- Ease `cubic-bezier(.16,1,.3,1)` for settling, `cubic-bezier(.65,0,.35,1)` for the strike.
- **Primary buttons:** chocolate floods in from the left over ink, the arrow steps right.
- **Ghost buttons:** ink floods in from the left.
- **Course rows:** a pale chocolate wash floods the row from the left, the round arrow fills
  ink and steps left.
- **Logo:** stays still, no hover effect. The strike is kept for hype words only, because a line through our own name reads as cancelled.
- **Inline links:** underline at rest, turns chocolate on hover.
- **At rest:** the hero word keeps cycling (the idle state). Everything else stays still.
- **Reduced motion:** no cycling, no scroll strikes; every claim is shown already struck.

## Sections (home)

```
HERO        [ AI is ~~magic.~~ / A tool.  (huge, left) ][ photo on a grey sheet ]
            [ lead, facts, buttons ]
HYPE/PLAIN  [ split head ]  rows: struck claim | the plain answer
START HERE  numbered index rows 01..05 (it is an order)
LIFE        two-column index rows
FREE TOOLS  index rows
HABITS      navy field, three rules with icons
GO FURTHER  two-column index rows
PEOPLE      index list of the example people
ACCOUNT     chocolate field, huge "Free. Your progress, saved."
```

## Genericness test (what changed)

- A generic model would open on "Unlock the power of AI" over a gradient: this opens by
  crossing that kind of claim out.
- It would ship three equal course cards: courses are index rows with a wash on hover.
- It would use an AI-blue palette: this is black, grey, navy and chocolate, the owner's own.
