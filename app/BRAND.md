# Life withAI Academy: brand

**Name:** Life withAI Academy (Dean renamed the app on 28 Dec 2026; formerly Lesson a Day, before that SMME AI Academy and BetterGetter). Write *withAI* as one word with a capital A and I, as in the withAI brand. The logo sets the name in capitals. Short name on a phone's home screen: "Life withAI".

**Tagline:** Lesson a day keeps the brain fog away.

**Promise:** one short, useful lesson every day: about 2 minutes, on your phone, on little data. Small wins add up.

## Logo

The round **Life WithAI Academy** logo (Dean's choice, 28 Dec 2026; it replaced the day-page logo): a protea ring around an ink dot, with the name on an ink band. It ties the app to WithAI, whose mark is also a ring and a centre.

| File | Use |
|---|---|
| `public/brand/lifewithai-logo.svg` | The logo, on any ground: it has its own white disc. Used on Welcome, Learn and shared badge pictures |
| `public/icons/icon.svg`, `icon-*.png` | App and browser-tab icons: only the ring and dot, because the letters can't be read that small |

Rules:
- Keep clear space around the logo of at least a tenth of its width.
- The logo is never smaller than 110 px wide on its own. Below that, put the name beside it, or use the ring and dot.
- Don't recolour, stretch, outline, add shadows to, or redraw it.
- Its colours, ink `#0B2230` and protea `#C42D61`, belong to the logo and icons only.

## Colour

| Role | Name | Hex | Use |
|---|---|---|---|
| Ground | Night | `#211a1d` | App home, share images, dark posters |
| Ground | Paper | `#fbf8f3` | Lesson cards, documents, light pages |
| Brand | Navy | `#16204d` | Badge symbols and medals, the name on light grounds |
| Accent | Apricot | `#fbb162` | Badge medals, one highlight per screen |
| Text | Cream | `#f3ede6` | Text on Night |
| Text | Ink | `#1d1b1a` | Text on Paper |
| Muted | Stone | `#b9aca3` on Night, `#5b5652` on Paper | Taglines, captions |

Apricot is never text on Paper or white (too faint to read); use navy there. The course colours (olive, burgundy, terracotta, sky and the rest) stay in their course rooms and on covers; they're not brand colours. All of these are in `src/styles/tokens.css`.

## Type

- **Newsreader** (serif) for the name, headings and big numbers. SemiBold (600) upright; the brand's italic is used for one word at most.
- **Instrument Sans** for body text, buttons and the tagline. Regular and Medium.
- Both are self-hosted in `public/fonts/`; nothing loads from Google.

## Voice

Plain South African English, short sentences, warm and calm. Talk about clear heads, small wins and saved time, never hype ("mind-blowing", "revolutionary"). The tagline is the only rhyme; don't add more.

## Before launch

- **Name check.** Search CIPC trade marks (classes 9 and 41) for Life withAI Academy before printing, and choose a domain. (The earlier name, Lesson a Day, clashed with an iPhone app called *LessonADay*.)
- **Still named BetterGetter behind the scenes:** the D1 database `bettergetter-buddies` (renaming it means a new database). The Worker is still `smme-ai-academy`, which sets the web address.
