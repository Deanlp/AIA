#!/usr/bin/env python3
"""Rewrite the shared header, footer and link-preview tags on every static
page in public/.

Life AI Academy is one free programme for individuals. The footer also links
to the small-business sites listed in src/sister-sites.json (edit that file to
add their addresses). Run from the repo root after any change:

    python3 tools/site-chrome.py
"""
import json
import re
from pathlib import Path

PUBLIC = Path(__file__).resolve().parent.parent / "public"
BRAND = "Life AI Academy"
# Full address of the live site. Change this when the custom domain is set up,
# then re-run the script (link previews need full addresses).
SITE_URL = "https://aia.dean-lepere.workers.dev"
# Link-preview picture for every static page and the worker pages that have no
# preview of their own. Made by tools/make-og-image.py from the WhatsApp post.
# Keep SHARE_IMAGE and SHARE_ALT in step with src/views.js.
SHARE_IMAGE = "/img/og-life-ai-academy.jpg"
SHARE_ALT = ("Life AI Academy. AI is not magic, it is a tool. Free, plain-language courses: "
             "AI without the fear, Spot AI scams, Get more out of AI, WhatsApp Business for a side hustle.")
# Placeholder until the real contact address is chosen. Change it here and in
# src/views.js (CONTACT).
CONTACT = "hello@example.com"
SISTER = json.loads((PUBLIC.parent / "src" / "sister-sites.json").read_text(encoding="utf-8"))

# Main menu, in this order on phone and computer. Keep in step with NAV in
# src/views.js. "My learning" comes first and "Log in" last (public/js/nav.js
# swaps it for "Account" when the learner is signed in).
NAV = [
    ("/#courses", "Start here"),
    ("/#get-more", "Get more out of AI"),
    ("/learn/free-tools", "Free tools <small>(account needed)</small>"),
    ("/safe-ai", "Free safety guide"),
    ("/about", "About"),
]
BLURB = "Free, practical and safe AI courses for South Africans."
FINE = "General education, not legal, financial, medical or tax advice."

# Every static page gets the full header. 404.html and thanks.html keep their
# own short footer.
PAGES = ["index.html", "safe-ai.html", "about.html", "privacy.html", "404.html", "thanks.html"]
FULL_FOOTER = {"index.html", "safe-ai.html", "about.html", "privacy.html"}


def clean(page):
    """Address of a page without .html (Cloudflare redirects the .html form)."""
    return "/" if page == "index.html" else "/" + page.replace(".html", "")


# Structured data (JSON-LD) for search engines, per page.
ORG = {"@type": "Organization", "name": BRAND, "url": SITE_URL + "/", "logo": SITE_URL + "/img/logo-512.png"}


def json_ld(page):
    if page != "index.html":
        return ""
    data = {"@context": "https://schema.org", "@graph": [ORG, {"@type": "WebSite", "name": BRAND, "url": SITE_URL + "/"}]}
    return '\n  <script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + "</script>"


def nav_items(page):
    out = ['<li><a class="nav-learn" href="/learn">My learning</a></li>']
    for href, label in NAV:
        cur = ' aria-current="page"' if href == clean(page) else ""
        out.append(f'<li><a href="{href}"{cur}>{label}</a></li>')
    out.append('<li><a class="nav-auth" href="/account/login">Log in</a></li>')
    return "\n".join("        " + o for o in out)


def header(page):
    items = nav_items(page)
    return f'''<a class="skip" href="#main">Skip to content</a>

<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/"><img class="brand-logo" src="/img/logo.svg" width="48" height="48" alt="">{BRAND}</a>
    <nav class="nav nav-desktop" aria-label="Main">
      <ul>
{items}
      </ul>
    </nav>
    <details class="menu">
      <summary>Menu</summary>
      <nav class="nav" aria-label="Mobile">
        <ul>
{items}
        </ul>
      </nav>
    </details>
  </div>
</header>
<script src="/js/nav.js"></script>'''


