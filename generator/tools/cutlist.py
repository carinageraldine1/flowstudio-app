#!/usr/bin/env python3
"""
cutlist.py - turn a teleprompter recording into a rough cut, following the script.

The founder reads the script from the teleprompter, usually with restarts and retakes.
This tool lines the word-timed transcript up against the script's beats, keeps the LAST
clean take of every beat, trims the silence around it from the voice energy, snaps every
cut to the frame grid and writes the cut list the video edit is built from.

Because the script is known, nothing here guesses what the founder meant to say: a take
is a run of transcript words that matches a beat's spoken line. Words that match no beat
(chatter, "wait, again") are left out and listed.

Usage
  python cutlist.py --script data/scripts/<idea>.json --transcript work/transcript.json \
      --audio work/talking-head.mp4 --fps 30 --out work/cutlist.json
  python cutlist.py ... --gap 0.12 --min-score 0.7 --report

Transcript formats read: a list of words [{text|word, start, end}], whisper JSON
({segments: [{words: [...]}]}), or {words: [...]}. Times in seconds.

Output (cutlist.json)
  segments  one per kept piece of speech, in script order:
            {beat, src_in, src_out, out_start, out_end, words:[{text, out_start, out_end}]}
  beats     per script beat: out_start, out_end, take used, takes found, score,
            on_screen, emphasis and the emphasis word's time in the cut
  dropped   transcript words left out (retakes, chatter)
  flags     things a person should look at (missing beat, weak match, clipped word risk)
"""

import argparse
import difflib
import json
import math
import re
import subprocess
import sys
import unicodedata

NUM_WORDS = {
    "zero": "0", "one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6",
    "seven": "7", "eight": "8", "nine": "9", "ten": "10", "eleven": "11", "twelve": "12",
    "thirteen": "13", "fourteen": "14", "fifteen": "15", "sixteen": "16", "seventeen": "17",
    "eighteen": "18", "nineteen": "19", "twenty": "20", "thirty": "30", "forty": "40",
    "fifty": "50", "sixty": "60", "seventy": "70", "eighty": "80", "ninety": "90",
    "hundred": "100", "first": "1st", "second": "2nd", "third": "3rd",
    # Romanian
    "unu": "1", "doi": "2", "trei": "3", "patru": "4", "cinci": "5", "sase": "6", "sapte": "7",
    "opt": "8", "noua": "9", "zece": "10", "douazeci": "20", "treizeci": "30", "suta": "100",
}
FILLERS = {"um", "uh", "erm", "hmm", "mm", "ah", "eh", "ăă", "aa", "îm", "deci"}
WORD_RE = re.compile(r"[\w$%]+", re.UNICODE)


def norm_tokens(text):
    """Lower case, no diacritics, no punctuation, number words as digits."""
    t = unicodedata.normalize("NFKD", str(text)).encode("ascii", "ignore").decode().lower()
    t = re.sub(r"(?<=\d),(?=\d)", "", t)
    t = t.replace("'", "").replace("’", "")
    out = []
    for w in WORD_RE.findall(t):
        out.append(NUM_WORDS.get(w, w))
    return out


def load_words(path):
    data = json.load(open(path, encoding="utf-8"))
    if isinstance(data, dict):
        if "words" in data and isinstance(data["words"], list):
            raw = data["words"]
        elif "segments" in data:
            raw = [w for s in data["segments"] for w in s.get("words", [])]
        elif "transcript" in data and isinstance(data["transcript"], list):
            raw = data["transcript"]
        else:
            sys.exit(f"cutlist: don't know this transcript shape: keys {list(data)[:8]}")
    else:
        raw = data
    words = []
    for w in raw:
        text = (w.get("text") or w.get("word") or "").strip()
        if not text or w.get("start") is None or w.get("end") is None:
            continue
        toks = norm_tokens(text)
        if not toks:
            continue
        # A transcript entry with two tokens ("don't" -> "dont" is one; "10x" stays one) is
        # split so each token can match; they share the entry's time evenly.
        s, e = float(w["start"]), float(w["end"])
        step = (e - s) / len(toks)
        for i, tok in enumerate(toks):
            words.append({"text": text if len(toks) == 1 else tok, "tok": tok,
                          "start": s + i * step, "end": s + (i + 1) * step})
    words.sort(key=lambda w: w["start"])
    return words


