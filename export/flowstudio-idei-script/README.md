# FlowStudio — /idei + /script (pachet pentru echipă)

Două skill-uri Claude Code care fac primii doi pași din FlowStudio:

1. **/idei** — quiz-ul de 15 întrebări → profilul firmei → 3 idei de Reel pentru azi (2 din contextul fondatorului, 1 adaptată dintr-un outlier YouTube din nișă).
2. **/script** — o idee → scriptul complet de Reel: 3 hook-uri cu scor, plan A/B, beat-uri cronometrate, texte pe ecran, listă de cadre în ordinea filmării, text de teleprompter.

Fiecare skill e **independent**: are propria copie a celor 15 întrebări (`quiz.md`), propriile reguli și scheme. Poți lua doar unul. /script rulează singur quiz-ul dacă firma nu are încă profil, și acceptă și o idee scrisă de mână, fără /idei.

## Instalare (2 minute)

Ai nevoie de: **Claude Code**, **Python 3.10+** (doar biblioteca standard), **Node 20.12+** (doar pentru research-ul YouTube, opțional).

1. Dezarhivează folderul oriunde, de ex. `Documents\flowstudio-idei-script`.
2. Deschide folderul în Claude Code (desktop: *Open folder*; terminal: `cd` în el și `claude`).
3. Gata. Skill-urile sunt în `.claude/skills/` și apar automat ca `/idei` și `/script`.

Opțional, pentru outlieri YouTube proaspeți: copiază `.env.example` în `.env` și pune o cheie gratuită YouTube Data API v3 (Google Cloud Console). Fără cheie merge oricum: folosește research-ul demo din `data/research/`, sau face a treia idee tot din context.

## Încearcă pe demo (merge acum)

Sunt 3 firme demo gata făcute în `data/profiles/`: `demo-b2b-pricing`, `demo-b2b-sales`, `demo-dental-cluj`.

```
/idei demo-dental-cluj
```
→ 3 idei noi în JSON + un rezumat. Alegi una, apoi:

```
/script demo-dental-cluj 1
```
→ scriptul, salvat în `data/scripts/`.

Client nou de la zero (pornește quiz-ul cu cele 15 întrebări):

```
/idei new
```

Idee proprie, direct la script (dacă nu există profil, întâi quiz-ul):

```
/script demo-b2b-sales "De ce nu angajez un om de vânzări în prima lună"
```

## Ce e în pachet

```
.claude/skills/
  idei/
    SKILL.md                 instrucțiunile skill-ului
    quiz.md                  cele 15 întrebări + unde intră fiecare răspuns în profil
    references/              rules.md, hooks.json, profile + ideas schema
    tools/youtube-outliers.mjs   research săptămânal pe nișă (YouTube Shorts)
  script/
    SKILL.md
    quiz.md                  aceleași 15 întrebări + ce parte din script alimentează fiecare
    references/              rules.md, hooks.json, profile + ideas + script schema
    tools/                   hookscore.py, beats.py, humanize.py, detect.py, slop.json
data/
  profiles/   profilele firmelor (rezultatul quiz-ului)
  ideas/      memoria ideilor per firmă (+ responses/: exemple de răspuns API)
  research/   outlierii YouTube per nișă și săptămână
  scripts/    scripturile generate
```

## Cum îl îmbunătățești

Tot ce contează e text: editezi fișierul, rulezi din nou pe un profil demo, compari cu ce ieșea înainte.

| Vrei să schimbi... | Editezi |
|---|---|
| Întrebările din quiz | `quiz.md` (în skill-ul respectiv; dacă vrei aceeași schimbare în ambele, editează ambele) |
| Ce e interzis / ce face o idee bună | `references/rules.md` |
| Pașii skill-ului (ordinea, ce produce) | `SKILL.md` |
| Forma JSON-ului | `references/*.schema.json` — atenție, site-ul va consuma exact forma asta, anunță echipa |
| Formulele de hook | `references/hooks.json` |
| Pragurile de scor / cronometrare | `script/tools/hookscore.py`, `beats.py` |

Reguli ca să putem pune lucrurile laolaltă:
- Testează mereu pe cel puțin un profil demo înainte să trimiți schimbarea.
- Nu pune date reale de clienți în `data/` dacă trimiți pachetul mai departe.
- Când trimiți înapoi, scrie 1-2 rânduri în `CHANGELOG.md`: ce ai schimbat și de ce (ce idee/script a ieșit mai bine).
- Pentru verificare rapidă a uneltelor:
  ```powershell
  $env:PYTHONIOENCODING="utf-8"; python .claude/skills/script/tools/hookscore.py --hook "Your first call loses the deal."
  ```

## Limite cunoscute

- Scorul de hook filtrează hook-urile slabe; nu prezice views.
- Fără cheie YouTube nu există outlieri noi, doar cei din research-ul demo (săpt. 2026-W50).
- Licențele MIT ale surselor (vezi `LICENSES.md`) trebuie lipite complet înainte ca pachetul să iasă din echipă.
