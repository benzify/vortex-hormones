#!/usr/bin/env python3
"""
qa.py — static checks over the built site.

Catches the regressions that are easy to introduce and hard to notice:
broken internal links and anchors, accessibility basics, leaked internal
TODO markers, duplicate metadata, and any reference to the original design
source or a competitor.

Usage:  python scripts/qa.py [dist]
Exit code is non-zero if anything fails, so it works in CI.
"""

import glob
import io
import os
import re
import sys
from collections import Counter

ROOT = sys.argv[1] if len(sys.argv) > 1 else "dist"

# Strings that must never reach production HTML.
FORBIDDEN = [
    "alchemical", "propellerdm", "gameday",
    "TODO_", "ghp_", "gho_", "github_pat_",
    "CLOUDFLARE_API_TOKEN", "RESEND_API_KEY",
]

failures = []
notes = []


def fail(where, msg):
    failures.append((where, msg))


def to_path(f):
    p = f.replace(os.sep, "/")[len(ROOT):]
    p = p.replace("/index.html", "")
    if p.endswith(".html"):
        p = p[:-5]
    return p or "/"


files = sorted(glob.glob(os.path.join(ROOT, "**", "*.html"), recursive=True))
if not files:
    print(f"No HTML found in {ROOT}/ — did the build run?")
    sys.exit(1)

pages = {to_path(f) for f in files} | {"/"}
anchors = {}
docs = {}

COMMENT_RE = re.compile(r"<!--.*?-->", re.S)

for f in files:
    s = io.open(f, encoding="utf-8").read()
    # Comments are not markup — scanning them produces false positives (and a
    # shipped comment mentioning <video> is not a <video>).
    docs[f] = COMMENT_RE.sub("", s)
    anchors[to_path(f)] = set(re.findall(r'id="([^"]+)"', docs[f]))

titles, descs, canons = {}, {}, {}

for f in files:
    s = docs[f]
    name = to_path(f)

    # ---- forbidden strings ----
    low = s.lower()
    for term in FORBIDDEN:
        if term.lower() in low:
            fail(name, f"forbidden string present: {term}")

    # ---- metadata ----
    t = re.search(r"<title>(.*?)</title>", s, re.S)
    d = re.search(r'<meta name="description" content="(.*?)"', s, re.S)
    c = re.search(r'<link rel="canonical" href="(.*?)"', s)
    if not t:
        fail(name, "missing <title>")
    if not d:
        fail(name, "missing meta description")
    if not c:
        fail(name, "missing canonical")
    titles[name] = t.group(1) if t else None
    descs[name] = d.group(1) if d else None
    canons[name] = c.group(1) if c else None

    # ---- accessibility basics ----
    if not re.search(r'<html[^>]+lang="en"', s):
        fail(name, "missing lang on <html>")
    h1s = re.findall(r"<h1[^>]*>", s)
    if len(h1s) != 1:
        fail(name, f"expected exactly one h1, found {len(h1s)}")

    prev = 0
    for lv in [int(m) for m in re.findall(r"<h([1-6])[^>]*>", s)]:
        if prev and lv > prev + 1:
            fail(name, f"heading level jumps h{prev} -> h{lv}")
            break
        prev = lv

    for img in re.findall(r"<img[^>]*>", s):
        if "alt=" not in img:
            fail(name, "img without alt: " + img[:60])
    for ifr in re.findall(r"<iframe[^>]*>", s):
        if "title=" not in ifr:
            fail(name, "iframe without title")

    if "tel:+14702393974" not in s:
        fail(name, "no click-to-call link")
    if "vx-skip" not in s:
        fail(name, "no skip link")
    if "<main" not in s:
        fail(name, "no <main> landmark")

    labelled = set(re.findall(r'<label[^>]*for="([^"]+)"', s))
    for inp in re.findall(r"<(?:input|select|textarea)[^>]*>", s):
        if re.search(r'type="(hidden|radio|submit)"', inp) or "aria-label" in inp:
            continue
        m = re.search(r'id="([^"]+)"', inp)
        if not m or m.group(1) not in labelled:
            fail(name, "unlabelled form field: " + inp[:60])

    # ---- hero video sanity ----
    # The media attribute on <source> inside <video> is ignored by browsers,
    # so using it silently ships the wrong rendition. Guard against it.
    for src in re.findall(r"<source[^>]*>", s):
        if "media=" in src and "video/" in src:
            fail(name, "<source media> inside <video> is ignored by browsers")

    for v in re.findall(r"<video[^>]*>", s):
        if "muted" not in v:
            fail(name, "autoplaying <video> without muted")
        if "playsinline" not in v:
            fail(name, "<video> without playsinline (iOS will fullscreen it)")

# ---- links & anchors ----
for f in files:
    s = docs[f]
    for href in re.findall(r'href="([^"]+)"', s):
        if href.startswith(("http", "mailto:", "tel:", "#")):
            continue
        if href.startswith(("/sitemap", "/favicon", "/apple-touch", "/_astro", "/video/", "/team/")):
            continue
        path, _, frag = href.partition("#")
        path = path.rstrip("/") or "/"
        if path not in pages:
            fail(to_path(f), f"broken link -> {href}")
        elif frag and frag not in anchors.get(path, set()):
            fail(to_path(f), f"broken anchor -> {href}")

# ---- referenced assets exist ----
for f in files:
    for m in re.findall(r'(?:src|href|poster|data-src-\w+)="(/(?:video|team)/[^"]+)"', docs[f]):
        if not os.path.exists(os.path.join(ROOT, m.lstrip("/"))):
            fail(to_path(f), f"missing asset {m}")

# ---- duplicate metadata ----
for label, mapping in (("title", titles), ("description", descs), ("canonical", canons)):
    for value, n in Counter(v for v in mapping.values() if v).items():
        if n > 1:
            fail("(site)", f"duplicate {label}: {value[:60]}")

# ---- report ----
print(f"pages checked : {len(files)}")
print(f"link targets  : {len(pages)}")
if failures:
    print(f"\nFAILURES ({len(failures)}):")
    for where, msg in failures:
        print(f"  {where:22s} {msg}")
    sys.exit(1)
print("\nAll static QA checks passed.")
