---
name: script
description: FlowStudio Reel script generator. Turns one idea from /idei (data/ideas/<slug>.json), or a raw idea typed by the founder, into a 15-60 s Instagram Reel script in the founder's voice - 3 hooks with different mechanisms, scored, an A/B test plan, timed beats with on-screen headlines, a shot list in filming order and teleprompter text - checked by local tools. If the business has no profile yet it runs the 15-question quiz first. Use when the user says /script, "write the script", "script for idea N", "scrie scriptul".
argument-hint: "<profile-slug | new> <idea-id | 1-3 | \"own idea\"> [--length 10-20|20-30|30-60] [--objective \"Get clients\"] [--angle \"...\"]"
---

# /script — Reel script from an /idei idea

Prototype of `POST /api/script`. Talk to the user in Romanian; write the script in the profile's `language`. Output must be valid per `references/script.schema.json`.

**Paths.** Files of this skill live next to this `SKILL.md`, in `.claude/skills/script/` (`quiz.md`, `references/`, `tools/`). Client data lives in `data/` in the current project folder (create folders if missing). Run tools from the project folder with `python .claude/skills/script/tools/<tool>.py` and `PYTHONIOENCODING=utf-8`; they need only the Python standard library. Write the working `.txt` files (hooks, script lines) to a scratch folder, not into `data/`. Below, `tools/` and `references/` mean this skill's folders.

**Step −1: the profile.**
- `data/profiles/<slug>.json` exists → load it, never re-ask the quiz.
- No profile (or `new`) → run the quiz in `quiz.md` (15 questions, 5 steps, Q2/Q7/Q15 required), build and save the profile as that file says, then continue.

**Step −0.5: the idea.**
- Idea id or 1-3 → take it from `history` in `data/ideas/<slug>.json` (1-3 = newest three).
- The founder typed their own idea, or there is no idea memory → turn it into one idea per `references/ideas.schema.json` (`source: "custom"`, `evidence: null`), check it against `references/rules.md`, flag problems instead of silently changing it, and append it to `history` in `data/ideas/<slug>.json` with `date` and `status: "chosen"`.

Inputs: the profile, the idea, `references/rules.md` (Format section included), `references/hooks.json`, the research file `data/research/<niche-slug>/` if the idea is `source: outlier` (keep its `structure`, copy no wording), and earlier scripts in `data/scripts/` for this profile.

The format is a founder talking to a phone camera, filmed alone. No animation, no stock-heavy edits.

## 0. The brief (what the founder picked in the studio)
Save it in `brief`. Tone is never asked here: it is always the profile's `voice.tone` (quiz Q14).

| Input | Values | What it changes |
|---|---|---|
| `objective` | Get clients (default) · Get leads · Build trust · Launch an offer · Grow followers | The payoff and the CTA framing, see below |
| `length_range` | 10-20 · 20-30 (default) · 30-60 (top plan only) | `target_seconds` and how many beats, see below |
| `angle` | optional free text, or `null` | The founder's own direction. Follow it unless it breaks `references/rules.md`; then say what you changed and why |
| `domain` | from the profile (inferred from quiz Q1-Q2: `business.one_liner`, `niche.label`), or `null` | Word choice and which real screens or objects the founder can show in shots |

Objective:
- **Get clients**: proof is the strongest beat; `cta_reason` says what the call gets them. CTA = profile CTA.
- **Get leads**: the payoff gives one useful thing now; the CTA asks for a small step (DM, comment a word that delivers something real). Never promise a resource that doesn't exist.
- **Build trust**: lead with `why_you` / `others_get_wrong`, a softer CTA (follow, save). No hard sell.
- **Launch an offer**: `what_you_do` is the body; say what it is and who it's for, no price unless the founder gave one and it isn't in `never_say`.
- **Grow followers**: the payoff promises more of this; CTA = follow, with the reason (what the next video gives them).

Length:
| `length_range` | `target_seconds` | Shape |
|---|---|---|
| 10-20 | 15 | HOOK → 1 key point → CTA. No stake or loop beat. |
| 20-30 | 25 | HOOK → STAKE → 2 key points → CTA (loop optional) |
| 30-60 | 45 | Full shape below, up to 3 key points |

Run `beats.py` with `--target` = `target_seconds`; the total must land inside the range.

## 1. Fill the 9 boxes (before any line is written)
Fill each box only from a real profile fact. If there's no fact, set it to `null` and leave it out of the script. Never invent a box to complete the set; proof is the box people fake.

| Box | From the profile |
|---|---|
| `who` | `client.ideal`, said so the viewer thinks "this is me" |
| `pain` | `client.pain` or the idea's origin, in the client's words |
| `more_pain` | what that pain costs them next |
| `others_get_wrong` | `business.difference`, without naming or knocking competitors |
| `why_you` | who the founder is, or their method |
| `proof` | `provable_claims` or a `stories` fact, said as whose it is |
| `what_you_do` | `business.services`, plainly |
| `feeling` | life after |
| `action` | the profile `cta` |

