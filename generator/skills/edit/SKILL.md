---
name: edit
description: FlowStudio Reel editor. Turns the founder's teleprompter recording of a /script script into a finished 1080x1920 Instagram Reel - keeps the last clean take of every line, cuts the pauses, puts the script's on-screen headlines on the right words, adds motion graphics from motion-library filled with the script's own words, B-roll, music and sound effects, renders with HyperFrames, masters to -14 LUFS and checks the finished file. Use when the user says /edit, "edit the video", "monteaza", "fa montajul" or has a recording for a script.
argument-hint: "<idea-id> [--captions headline|words|both|none] [--theme flow] [--notes \"...\"]"
---

# /edit — Reel edit from a teleprompter recording

Prototype of `POST /api/edit`. Talk to the user in Romanian. Project root: `C:\Users\Cristian\Documents\flowstudio`. Run Python with `PYTHONIOENCODING=utf-8`.

The edit follows the script, not a guess: `/script` already decided every beat's spoken line, its on-screen headline, the emphasis word and the shot. The founder read it from the teleprompter. This skill cuts that recording to the script and dresses it.

## What runs it (check once)

- `ffmpeg` / `ffprobe` on PATH.
- `python -c "import faster_whisper"`, else `pip install faster-whisper` (first run downloads the model).
- Node 18+ and `npx hyperframes --version` (renders the edit).
- Missing one: say which and the install command, and stop.

HyperFrames skills are installed in `.claude/skills/` (`hyperframes`, `hyperframes-cli`, `media-use`, from `heygen-com/hyperframes`). They hold the render rules this skill follows: read `hyperframes` before changing `build_edit.mjs` output by hand, `hyperframes-cli` when a command fails, `media-use` for audio mixing or a face cut-out. Their usage-note / telemetry step is optional: ask the user once.

## Style, principles and memory (read every time, before step 1)

