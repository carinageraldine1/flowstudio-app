# FlowStudio — funcțiile aplicației: ce problemă rezolvă și când le construim

*11 decembrie 2026. Fiecare problemă din `simulations/sinteza-50-clienti.md`, legată de funcția care o rezolvă și de momentul în care o construim. Deciziile de ofertă sunt în `oferta-si-preturi.md`. Nișa: consultanți B2B. Obiectiv: doar clienți noi.*

**Etichete:** **[12h]** = merge la jurizarea de la 12 ore · **[24h]** = merge la final · **[după]** = după hackathon · **[nu]** = nu o facem.
**Orele** sunt ore de lucru ale unei persoane, estimate. Cu 2–3 oameni în paralel, timpul real e mai scurt.

---

## 1. De ce au abandonat 17 din 50, și ce facem

| Cauza | Câți | Funcția | Când |
|---|---|---|---|
| Produsul cere fața, dar vedeta e produsul sau procesul | 6 | Mod fără față: vocea ta + pozele și clipurile tale + subtitrări (același motor ca B-roll-ul) | [24h] |
| Profesie reglementată: ideile cu scor mare erau cele interzise | 3 | Regulile nișei aplicate **înainte** de idei (B2B: NDA, nume de clienți, promisiuni de rezultat, statistici fără sursă). Scorul hook vine cu explicație. | [12h] |
| Procesare pierdută, telefon vechi, sesiune expirată | 4 | Procesarea rulează pe server, nu în telefon. Proiectul se salvează la fiecare pas. | [12h] |
| | | Notificare când e gata, încărcare reluabilă, telefoane vechi | [după] |
| B-roll stock impus, materialele proprii ignorate | 2 | B-roll din pozele tale; stock-ul oprit implicit | [24h] |
| Nu acoperă cazul lor (mai mulți clienți, recrutare) | 2 | Mod agenție | [după] · recrutare [nu] |

## 2. Cele 20 de nevoi cerute de mulți

| # | Nevoie (câți au cerut-o) | Funcția | Când | Ore |
|---|---|---|---|---|
| 1 | Materialele mele în loc de stock (~25) | Încarci 5–10 poze/clipuri; AI-ul le pune la momentul potrivit | [24h] | 3,5 |
| 2 | Subtitrări corecte (~16) | Glosarul tău de termeni dat la transcriere; diacritice corecte; subtitrările verificate în pre-flight | [12h] | inclus în editare |
| 3 | Echipă (~17) | Roluri: un coleg pregătește ideea și scriptul, fondatorul filmează și aprobă (Pro) | [24h], riscant: cere conturi reale | 3 |
| 4 | Video fără față (~11) | Mod fără față, pe motorul de B-roll | [24h] | 1 |
| 5 | Scriptul să nu inventeze (~11) | Regulă fixă: nicio cifră, caz sau preț inventat; în loc apare `{your number}`. Fact-check-ul marchează orice cifră care nu vine de la client. | [12h] | inclus în idei |
| 6 | Exemple-dovadă relevante (~11) | Lângă fiecare idee: „acest tip de clip merge săptămâna asta” (YouTube Shorts), filtrat pe aceeași profesie | [24h] | 2 |
| 7 | Memoria ideilor (~11) | Ideile făcute se salvează și nu se mai propun | [24h] | 0,5 |
| 8 | Procesare pe server + notificare (~10) | Server: [12h]. Notificare SMS/WhatsApp: [după] | [12h] / [după] | inclus |
| 9 | Stil propriu (~10) | „Clean” implicit, fără efecte | [12h] | inclus |
| | | „Animated” opțional | [24h] | 2 |
| | | Kit de brand (font, culori, logo) | [după] | — |
| 10 | Mod profesie reglementată (~9) | Vezi abandonurile: regulile nișei înaintea ideilor | [12h] | 1 |
| 11 | Ce clip a adus clienți (~9) | Rezultate pe clip | [după], numit în pitch | — |
| 12 | Lot și calendar (~9) | Plan pe lună, filmare în serie | în discuție, probabil [după] | — |
| 13 | „Ultimii 5 metri” (~9) | Descriere + hashtag-uri gata, plus un ghid scurt de postare | [24h] | 0,5 |
| | | Postare sau programare | [după] | — |
| 14 | Limbaj simplu (~7) | Fără „hook”, „funnel”, „obiecție” neexplicate; exemple sub fiecare întrebare din quiz | [12h] | inclus în texte |
| 15 | Formate 1:1 și 16:9 (~6) | 9:16 întâi; 1:1 doar după ce 9:16 merge complet. LinkedIn (text, postare) mai târziu. | [12h] 9:16 · [24h?] 1:1 | 1 |
| 16 | „Fă-mi tu tot” (~6) | Serviciu separat | [după] | — |
| 17 | Teleprompter mai blând (~6) | Viteză reglabilă și vizibilă, text lângă cameră, înregistrare liberă fără script | [12h] | 2 |
| | | „Repetă fraza” fără să oprești camera; AI-ul păstrează ultima variantă bună | [24h] | 1,5 |
| 18 | Muzică (~6) | Bibliotecă proprie de 20–30 de piese, generată o dată, coborâtă automat sub voce | [24h] | 1,5 |
| 19 | Prețul vizibil de la început (~5) | Pagina de prețuri, accesibilă din meniu, înainte de cont | [12h] | 0,5 |
| 20 | Mai multe publicuri într-un cont (~4) | Profiluri multiple | [după] | — |

