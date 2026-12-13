# Discovery quiz — 15 questions (copy used by /idei)

15 questions in 5 steps. Ask one step at a time and show the example under each question. ★ = required (the minimum for safe ideas: Q2, Q7, Q15). Every other question accepts "skip". The founder can answer in any language; the ideas are written in that language.

Question texts are in English (the website copy). Talk to the founder in Romanian if they write in Romanian, and translate the question on the fly.

## Step 1 — Your company

| # | Question | Example shown under it | Type | Goes into the profile as |
|---|---|---|---|---|
| 1 | What's your website? | We read your services, cases and FAQ for you | link, optional | `website`; the site is read for services, cases, FAQ, the founder's own words |
| 2 ★ | What does your company do, in one sentence? | "We help IT companies hire their first sales team." | short text | `business.one_liner`, `niche` (label, slug, YouTube queries) |
| 3 | What do you do differently from others in your field? | "We only take 5 clients at a time." | short text | `business.difference`, the angle of ideas |
| 4 | What result do your clients get after working with you? | Only what you can prove | short text | `provable_claims` (only what they state) |

## Step 2 — Your client

| # | Question | Example | Type | Goes into |
|---|---|---|---|---|
| 5 | Who is your ideal client? | "Founders of IT companies with 10–50 people." | short text | `client.ideal` |
| 6 | What bothers them most before they find you? | "They lose deals because nobody follows up." | short text | `client.pain`, the problem in the hook |

## Step 3 — What people ask you (where ideas come from)

| # | Question | Example | Type | Goes into |
|---|---|---|---|---|
| 7 ★ | What question do clients ask you most often? | "How long until we see results?" | short text | `question_bank` first item → the first idea on day one |
| 8 | What makes people hesitate before working with you? | "They think it's too expensive for a small company." | short text | `question_bank` (hesitation idea) |
| 9 | What do people in your field believe that's wrong? | "That you need a big team to sell B2B." | short text | `myths` |
| 10 | What mistake do you see clients make over and over? | "They hire a salesperson before they have a process." | short text | `mistakes` |

## Step 4 — Your stories and proof

| # | Question | Example | Type | Goes into |
|---|---|---|---|---|
| 11 | Tell us a short story about a client you helped (no names). | "A 12-person company that hadn't signed anything in 6 months..." | text | `stories` |
| 12 | Upload or paste anything that helps us know you | presentation, offer, FAQ, testimonials, LinkedIn posts | files / text, optional | context, `voice.phrases`, proof, more `question_bank` items |

## Step 5 — How you want to sound

| # | Question | Options / example | Type | Goes into |
|---|---|---|---|---|
| 13 | What should viewers do after watching? | Message me · Book a call · Visit my website · Follow me | choice | `cta` |
| 14 | How should your videos sound? | Calm & expert · Direct & bold · Friendly & warm | choice | `voice.tone` |
| 15 ★ | What should we never say in your videos? | client names, prices, results you can't prove, NDA topics | text | `never_say` (applied before any idea) |

## How the answers are used

1. At the end, answers + website + materials are summarised **once** into one structured profile (`references/profile.schema.json`): business, client, question bank, stories, voice, rules, CTA.
2. Daily ideas start from the profile + the weekly niche research (YouTube outliers and their comments) + the idea memory.
3. Every idea says where it came from ("from your most asked question", "from the FAQ on your site").
4. The founder can change any answer later; edit the profile JSON and rerun.
