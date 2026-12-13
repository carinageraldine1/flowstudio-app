#!/usr/bin/env python3
"""Final review gate: the finished Reel is handed back only after an independent critic passed it.

    python generator/tools/critic_gate.py data/edits/<idea-id> --brief    # writes output/checks/critic-brief.md
    python generator/tools/critic_gate.py data/edits/<idea-id>            # checks output/checks/critic.json

The agent that edited the video does not grade it. After finish.py, start a separate reviewer
(a subagent, fresh context) with critic-brief.md. It looks at the real frames and writes
output/checks/critic.json:

  { "critic": "independent", "final_sha256": "<from the brief>", "verdict": "pass" | "revise",
    "hard_failures": [], "scores": { <every key in SCORES>: 0-10 }, "notes": ["beat 3: ...", ...] }

Pass needs: critic independent, the hash matching output/final.mp4 (so a re-render needs a new
review), no hard failures, every score >= 8, average >= 8.5, and finish.py's problems fixed or waived by the critic with a reason.
Writes the result into output/checks/report.json as "final_review"; exit 1 if it does not pass.

Gate idea after Promptible's remotion-motion-graphics-skill (MIT) and OpenMontage's final self-review
(AGPL, idea only); own implementation.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

SCORES = {
    'hook_frame': 'frame 0-1 s: founder + hook headline, reads instantly, makes you stay',
    'face_framing': 'face centred and whole in every face/punch/card-top frame (no half face, no chin cut, eyes in the upper third)',
    'readability': 'every text readable on a phone at arm\'s length; inside the safe zone (y 230-1440, right 230 px clear); not over the face or mouth',
    'on_the_word': 'each graphic/headline appears on the word that names it, not early or late',
    'motion_causality': 'motion shows cause -> effect or state change; no decorative pops; graphics fully in on their first frame',
    'pace': 'a visual change every 1.2-2.5 s, nothing static over ~3 s, face between graphic runs',
    'consistency': 'one accent, one canvas, one caption style; matches the founder\'s style.md and feedback.md',
    'restraint': 'no glow/neon/gradient wash unless the founder chose it, no restating the spoken sentence on screen, no invented numbers',
}
HARD = [
    'face cut off or off-centre in a talking-head frame',
    'text cut off at an edge, over the mouth, or two text layers fighting',
    'a blank or half-empty card on screen',
    'a number, result or claim on screen the script does not say',
    'lips visibly out of sync with the voice',
    'a beat of the script missing or a line said twice',
]


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('job')
    ap.add_argument('--brief', action='store_true')
    a = ap.parse_args()
    job = Path(a.job)
    final, checks = job / 'output/final.mp4', job / 'output/checks'
    if not final.exists():
        sys.exit('no output/final.mp4: run finish.py first')
    rep_f = checks / 'report.json'
    report = json.loads(rep_f.read_text(encoding='utf-8')) if rep_f.exists() else {}

    if a.brief:
        frames = sorted(p.name for p in checks.glob('enter-*.jpg'))
        txt = f"""# Independent review: {job.name}

You did not make this edit. Judge only what you see and hear in the files; ignore the editor's explanations.

Look at (paths are inside {job.as_posix()}):
- output/checks/contact-1fps.jpg (one frame a second) and the entrance strips: {', '.join(frames) or 'none'}
- work/plan.json and output/edit-notes.md (what each beat is meant to show)
- data/scripts/{job.name}.json (what is said; the only source of numbers and claims)
- data/styles/<profile>/style.md and feedback.md if they exist (the founder's past notes are rules)
- output/checks/report.json (finish.py: loudness, words heard, problems)
- if you need a closer look: ffmpeg -ss <t> -i output/final.mp4 -frames:v 1 <scratch>.jpg

Hard failures (any one means verdict "revise"):
""" + ''.join(f'- {h}\n' for h in HARD) + """
Scores, integer 0-10 each (pass: all >= 8 and average >= 8.5):
""" + ''.join(f'- `{k}`: {v}\n' for k, v in SCORES.items()) + f"""
Write {(checks / 'critic.json').as_posix()} exactly as:
{{"critic": "independent", "final_sha256": "{sha(final)}", "verdict": "pass or revise", "hard_failures": [], "scores": {{{', '.join(f'"{k}": 0' for k in SCORES)}}}, "notes": ["beat N (t s): what is wrong and the fix"]}}
Be strict: a clean but generic edit is an 8 at most. Notes name the beat and the fix.
A finish.py problem you checked and found harmless (say, a beat "0% heard" because the founder said the line
in other words): add "waived": {{"<the exact problem text>": "why it is fine"}}.
"""
        (checks / 'critic-brief.md').write_text(txt, encoding='utf-8')
        print(f'brief: {(checks / "critic-brief.md").as_posix()}')
        return

    cf = checks / 'critic.json'
    fails = []
    if not cf.exists():
        fails.append('no critic.json: run the independent review (critic_gate.py --brief)')
        c = {}
    else:
        c = json.loads(cf.read_text(encoding='utf-8'))
        if c.get('critic') != 'independent':
            fails.append('critic must be "independent"')
        if c.get('final_sha256') != sha(final):
            fails.append('critic.json reviewed another render: review the current final.mp4')
        if c.get('verdict') != 'pass':
            fails.append(f'critic verdict: {c.get("verdict")}')
        fails += [f'hard failure: {h}' for h in c.get('hard_failures') or []]
        vals = []
        for k in SCORES:
            v = (c.get('scores') or {}).get(k)
            if not isinstance(v, int) or not 0 <= v <= 10:
                fails.append(f'score missing/invalid: {k}')
            else:
                vals.append(v)
                if v < 8:
                    fails.append(f'{k} {v} < 8')
        if len(vals) == len(SCORES) and sum(vals) / len(vals) < 8.5:
            fails.append(f'average {sum(vals) / len(vals):.2f} < 8.5')
    # finish.py problems count unless the critic listened and waived one with a reason (e.g. a line said in other words)
    waived = c.get('waived') or {}
    fails += [f'finish.py: {h}' for h in report.get('problems', []) if h not in waived]
    avg = round(sum((c.get('scores') or {}).values()) / len(SCORES), 2) if c.get('scores') else None
    report['final_review'] = {'status': 'pass' if not fails else 'revise', 'average': avg, 'failures': fails, 'notes': c.get('notes', [])}
    if rep_f.exists():
        rep_f.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print('final review:', 'PASS' if not fails else 'REVISE', f'(average {avg})' if avg is not None else '')
    for f in fails:
        print('  -', f)
    for n in c.get('notes', []):
        print('  note:', n)
    sys.exit(0 if not fails else 1)


if __name__ == '__main__':
    main()
