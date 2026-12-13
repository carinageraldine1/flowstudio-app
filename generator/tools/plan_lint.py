#!/usr/bin/env python3
"""Lint an edit plan before the storyboard: does it read as an edit, or as a slideshow?

    python generator/tools/plan_lint.py data/edits/<idea-id> [--json]

Reads work/plan.json + work/cutlist.json (+ data/scripts/<idea-id>.json for claims) and scores six
risks 0-5 (0 = none):
  repetition      same layout too often / 3 in a row / two face beats in a row
  decorative      a graphic whose props share no word with what is said in its beat
  weak_motion     a shot held over 3 s with nothing changing (face or punch), pace slower than 1 change / 2.5 s
  text_heavy      too many beats that are only words on screen (kinetic text templates + headline-only)
  claims          a number in a graphic that the script never says
  structure       beat 0 not on the face, a full-frame graphic under 1.5 s, graphic density off
Verdict: strong (max <= 1), ok (max 2), revise (max 3), fail (any 4+). Exit 1 on fail.

Method after OpenMontage's slideshow-risk / variation idea (AGPL; nothing copied, own implementation).
"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
# templates that are words on screen, not a picture of the idea (kinetic text); CTA and numbers are not
TEXT_ONLY = {'e01-kinetic-quote', 'e04-highlight-phrase', 'e05-karaoke-captions', 'e07-outline-statement', 'e08-flicker-title',
             'e09-chapter-title', 'e11-stacked-words', 'e12-question-hook', 'e13-stamp'}
RESTATE_OK = {'e06-cta-button', 'a01-article-highlight', 'a02-quote-card'}  # the CTA and quoted sources may repeat words
STOP = set('a an the and or but to of in on for with your you we our it is are be that this was not no'.split())


def words(s):
    return {w for w in re.findall(r"[a-z0-9']+", str(s).lower()) if w not in STOP and len(w) > 2}


def flat(v):
    if isinstance(v, dict):
        return ' '.join(flat(x) for x in v.values())
    if isinstance(v, (list, tuple)):
        return ' '.join(flat(x) for x in v)
    return str(v)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('job')
    ap.add_argument('--json', action='store_true')
    a = ap.parse_args()
    job = Path(a.job)
    plan = json.loads((job / 'work/plan.json').read_text(encoding='utf-8'))
    cut = json.loads((job / 'work/cutlist.json').read_text(encoding='utf-8'))
    script_f = ROOT / 'data/scripts' / f'{job.name}.json'
    script_text = ''
    if script_f.exists():
        s = json.loads(script_f.read_text(encoding='utf-8'))
        script_text = flat([b.get('spoken', '') + ' ' + str(b.get('on_screen') or '') for b in s.get('beats', [])]) + ' ' + flat(s.get('cta', ''))

    pb = {b['beat']: b for b in plan.get('beats', [])}
    beats = [b for b in cut['beats'] if b.get('out_start') is not None]
    total = cut.get('duration') or (beats[-1]['out_end'] if beats else 0)
    rows = []
    for b in beats:
        p = pb.get(b['beat'], {})
        g = p.get('graphic') or {}
        rows.append({'beat': b['beat'], 'layout': p.get('layout', 'face'), 'id': g.get('id'), 'props': g.get('props', {}),
                     'dur': b['out_end'] - b['out_start'], 'said': b.get('spoken', ''), 'on_screen': b.get('on_screen')})

    notes = {k: [] for k in ['repetition', 'decorative', 'weak_motion', 'text_heavy', 'claims', 'structure']}
    score = dict.fromkeys(notes, 0)
    n = len(rows) or 1

    # repetition
    lay = [r['layout'] for r in rows]
    top = max(set(lay), key=lay.count) if lay else None
    if lay and lay.count(top) / n > 0.5:
        score['repetition'] += 2; notes['repetition'].append(f'{lay.count(top)}/{n} beats are `{top}`')
    for i in range(len(lay) - 2):
        if lay[i] == lay[i + 1] == lay[i + 2]:
            score['repetition'] += 2; notes['repetition'].append(f'3 `{lay[i]}` in a row from beat {rows[i]["beat"]}'); break
    for i in range(len(lay) - 1):
        if lay[i] == lay[i + 1] == 'face':
            score['repetition'] += 2; notes['repetition'].append(f'two `face` beats in a row (beats {rows[i]["beat"]}, {rows[i+1]["beat"]}): make one `punch`')
    ids = [r['id'] for r in rows if r['id']]
    if len(ids) != len(set(ids)):
        score['repetition'] += 1; notes['repetition'].append('the same graphic is used twice')

    # decorative + claims
    for r in rows:
        if not r['id']:
            continue
        pw = words(flat(r['props']))
        if pw and not (pw & (words(r['said']) | words(r['on_screen'] or ''))):
            score['decorative'] += 2; notes['decorative'].append(f'beat {r["beat"]} `{r["id"]}` shares no word with what is said there: is it on the word?')
        for num in re.findall(r'\d[\d.,]*', flat(r['props'])):
            if script_text and num.strip('.,') not in script_text:
                score['claims'] += 4; notes['claims'].append(f'beat {r["beat"]} `{r["id"]}` shows {num}, which the script never says')

    # weak motion / pace
    for r in rows:
        if r['layout'] in ('face', 'punch') and r['dur'] > 3.0:
            score['weak_motion'] += 1; notes['weak_motion'].append(f'beat {r["beat"]} holds `{r["layout"]}` {r["dur"]:.1f} s: split it face/punch or add a card')
    if total and n and total / n > 2.5:
        score['weak_motion'] += 2; notes['weak_motion'].append(f'one change every {total / n:.1f} s (aim 1.2-2.5 s)')

    # text-heavy: beats that are only words on screen
    text_beats = sum(1 for r in rows if r['id'] in TEXT_ONLY)
    graphic_beats = sum(1 for r in rows if r['id'])
    if graphic_beats and text_beats / graphic_beats > 0.5:
        score['text_heavy'] += 3; notes['text_heavy'].append(f'{text_beats}/{graphic_beats} graphics are kinetic text: show the thing, not the sentence')
    for r in rows:
        if r['id'] and r['id'] not in RESTATE_OK and r['said'] and len(words(r['said'])) >= 4 and len(words(r['said']) & words(flat(r['props']))) / len(words(r['said'])) >= 0.7:
            score['text_heavy'] += 2; notes['text_heavy'].append(f'beat {r["beat"]} `{r["id"]}` repeats the spoken line on screen: never restate the voice-over')

    # structure
    if rows and rows[0]['layout'] != 'face':
        score['structure'] += 4; notes['structure'].append('beat 0 must be `face` (frame 0 = founder + hook headline)')
    for r in rows:
        if r['layout'] == 'graphic' and r['dur'] < 1.5:
            score['structure'] += 2; notes['structure'].append(f'beat {r["beat"]} full-frame graphic only {r["dur"]:.1f} s: use card-top or a headline')
    if total:
        per = total / max(graphic_beats, 1)
        if graphic_beats == 0 or per > 10:
            score['structure'] += 2; notes['structure'].append(f'{graphic_beats} graphics in {total:.0f} s (aim one per 6-8 s)')
        elif per < 3.5:
            score['structure'] += 1; notes['structure'].append(f'{graphic_beats} graphics in {total:.0f} s: busy, keep the face between them')

    score = {k: min(5, v) for k, v in score.items()}
    worst = max(score.values()) if score else 0
    verdict = 'fail' if worst >= 4 else 'revise' if worst == 3 else 'ok' if worst == 2 else 'strong'
    out = {'verdict': verdict, 'scores': score, 'notes': {k: v for k, v in notes.items() if v}}
    if a.json:
        print(json.dumps(out, indent=2, ensure_ascii=False))
    else:
        print(f'plan: {verdict}  ' + '  '.join(f'{k} {v}' for k, v in score.items()))
        for k, v in out['notes'].items():
            for line in v:
                print(f'  {k}: {line}')
    sys.exit(1 if verdict == 'fail' else 0)


if __name__ == '__main__':
    main()
