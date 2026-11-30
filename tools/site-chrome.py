#!/usr/bin/env python3
"""Rewrite the shared header (with the business/individual toggle) and footer
on every static page in public/.

The site has two sides: "For my business" and "For myself". Each page belongs
to one side (or is shared), and gets that side's menu and footer. Edit the
lists below, then run from the repo root:

    python3 tools/site-chrome.py
"""
import re
from pathlib import Path

PUBLIC = Path(__file__).resolve().parent.parent / "public"
BRAND = "Life AI Academy"
# Full address of the live site. Change this when the custom domain is set up,
# then re-run the script (link previews need full addresses).
SITE_URL = "https://aia.dean-lepere.workers.dev"
SHARE_IMAGE = "/img/og-image.jpg"
CONTACT = "hello@example.com"

SECTIONS = {
    "business": {
        "home": "/",
        "toggle": "For my business",
        "nav": [
            ("/masterclass", "Free masterclass"),
            ("/kickstart", "AI Kickstart"),
            ("/sprints", "Sprints"),
            ("/coaching", "Coaching"),
        ],
        "blurb": "Practical, safe AI for South African solopreneurs and small businesses.",
        "fine": "Education, not legal, tax or financial advice. Prices in South African rand.",
    },
    "individual": {
        "home": "/personal",
        "toggle": "For myself",
        "nav": [
            ("/everyday", "The course"),
            ("/safe-ai", "Free safety guide"),
            ("/everyday#faq", "FAQ"),
        ],
        "blurb": "Plain-language AI for South Africans in everyday life: safe, honest and on your own terms.",
        "fine": "General education, not legal, financial, medical or tax advice. Prices in South African rand.",
    },
}

PAGES = {
    "index.html": "business",
    "masterclass.html": "business",
    "kickstart.html": "business",
    "sprints.html": "business",
    "coaching.html": "business",
    "personal.html": "individual",
    "everyday.html": "individual",
    "safe-ai.html": "individual",
    "about.html": None,
    "privacy.html": None,
}


def toggle(section):
    links = []
    for key in ("business", "individual"):
        s = SECTIONS[key]
        cur = ' aria-current="true"' if key == section else ""
        mark = ""
        links.append(f'<a href="{s["home"]}"{cur}>{mark}{s["toggle"]}</a>')
    return (
        '<div class="audience-bar"><div class="wrap">'
        '<nav class="audience" aria-label="Choose: AI for your business or for yourself">'
        '<span class="audience-label">I want AI training…</span>'
        + "".join(links)
        + "</nav></div></div>"
    )


def clean(page):
    """Address of a page without .html (Cloudflare redirects the .html form)."""
    return "/" if page == "index.html" else "/" + page.replace(".html", "")


# Structured data (JSON-LD) for search engines, per page.
ORG = {"@type": "Organization", "name": BRAND, "url": SITE_URL + "/", "logo": SITE_URL + "/img/favicon.svg"}
COURSES = {
    "kickstart.html": ("AI Kickstart (Stage 1: The Business Foundation)", "Six self-paced online lessons for South African small-business owners: safe AI use, POPIA rules, a first time-saving win and a Business Brain.", "1590"),
    "sprints.html": ("Brain & Assistants Sprint (Stage 2: Practical AI Assistants)", "Six self-paced online lessons: a quote writer, customer reply helper and admin helper built on your Business Brain.", "1990"),
    "everyday.html": ("AI for Everyday Life", "A plain-language, self-paced AI course for South Africans: safe use, honest answers, a personal second brain and an optional website project.", "990"),
}


def json_ld(page):
    import json
    if page in ("index.html", "personal.html"):
        data = {"@context": "https://schema.org", "@graph": [ORG, {"@type": "WebSite", "name": BRAND, "url": SITE_URL + "/"}]}
    elif page in COURSES:
        name, desc, price = COURSES[page]
        data = {"@context": "https://schema.org", "@type": "Course", "name": name, "description": desc, "inLanguage": "en-ZA",
                "provider": ORG, "offers": {"@type": "Offer", "price": price, "priceCurrency": "ZAR", "category": "Paid"},
                "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": "Self-paced"}}
    else:
        return ""
    return '\n  <script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + "</script>"


