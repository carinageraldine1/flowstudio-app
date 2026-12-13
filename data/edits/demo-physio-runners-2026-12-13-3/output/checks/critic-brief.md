# Independent review: demo-physio-runners-2026-12-13-3

You did not make this edit. Judge only what you see and hear in the files; ignore the editor's explanations.

Look at (paths are inside data/edits/demo-physio-runners-2026-12-13-3):
- output/checks/contact-1fps.jpg (one frame a second) and the entrance strips: enter-000.00.jpg, enter-001.93.jpg, enter-003.20.jpg, enter-005.80.jpg, enter-007.40.jpg, enter-008.73.jpg, enter-011.70.jpg, enter-013.90.jpg, enter-016.23.jpg, enter-018.63.jpg, enter-019.70.jpg
- work/plan.json and output/edit-notes.md (what each beat is meant to show)
- data/scripts/demo-physio-runners-2026-12-13-3.json (what is said; the only source of numbers and claims)
- data/styles/<profile>/style.md and feedback.md if they exist (the founder's past notes are rules)
- output/checks/report.json (finish.py: loudness, words heard, problems)
- if you need a closer look: ffmpeg -ss <t> -i output/final.mp4 -frames:v 1 <scratch>.jpg

Hard failures (any one means verdict "revise"):
- face cut off or off-centre in a talking-head frame
- text cut off at an edge, over the mouth, or two text layers fighting
- a blank or half-empty card on screen
- a number, result or claim on screen the script does not say
- lips visibly out of sync with the voice
- a beat of the script missing or a line said twice

Scores, integer 0-10 each (pass: all >= 8 and average >= 8.5):
- `hook_frame`: frame 0-1 s: founder + hook headline, reads instantly, makes you stay
- `face_framing`: face centred and whole in every face/punch/card-top frame (no half face, no chin cut, eyes in the upper third)
- `readability`: every text readable on a phone at arm's length; inside the safe zone (y 230-1440, right 230 px clear); not over the face or mouth
- `on_the_word`: each graphic/headline appears on the word that names it, not early or late
- `motion_causality`: motion shows cause -> effect or state change; no decorative pops; graphics fully in on their first frame
- `pace`: a visual change every 1.2-2.5 s, nothing static over ~3 s, face between graphic runs
- `consistency`: one accent, one canvas, one caption style; matches the founder's style.md and feedback.md
- `restraint`: no glow/neon/gradient wash unless the founder chose it, no restating the spoken sentence on screen, no invented numbers

Write data/edits/demo-physio-runners-2026-12-13-3/output/checks/critic.json exactly as:
{"critic": "independent", "final_sha256": "3c21ab61fc8c13c8ef9a7a7270a9800173f7f389872fbb86bf24e6ab789f36a3", "verdict": "pass or revise", "hard_failures": [], "scores": {"hook_frame": 0, "face_framing": 0, "readability": 0, "on_the_word": 0, "motion_causality": 0, "pace": 0, "consistency": 0, "restraint": 0}, "notes": ["beat N (t s): what is wrong and the fix"]}
Be strict: a clean but generic edit is an 8 at most. Notes name the beat and the fix.
A finish.py problem you checked and found harmless (say, a beat "0% heard" because the founder said the line
in other words): add "waived": {"<the exact problem text>": "why it is fine"}.
