# FlowStudio — ce ținem în baza de date (schiță)

*11 decembrie 2026. Schiță pentru hackathon, nu schemă finală. Recomandare: **Supabase** (Postgres + login + stocare de fișiere). Planul gratuit ajunge pentru hackathon (500 MB bază de date, 1 GB fișiere); la lansare, Pro ~25 $/lună. Login-ul real face posibile și rolurile din Team, pe care login-ul local din schiță nu le permite.*

## Comune pe nișă (se calculează o dată, se folosesc de toți clienții din nișă)

| Tabel | Ce ține | De unde vine |
|---|---|---|
| `nise` | nișa (ex. „consultanță management”), cuvintele de căutare | noi + quiz |
| `research_saptamanal` | pe nișă și săptămână: clipurile care merg, de câte ori și-au depășit media, formula de hook | YouTube API + Gemini |
| `cadre_broll` | lista de cadre din research (ex. „tablă albă de aproape”), doar ca descriere, fără filmările altora | research |
| `grafice_nisa` | ce tip de grafică folosesc cei din nișă (liste, cifre, titluri) | research |
| `broll_generat` | clipurile B-roll generate cu AI, cu descrierea și nișa lor; refolosibile (vezi mai jos) | Gemini |

## Ale fiecărui client

| Tabel | Ce ține |
|---|---|
| `firme`, `utilizatori`, `roluri` | contul, planul, cine pregătește și cine aprobă |
| `profil` | răspunsurile din quiz, tonul, stilul, culoarea brandului |
| `reguli_never_say` | ce nu avem voie să spunem (ultima întrebare din quiz) |
| `glosar` | termenii lui, pentru subtitrări corecte |
| `idei` | toate ideile propuse: alese, nealese (rămân în listă), făcute. Asta e memoria ideilor. |
| `scripturi` | scriptul, versiunile, rezultatul fact-check-ului |
| `materiale` | pozele și clipurile încărcate, plus descrierea lor făcută o dată de Gemini |
| `clipuri` | filmarea brută, transcrierea, planul de tăiere, finalele 9:16 și 1:1, starea (procesat / aprobat), cine a aprobat și când |
| `refaceri` | câte refaceri a folosit (maxim 3 gratuite) |
| `consum_lunar` | clipuri procesate și aprobate, cadre AI generate, față de limitele planului |

## Biblioteci fixe (ale noastre)

| Tabel | Ce ține |
|---|---|
| `muzica` | cele 20–30 de piese generate o dată, cu starea (calm, corporate, energic) |
| `sabloane_animated` | cele 3–4 blocuri HyperFrames alese, cu parametrii lor |

## Un câștig de cost: B-roll-ul generat se poate refolosi

Cadrele generate nu au oameni și sunt generice („laptop cu un tabel pe birou”). Dacă le păstrăm pe nișă, un cadru generat pentru un consultant poate servi și altuia, cu altă culoare sau încadrare. Biblioteca crește cu fiecare client, iar costul de generare per clip scade în timp.

Riscul: doi clienți din aceeași nișă pot recunoaște același cadru. Regula propusă: un cadru se refolosește doar la clienți din alt oraș și cel mult o dată pe lună pentru același client. **De decis.**