def find_takes(beat_toks, words, min_score):
    """Every run of transcript words that reads as this beat. Returns [(score, i0, i1, matched_idx)]."""
    n = len(beat_toks)
    toks = [w["tok"] for w in words]
    cands = []
    first = set(beat_toks[:3])
    for i in range(len(toks)):
        if toks[i] not in first:
            continue
        win = toks[i:i + n + max(3, n // 2)]
        sm = difflib.SequenceMatcher(None, beat_toks, win, autojunk=False)
        blocks = [b for b in sm.get_matching_blocks() if b.size]
        if not blocks:
            continue
        matched = sum(b.size for b in blocks)
        score = matched / n
        if score < min_score:
            continue
        j0 = blocks[0].b
        j1 = blocks[-1].b + blocks[-1].size - 1
        idx = [i + b.b + k for b in blocks for k in range(b.size)]
        cands.append((score, i + j0, i + j1, idx))
    # keep the best non-overlapping runs
    cands.sort(key=lambda c: (-c[0], c[1]))
    taken, out = set(), []
    for c in cands:
        span = set(range(c[1], c[2] + 1))
        if span & taken:
            continue
        taken |= span
        out.append(c)
    out.sort(key=lambda c: c[1])
    return out


def pick_take(takes):
    """The last clean take: the latest one that scores within 10% of the best."""
    if not takes:
        return None
    best = max(t[0] for t in takes)
    good = [t for t in takes if t[0] >= best - 0.1]
    return good[-1]


def energy_db(path, rate=16000, win=0.01):
    """Voice energy in dB, one value per 10 ms window, read through ffmpeg."""
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(rate), "-f", "s16le", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    import array
    a = array.array("h")
    a.frombytes(raw[: len(raw) // 2 * 2])
    n = int(rate * win)
    out = []
    for i in range(0, len(a) - n + 1, n):
        chunk = a[i:i + n]
        ms = sum(x * x for x in chunk) / n
        out.append(10 * math.log10(ms / (32768.0 ** 2)) if ms > 0 else -120.0)
    return out


def refine(edge_t, direction, env, thr, limit, bound):
    """Move a cut outward while the voice is still above the threshold (word tails, breaths in),
    never past `limit` seconds and never past `bound` (the neighbouring word)."""
    if env is None:
        return edge_t
    t = edge_t
    step = 0.01 * direction
    moved = 0.0
    while moved < limit:
        nt = t + step
        if (direction > 0 and nt >= bound) or (direction < 0 and nt <= bound):
            break
        i = int(nt / 0.01)
        if i < 0 or i >= len(env) or env[i] < thr:
            break
        t, moved = nt, moved + 0.01
    return t


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--script", required=True, help="data/scripts/<idea>.json")
    ap.add_argument("--transcript", required=True)
    ap.add_argument("--audio", help="the recording, to trim cuts from the voice energy (recommended)")
    ap.add_argument("--fps", type=float, default=30)
    ap.add_argument("--gap", type=float, default=0.10, help="silence kept between beats, seconds")
    ap.add_argument("--max-pause", type=float, default=0.45, help="pauses inside a beat longer than this are cut down to --gap")
    ap.add_argument("--min-score", type=float, default=0.7, help="share of a beat's words a take must contain")
    ap.add_argument("--duration", type=float, help="length of the recording (clamps the last cut)")
    ap.add_argument("--out", help="write the cut list here (default: stdout)")
    ap.add_argument("--report", action="store_true", help="print a readable summary to stderr")
    a = ap.parse_args()

    script = json.load(open(a.script, encoding="utf-8"))
    words = load_words(a.transcript)
    if not words:
        sys.exit("cutlist: the transcript has no timed words")

    env = thr = None
    if a.audio:
        env = energy_db(a.audio)
        srt = sorted(env)
        floor = srt[int(len(srt) * 0.1)]
        speech = srt[int(len(srt) * 0.9)]
        thr = max(floor + 8, speech - 30, -55)
        if a.duration is None:
            a.duration = len(env) * 0.01
    dur = a.duration or (words[-1]["end"] + 1)
    fr = 1.0 / a.fps

    used = set()
    beats_out, pieces, flags = [], [], []
    for bi, beat in enumerate(script["beats"]):
        btoks = [t for t in norm_tokens(beat["spoken"]) if t not in FILLERS]
        takes = find_takes(btoks, words, a.min_score) if btoks else []
        take = pick_take(takes)
        info = {"beat": bi, "section": beat.get("section"), "spoken": beat["spoken"],
                "on_screen": beat.get("on_screen"), "emphasis": beat.get("emphasis"),
                "shot": beat.get("shot"), "takes_found": len(takes)}
        if not take:
            info["missing"] = True
            flags.append(f"beat {bi} ('{beat['spoken'][:40]}') not found in the recording")
            beats_out.append(info)
            continue
        score, i0, i1, idx = take
        info["score"] = round(score, 2)
        info["take"] = takes.index(take) + 1
        if score < 0.85:
            flags.append(f"beat {bi}: only {round(score * 100)}% of the words matched - listen to it")
        if len(takes) > 1:
            info["retakes_dropped"] = len(takes) - 1
        tw = words[i0:i1 + 1]
        used.update(range(i0, i1 + 1))
        # split the take where the founder paused too long
        runs, cur = [], [tw[0]]
        for w in tw[1:]:
            if w["start"] - cur[-1]["end"] > a.max_pause:
                runs.append(cur)
                cur = [w]
            else:
                cur.append(w)
        runs.append(cur)
        for r in runs:
            prev_end = words[i0 - 1]["end"] if i0 > 0 and r is runs[0] else r[0]["start"] - 1.0
            next_start = words[i1 + 1]["start"] if i1 + 1 < len(words) and r is runs[-1] else r[-1]["end"] + 1.0
            s = refine(r[0]["start"], -1, env, thr, 0.15, max(prev_end, 0))
            e = refine(r[-1]["end"], +1, env, thr, 0.30, min(next_start, dur))
            s = max(0.0, s - a.gap / 2)
            e = min(dur, e + a.gap / 2)
            # never inside a neighbouring word
            s = max(s, prev_end) if prev_end < r[0]["start"] else s
            e = min(e, next_start) if next_start > r[-1]["end"] else e
            s = math.floor(s / fr + 1e-6) * fr
            e = math.ceil(e / fr - 1e-6) * fr
            if e - r[-1]["end"] < 0.03:
                flags.append(f"beat {bi}: the cut after '{r[-1]['text']}' is tight - check the word isn't clipped")
            pieces.append({"beat": bi, "src_in": round(s, 4), "src_out": round(e, 4), "words": r})
        beats_out.append(info)

    # lay the pieces end to end, in script order
    # count in whole frames so every cut stays on the frame grid
    f = 0
    segments = []
    for p in pieces:
        nf = round((p["src_out"] - p["src_in"]) * a.fps)
        t, d = f / a.fps, nf / a.fps
        seg = {"beat": p["beat"], "src_in": p["src_in"], "src_out": round(p["src_in"] + d, 4),
               "out_start": round(t, 4), "out_end": round(t + d, 4),
               "words": [{"text": w["text"], "out_start": round(t + w["start"] - p["src_in"], 3),
                          "out_end": round(t + w["end"] - p["src_in"], 3)} for w in p["words"]]}
        segments.append(seg)
        f += nf
    total = round(f / a.fps, 4)

    for b in beats_out:
        segs = [s for s in segments if s["beat"] == b["beat"]]
        if not segs:
            continue
        b["out_start"], b["out_end"] = segs[0]["out_start"], segs[-1]["out_end"]
        emph = norm_tokens(b.get("emphasis") or "")
        if emph:
            for s in segs:
                for w in s["words"]:
                    if norm_tokens(w["text"])[:1] == emph[:1]:
                        b["emphasis_at"] = w["out_start"]
                        break
                if "emphasis_at" in b:
                    break

    dropped = [{"text": w["text"], "start": round(w["start"], 2)} for i, w in enumerate(words) if i not in used]
    out = {"script": a.script, "fps": a.fps, "gap": a.gap, "duration": total,
           "source_duration": round(dur, 3), "segments": segments, "beats": beats_out,
           "dropped_words": len(dropped), "dropped": dropped[:200], "flags": flags}
    txt = json.dumps(out, ensure_ascii=False, indent=2)
    if a.out:
        open(a.out, "w", encoding="utf-8").write(txt + "\n")
    else:
        print(txt)

    if a.report or a.out:
        found = sum(1 for b in beats_out if not b.get("missing"))
        print(f"cut: {total:.2f} s from {dur:.1f} s of recording | beats {found}/{len(beats_out)} | "
              f"segments {len(segments)} | words left out {len(dropped)}", file=sys.stderr)
        tgt = script.get("target_seconds")
        if tgt and abs(total - tgt) > tgt * 0.35:
            print(f"  note: the script aimed for about {tgt} s", file=sys.stderr)
        for f in flags:
            print("  flag: " + f, file=sys.stderr)


if __name__ == "__main__":
    main()
