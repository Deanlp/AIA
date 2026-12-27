# Lesson a Day: brand

**Name:** Lesson a Day (formerly SMME AI Academy, then BetterGetter). Always three words with a capital L and D and a small *a*. Not "LessonADay", "Lesson-a-Day" or "LAD".

**Tagline:** Lesson a day keeps the brain fog away.

**Promise:** one short, useful lesson every day: about 2 minutes, on your phone, on little data. Small wins add up.

## Logo

The mark is a **day page**: a page from a tear-off calendar with an apricot sun rising out of two lines of fog. The page is the daily habit, the sun is the clear head you get from it, and the fog lines fade as it rises.

| File | Use |
|---|---|
| `public/brand/lessonaday-logo.svg` | Main logo, on dark grounds (the app's home, share images) |
| `public/brand/lessonaday-logo-light.svg` | On white or paper (documents, emails, light web pages) |
| `public/brand/lessonaday-logo-tagline.svg`, `-tagline-light.svg` | Logo with the tagline beneath, for posters, WhatsApp Status, flyers |
| `public/brand/lessonaday-mark.svg` | The day page on its own, on dark grounds (stickers, WhatsApp avatar on a dark circle). On light grounds use `public/icons/icon.svg` instead |
| `public/icons/icon.svg`, `icon-*.png` | App and browser-tab icons: the day page on a navy tile |

Rules:
- Keep clear space around the logo of at least the height of the calendar rings (about a quarter of the mark's height).
- The wordmark is never smaller than 120 px wide on screen or 30 mm in print. Below that, use the mark alone.
- Don't recolour, stretch, outline, add shadows to, or retype the logo. The letters are outlines of Newsreader SemiBold with an italic *a*; recreate it from the files, not by typing.
- On a dark ground the *a* is apricot; on a light ground the whole name is navy.
- The page always has its navy header and apricot rings. On a light ground it gets a thin navy edge (already in the light files).

## Colour

| Role | Name | Hex | Use |
|---|---|---|---|
| Ground | Night | `#211a1d` | App home, share images, dark posters |
| Ground | Paper | `#fbf8f3` | Lesson cards, documents, light pages |
| Brand | Navy | `#16204d` | Calendar header, icons, the name on light grounds |
| Accent | Apricot | `#fbb162` | The sun, the rings, the italic *a*, one highlight per screen |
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

- **Name clash.** An iPhone app called *LessonADay* (a daily wisdom app with streaks) is already on the App Store, and lessonaday.com is owned by someone else. Search CIPC trade marks (classes 9 and 41) before printing, and register `lessonaday.co.za`, which was unregistered on 17 Dec 2026.
- **Still named BetterGetter behind the scenes:** the D1 database `bettergetter-buddies` (renaming it means a new database). The Worker is still `smme-ai-academy`, which sets the web address.
