# House style learned from the reference Shorts

Built from `index.json` (4 references, 12 Dec 2026). /edit reads this before planning. Add more with
`python generator/tools/study.py <link> [name]`, then update this file: what the new one adds, what it clashes with.

| Reference | Length | Median shot | Words/s | What we take |
|---|---|---|---|---|
| yt-bUr6r1jrlNg (Claude editing tutorial) | 32.9 s | 2.6 s | 3.9 | cream canvas + 1 accent, face card bottom / graphic top, literal UI mockups, keyword-comment CTA |
| yt-bH9jjQL9DB0 (ChatGPT computer news) | 35.9 s | 2.3 s | 4.4 | real screens on top, phone mockups full frame, accent word in italic in captions |
| yt-MTVpRn8nCP4 (limiting beliefs) | 33.1 s | 2.1 s | 4.7 | black canvas, one centred rounded card, persistent topic label, stacked 3-word list |
| yt-aIflIQMacV4 (saturated markets) | 13.2 s | 1.0 s | 4.2 | full-face close-up, white full-screen serif phrase cards on the word |

## What they have in common (this is the style)
- **Something changes every 1-2.6 s** (median shot ~2.2 s). Nothing sits still past ~2.5 s.
- **The face lives in a rounded card** for most of the video (lower half with a graphic above, or centred); full-frame face for the hook or the ending.
- **Captions are 1-2 words**, bold, mid-frame or inside the face card's bottom edge; the key word in the accent colour and/or italic serif.
- **One accent colour**, one canvas (cream, black or a single gradient). Mixed type: bold sans + italic serif for the punch word.
- **The graphic is the literal thing being said**, on the word: the app, the prompt, the progress bar, the screenshot, the number. Never decoration.
- **Full-screen word cards** (one phrase, big serif, plain background) for the turn or the punchline.
- **CTA on the face at the end**, with the CTA on screen (keyword pill / "link in bio").

## Where they differ (ask the founder which way they lean)
- Canvas: warm cream (bUr6) vs dark/black (MTVp) vs blue gradient (bH9j).
- Pace: ~2.2 s shots (3 of 4) vs ~1 s (aIfl, a 13 s video).

## Never take
- Film / TV / someone else's footage as cutaways (MTVp, aIfl do it): rules.md forbids it. Use the founder's own B-roll, real screenshots or a built graphic.

## Mapping to /edit (motion-library + plan.json)
- Face card + graphic above = `card-top`; full-screen word card = `graphic` with `e01-kinetic-quote`; numbers = `e03-big-number` (only numbers the script says).
- Captions: `words` (1-2 words) with the script's headline cards only on the hook and the CTA, or `both` when the founder wants the headline cards throughout.
- Theme: `paper` (cream canvas, like bUr6) or `greyscale`/dark (like MTVp); keep one accent.
