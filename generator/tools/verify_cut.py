#!/usr/bin/env python3
"""Check the cut before anyone watches it:

    python generator/tools/verify_cut.py data/edits/<idea-id> [--max-pause 0.15] [--media work/talking-head.mp4]

Reads the words of the finished file (output/checks/final-transcript.json from finish.py), or of the
rough cut rebuilt from work/cutlist.json segments when the final doesn't exist yet. Reports:
  1. dead space: any pause between words longer than --max-pause (default 0.15 s)
  2. said twice: any 4-word run that appears twice (two takes of the same line both made it in)
  3. filler: uh / um / erm
  4. read-through: the whole cut as text, to catch a line in the wrong order or a clipped ending
Exit 1 if 1-3 found anything.

Adapted from TakeOff-Team/claude-shortform-video-editor (tools/verify_cut.py, MIT).
"""
import argparse
import json
import re
import sys
from pathlib import Path

FILLER = {"uh", "um", "uhm", "erm", "er"}


def norm(w):
    return re.sub(r"[^\w']", "", w.lower())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("job")
    ap.add_argument("--max-pause", type=float, default=0.15)
    a = ap.parse_args()
    job = Path(a.job)
    final_t = job / "output" / "checks" / "final-transcript.json"
    if final_t.exists():
        words = [{"text": w["text"], "s": w["start"], "e": w["end"]} for w in json.loads(final_t.read_text(encoding="utf-8"))]
        src = "output/final.mp4"
    else:
        cut = json.loads((job / "work" / "cutlist.json").read_text(encoding="utf-8"))
        words = [{"text": w["text"], "s": w["out_start"], "e": w["out_end"]} for s in cut["segments"] for w in s["words"]]
        src = "rough cut (cutlist.json)"
    problems = 0

    gaps = [(p["e"], n["s"]) for p, n in zip(words, words[1:]) if n["s"] - p["e"] > a.max_pause]
    print(f"{src}: {len(words)} words")
    print(f"1. Dead space (pauses over {a.max_pause}s): " + ("none" if not gaps else ""))
    for s, e in gaps:
        print(f"   {s:6.2f}s - {e:6.2f}s  ({e - s:.2f}s)")
    problems += len(gaps)

    toks = [norm(w["text"]) for w in words]
    seen, rep = {}, []
    for i in range(len(toks) - 3):
        g = tuple(toks[i:i + 4])
        if not all(g):
            continue
        if g in seen and i - seen[g] >= 4:
            rep.append((" ".join(g), words[seen[g]]["s"], words[i]["s"]))
        seen.setdefault(g, i)
    print("2. Said twice: " + ("none" if not rep else ""))
    for g, t1, t2 in rep:
        print(f"   \"{g}\" at {t1:.2f}s and {t2:.2f}s")
    problems += len(rep)

    fil = [(w["text"], w["s"]) for w in words if norm(w["text"]) in FILLER]
    print("3. Filler: " + ("none" if not fil else ", ".join(f"{t}@{s:.2f}s" for t, s in fil)))
    problems += len(fil)

    print("4. Read-through:\n   " + " ".join(w["text"] for w in words))
    print("clean" if not problems else f"{problems} problem(s)")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
