#!/usr/bin/env python3
"""Check the lessons in site-content/ and build the plain-text export.

site-content/ is the single source of truth for every lesson. This script:

1. checks that every lesson has the standard front matter
   (title, track, stage, order, reading_time, summary);
2. recalculates reading_time from the word count (about 200 words a minute)
   and fixes it in place when it is out of date (--check only reports);
3. writes plain-text/ — one .txt per lesson plus one "complete course" file
   per track — for people who want to read or print offline.

plain-text/ is generated and git-ignored. Never edit it by hand.

Run from the repo root:
    python3 tools/build-content.py           # fix reading times + build plain-text/
    python3 tools/build-content.py --check   # report problems only (exit 1 if any)
"""
import json
import math
import pathlib
import re
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "site-content"
OUT = ROOT / "plain-text"

FIELDS = ["title", "track", "stage", "order", "reading_time", "summary"]
TRACKS = {"personal", "business"}
STAGES = {"core", "bonus", "toolbox", "foundation", "assistants", "automation", "advanced-workshop", "smme"}
WPM = 200

FM_RE = re.compile(r"^---\n(.*?)\n---\n", re.S)


def parse(path):
    text = path.read_text(encoding="utf-8")
    m = FM_RE.match(text)
    if not m:
        return None, text, text
    meta = {}
    for line in m.group(1).splitlines():
        k, _, v = line.partition(":")
        v = v.strip()
        if v.startswith('"'):
            try:
                v = json.loads(v)
            except json.JSONDecodeError:
                v = v.strip('"')
        meta[k.strip()] = v
    return meta, text[m.end():], text


def reading_time(body):
    words = len(re.findall(r"\w+", body))
    return f"{max(1, round(words / WPM))} min"


def to_plain(body):
    """Markdown → readable plain text (keeps prompts and checklists)."""
    out, fence = [], None
    for line in body.splitlines():
        if line.startswith("```"):
            if fence is None:
                fence = line[3:].strip()
                if fence == "prompt":
                    out.append("---- PROMPT (copy from here) ----")
                elif fence == "quiz":
                    out.append("---- SELF-CHECK QUIZ ----")
            else:
                if fence == "prompt":
                    out.append("---- END OF PROMPT ----")
                fence = None
            continue
        if fence == "quiz":
            line = re.sub(r"^\? ", "Q: ", line)
            line = re.sub(r"^\+ ", "  (correct) ", line)
            line = re.sub(r"^- ", "  - ", line)
            line = re.sub(r"^> ", "  Why: ", line)
        elif fence is None:
            line = re.sub(r"^> \[!(\w+)\]\s*", lambda m: f"[{m.group(1).upper()}] ", line)
            line = re.sub(r"^>\s?", "  ", line)
            line = re.sub(r"^(#+) (.*)", lambda m: m.group(2).upper() if len(m.group(1)) <= 2 else m.group(2), line)
            line = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1", line)
            line = line.replace("**", "").replace("- [ ]", "[ ]")
        out.append(line)
    return "\n".join(out).strip() + "\n"


def main():
    check_only = "--check" in sys.argv
    problems, lessons = [], []
    for path in sorted(SRC.rglob("*.md")):
        if path.name == "README.md":
            continue
        rel = path.relative_to(SRC)
        meta, body, text = parse(path)
        if meta is None:
            problems.append(f"{rel}: no front matter")
            continue
        missing = [f for f in FIELDS if not str(meta.get(f, "")).strip()]
        if missing:
            problems.append(f"{rel}: missing {', '.join(missing)}")
        if meta.get("track") not in TRACKS:
            problems.append(f"{rel}: track must be one of {sorted(TRACKS)}")
        if meta.get("stage") not in STAGES:
            problems.append(f"{rel}: stage must be one of {sorted(STAGES)}")
        want = reading_time(body)
        if meta.get("reading_time") != want:
            if check_only:
                problems.append(f"{rel}: reading_time is {meta.get('reading_time')!r}, should be {want!r}")
            else:
                text = re.sub(r'^reading_time: .*$', f'reading_time: "{want}"', text, count=1, flags=re.M)
                path.write_text(text, encoding="utf-8")
                print(f"fixed reading_time {want:>7}  {rel}")
        lessons.append((rel, meta, body))

    if problems:
        print("\n".join(problems))
        if check_only:
            sys.exit(1)
    if check_only:
        print(f"{len(lessons)} lessons OK")
        return

    shutil.rmtree(OUT, ignore_errors=True)
    bundles = {}
    for rel, meta, body in lessons:
        dest = OUT / rel.with_suffix(".txt")
        dest.parent.mkdir(parents=True, exist_ok=True)
        head = f"{meta['title'].upper()}\n{meta['summary']}\nReading time: {meta['reading_time']}\n\n"
        txt = head + to_plain(body)
        dest.write_text(txt, encoding="utf-8")
        top = rel.parts[0]
        bundles.setdefault(top, []).append(txt)
    names = {"personal": "Personal Track", "business": "Business Track", "advanced-workshop": "Advanced workshop"}
    for top, parts in bundles.items():
        name = names.get(top, top)
        (OUT / f"{name} - complete course.txt").write_text(
            f"{name.upper()} — COMPLETE COURSE\nGenerated from site-content/. Do not edit.\n\n"
            + "\n\n==========\n\n".join(parts),
            encoding="utf-8",
        )
    print(f"{len(lessons)} lessons checked; plain-text/ rebuilt")


if __name__ == "__main__":
    main()