- `generator/references/edit-principles.md`: how an edit works. The one rule: **show what is being said, the moment it is said**; a face beat is never wrong, a decorative graphic always is.
- `data/styles/references/STYLE.md`: the house style learned from reference Shorts (`index.json` has each one's measured pace and takeaways). New reference link or file: `python generator/tools/study.py <link> [name]`, read its `hook.jpg` + `sheet.jpg`, add its takeaways to `index.json`, then update STYLE.md with what it adds and what it clashes with.
- `data/styles/<profile-slug>/style.md` and **all of** `feedback.md`, if they exist: this founder's own look and every note they gave. Past notes are rules. They beat STYLE.md; STYLE.md beats the defaults here.

## The job folder

One folder per edit, so it can later live in a database / bucket and run on Modal unchanged:

```
data/edits/<idea-id>/
  input/footage/   the teleprompter recording(s), as exported (any phone/web format)
  input/broll/     clips and images to show (screens, results, before/after)
  input/music/     music the founder may use
  input/sfx/       sound effects the founder may use
  input/brand/     logo, fonts
  work/            made here: talking-head.mp4, transcript.json, cutlist.json, plan.json
  build/           the HyperFrames project (made by build_edit.mjs)
  output/          final.mp4, timeline.json, edit-notes.md, checks/
```

Rules:
- Use only what is in `input/`. Never generate or download music, sound or logos. Missing something the plan needs: ask in one line ("Am nevoie de muzica în input/music/") or plan without it.
- Never overwrite `input/`. A new version after notes is `final-v2.mp4`; keep the old one.
- Script: `data/scripts/<idea-id>.json`. Profile: `data/profiles/<slug>.json` (language, CTA, `never_say`).

List what is in the folder back to the user in one short message before editing.

## 1. Normalise the recording

Phone and browser recordings are often variable frame rate, HEVC or WebM. One take file:

```bash
ffmpeg -y -i input/footage/<take> -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p" -c:v libx264 -preset veryfast -crf 18 -g 30 -keyint_min 30 -sc_threshold 0 -c:a aac -ar 48000 -ac 2 -b:a 192k -movflags +faststart work/talking-head.mp4
```

**Keep the face centred (always)**: `python generator/tools/face_track.py input/footage/<take> --crop-expr` prints a scale+crop filter whose 9:16 window follows the face (OpenCV, smoothed, calm camera). Use it in place of `scale=...,crop=...` above (keep `,fps=30,format=yuv420p`). Then track the result: `python generator/tools/face_track.py work/talking-head.mp4 --out work/face.json`; `build_edit.mjs` reads it so `punch` zooms around the face and `card-top` frames the whole face in a rounded face card under the graphic. No face found: fall back to `face_frames.py` and a fixed crop_x, and say so. Founder note to pass on: a vertical recording at arm's length gives a better frame than a close landscape selfie (a landscape take is upscaled 1.78x, so the face fills the screen).

Several take files: normalise each the same way, then join them in recording order with the concat demuxer into `work/talking-head.mp4`. A landscape recording is cropped to the centre: say so and check the face is in frame.

## 2. Transcribe

```bash
python generator/tools/transcribe.py work/talking-head.mp4 --language <profile language> --prompt-file data/scripts/<idea-id>.json --out work/transcript.json
```

`--prompt-file` feeds the script to the model so names and jargon come out right. Read the transcript once: nonsense or mostly empty means a bad recording; tell the user.

## 3. Rough cut: the cut list

```bash
python generator/tools/cutlist.py --script data/scripts/<idea-id>.json --transcript work/transcript.json --audio work/talking-head.mp4 --fps 30 --out work/cutlist.json
```

It finds every take of every beat, keeps the **last clean take**, drops false starts and chatter, trims silence from the voice energy (word tails kept), cuts long pauses inside a beat down to `--gap` (default 0.10 s) and snaps cuts to frames. Act on its flags:
- **beat not found**: the founder skipped or changed the line. Search `work/transcript.json` for what they said instead. If they said it in other words, lower `--min-score` for a rerun or tell the user the beat is missing. Never fake it with a headline alone.
- **only N% matched**: listen to that beat's take (`ffmpeg -ss <src_in> -t <len> -i work/talking-head.mp4 beat.wav`) or check the transcript; a misheard brand name is fine, a missing phrase isn't.
- **tight cut**: check the last word isn't clipped.
- Length far from `target_seconds`: tell the user; don't speed the voice past 1.1x.
- A beat said **in other words** (same meaning) still counts: keep what was said. If the cut list kept only part of it, fix that segment's `src_in`/`src_out` from the transcript by hand and note it in `cutlist.json` `flags`.

Then check the rough cut: `python generator/tools/verify_cut.py data/edits/<idea-id>` (dead space over 0.15 s, a 4-word run said twice, uh/um, plus a read-through). Fix what it flags (tighter `--max-pause`/`--gap`, a later take, a by-hand trim) before planning. Gaps that are only Whisper's word-end estimate at a sentence break can stay; say so.

## 4. The plan (your editing decisions)

Get the graphics catalog: `node motion-library/catalog.mjs --props` (templates that take the script's words; `catalog.mjs` alone lists all of them). Then write `work/plan.json`, one entry per beat, and `output/edit-notes.md` with the line, the layout and **why**.

Layouts:
| layout | On screen | Use for |
|---|---|---|
| `face` | founder full frame + headline card | hook, lines to camera, the loop |
| `punch` | same, cut in 18% closer | a second beat of the same thought, emphasis, the stake |
| `card-top` | motion graphic in the top half, founder's whole face in a rounded card below | a list, steps, a comparison, a number while they keep talking |
| `graphic` | motion graphic full frame, voice continues | the payoff, the CTA, a quote worth reading |
| `broll` | a clip or image from `input/broll/` full frame | the shot the script names ("a real screen"), proof |

Rules for the plan (with `edit-principles.md` and the styles above):
- **On the word**: a graphic starts on the word that names its thing (word times are in `work/cutlist.json`), not at the beat start; split a long beat at its natural half if each half has its own thing to show.
- Pace from the references: a change every ~1.2-2.5 s; anything on screen longer than ~2.5 s needs something moving in it; give the face 0.8 s+ between graphic runs.
- **Frame 0 is the founder with the hook headline**: beat 0 is `face`, never a graphic.
- The visual changes every beat (the script was written for it): never two `face` beats in a row; alternate `face`/`punch`, and use graphics or B-roll where the script's `shot` or content calls for it.
- About one graphic per 6-8 s; 2-4 in a 20-30 s Reel. A `graphic` beat shorter than 1.5 s reads as a flash: use `card-top` or a headline instead.
- Graphic props come **only from the script and profile**: the beat's words, `on_screen`, profile facts. No invented numbers, results or testimonials (`d01-hero-stat`, `e03-big-number` only with a number the script says). Nothing from `never_say`.
- Keep props short: titles 6 words or fewer, list items 5 words or fewer, 2-4 steps.
- The CTA beat: `e06-cta-button` with the profile CTA as the button, or `face` with the headline.
- B-roll lands on the beat whose words describe it. Speed up screen recordings with `"rate"` so nothing sits still.
- Captions: `headline` (default; the script's on-screen cards, made to work on mute), `words` (3-word subtitles), `both`, `none`. The user's `--captions` wins.
- Theme: a motion-library colour (`flow`, `warm`, `charcoal`, `ember`, `electric`, `mint`, `sun`, `coral`, `signal`, `ocean`, `paper`, `greyscale`), background (`flat`, `grid`; `glow`/`wash` only if the founder asks), card (`lifted`, `flat`) and font pairing (`grotesk`, `condensed`, `serif`, `unbounded`, `chakra`). Default `flow` + `flat` + `lifted` + `grotesk`; use the profile's `preferences.style_notes` when they say otherwise.
- **Never restate the voice-over in a graphic**: show the thing (number, steps, before/after, source, the tool), not the sentence. Pick the template by mechanism (see *Motion graphics* in `edit-principles.md`): `w01-pipeline` steps, `w02-manual-vs-auto`, `w03-one-click-wall`, `w04-chaos-to-system`, `a01-article-highlight` / `a02-quote-card` only with a real source the founder gave, `t01-terminal-run` / `t02-parallel-terminals` for a tool or AI run. Camera templates need 5.5 s+ on screen.
- Music only from `input/music/`, at `volume` 0.06-0.15. Sound effects only from `input/sfx/`, only on graphic entrances, the hook's emphasis word and the CTA (`"at": "start" | "emphasis" | seconds`), 0-3 in total.

```json
{
  "theme": { "colour": "flow", "bg": "flat", "card": "lifted", "fonts": "grotesk" },
  "captions": "headline",
  "music": { "file": "input/music/bed.mp3", "volume": 0.1 },
  "beats": [
    { "beat": 0, "layout": "face", "sfx": [{ "file": "input/sfx/pop.wav", "at": "emphasis", "volume": 0.5 }] },
    { "beat": 4, "layout": "card-top", "graphic": { "id": "p01-numbered-steps", "props": { "title": "Ask how they buy", "sub": "", "steps": [["Who signs", ""], ["By when", ""]], "tags": [] } } },
    { "beat": 7, "layout": "broll", "broll": { "file": "input/broll/calendar.mp4", "in": 0, "rate": 1.5 } },
    { "beat": 10, "layout": "graphic", "graphic": { "id": "e06-cta-button", "props": { "question": "Want help with your first calls?", "button": "Book a call", "done": "✓ Booked", "note": "Link in bio", "doneNote": "See you there" } } }
  ]
}
```

**Lint the plan**: `python generator/tools/plan_lint.py data/edits/<idea-id>` scores slideshow risks (repeated layouts, decorative graphics, long static holds, text-only beats, numbers the script never says, structure). `fail` must be fixed; fix `revise` notes or say why not.

**Storyboard before rendering (never skip unless the user said "just render it")**: show the plan as a short list (beat, said, layout, why). After the build, `npx hyperframes snapshot` at the mid-point of every beat gives one real frame per beat: show those frames with the list and apply the founder's notes beat by beat. Render only on their OK.

## 5. Build and render

```bash
node generator/tools/build_edit.mjs data/edits/<idea-id>
cd data/edits/<idea-id>/build
npx hyperframes check --json        # 0 errors; fix outside_safe_zone and overlap warnings
npx hyperframes snapshot --at <a mid-point of every beat>   # read the contact sheet
npx hyperframes render --quality looks -o ../output/render.mp4
```

`build_edit.mjs` exits 2 and names any file or graphic the plan points at that doesn't exist: fix the plan, don't skip it. Warnings `nested_structure_needs_subcomposition` and `timeline_track_too_dense` are expected for this single-file build.

`output/timeline.json` lists every clip on every track (voice, graphics, headlines, captions, B-roll, music, sfx) with its start and end in the Reel and its source in/out.

## 6. Check the finished file (never skip)

```bash
python generator/tools/finish.py data/edits/<idea-id> --language <lang>
```

It masters to -14 LUFS / -1 dBTP into `output/final.mp4`, checks the length, the loudness, that the music sits at least 10 LU under the voice, that every beat is still heard in full, and writes frames to `output/checks/`. Then **read the frames yourself**:
- `contact-1fps.jpg`: wrong layer on top, text cut off at the edges, text over the face, a headline and a caption fighting.
- `enter-*.jpg` (4 fps, first half second of every card): a blank or half-empty card means raise that graphic's `"lead"` (seconds into its animation it starts at; default 0.5).
- One full-face frame: lips match the voice.

Fix what you find, rebuild, render, run `finish.py` again. A failed check is fixed or reported, never hidden.

**Independent review (never skip; you don't grade your own edit)**: `python generator/tools/critic_gate.py data/edits/<idea-id> --brief` writes `output/checks/critic-brief.md`. Start a separate reviewer subagent (fresh context, Sonnet is enough) with only that brief; it reads the frames and writes `output/checks/critic.json` (hard failures, 8 scores, notes per beat). Then `python generator/tools/critic_gate.py data/edits/<idea-id>`: PASS needs no hard failure, every score 8+, average 8.5+, and finish.py's problems fixed or waived by the reviewer with a reason. REVISE: apply the notes, re-render, review again (a new render needs a new review). After 2 rounds still REVISE, hand it back with the open notes listed.

## 7. Hand it back

Only after the review gate printed PASS (or 2 rounds failed, said plainly). Short, in Romanian:
- length, the layouts in order, the graphics used, music, number of sound effects
- retakes dropped and any beat missing or changed
- every decision the user didn't ask for, and why
- what the checks found and what you fixed; anything still not perfect
- files: `output/final.mp4`, `output/timeline.json`, `output/edit-notes.md`

Then `python generator/tools/verify_cut.py data/edits/<idea-id>` on the finished file (it reads `output/checks/final-transcript.json`); report what is left.

## 8. Remember every note (this is what makes it better each video)

Every note from the founder (on the cut, the storyboard or the final):
1. Append to `data/styles/<profile-slug>/feedback.md`: date, idea id, their words, what you changed.
2. A lasting preference ("captions too small", "never the dark canvas", "you cut my endings too tight") also goes into `data/styles/<profile-slug>/style.md` under *Rules learned*, newest first; tell them it's saved so they won't repeat it. One-off notes stay in feedback.md only.
3. Then change `plan.json` (or re-cut), render, `finish.py --version 2`; keep the old file.

First edit for a profile: create `data/styles/<profile-slug>/style.md` from STYLE.md plus what you chose (theme, captions, pace) and an empty `feedback.md`.

## Running it on Modal

`generator/modal_edit.py` runs the same steps in a Modal container (8 CPU, 8 GiB, whisper `small` baked into the image): `modal run generator/modal_edit.py --job data/edits/<idea-id> --stage prep --lang <lang> [--crop-x N] [--min-score 0.7]` (without `--crop-x` the crop follows the face and `work/face.json` is written), write `work/plan.json` locally, then `--stage render`. Each run is logged in `work/modal-runs.json`. Real cost: `modal billing report --for today` (or `modal.Workspace.from_context().billing.report(...)`). One prep + one render cost about $0.017 on 12 Dec 2026, without Claude's own tokens.

## Later: database + Modal

Everything the edit needs is in the job folder and the files it names (script, profile, motion-library). The steps are plain commands with no interactive input, so a Modal function can mount the folder, run steps 1-6 in order, and the database only stores the job's input paths and `output/`. The only judgement step is the plan (4); it can be written by Claude through the API from the same rules.

Method sources: `shorts-editor` (style learning, self-checks), TakeOff-Team/claude-shortform-video-editor (MIT: principles, reference study, verify cut, face framing, style memory, storyboard approval), HyperFrames skills by HeyGen (render contract, 9:16 safe zone, captions, overlays). See `generator/LICENSES.md`.
