# Practical AI: brand

**Name:** Practical AI (formerly SMME AI Academy, BetterGetter, then Lesson a Day). Two words, capital P, capital A and I. In web addresses and file names only: `practicalai`.

**Tagline:** Learn AI by using it.

**Promise:** short lessons you put to work straight away: about 2 minutes, on your phone, on little data. Every lesson ends with something to try.

## Logo

The mark is a **speech bubble with a tick**: the bubble is what you ask AI, the tick is the job done.

| File | Use |
|---|---|
| `public/brand/practicalai-logo.svg` | Main logo, on dark grounds (the app's home, share images) |
| `public/brand/practicalai-logo-light.svg` | On white or paper (documents, emails, light web pages) |
| `public/brand/practicalai-logo-tagline.svg`, `-tagline-light.svg` | Logo with the tagline beneath, for posters, WhatsApp Status, flyers |
| `public/brand/practicalai-mark.svg` | The bubble on its own, on dark grounds. On light grounds use `public/icons/icon.svg` instead |
| `public/icons/icon.svg`, `icon-*.png` | App and browser-tab icons: the bubble on a navy tile |

Rules:
- Keep clear space around the logo of at least a quarter of the mark's height.
- The wordmark is never smaller than 120 px wide on screen or 30 mm in print. Below that, use the mark alone.
- Don't recolour, stretch, add shadows to, or retype the logo. The letters are outlines of Newsreader SemiBold with an italic *AI*; use the files.
- On a dark ground the *AI* is apricot; on a light ground the whole name is navy and the bubble gets a navy edge (already in the light files).
- `src/lib/share.ts` draws the same mark on shared badges. Change both together.

## Colour

| Role | Name | Hex | Use |
|---|---|---|---|
| Ground | Night | `#211a1d` | App home, share images, dark posters |
| Ground | Paper | `#fbf8f3` | Lesson cards, documents, light pages |
| Brand | Navy | `#16204d` | The tick, icons, the name on light grounds |
| Accent | Apricot | `#fbb162` | The speech bubble, the italic *AI* on dark grounds, one highlight per screen |
| Text | Cream | `#f3ede6` | Text on Night |
| Text | Ink | `#1d1b1a` | Text on Paper |
| Muted | Stone | `#b9aca3` on Night, `#5b5652` on Paper | Taglines, captions |

Apricot is never text on Paper or white (too faint to read); use navy there. The course colours (olive, burgundy, terracotta, sky and the rest) stay in their course rooms and on covers; they're not brand colours. All of these are in `src/styles/tokens.css`.

## Type

- **Newsreader** (serif) for the name, headings and big numbers. SemiBold (600) upright; the brand's italic is used for one word at most.
- **Instrument Sans** for body text, buttons and the tagline. Regular and Medium.
- Both are self-hosted in `public/fonts/`; nothing loads from Google.

## Voice

Plain South African English, short sentences, warm and calm. Talk about jobs done, small wins and saved time, never hype ("mind-blowing", "revolutionary").

## Before launch

- **Name clash: settle this first.** `practicalai.co.za` was live on 27 December 2026 as "Practical AI", offering AI services to South African small businesses. If the academy doesn't own it, get advice on trade marks and passing off, and search CIPC (classes 9, 41 and 42), before going live or printing.
- **Web address.** The Worker is still `smme-ai-academy`, which sets the address. Guest progress is stored per address, so moving to a new one leaves it behind.
- **Still named BetterGetter behind the scenes:** the D1 database `bettergetter-buddies` (renaming it means a new database).
