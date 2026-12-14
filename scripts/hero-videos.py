#!/usr/bin/env python3
"""
hero-videos.py — transcode source clips into hero background videos.

Adapted from the supplied 04-hero-videos.py. Two deliberate departures from
that script, both because this site is not the thing that script assumed:

  1. It patched raw mirrored HTML with regex (site/men/testosterone/index.html).
     This site is Astro, so page markup is owned by HeroVideo.astro and the
     `video` prop on Hero/PageHero. Editing built HTML would be overwritten by
     the next build. This script therefore only produces ASSETS.

  2. It emitted WebM/VP9 alongside MP4. Measured on these sources, VP9 at
     matched quality produced the same file size as H.264 for ~4x the encode
     time, and H.264 has broader autoplay support on iOS. WebM earns nothing
     here, so it is not built.

Clips are trimmed (default 10s) because these are decorative loops — nobody
watches a hero background for 28 seconds, and the bytes are not free.

Usage:
    python scripts/hero-videos.py --src "<videos dir>" [--only home,men] [--dry-run]
"""

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

# --------------------------------------------------------------- page map
# slug -> source filename (matched case-insensitively as a substring).
# The slug is what the `video` prop on Hero/PageHero refers to.
PAGE_VIDEO_MAP = [
    ("home",            "woman-in-water"),
    ("men",             "AdobeStock_1087952729"),
    ("women",           "AdobeStock_440063602"),
    ("peptides",        "AdobeStock_1712520031"),
    ("weight-loss",     "edited-grocery"),
    ("sexual-health",   "AdobeStock_1452917887"),
    ("our-pharmacy",    "shutterstock_39166677415"),
    ("our-physicians",  "AdobeStock_172111596"),
    ("about",           "shutterstock_3723166079"),
]

VIDEO_EXT = {".mov", ".mp4", ".m4v", ".webm", ".avi", ".mkv"}

# (suffix, width, crf) — decorative background, so quality is tuned for bytes.
RENDITIONS = [("", 1920, 28), ("-mobile", 1280, 30)]


def log(m):
    print(m, flush=True)


def need_ffmpeg():
    if shutil.which("ffmpeg") and shutil.which("ffprobe"):
        return
    log("ERROR: ffmpeg/ffprobe not found on PATH.")
    log("  Windows : winget install Gyan.FFmpeg   (then reopen your terminal)")
    log("  macOS   : brew install ffmpeg")
    log("  Linux   : sudo apt install ffmpeg")
    sys.exit(1)


def probe(p):
    try:
        out = subprocess.run(
            ["ffprobe", "-v", "error", "-select_streams", "v:0",
             "-show_entries", "stream=codec_name,width,height",
             "-show_entries", "format=duration,size",
             "-of", "json", str(p)],
            capture_output=True, text=True, check=True).stdout
        d = json.loads(out)
        s = (d.get("streams") or [{}])[0]
        return {"codec": s.get("codec_name", "?"),
                "w": s.get("width", 0), "h": s.get("height", 0),
                "dur": float(d.get("format", {}).get("duration", 0) or 0),
                "size": int(d.get("format", {}).get("size", 0) or 0)}
    except Exception as e:
        return {"codec": "?", "w": 0, "h": 0, "dur": 0, "size": 0, "err": str(e)}


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True, stdin=subprocess.DEVNULL)
    if r.returncode != 0:
        log("    ffmpeg failed:\n" + r.stderr[-900:])
        return False
    return True


def transcode(src, outdir, slug, trim, dry=False):
    outdir.mkdir(parents=True, exist_ok=True)
    info = probe(src)
    log(f"    source: {info['codec']} {info['w']}x{info['h']} "
        f"{info['dur']:.1f}s {info['size'] / 1e6:.1f}MB")
    if info["codec"] == "hevc":
        log("    ! HEVC/H.265 — will not play in Chrome or Firefox. Transcoding to H.264.")

    made = []
    for suffix, width, crf in RENDITIONS:
        mp4 = outdir / f"{slug}{suffix}.mp4"
        if dry:
            log(f"    would write {mp4.name}")
            continue
        ok = run(["ffmpeg", "-y", "-t", str(trim), "-i", str(src), "-an",
                  "-vf", f"scale={width}:-2:flags=lanczos",
                  "-c:v", "libx264", "-preset", "slow", "-crf", str(crf),
                  "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                  "-profile:v", "high", "-level", "4.0", str(mp4)])
        if ok:
            made.append(mp4)

    poster = outdir / f"{slug}-poster.jpg"
    if dry:
        log(f"    would write {poster.name}")
    else:
        seek = min(2.0, info["dur"] / 3) if info["dur"] else 0
        if run(["ffmpeg", "-y", "-ss", str(seek), "-i", str(src), "-frames:v", "1",
                "-vf", "scale=1920:-2", "-q:v", "5", str(poster)]):
            made.append(poster)

    for f in made:
        if f.exists():
            log(f"      {f.name}  {f.stat().st_size / 1e6:.2f}MB")
    return made


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, help="directory of source clips")
    ap.add_argument("--out", default="public/video", help="asset output dir")
    ap.add_argument("--trim", type=float, default=10.0, help="seconds to keep")
    ap.add_argument("--only", default="", help="comma-separated slugs to rebuild")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    need_ffmpeg()

    src_dir = Path(a.src).expanduser().resolve()
    if not src_dir.is_dir():
        log(f"ERROR: source dir not found: {src_dir}")
        sys.exit(1)
    out = Path(a.out).resolve()

    vids = [p for p in src_dir.rglob("*")
            if p.suffix.lower() in VIDEO_EXT and not p.name.startswith("._")]
    log(f"==> source : {src_dir}  ({len(vids)} clips)")
    log(f"==> output : {out}")
    log(f"==> mode   : {'DRY RUN' if a.dry_run else 'APPLY'}\n")

    only = {s.strip() for s in a.only.split(",") if s.strip()}
    used, built = set(), 0

    for slug, match in PAGE_VIDEO_MAP:
        if only and slug not in only:
            continue
        log(f"--- {slug}")
        hit = next((v for v in vids if match.lower() in v.name.lower()), None)
        if not hit:
            log(f"    NO MATCH for '{match}' — skipping\n")
            continue
        log(f"    matched: {hit.name}")
        used.add(hit.name)
        transcode(hit, out, slug, a.trim, a.dry_run)
        built += 1
        log("")

    leftover = sorted(v.name for v in vids if v.name not in used)
    log("=" * 62)
    log(f"Slugs built : {built}")
    if leftover:
        log(f"\nUnused clips ({len(leftover)}) — add to PAGE_VIDEO_MAP to use:")
        for n in leftover:
            log(f"   {n}")


if __name__ == "__main__":
    main()
