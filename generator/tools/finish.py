#!/usr/bin/env python3
"""
finish.py - master the render and check the finished file, not the preview.

  python finish.py data/edits/<idea-id> [--render output/render.mp4] [--version 2] [--language en]

1. Master: two-pass loudnorm to -14 LUFS, true peak -1 dBTP; the picture is copied untouched.
   Writes output/final.mp4 (or final-v<N>.mp4 with --version, so earlier versions stay).
2. Sound: loudness of the whole file, the first 3 s (the hook) and the last 3 s.
   Music under voice: compares the voice recording's loudness with the music file at the
   plan's volume. The voice should sit at least 12 LU above the music (aim 15-20).
3. Words: transcribes the final file and checks every script beat is still there (the same
   matcher cutlist.py uses), so a clipped word or a missing line shows up.
4. Frames: a contact sheet at 1 frame a second, plus 4 frames a second for the first half
   second of every graphic, headline and B-roll clip (where a blank or late card hides).
   Read them: this tool can't judge a picture.

Writes output/checks/report.json and prints a summary. Exit code 1 if a hard check failed.
"""

import argparse
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cutlist  # noqa: E402

TARGET_LUFS, TARGET_TP = -14.0, -1.0


def ff(args, **kw):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats"] + args, capture_output=True, text=True, **kw)