def nav_items(section, page):
    items = SECTIONS[section or "business"]["nav"] if section else [("/", "For business"), ("/personal", "For individuals"), ("/about", "About")]
    out = []
    for href, label in items:
        cur = ' aria-current="page"' if href == clean(page) else ""
        out.append(f'<li><a href="{href}"{cur}>{label}</a></li>')
    if section:
        out.append(f'<li><a href="/about"{" aria-current=\"page\"" if page == "about.html" else ""}>About</a></li>')
    out.append('<li><a class="nav-learn" href="/learn">My learning</a></li>')
    return "\n".join("        " + o for o in out)


def header(section, page):
    home = SECTIONS[section]["home"] if section else "/"
    items = nav_items(section, page)
    return f'''<a class="skip" href="#main">Skip to content</a>

{toggle(section)}

<header class="site-header">
  <div class="wrap">
    <a class="brand" href="{home}"><span class="brand-mark">LAIA</span>{BRAND}</a>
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
</header>'''


def footer(section):
    s = SECTIONS[section or "business"]
    biz, ind = SECTIONS["business"], SECTIONS["individual"]
    col1 = "\n".join(f'      <li><a href="{h}">{l}</a></li>' for h, l in s["nav"])
    if not section:
        col1 = '      <li><a href="/">AI for your business</a></li>\n      <li><a href="/personal">AI for yourself</a></li>'
    other = ind if s is biz else biz
    other_label = "AI for yourself" if s is biz else "AI for your business"
    fine = s["fine"] if section else "Education, not legal, financial, medical or tax advice. Prices in South African rand."
    blurb = s["blurb"] if section else "Practical, safe AI training for South African small businesses and individuals."
    return f'''<footer class="site-footer">
  <div class="wrap">
    <div>
      <strong>{BRAND}</strong>
      <p>{blurb}</p>
    </div>
    <ul>
{col1}
    </ul>
    <ul>
      <li><a href="{other["home"]}">{other_label}</a></li>
      <li><a href="/learn">My learning</a></li>
      <li><a href="/about">About</a></li>
      <li><a href="/privacy">Privacy notice</a></li>
      <li><a href="mailto:{CONTACT}">Contact</a></li>
    </ul>
    <p class="fine">{fine} © 2026 {BRAND}.</p>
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
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Life AI Academy: AI training for small businesses and for individuals.">
  <meta name="twitter:card" content="summary_large_image">{json_ld(page)}
  <!-- /share -->"""


def main():
    for name, section in PAGES.items():
        path = PUBLIC / name
        if not path.exists():
            print("missing", name)
            continue
        html = path.read_text(encoding="utf-8")
        html, n1 = re.subn(r'<a class="skip".*?</header>', lambda m: header(section, name), html, count=1, flags=re.S)
        theme = ' class="theme-personal"' if section == "individual" else ""
        html = re.sub(r"<body[^>]*>", f"<body{theme}>", html, count=1)
        html, n2 = re.subn(r'<footer class="site-footer">.*?</footer>', lambda m: footer(section), html, count=1, flags=re.S)
        tags = share_tags(html, name)
        if "<!-- share -->" in html:
            html = re.sub(r"<!-- share -->.*?<!-- /share -->", lambda m: tags, html, count=1, flags=re.S)
        else:
            html = html.replace("</head>", "  " + tags + "\n</head>", 1)
        path.write_text(html, encoding="utf-8")
        print(f"{name}: header {'ok' if n1 else 'NOT FOUND'}, footer {'ok' if n2 else 'NOT FOUND'}")


if __name__ == "__main__":
    main()
