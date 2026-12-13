#!/usr/bin/env python3
"""
scriptlint.py - pass/fail writing checks on a finished /script JSON.

The rules a script keeps breaking get checked here instead of repeated in the
prompt. Every FAIL must be fixed before the script is saved.

  1. card echo     an on-screen card that copies 4+ spoken words in a row, or runs over 6 words
  2. filler        filler words in a spoken line ("practic", "sincer", "basically", ...)
  3. weak ending   a hook or final line that ends on a throwaway word instead of the key word
  4. closing line  the last spoken line runs over 12 words
  5. time budget   hook over 20% of the run time, or cta + loop over 25%

Usage
  python generator/tools/scriptlint.py data/scripts/<idea-id>.json
"""

import json
import re
import sys

WORD_RE = re.compile(r"[^\W_][\w'’-]*")

FILLER = {
    "en": ["basically", "honestly", "literally", "actually", "you know", "i think", "i mean",
           "kind of", "sort of", "just to be clear", "at the end of the day", "so yeah"],
    "ro": ["practic", "sincer", "efectiv", "știi", "stii", "cumva", "un pic", "adică", "adica",
           "eu cred că", "eu cred ca", "la final de zi", "de fapt", "pur și simplu", "pur si simplu"],
}
WEAK_END = {
    "en": {"it", "that", "this", "things", "stuff", "now", "too", "here", "there", "about", "of", "to", "for", "with"},
    "ro": {"asta", "aia", "acum", "aici", "acolo", "lucruri", "chestii", "și", "si", "de", "la", "cu", "pe", "în", "in"},
}
CARD_MAX = 6
CLOSE_MAX = 12
HOOK_SHARE = 0.20
CLOSE_SHARE = 0.25


def words(s):
    return [w.lower() for w in WORD_RE.findall(s or "")]


def main(path):
    d = json.load(open(path, encoding="utf-8"))
    lang = "ro" if d.get("language", "en").startswith("ro") else "en"
    beats = d["beats"]
    fails = []

    for i, b in enumerate(beats):
        spoken, card = b.get("spoken", ""), b.get("on_screen")
        if card:
            cw = words(card)
            if len(cw) > CARD_MAX:
                fails.append(f"beat {i} card echo: card has {len(cw)} words (max {CARD_MAX}): {card!r}")
            elif len(cw) >= 4 and f" {' '.join(cw)} " in f" {' '.join(words(spoken))} ":
                fails.append(f"beat {i} card echo: card copies the spoken line word for word: {card!r}")
        low = " " + " ".join(words(spoken)) + " "
        for f in FILLER[lang]:
            if f" {f} " in low:
                fails.append(f"beat {i} filler: {f!r} in {spoken!r}")

    first_hook = next((b for b in beats if b["section"] == "hook"), beats[0])
    for label, b in (("hook", first_hook), ("final line", beats[-1])):
        w = words(b["spoken"])
        if w and w[-1] in WEAK_END[lang]:
            fails.append(f"weak ending: {label} ends on {w[-1]!r}; put the key word last: {b['spoken']!r}")

    n = len(words(beats[-1]["spoken"]))
    if n > CLOSE_MAX:
        fails.append(f"closing line: {n} words (max {CLOSE_MAX}): {beats[-1]['spoken']!r}")

    total = beats[-1]["end"] - beats[0]["start"]
    share = lambda secs: sum(b["end"] - b["start"] for b in beats if b["section"] in secs) / total
    if share({"hook"}) > HOOK_SHARE:
        fails.append(f"time budget: hook is {share({'hook'}):.0%} of the run time (max {HOOK_SHARE:.0%})")
    if share({"cta", "loop"}) > CLOSE_SHARE:
        fails.append(f"time budget: cta + loop is {share({'cta', 'loop'}):.0%} of the run time (max {CLOSE_SHARE:.0%})")

    for f in fails:
        print("FAIL", f)
    print(f"{len(fails)} fail(s)" if fails else "PASS")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
