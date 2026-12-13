#!/usr/bin/env python3
"""Break down a reference Short so /edit can learn its style.

    python generator/tools/study.py <url or video file> [name] [--refs data/styles/references]

Writes <refs>/<name>/:
  video.mp4        the video (yt-dlp for links, copied for files)
  hook.jpg         first 3 s at 4 fps (how it opens)
  sheet.jpg        the whole video at 1 frame every 2 s, timestamped, one image (cheap to read)
  breakdown.json   length, cuts, average/median shot, cuts per second, words per second,
                   what is said in the first 3 s, cut times, words with timings
  transcript.txt   what is said

Then add a line to <refs>/index.json. Instagram/TikTok can block downloads: save or screen-record
the video and pass the file instead.

Adapted from TakeOff-Team/claude-shortform-video-editor (tools/study.py, MIT). Changes: Windows-safe,
uses this project's faster-whisper transcriber, one 0.5 fps sheet instead of several 1 fps sheets.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def run(*cmd):
    return subprocess.run(list(cmd), capture_output=True, text=True, encoding="utf-8", errors="replace")


def duration(p):
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)).stdout.strip() or 0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("name", nargs="?")
    ap.add_argument("--refs", default=str(ROOT / "data" / "styles" / "references"))
    ap.add_argument("--language", default=None)
    ap.add_argument("--model", default="small")
    a = ap.parse_args()
    refs = Path(a.refs)

    if re.match(r"https?://", a.src):
        name = a.name or re.sub(r"[^a-z0-9]+", "-", a.src.lower().split("?")[0].rstrip("/").split("/")[-1])[:40] or "reference"
        out = refs / name
        out.mkdir(parents=True, exist_ok=True)
        r = run(sys.executable, "-m", "yt_dlp", "-q", "--no-warnings", "-f", "bv*[height<=1920]+ba/b",
                "--merge-output-format", "mp4", "-o", str(out / "video.%(ext)s"), a.src)
        if r.returncode != 0 or not (out / "video.mp4").exists():
            sys.exit("Couldn't download that link. Save or screen-record the video and pass the file.\n" + r.stderr[-400:])
    else:
        p = Path(a.src).expanduser()
        if not p.exists():
            sys.exit(f"can't find {a.src}")
        name = a.name or re.sub(r"[^a-z0-9]+", "-", p.stem.lower()).strip("-") or "reference"
        out = refs / name
        out.mkdir(parents=True, exist_ok=True)
        shutil.copy(p, out / "video.mp4")

    video = out / "video.mp4"
    dur = duration(video)

    # contact sheets: hook (first 3 s, 4 fps) and the whole video (0.5 fps), both one image
    stamp = "drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=3,"
    cols = 6
    n = max(1, int(dur / 2) + 1)
    rows = (n + cols - 1) // cols
    for vf, path in [(f"trim=0:3,fps=4,scale=180:-2,{{s}}tile=6x2:padding=3:color=white", out / "hook.jpg"),
                     (f"fps=0.5,scale=180:-2,{{s}}tile={cols}x{rows}:padding=3:color=white", out / "sheet.jpg")]:
        r = run("ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y", "-i", str(video), "-vf", vf.format(s=stamp), "-frames:v", "1", str(path))
        if r.returncode != 0:  # no drawtext in this ffmpeg
            run("ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y", "-i", str(video), "-vf", vf.format(s=""), "-frames:v", "1", str(path))

    # cuts: a low scene threshold also catches graphic swaps on a plain background; hits < 0.3 s apart merge
    err = run("ffmpeg", "-nostdin", "-hide_banner", "-i", str(video), "-vf", "select='gt(scene,0.1)',showinfo", "-f", "null", "-").stderr
    cuts = []
    for t in (round(float(x), 2) for x in re.findall(r"pts_time:([\d.]+)", err)):
        if not cuts or t - cuts[-1] >= 0.3:
            cuts.append(t)
    shots = [b - x for x, b in zip([0.0] + cuts, cuts + [dur]) if b - x > 0.05]

    # words with timings, through the project's transcriber
    words = []
    with tempfile.TemporaryDirectory() as td:
        tj = Path(td) / "t.json"
        cmd = [sys.executable, str(ROOT / "generator" / "tools" / "transcribe.py"), str(video), "--model", a.model, "--out", str(tj)]
        if a.language:
            cmd += ["--language", a.language]
        r = subprocess.run(cmd, capture_output=True, text=True, env={**os.environ, "PYTHONIOENCODING": "utf-8"})
        if tj.exists():
            words = json.loads(tj.read_text(encoding="utf-8"))
    speech = (words[-1]["end"] - words[0]["start"]) if words else 0
    text = " ".join(w["text"] for w in words)
    (out / "transcript.txt").write_text(text + "\n", encoding="utf-8")

    srt = sorted(shots)
    stats = {
        "source": a.src,
        "length_s": round(dur, 1),
        "cuts": len(cuts),
        "average_shot_s": round(sum(shots) / len(shots), 2) if shots else round(dur, 1),
        "median_shot_s": round(srt[len(srt) // 2], 2) if shots else round(dur, 1),
        "cuts_per_second": round(len(cuts) / dur, 2) if dur else 0,
        "words_per_second": round(len(words) / speech, 2) if speech else 0,
        "first_3s_said": " ".join(w["text"] for w in words if w["start"] < 3),
        "cut_times": cuts,
        "words": words,
    }
    (out / "breakdown.json").write_text(json.dumps(stats, ensure_ascii=False, indent=1), encoding="utf-8")

    idx_p = refs / "index.json"
    idx = json.loads(idx_p.read_text(encoding="utf-8")) if idx_p.exists() else []
    idx = [e for e in idx if e.get("name") != name]
    idx.append({"name": name, "source": a.src, "length_s": stats["length_s"], "median_shot_s": stats["median_shot_s"],
                "cuts_per_second": stats["cuts_per_second"], "words_per_second": stats["words_per_second"],
                "first_3s_said": stats["first_3s_said"], "takeaways": None})
    idx_p.write_text(json.dumps(idx, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"{name}: {dur:.1f}s, {len(cuts)} cuts (median shot {stats['median_shot_s']}s), {stats['words_per_second']} words/s")
    print(f"hook: \"{stats['first_3s_said']}\"")
    print(f"look at: {out / 'hook.jpg'} and {out / 'sheet.jpg'}")


if __name__ == "__main__":
    main()