def loudness(path, start=None, dur=None):
    pre = []
    if start is not None:
        pre += ["-ss", str(max(0, start))]
    if dur is not None:
        pre += ["-t", str(dur)]
    r = ff(pre + ["-i", path, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"])
    txt = r.stderr
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", txt)
    p = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", txt)
    return {"lufs": float(i[-1]) if i else None, "true_peak": float(p[-1]) if p else None}


def duration(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                       capture_output=True, text=True)
    return float(r.stdout.strip() or 0)


def master(src, dst):
    r = ff(["-i", src, "-vn", "-af", f"loudnorm=I={TARGET_LUFS}:TP={TARGET_TP}:LRA=11:print_format=json", "-f", "null", "-"])
    m = json.loads(r.stderr[r.stderr.rindex("{"):r.stderr.rindex("}") + 1])
    af = (f"loudnorm=I={TARGET_LUFS}:TP={TARGET_TP}:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    r = ff(["-y", "-i", src, "-c:v", "copy", "-af", af, "-ar", "48000", "-c:a", "aac", "-b:a", "192k",
            "-movflags", "+faststart", dst])
    if r.returncode:
        sys.exit("finish: mastering failed\n" + r.stderr[-800:])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("job")
    ap.add_argument("--render", default="output/render.mp4")
    ap.add_argument("--version", type=int)
    ap.add_argument("--language", default=None)
    ap.add_argument("--model", default="small")
    ap.add_argument("--skip-words", action="store_true")
    a = ap.parse_args()
    J = lambda *p: os.path.join(a.job, *p)  # noqa: E731

    render = J(a.render)
    if not os.path.exists(render):
        sys.exit(f"finish: no render at {render}")
    final = J("output", f"final-v{a.version}.mp4" if a.version and a.version > 1 else "final.mp4")
    checks = J("output", "checks")
    os.makedirs(checks, exist_ok=True)
    cut = json.load(open(J("work", "cutlist.json"), encoding="utf-8"))
    plan = json.load(open(J("work", "plan.json"), encoding="utf-8"))
    tl = json.load(open(J("output", "timeline.json"), encoding="utf-8"))
    report = {"final": os.path.relpath(final, a.job), "problems": [], "notes": []}
    hard = report["problems"]

    # 1. master
    master(render, final)
    d = duration(final)
    report["duration"] = round(d, 2)
    if abs(d - cut["duration"]) > 0.15:
        hard.append(f"length {d:.2f} s, the cut is {cut['duration']:.2f} s")

    # 2. sound
    whole = loudness(final)
    report["loudness"] = {"whole": whole, "hook_0_3s": loudness(final, 0, 3), "end_3s": loudness(final, d - 3, 3)}
    if whole["lufs"] is None or abs(whole["lufs"] - TARGET_LUFS) > 1.0:
        hard.append(f"loudness {whole['lufs']} LUFS, aim for {TARGET_LUFS}")
    if whole["true_peak"] is not None and whole["true_peak"] > TARGET_TP + 0.3:
        hard.append(f"true peak {whole['true_peak']} dBTP, keep it at or below {TARGET_TP}")
    if plan.get("music") and plan["music"].get("file"):
        import math
        voice = loudness(J("work", "talking-head.mp4"))["lufs"]
        music = loudness(J(plan["music"]["file"]))["lufs"]
        vol = plan["music"].get("volume", 0.12)
        if voice is not None and music is not None:
            music_at = music + 20 * math.log10(max(vol, 1e-4))
            gap = voice - music_at
            report["music_under_voice_lu"] = round(gap, 1)
            if gap < 12:
                hard.append(f"music only {gap:.1f} LU under the voice: lower the music volume (aim for 15-20 LU)")

    # 3. words
    if not a.skip_words:
        tr = J("output", "checks", "final-transcript.json")
        lang = a.language or json.load(open(cut["script"], encoding="utf-8")).get("language")
        r = subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "transcribe.py"), final,
                            "--out", tr, "--model", a.model, "--prompt-file", cut["script"]]
                           + (["--language", lang] if lang else []), capture_output=True, text=True)
        if r.returncode:
            report["notes"].append("word check skipped: " + r.stderr.strip()[-300:])
        else:
            words = cutlist.load_words(tr)
            script = json.load(open(cut["script"], encoding="utf-8"))
            kept = {b["beat"] for b in cut["beats"] if not b.get("missing")}
            beats = []
            for bi, b in enumerate(script["beats"]):
                if bi not in kept:
                    continue
                toks = [t for t in cutlist.norm_tokens(b["spoken"]) if t not in cutlist.FILLERS]
                takes = cutlist.find_takes(toks, words, 0.5)
                best = max((t[0] for t in takes), default=0)
                beats.append({"beat": bi, "spoken": b["spoken"], "heard": round(best, 2)})
                if best < 0.8:
                    hard.append(f"beat {bi} ('{b['spoken'][:40]}') only {round(best * 100)}% heard in the final file: "
                                "a clipped word or a misheard name - listen to it")
            report["words"] = beats

    # 4. frames
    ff(["-y", "-i", final, "-vf", "fps=1,scale=270:-1,tile=6x5", "-frames:v", "1", os.path.join(checks, "contact-1fps.jpg")])
    starts = sorted({c["start"] for k in ("graphics", "headlines", "broll") for c in tl["tracks"][k]})
    shots = []
    for s in starts:
        out = os.path.join(checks, f"enter-{s:06.2f}.jpg")
        ff(["-y", "-ss", str(s), "-t", "0.5", "-i", final, "-vf", "fps=4,scale=360:-1,tile=2x1", "-frames:v", "1", out])
        shots.append(os.path.relpath(out, a.job))
    report["frames"] = {"contact_sheet": os.path.relpath(os.path.join(checks, "contact-1fps.jpg"), a.job), "entrances": shots}

    json.dump(report, open(os.path.join(checks, "report.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    lw = report["loudness"]["whole"]
    print(f"final: {report['final']} | {report['duration']} s | {lw['lufs']} LUFS, peak {lw['true_peak']} dBTP"
          + (f" | music {report['music_under_voice_lu']} LU under voice" if "music_under_voice_lu" in report else ""))
    if "words" in report:
        print(f"words: {sum(1 for b in report['words'] if b['heard'] >= 0.8)}/{len(report['words'])} beats heard in full")
    print(f"frames to read: {report['frames']['contact_sheet']} + {len(shots)} entrance strips in output/checks/")
    for p in hard:
        print("  problem: " + p)
    for n in report["notes"]:
        print("  note: " + n)
    sys.exit(1 if hard else 0)


if __name__ == "__main__":
    main()
