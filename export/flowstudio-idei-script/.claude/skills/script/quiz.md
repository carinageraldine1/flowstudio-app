# Discovery quiz — 15 questions (copy used by /script)

The same 15 questions as /idei, kept here so /script works on its own. /script asks them only when there is no profile for the business yet (or when the founder wants to redo it). If a profile exists in `data/profiles/<slug>.json`, never re-ask.

Ask one step at a time and show the example under each question. ★ = required (Q2, Q7, Q15). Every other question accepts "skip". Talk to the founder in Romanian if they write in Romanian; the script is written in the language they answered in.

The last column says which part of the script each answer feeds, so you know what is lost when a question is skipped (that box becomes `null`, never invented).

## Step 1 — Your company

| # | Question | Example shown under it | Type | Profile field | Feeds in the script |
|---|---|---|---|---|---|
| 1 | What's your website? | We read your services, cases and FAQ for you | link, optional | `website` | `what_you_do`, `voice.phrases`, real screens for shots |
| 2 ★ | What does your company do, in one sentence? | "We help IT companies hire their first sales team." | short text | `business.one_liner`, `niche` | `what_you_do`, word choice |
| 3 | What do you do differently from others in your field? | "We only take 5 clients at a time." | short text | `business.difference` | box `others_get_wrong` / `why_you` |
| 4 | What result do your clients get after working with you? | Only what you can prove | short text | `provable_claims` | box `proof`, `feeling` |

## Step 2 — Your client

| # | Question | Example | Type | Profile field | Feeds |
|---|---|---|---|---|---|
| 5 | Who is your ideal client? | "Founders of IT companies with 10–50 people." | short text | `client.ideal` | box `who` (the "this is me" line) |
| 6 | What bothers them most before they find you? | "They lose deals because nobody follows up." | short text | `client.pain` | boxes `pain`, `more_pain`, the STAKE beat |

## Step 3 — What people ask you

| # | Question | Example | Type | Profile field | Feeds |
|---|---|---|---|---|---|
| 7 ★ | What question do clients ask you most often? | "How long until we see results?" | short text | `question_bank` | question-type hooks, the idea itself |
| 8 | What makes people hesitate before working with you? | "They think it's too expensive for a small company." | short text | `question_bank` | the line before the CTA (`cta_reason`) |
| 9 | What do people in your field believe that's wrong? | "That you need a big team to sell B2B." | short text | `myths` | contrarian hook lever |
| 10 | What mistake do you see clients make over and over? | "They hire a salesperson before they have a process." | short text | `mistakes` | mistake / "stop" hook lever |

## Step 4 — Your stories and proof

| # | Question | Example | Type | Profile field | Feeds |
|---|---|---|---|---|---|
| 11 | Tell us a short story about a client you helped (no names). | "A 12-person company that hadn't signed anything in 6 months..." | text | `stories` | box `proof` (the strongest beat) |
| 12 | Upload or paste anything that helps us know you | presentation, offer, FAQ, testimonials, LinkedIn posts | files / text, optional | context | `voice.phrases`, proof |

## Step 5 — How you want to sound

| # | Question | Options / example | Type | Profile field | Feeds |
|---|---|---|---|---|---|
| 13 | What should viewers do after watching? | Message me · Book a call · Visit my website · Follow me | choice | `cta` | box `action`, the CTA beat |
| 14 | How should your videos sound? | Calm & expert · Direct & bold · Friendly & warm | choice | `voice.tone` | the tone of every line (never asked again in the brief) |
| 15 ★ | What should we never say in your videos? | client names, prices, results you can't prove, NDA topics | text | `never_say` | final self-check, nothing from it may appear |

## After the quiz

Build the profile per `references/profile.schema.json` (same rules as /idei Mode A: `never_say` = Q15 split into items + the fixed rules in `references/rules.md`; `provable_claims` = only results the founder stated). Summarise it in plain words, ask "corect?" once, fix, save to `data/profiles/<slug>.json`. Then continue with the script.
