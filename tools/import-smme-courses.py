#!/usr/bin/env python3
"""Import the SMME AI Academy course pack into the site's learning area.

Reads  app/content/catalogue.json and app/content/courses/<id>.json (the source of truth)
writes site-content/smme/<course>/<nn>-<slug>.md  (one lesson per file, the site's Markdown format)
and    src/smme-courses.js                       (imports + catalogue entries used by src/content.js)

Run it again whenever the course pack changes:

    python3 tools/import-smme-courses.py
    python3 tools/build-content.py --check

Generated files: edit the course JSON, not the Markdown.
"""
import json
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
PACK = ROOT / "app" / "content"
OUT = ROOT / "site-content" / "smme"
JS = ROOT / "src" / "smme-courses.js"
WPM = 200

# Which courses go on the site. Life AI Academy is free and for individuals, so
# every course here is free. A course in the pack that isn't listed here (the
# business course "ai-small-business", which moves to Future Forward Skills) is
# skipped: its JSON stays in app/content, but no lessons are generated for it.
SETTINGS = {
    "beginner-ai": {"track": "individual", "short": "AI for Beginners"},
    "ai-words": {"track": "individual", "short": "AI Words"},
    "stay-safe": {"track": "individual", "short": "Stay Safe"},
    "ai-periodic-table": {"track": "individual", "short": "AI Periodic Table"},
}
ACCESS = "free"
PRICE = "Free"


def slugify(s):
    s = s.lower().replace("’", "").replace("'", "")
    s = re.sub(r"^real task:\s*", "", s)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:60].rstrip("-") or "lesson"


def one_line(s):
    return re.sub(r"\s+", " ", (s or "").strip())


def quoted(s):
    s = one_line(s).rstrip(".")
    return s if s[:1] in "“\"'" else f"“{s}”"


def lesson_md(course_id, track, week, lesson, order):
    c = lesson["check"]
    opts = c["options"]
    right = c["correct"]
    whys = [f"Why not {quoted(opts[int(i)])}? {one_line(w)}" for i, w in sorted(c.get("why", {}).items(), key=lambda kv: int(kv[0]))]
    ans = quoted(opts[right])
    ans += "" if re.search(r"[.!?][\"”’']?$", ans) else "."
    explain = f"**Answer:** {ans}" + (" " + " ".join(whys) if whys else "")

    parts = [one_line(lesson["hook"]), "", "## You will be able to", "", one_line(lesson["outcome"]) + ".", ""]
    if lesson.get("task"):
        parts += ["## Real task", ""]
        for t in lesson["teach"]:
            parts += [one_line(t), ""]
    else:
        parts += ["## The lesson", ""]
        for t in lesson["teach"]:
            parts += [one_line(t), ""]
    parts += ["```quiz", f"? {one_line(c['q'])}"]
    for i, o in enumerate(opts):
        parts.append(("+ " if i == right else "- ") + one_line(o))
    parts += [f"> {explain}", "```", ""]
    if lesson.get("try"):
        parts += ["## Try it now", "", f"- [ ] {one_line(lesson['try'])}", ""]
    parts += ["> [!tip] Remember", f"> {one_line(lesson['recap'])}", ""]
    body = "\n".join(parts)

    words = len(re.findall(r"\w+", body))
    reading = f"{max(1, round(words / WPM))} min"
    fm = [
        "---",
        f"title: {json.dumps(lesson['title'], ensure_ascii=False)}",
        f'track: "{"business" if track == "business" else "personal"}"',
        'stage: "smme"',
        f"order: {order}",
        f'reading_time: "{reading}"',
        f"summary: {json.dumps(one_line(lesson['outcome']) + '.', ensure_ascii=False)}",
        f'source: "{course_id} {lesson["id"]}"',
        "---",
        "",
    ]
    return "\n".join(fm) + body


def main():
    cat = json.loads((PACK / "catalogue.json").read_text(encoding="utf-8"))
    shutil.rmtree(OUT, ignore_errors=True)
    imports, entries = [], []
    n_lessons = 0
    for entry in cat["courses"]:
        cid = entry["id"]
        if cid not in SETTINGS:
            continue
        cfg = SETTINGS[cid]
        course = json.loads((PACK / entry["file"]).read_text(encoding="utf-8"))
        folder = OUT / cid
        folder.mkdir(parents=True, exist_ok=True)
        modules = []
        order = 0
        first = True
        for week in course["weeks"]:
            items = []
            used = set()
            for lesson in week["lessons"]:
                order += 1
                slug = slugify(lesson["title"])
                while slug in used:
                    slug += "-2"
                used.add(slug)
                fname = f"{order:02d}-{slug}.md"
                (folder / fname).write_text(lesson_md(cid, cfg["track"], week, lesson, order), encoding="utf-8")
                var = f"smme_{cid.replace('-', '_')}_{order:02d}"
                imports.append(f'import {var} from "../site-content/smme/{cid}/{fname}";')
                opts = ", FREE" if first else ""
                first = False
                items.append(f'["w{week["week"]}-{slug}", {var}{opts}]')
                n_lessons += 1
            modules.append(
                "      { title: %s, lessons: [%s] }"
                % (json.dumps(f"Week {week['week']}: {week['theme']}", ensure_ascii=False), ", ".join(items))
            )
        weeks = len(course["weeks"])
        total = sum(len(w["lessons"]) for w in course["weeks"])
        prereq = course.get("prerequisites") or []
        fields = [
            f'    slug: "{cid}"',
            f'    price: "{PRICE}"',
            f'    track: "{cfg["track"]}"',
            f"    title: {json.dumps(course['title'], ensure_ascii=False)}",
            f"    short: {json.dumps(cfg['short'], ensure_ascii=False)}",
            f'    access: "{ACCESS}"',
            f"    tagline: {json.dumps(course['description'], ensure_ascii=False)}",
            f"    result: {json.dumps(f'{total} short lessons, a weekly badge task and a check question in every lesson', ensure_ascii=False)}",
            f"    time: {json.dumps(f'{weeks} weeks of short lessons, a few minutes each, self-paced, on any phone', ensure_ascii=False)}",
            '    series: "SMME AI Academy"',
        ]
        if prereq:
            fields.append(f'    prereq: "{prereq[0]}"')
        if course.get("credit"):
            fields.append(f"    credit: {json.dumps(course['credit'], ensure_ascii=False)}")
        fields.append("    modules: [\n" + ",\n".join(modules) + ",\n    ]")
        entries.append("  {\n" + ",\n".join(fields) + ",\n  }")

    JS.write_text(
        "// GENERATED by tools/import-smme-courses.py from app/content (the SMME AI Academy course pack).\n"
        "// Don't edit by hand: edit the course JSON and run the script again.\n\n"
        + "\n".join(imports)
        + "\n\n// Lesson 1 of every course is the place to start (every lesson is free to read).\nconst FREE = { free: true };\n\n"
        + "export const SMME_COURSES = [\n"
        + ",\n".join(entries)
        + ",\n];\n",
        encoding="utf-8",
    )
    print(f"{len(entries)} courses, {n_lessons} lessons -> site-content/smme/ and src/smme-courses.js")


if __name__ == "__main__":
    main()