Order in the script: pain + more_pain lead → others_get_wrong / why_you → what_you_do → proof as the strongest beat → action at the end. The idea's key points are the body.

## 2. Hooks: 3 mechanisms, scored
- Write 3 hooks that pull **different levers**: the idea's `hook_formula` plus 2 others from `references/hooks.json`. Examples of different levers: result-first, pain-first, contrarian, mistake/"stop", question that names the pain, curiosity gap. Rewording the same lever doesn't count.
- Each hook has a spoken line (under 12 words, first beat 8 words or fewer) and an on-screen card (6 words or fewer).
- Run `python .claude/skills/script/tools/hookscore.py <hooks.txt>` and pick the top one. If all three are under 50, rewrite once and say so. The score filters weak hooks; it doesn't predict views.
- Every hook passes this checklist:
  1. The first spoken word comes in the first 0.5 s and is the subject ("Founders:", "Your first call..."), not filler.
  2. Frame 0 is already moving: the founder mid-gesture, holding something up, or walking in. Never a still face or a title card.
  3. The claim card lands around 1.2-1.6 s, big and high contrast, readable muted.
  4. It's about the viewer's business, not the founder or the industry in general ("you"/"your" in line 1).
  5. It works on mute.
- **Rotate**: don't use the same lever as this profile's last script in `data/scripts/`.
- `ab_test`: name the top two hooks by index. Fill `learn_if_a` and `learn_if_b`, `hold_constant` (cover, length, caption, posting time, everything after the hook) and `decide_by`: 3-second retention, not likes, checked after roughly 1,000 views each.

## 3. Write the script
Use this shape: HOOK 0-2 s → STAKE (pain) → BODY (one key point per beat, max 3) → PAYOFF (deliver what the hook promised) → CTA → LOOP (echo a hook word). Shorter lengths drop beats as the length table in section 0 says; the objective decides what the payoff and CTA do.
- Use the founder's `voice.tone` and `voice.phrases`, with contractions and short lines. Nothing they'd have to rehearse. No intro, no "in this video".
- **CTA**: one ask only. The line before it (`cta_reason`) says why to do it, and that line does more work than the ask. If the CTA is a comment keyword, it must be easy to spell and deliver something that really exists. Otherwise use the profile CTA as is. Never promise what the founder can't send.
- Read it as if out loud, then cut about 20%.

## 4. Time it
Run `python .claude/skills/script/tools/beats.py <script.txt> --target <target_seconds>` (from the brief; default 25).
- One line in the file is one beat. Split a two-sentence hook into two beats, and split any line over about 4 s.
- Write numbers as digits ("12", not "twelve"), or the tool won't count them as concrete.
- Fix every per-beat flag and rerun until clean.
- Build `beats` from `beats.py --json` (start and duration), not by hand.

## 5. On-screen text = headlines, not a transcript
- Each card is the headline of its beat, 6 words or fewer (or `null`). Never repeat the spoken line word for word.
- `emphasis` is the one word in the card to punch with bold or colour.
- **Mute pass**: read only the cards, in order. If the Reel doesn't make sense from them alone, rewrite the cards that fail and say which ones.
- Keep cards inside the safe zone (1080x1920: y 230-1440, right 230 px clear). The hook card goes up at frame 0-1.6 s, never at the bottom.

## 6. Shots
- Each beat gets a `shot`: what changes on screen. The visual changes every beat (cut-in, side angle, gesture, a real screen the founder can show with names blurred).
- `shot_list` is in **filming order**: group shots by setup so the founder films everything in one setup before moving. For each shot give the frame and `covers_beats`, and mark it `essential` or nice-to-have.
- No orphans: a shot that covers no beat gets cut.
- Only shots the founder can film alone with a phone.

## 7. Humanize and check
- Run `python .claude/skills/script/tools/humanize.py <script.txt> --report`, then `python .claude/skills/script/tools/detect.py <script.txt>`. Rewrite the structural tells it flags by hand.
- A low SPECIFICITY score when `provable_claims` is empty is expected. Report it, list the real detail the founder could add, and never invent one to raise the score.
- Self-check `references/rules.md`: nothing from `never_say`, no promises, no invented numbers.

## 8. Save and report
- Save the JSON to `data/scripts/<idea-id>.json`.
- Set the idea's status to `chosen` in history.
- Give a short Romanian summary: the chosen hook and its score, the A/B pair, the length, flags fixed, `null` boxes, and the placeholders the founder must fill.

Method notes adapted from Ootto-AI/claude-content-skills (MIT): reel-scripter, viral-hook-writer, ab-hook-tester, on-screen-text-writer, cta-writer, b-roll-shot-list and virality. See `LICENSES.md` in the package root.