## 3. Ce a mers deja în simulare: păstrăm și arătăm

| Ce a mers | Funcția | Când |
|---|---|---|
| Fact-check și pre-flight (momentul „wow”) | Verifică scriptul și transcrierea: cifre inventate, nume de clienți, NDA, promisiuni. Aprobarea blochează exportul. | [12h] |
| Idei pornite din întrebările reale ale clienților | Întrebarea 4 din quiz devine prima idee | [12h] |
| Tăierea automată a pauzelor | Pe server, din transcriere | [12h] |
| Proiectul salvat după întrerupere | Salvare la fiecare pas | [12h] |

## 4. Surprize (1–2 clienți), pe scurt

| Semnal | Funcția | Când |
|---|---|---|
| Verificarea tonului emoțional | O linie în plus în pre-flight | [12h] |
| Proprietatea asupra materialului | Descarci clipul final și filmarea brută | [24h] (0,3 h) |
| Raport de conformitate PDF | — | [după] |
| Mod agenție pentru freelanceri | — | [după] |
| Video pentru clienții existenți | — | [după] |
| Recrutare | — | [nu] |
| Șablonul se recunoaște între clienți | „Animated” cu variații | [după] |
| Ideile se fură cu un screenshot înainte de plată | — | [după] |
| Pauză de abonament iarna | — | [după] |

---

## 5. Planul pe ore

### Primele 12 ore: fluxul complet, de la quiz la clip aprobat (~11,5 ore de lucru)

| Bucată | Ce conține | Ore |
|---|---|---|
| Quiz | ~15 întrebări despre firmă, după cumpărarea planului; limbaj simplu, exemple sub fiecare. Ultima întrebare, probabil: „What should we never say in your videos?” (nume de clienți, rezultate fără dovadă, prețuri, NDA); răspunsul intră în fact-check înainte de idei | 1 |
| Idei + script | tab nou cu 3 idei pentru clipul de azi: 2 din quiz + 1 adaptată după un outlier găsit cu YouTube Data API; plus „scrie-ți propria idee”. Alegi una → se generează scriptul → îl poți modifica. Regulile nișei înainte, scor explicat, fără cifre inventate | 2,5 |
| Teleprompter | viteză reglabilă, text lângă cameră, înregistrare liberă, înregistrare în browser | 2 |
| Editare pe server, 9:16, stil „Clean” | transcriere cu glosar și diacritice, tăiat pauze, subtitrări arse | 3 |
| Pre-flight + aprobare | cifre, nume, NDA, promisiuni, ton; export blocat până la aprobare; 3 refaceri gratuite | 1,5 |
| Pagina de prețuri + texte | planurile din `oferta-si-preturi.md` | 1 |
| Salvare automată | proiectul nu se pierde | 0,5 |

**Plasa de siguranță pentru scenă:** un clip procesat dinainte.

### Ultimele 12 ore: ~16,5 ore de lucru (decis 11.12.2026: toate, mai puțin 10 și 11)

În ordinea priorității. Tot ce nu se termină rămâne [după] și dispare de pe pagina de prețuri.

