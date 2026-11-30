# Life AI Academy: design system

The public site (`public/*.html`, `public/css/styles.css`) and the learning area share one
stylesheet. This file is the source of truth for the visual system; change it here first.

## Brief

- **Subject:** Life AI Academy, practical and safe AI training for South Africans. Two sides:
  small-business owners (navy) and individuals (graphite).
- **Audience:** owners of 1 to 10 person businesses and everyday users, often on a phone and on
  paid mobile data. Not technical.
- **Job:** read a free lesson, join the free masterclass, enrol in a paid course.
- **Constraints:** no build step, plain HTML and CSS, Cloudflare Worker. Keep pages light:
  no JavaScript on marketing pages, one self-hosted font file (46 KB), images in WebP.
- **Stack decision:** stay in the existing static project. GSAP, Lenis and WebGL were rejected
  on purpose: the visitors pay for data, and the 0 KB-of-JS pages are part of the promise.
  Motion is CSS only (view transitions, sticky, transitions).

## Concepts considered

| Concept | Territory | Signature | Orig | Fit | Feas | Portability (lower is better) |
|---|---|---|---|---|---|---|
| **The folder you own**: the site is built from the Business Brain, five tabbed pages (00 to 04) you write once | The product's own material | The five Brain pages file into the folder one over another as you scroll, tabs left showing | 4 | 5 | 5 | 1 |
| The traffic light: red, amber, green as the wayfinding system | The method (the safety rule) | A light that changes as you scroll what is safe to paste | 3 | 4 | 4 | 2 |
| Kitchen table, night shift: the page moves from evening to morning as the admin gets done | Place and routine | Sky and lamp shift with scroll | 4 | 3 | 3 | 3 |

**Chosen: the folder you own.** Its anchor (the five named Brain pages) exists only in this
course, so it can't be moved to another brand, and it costs no JavaScript.

## Concept card

```
Idea:        Write your business down once, in pages you own; every course builds that folder.
Metaphor:    A manila office folder with tabbed index pages.
Signature:   "Filing the Brain" on the home page: five paper sheets, each with its own tab
             (00 to 04, offset like real index tabs), stick and stack over each other as you
             scroll, so the folder fills up. CSS position: sticky, no script.
Emotion:     Calm, organised, "I can do this on my kitchen table tonight".
Motion verb: Paper lifts and settles: things rise a few pixels and gain a shadow, then settle.
Screenshot:  The folder half full: three tabs showing above the sheet in front, Sipho's prices
             readable on it.
```

## Palette

| Role | Hex | Use |
|---|---|---|
| ink | `#1b2540` | Text, navy fields, primary outline (business). Graphite `#33373e` on the personal side |
| ground | `#f6f5f1` | Page ground (cool off-white, not cream) |
| paper | `#ffffff` | Sheets, cards, forms |
| manila | `#ead9a7` | Folder field behind the Brain sheets, cross-link panels |
| amber | `#f2a33a` | Accent: primary buttons, tabs, focus ring on dark. Text in amber uses `#8a5208` |
| curtain | `#121a2e` | Audience bar, footer |

The personal side swaps the ink family for graphite through `.theme-personal` (same tokens).

## Type

- **Display:** Schibsted Grotesk, variable 400 to 900, self-hosted (`/fonts/`). Headings,
  brand, buttons, tab labels, prices (tabular figures).
- **Body:** the device's own UI sans (no extra download), 17 px, 1.6 leading.
- **Scale:** h1 `clamp(2.6rem, 7vw, 5.2rem)`, tracking -0.045em, leading 0.98. h2
  `clamp(1.9rem, 4.2vw, 3.1rem)`, -0.035em. h3 1.3rem, -0.015em. Display weight 800.

## Grid, rhythm, shape

- Max width 1160 px, 16 px gutter on phones, 24 px from 700 px.
- Section rhythm varies: hero 96 px, statement sections 120 px, list sections 80 px.
- **Radius rule:** paper is nearly square (6 px); tabs round only their top corners (10 px);
  buttons 999 px (pills, like folder labels). Nothing else is rounded.

## Motion

- Ease `cubic-bezier(.16,1,.3,1)`, 180 to 260 ms for hovers, 320 ms for page transitions.
- **Primary buttons:** lift 2 px, shadow deepens, background lightens (paper lifting).
- **Ghost buttons:** ink floods the whole button.
- **Nav links:** underline draws in from the left; the current page keeps it.
- **Logo:** the LAIA tab inverts.
- **Inline links:** underline at rest, thickens on hover.
- **Page transitions:** cross-document view transitions. Header and audience bar stay put;
  `main` settles up 12 px and fades in.
- **At rest:** still, by decision. A teaching site for people on mobile data should not
  move while they read; the hovers and the filing signature carry the life.
- Reduced motion: no transitions, no lift; every state change stays visible as colour or
  underline.

## Sections (home)

```
HERO        [ huge 3-line h1 ............ ][ illustration on a manila tab ]
            [ lead, facts, buttons ]
PROBLEM     [ statement h2 across 9 cols ]
            [ point | point | point ]  (ruled columns)
BRAIN       manila field
            [ sticky intro (left) ][ five sheets stacking (right), tabs 00..04 ]
PATH        [ ledger rows: step · what you get · price ] big tabular prices
RULES       navy field, three rules as large icon rows
OWNERS      index list: name · business · place, one row each
FOR / NOT   two columns
EVERYDAY    a second folder (manila panel with tab) linking to the personal side
MASTERCLASS amber field, display line, one button
```

## Genericness test (what changed)

- A generic model would ship equal cards everywhere: the Brain is now a stack of sheets, the
  path a ledger with prices, the owners an index list.
- It would ship Inter: the display face is Schibsted Grotesk, used large and tight.
- It would end on a centred grey CTA: the masterclass now closes on a full amber field.
