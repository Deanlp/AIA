#!/usr/bin/env python3
"""Make the link-preview pictures for shared courses (1200 x 630 PNG).

When a learner shares a finished course, WhatsApp, Facebook, LinkedIn and X
show a picture with the link. This script draws one per course into
public/img/share/<course>.png, plus public/img/share/default.png for any
course that doesn't have its own yet. See src/share.js.

Run from the repo root after adding or renaming a course:

    python3 tools/make-share-images.py

Needs Pillow (python3 -m pip install pillow). Course titles are read from the
`slug:` and `title:` lines in src/content.js, src/smme-courses.js and
src/new-courses.js. Reference courses (the Toolbox, Free Tools) can't be
finished, so they get no picture.
"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "img" / "share"
FONT = ROOT / "public" / "fonts" / "display-400_900-normal.woff2"
SOURCES = ["src/content.js", "src/smme-courses.js", "src/new-courses.js"]
# Shown at the bottom of every picture. Change it when the custom domain is set
# up (keep in step with SITE_URL in tools/site-chrome.py), then re-run.
HOST = "aia.dean-lepere.workers.dev"

INK = "#141518"
GROUND = "#efefed"
CHOC = "#5b3a29"
CHOC_HI = "#d4ae92"
CURTAIN = "#0e0f12"
MUTED = "#53575e"
W, H, M = 1200, 630, 72


def display(size, weight):
    f = ImageFont.truetype(str(FONT), size)
    try:
        f.set_variation_by_axes([weight])
    except OSError:
        pass
    return f


def courses():
    """[(slug, title)] for every course that can be finished."""
    found = []
    for rel in SOURCES:
        path = ROOT / rel
        if not path.exists():
            continue
        text = path.read_text(encoding="utf-8")
        # Each course object starts at a `slug: "..."` line; read its title and
        # whether it's a reference course before the next slug.
        starts = list(re.finditer(r'^\s*slug:\s*"([^"]+)"', text, re.M))
        for i, m in enumerate(starts):
            end = starts[i + 1].start() if i + 1 < len(starts) else len(text)
            block = text[m.end():end]
            t = re.search(r'^\s*title:\s*"((?:[^"\\]|\\.)*)"', block, re.M)
            if not t:
                continue
            if re.search(r"^\s*(reference|hidden):\s*true", block, re.M):
                continue
            found.append((m.group(1), t.group(1).replace('\\"', '"')))
    return found


def wrap(draw, text, font, width):
    words, lines, line = text.split(), [], ""
    for w in words:
        test = f"{line} {w}".strip()
        if draw.textlength(test, font=font) <= width or not line:
            line = test
        else:
            lines.append(line)
            line = w
    if line:
        lines.append(line)
    return lines


def draw_card(title, eyebrow, path):
    im = Image.new("RGB", (W, H), GROUND)
    d = ImageDraw.Draw(im)

    # Header: plain LwAI mark (no strike), name, "Free courses"
    hh = 104
    d.rectangle([0, 0, W, hh], fill=CURTAIN)
    mk = display(30, 900)
    tw = d.textlength("LwAI", font=mk)
    d.rounded_rectangle([M, hh / 2 - 25, M + tw + 30, hh / 2 + 25], radius=4, fill=CHOC_HI)
    d.text((M + 15, hh / 2), "LwAI", font=mk, fill=CURTAIN, anchor="lm")
    d.text((M + tw + 50, hh / 2), "Life withAI Academy", font=display(36, 800), fill="#ffffff", anchor="lm")
    d.text((W - M, hh / 2), "Free AI courses", font=display(28, 650), fill=CHOC_HI, anchor="rm")

    # Footer: chocolate field
    fh = 92
    d.rectangle([0, H - fh, W, H], fill=CHOC)
    d.text((M, H - fh / 2), "Free, plain-language AI for South Africans", font=display(30, 700), fill="#ffffff", anchor="lm")
    d.text((W - M, H - fh / 2), HOST, font=display(26, 600), fill=CHOC_HI, anchor="rm")

    # Eyebrow and title, fitted to the space between header and footer
    top, bottom = hh + 52, H - fh - 44
    eb = display(30, 800)
    d.text((M, top), eyebrow.upper(), font=eb, fill=CHOC, anchor="lt")
    ebw = d.textlength(eyebrow.upper(), font=eb)
    # a tick drawn as two strokes, so it doesn't depend on the font
    tx, ty = M + ebw + 18, top - 3
    d.line([(tx, ty + 12), (tx + 9, ty + 21), (tx + 26, ty + 1)], fill=CHOC, width=5, joint="curve")
    d.rectangle([M, top + 48, M + 96, top + 52], fill=INK)

    area_top = top + 78
    for size in (92, 84, 76, 68, 62, 56):
        f = display(size, 850)
        lines = wrap(d, title, f, W - 2 * M)
        lh = int(size * 1.02)
        if len(lines) <= 3 and area_top + lh * len(lines) <= bottom:
            break
    y = area_top + max(0, (bottom - area_top - lh * len(lines)) // 3)
    for line in lines:
        d.text((M - 3, y), line, font=f, fill=INK)
        y += lh

    im = im.quantize(colors=64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    im.save(path, optimize=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    made = []
    draw_card("A free AI course, finished", "Course finished", OUT / "default.png")
    made.append("default")
    for slug, title in courses():
        draw_card(title, "Course finished", OUT / f"{slug}.png")
        made.append(slug)
    print(f"Made {len(made)} pictures in {OUT.relative_to(ROOT)}: {', '.join(made)}")


if __name__ == "__main__":
    sys.exit(main())