| Prioritate | Bucată | Ore |
|---|---|---|
| 1 | B-roll din pozele și clipurile tale | 3,5 |
| 2 | Mod fără față (pe același motor) | 1 |
| 3 | Bibliotecă de muzică + coborâre sub voce | 1,5 |
| 4 | Dovezi YouTube lângă idei | 2 |
| 5 | „Repetă fraza” cu păstrarea ultimei variante | 1,5 |
| 6 | Stil „Animated” | 2 |
| 7 | Memoria ideilor | 0,5 |
| 8 | Descriere + hashtag-uri + ghid de postare | 0,5 |
| 9 | Descărcare clip final + filmare brută | 0,3 |
| ~~10~~ | ~~Formular „Done-for-you”~~ scos (11.12.2026) | — |
| ~~11~~ | ~~Raport PDF (Pro)~~ scos (11.12.2026) | — |
| 12 | Format 1:1, doar dacă 9:16 e gata | 1 |
| 13 | Roluri pregătește / aprobă (Pro) | 3 |

Rolurile sunt ultimele: cer conturi reale, iar login-ul din schiță e doar local.

## 6. Ce trebuie rezolvat înainte de start

- **Cheie Gemini** (gratuită, Google AI Studio): idei, scripturi, pre-flight, descrierea pozelor.
- **Câțiva dolari pe un cont plătit** (Gemini sau ElevenLabs) pentru biblioteca de muzică, ~2 $ o singură dată. Alternativ, o generăm înainte de hackathon, dacă regulile o permit.
- **Cheie YouTube Data API** (gratuită) pentru dovezi.
- **whisper.cpp** instalat pe server, pentru transcriere locală cu timpi pe cuvânt.
- **Câți oameni suntem și cine ce face:** planul de 12 ore are ~11,5 ore de lucru, deci merge doar cu 2+ oameni.

## 6. B-roll inspirat din nișă și biblioteca de motion graphics (propus 11.12.2026)

### B-roll „inspirat din oamenii din nișa ta”

Research-ul săptămânal pe nișă (Gemini se uită la Shorts-urile care merg) scoate pe lângă idei și o **listă de cadre**: ce B-roll folosesc cei care merg bine. Exemplu pentru consultanți: tablă albă de aproape, laptop cu un tabel, notițe pe birou, intrare într-o ședință. Se folosește în trei feluri:

| Pas | Ce primește clientul | Cost |
|---|---|---|
| 1. Listă de filmare | „Săptămâna asta, consultanții care merg folosesc aceste 5 cadre. Fă-le cu telefonul, ~30 s fiecare.” | ~0 $ (vine din research-ul comun pe nișă) |
| 2. Potrivire | AI-ul pune pozele și clipurile clientului pe cadrele din listă | inclus (~0,02 $) |
| 3. Generare | Ce lipsește se generează cu AI în același stil, **fără oameni și fețe** | ~0,21 $ / cadru de 3 s, cel mult 3 pe clip (~0,63 $) |

Doar inspirație: păstrăm descrierea cadrelor, nu filmările altora (drepturi de autor și termenii platformelor).

### Biblioteca de motion graphics: folosim una existentă

| Bibliotecă | Ce are | Licență | Potrivire |
|---|---|---|---|
| **Catalogul HyperFrames** (recomandat) | ~450 de blocuri: 17 stiluri de subtitrări (inclusiv „clean/corporate”), 12 lower thirds, 40 de tipografie, 17 grafice de date, 11 overlay-uri sociale, tranziții | Apache 2.0, fără taxă pe randare | Același motor ales deja pentru randare |
| Opus Motion Library | 617 animații (titluri, grafice, lower thirds, tranziții) în 9:16, 1:1, 16:9 | MIT, dar rulează pe Remotion: gratuit până la 3 oameni, apoi licență plătită | Alternativă |
| LottieFiles (gratuite) | iconițe și animații mici | Lottie Simple License, permite uz comercial | Pentru detalii (bife, săgeți) |

Nu creăm de la zero: alegem 3–4 blocuri din catalogul HyperFrames potrivite pentru B2B (subtitrare clean, lower third, card cu cifre, listă), le punem culoarea clientului și le fixăm ca șabloane „Animated”. Licența fiecărui bloc se verifică înainte de lansare.

Research-ul poate nota și ce tip de grafică folosesc cei din nișă (liste, cifre, titluri), ca AI-ul să aleagă blocul potrivit.

| Bucată | Când | Ore |
|---|---|---|
| Lista de cadre din research | [24h], în prompt-ul research-ului | 1 |
| Potrivirea pozelor pe listă | [24h], în motorul de B-roll | inclus |
| B-roll generat cu AI (fără oameni) | [24h] sau după; planul încă nedecis | 1,5 |
| 3–4 șabloane Animated din catalogul HyperFrames | [24h], în locul celor 2 ore pentru „Animated” | 2 |
