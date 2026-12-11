#!/usr/bin/env python3
"""Make the site-wide link-preview picture (public/img/og-life-ai-academy.jpg).

It takes the square WhatsApp post (tools/assets/whatsapp-post.png, made by
make-image.py in the WhatsApp post work) and puts the whole of it in the
middle of a 1200 x 630 picture. The coloured bands at its left and right edges
are carried out to the sides, so it reads as one wide banner.

Why 1200 x 630 and not the square itself: Facebook, LinkedIn and X crop a
square preview to a wide strip, which would cut off the header and the
question at the bottom. This shape shows the whole post everywhere, and when
WhatsApp shows a small square thumbnail it crops the middle, which is exactly
the post.

Run from the repo root after changing the post:

    python3 tools/make-og-image.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "assets" / "whatsapp-post.png"
OUT = ROOT / "public" / "img" / "og-life-ai-academy.jpg"
W, H = 1200, 630


def main():
    art = Image.open(SRC).convert("RGB").resize((H, H), Image.LANCZOS)
    canvas = Image.new("RGB", (W, H))
    left = (W - H) // 2
    # Stretch the outermost column of each side across the empty space.
    canvas.paste(art.crop((0, 0, 1, H)).resize((left, H)), (0, 0))
    canvas.paste(art.crop((H - 1, 0, H, H)).resize((W - left - H, H)), (left + H, 0))
    canvas.paste(art, (left, 0))
    canvas.save(OUT, "JPEG", quality=90, optimize=True)
    print(OUT.relative_to(ROOT), OUT.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