def sister_links():
    out = []
    for site in SISTER["sites"]:
        name = f'<a href="{site["url"]}">{site["name"]}</a>' if site["url"] else f'<b>{site["name"]}</b>'
        out.append(f'        <li>{name}<br><span class="small">{site["about"]}</span></li>')
    return "\n".join(out)


def sister_block():
    if SISTER.get("show") is False:
        return ""
    return f'''    <div class="sister">
      <strong>{SISTER["heading"]}</strong>
      <ul>
{sister_links()}
      </ul>
    </div>
'''


def footer():
    # Never publish a non-working placeholder as the academy's contact link.
    contact_link = f'<li><a href="mailto:{CONTACT}">Contact</a></li>' if CONTACT != "hello@example.com" else ""
    return f'''<footer class="site-footer">
  <div class="wrap">
    <div>
      <img class="footer-logo" src="/img/logo.svg" width="112" height="112" alt="" loading="lazy">
      <strong>{BRAND}</strong>
      <p>{BLURB}</p>
    </div>
    <ul>
      <li><a href="/">All courses</a></li>
      <li><a href="/learn">My learning</a></li>
      <li><a href="/safe-ai">Free safety guide</a></li>
      <li><a href="/invite">Invite a friend</a></li>
    </ul>
    <ul>
      <li><a href="/about">About</a></li>
      <li><a href="/privacy">Privacy notice</a></li>
      {contact_link}
    </ul>
{sister_block()}    <p class="fine">{FINE} © 2026 {BRAND}.</p>
  </div>
</footer>'''


def share_tags(html, page):
    """Link-preview tags for WhatsApp, Facebook, LinkedIn and X."""
    title = re.search(r"<title>(.*?)</title>", html, re.S)
    desc = re.search(r'<meta name="description" content="([^"]*)"', html)
    title = title.group(1).strip() if title else BRAND
    desc = desc.group(1) if desc else ""
    url = SITE_URL + clean(page)
    img = SITE_URL + SHARE_IMAGE
    return f"""<!-- share -->
  <link rel="canonical" href="{url}">
  <link rel="preload" href="/fonts/display-400_900-normal.woff2" as="font" type="font/woff2" crossorigin>
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="{BRAND}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{img}">
  <meta property="og:image:secure_url" content="{img}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{SHARE_ALT}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="{img}">
  <meta name="twitter:image:alt" content="{SHARE_ALT}">{json_ld(page)}
  <!-- /share -->"""


def main():
    for name in PAGES:
        path = PUBLIC / name
        if not path.exists():
            print("missing", name)
            continue
        html = path.read_text(encoding="utf-8")
        html = re.sub(r'\s*<div class="audience-bar">.*?</div></div>', "", html, count=1, flags=re.S)
        html = re.sub(r'\n<script src="/js/nav.js"></script>', "", html)
        html, n1 = re.subn(r'(?:<a class="skip".*?)?<header class="site-header">.*?</header>', lambda m: header(name), html, count=1, flags=re.S)
        html = re.sub(r"<body[^>]*>", '<body class="theme-personal">', html, count=1)
        n2 = 0
        if name in FULL_FOOTER:
            html, n2 = re.subn(r'<footer class="site-footer">.*?</footer>', lambda m: footer(), html, count=1, flags=re.S)
        tags = share_tags(html, name)
        if name not in FULL_FOOTER:
            pass  # 404 and thanks are not shared or indexed
        elif "<!-- share -->" in html:
            html = re.sub(r"<!-- share -->.*?<!-- /share -->", lambda m: tags, html, count=1, flags=re.S)
        else:
            html = html.replace("</head>", "  " + tags + "\n</head>", 1)
        path.write_text(html, encoding="utf-8")
        print(f"{name}: header {'ok' if n1 else 'NOT FOUND'}, footer {'ok' if n2 else ('kept' if name not in FULL_FOOTER else 'NOT FOUND')}")


if __name__ == "__main__":
    main()
