# FlowStudio — sinteza a 50 de clienți simulați

*11 decembrie 2026. Am rulat skill-ul `fan-out-user-simulation` pe 50 de afaceri mici din România, cu 1–10 oameni. Sunt 5 grupuri de câte 10 clienți. Traseele complete sunt în [`raw/`](raw/).*

**Cum se citește:** clienții sunt fictivi, iar răspunsurile produsului au fost inventate de simulator. Fiecare agent a jucat 10 clienți la rând, așa că cei din același grup nu sunt complet independenți. Folosește concluziile ca ipoteze de verificat cu 5–8 oameni reali, nu ca date.

## Rezultatul pe scurt

| Grup | Succes | Parțial | Abandon |
|---|---|---|---|
| A: servicii profesionale | 3 | 4 | 3 |
| B: sănătate și wellness | 2 | 5 | 3 |
| C: meserii și casă | 2 | 5 | 3 |
| D: food, retail și beauty | 3 | 2 | 5 |
| E: educație, evenimente și B2B | 2 | 5 | 3 |
| **Total** | **12** | **21** | **17** |

### De ce au abandonat cei 17

| Cauză | Câți | Cine |
|---|---|---|
| Produsul cere fața fondatorului, dar vedeta e produsul, procesul sau echipa | 6 | veterinar, service auto, patiserie, boutique online, agenție de turism, tipografie |
| Profesie reglementată: ideile cu scor mare erau exact cele interzise | 3 | notar, psihoterapeut, cramă (alcool) |
| Procesare pierdută, telefon vechi, sesiune expirată | 4 | instalator, florărie, școală de șoferi, optician |
| B-roll stock impus și materialele proprii ignorate | 2 | arhitect, frizer |
| Nu acoperă cazul lor (mai mulți clienți, recrutare) | 2 | freelancer social media, firmă de curățenie |

---

## Ce cer mulți clienți, independent

Numărul arată câți dintre cei 50 au cerut lucrul respectiv. Un lucru cerut de 3 sau mai mulți e semnal.

| # | Nevoie | Câți | Grupuri | Gravitate |
|---|---|---|---|---|
| 1 | **Materialele mele în loc de stock**: B-roll din pozele și clipurile proprii, cu stock-ul (mai ales cu oameni) oprit implicit | ~25 | toate 5 | blocant pentru 4 |
| 2 | **Subtitrări corecte în română**: glosar personal de termeni (ANAF, MDF, cozonac, nume de cartiere), diacritice cu virgulă (ș, ț) | ~16 | toate 5 | blocant în 4 nișe |
| 3 | **Echipă**: alt vorbitor, asistent care pregătește, co-fondator care aprobă, link de previzualizare | ~17 | toate 5 | blocant pentru 4 |
| 4 | **Video fără fața fondatorului**: mâini sau produs cu voce din off, voce peste poze, proces de lucru | ~11 | toate 5 | blocant pentru 8 |
| 5 | **Scriptul să nu inventeze** cazuri, clienți, cifre, termene sau prețuri | ~11 | toate 5 | aproape-abandon pentru 2 |
| 6 | **Exemple-dovadă din România** sau din aceeași profesie, nu din SUA, Turcia sau Napa | ~11 | toate 5 | major |
| 7 | **Memoria ideilor**: să nu propună aceleași teme după 3 luni | ~11 | toate 5 | major |
| 8 | **Procesare care continuă pe server** după ce închizi telefonul, notificare pe SMS sau WhatsApp, încărcare reluabilă, merge pe telefoane vechi | ~10 | toate 5 | 4 abandonuri |
| 9 | **Stil propriu**: kit de brand (font, culori), „Authentic” fără efecte sonore, zoom și corecție de culoare | ~10 | A, B, C, D, E | blocant pentru 3 |
| 10 | **Mod profesie reglementată**: reguli aplicate înainte de generarea ideilor, nu doar la fact-check; scorul hook să nu răsplătească riscul | ~9 | A, B, D, E | blocant pentru 5 |
| 11 | **Ce clip a adus clienți**: rezultate introduse sau conectate, ideile învață din ele | ~9 | A, C, D, E | major |
| 12 | **Lot și calendar**: mai multe idei, filmare în serie, plan pe lună sau pe sezon | ~9 | toate 5 | blocant pentru cine postează des |
| 13 | **„Ultimii 5 metri”**: descriere și hashtag-uri gata, postare sau programare, ghid pentru cine n-a postat niciodată | ~9 | toate 5 | blocant pentru 2 începători |
| 14 | **Limbaj simplu**: fără „hook”, „funnel”, „obiecție” neexplicate; interfața complet în română | ~7 | B, C, D, E | blocant pentru 2 |
| 15 | **Formate 1:1, 4:5 și 16:9** pentru LinkedIn și Facebook | ~6 | A, C, D, E | major la B2B |
| 16 | **Serviciu „fă-mi tu tot”**, plătit separat | ~6 | A, C, D, E | — |
| 17 | **Teleprompter mai blând**: viteză vizibilă și reținută, reluare de la ultima frază, mod cu cuvinte-cheie, înregistrare liberă | ~6 | A, B, C, E | major |
| 18 | **Muzica mea sau sunete în trend** | ~6 | B, C, D, E | major |
| 19 | **Prețul vizibil de la început** | ~5 | A, C, D, E | major |
| 20 | **Mai multe profiluri sau publicuri** într-un cont (mirese și corporate, clienți și recrutare) | ~4 | A, C, E | blocant pentru 2 |

## Ce a mers

- **Fact-check-ul și pre-flight-ul** au fost lăudate cel mai des: au prins un NDA, o statistică falsă, o problemă deontologică, numele unui client în B-roll. Doi clienți ar plăti doar pentru partea asta.
- **Ideile pornite din întrebările reale ale clienților** au bătut agenția „în primele 5 minute”, ca la dentist.
- **Tăierea automată a pauzelor** a fost apreciată chiar și de cei care au refuzat restul editării.
- **Proiectul salvat după întrerupere** a contat mult pentru cei care lucrează între clienți.

## Surprize (semnale venite de la 1–2 clienți)

- **Freelancerii de social media** vor un mod agenție, cu mai mulți clienți și link de înregistrare la distanță. E un canal de vânzare, nu doar un concurent.
- **Video pentru clienții existenți**, nu pentru vânzare: îngrijire după operație la veterinar, instrucțiuni. E un alt job-to-be-done, cu altă valoare: „să nu mă mai sune nimeni la zece seara”.
- **Video de recrutare**: „Clienți am. Oameni n-am.”
- **Șablonul se recunoaște între utilizatori.** Un detailer a văzut tranzițiile lui la un concurent.
- **Ideile și dovezile se pot fura cu un screenshot** înainte de plată.
- **Pauză de abonament iarna** pentru meseriile sezoniere.
- **Proprietatea asupra materialului**: export complet, inclusiv filmările brute.
- **Raport de conformitate în PDF** pentru avocat sau Colegiu: ce s-a marcat, ce s-a ignorat și de cine.
- **Verificarea tonului emoțional**: un efect sonor „ding” pus peste o poveste despre un copil pierdut.

## Prețul

| Segment | Cât ar plăti |
|---|---|
| Micro-afaceri cu bon mic (frizer, lăcătuș, grădinar, optician, școală de șoferi) | 30–50 lei/lună |
| Majoritatea, în self-service | 100–250 lei/lună (~20–50 €) |
| Doar idei + script + teleprompter, fără editare | 20–35 € sau 30–100 lei |
| Clienți cu valoare mare (consultanță, IT, imobiliare, B2B) sau echipe | 250–500 lei, 49–99 € |
| Plan „Pro” cu lot, kit de brand și calendar | 79–150 €/lună |
| Plan medical sau reglementat, cu raport de conformitate | 150–200 €/lună |
| „Fă-mi tu tot” (serviciu) | 300–2.000 lei/lună |

Se repetă trei lucruri: „vreau să văd ce clip a adus clienți” înainte să urce prețul, „fără contract” și „prima lună gratis”.

---

## Comparația cu planul

| Planul spune | Simularea arată | Propunere |
|---|---|---|
| Fondatorul e fața brandului, filmat cu teleprompterul | 6 abandonuri și ~11 cereri de video fără față | Un mod „produs / mâini + voce” sau „alt vorbitor”. Spune de la primul ecran că produsul cere vocea ta, nu neapărat fața. |
| B-roll stock gratuit în nivelul Economic (Pexels) | Cea mai urâtă funcție: în nicio nișă locală stock-ul nu pare „al meu” | B-roll din materialele proprii implicit. Stock-ul cu oameni oprit implicit. Întrebare în onboarding: „ai poze sau clipuri ale tale?”. Costul scade. |
| Transcriere locală cu whisper.cpp | Termenii românești de nișă și diacriticele greșite distrug credibilitatea | Glosar per client, dat ca prompt inițial la transcriere, plus normalizarea ş→ș, ţ→ț. Captions-urile intră în pre-flight. Cost mic. |
| Hook score lângă fiecare idee | Scorul nu e explicat, răsplătește exact ideile riscante, iar fact-check-ul respinge apoi propriile idei ale produsului | Regulile profesiei se aplică înaintea ideilor (rolul „verifică” din cele trei roluri). Scorul vine cu explicație. Mai târziu se calibrează pe rezultatele clientului. |
| Scripturi fără cifre inventate (`{{cifra ta}}`) | Simulatorul a arătat exact riscul: cazuri și prețuri inventate | Regulă fixă în generator. Câmpuri în quiz pentru „cifrele mele reale” și „un caz real (anonim)”. Fact-check-ul marchează orice cifră care nu vine de la client. |
| Research în engleză, adaptat pentru nișele mici românești | Exemplele din Turcia, Texas sau de la IRS scad încrederea | Exemplele din România primele. Pentru cele străine, eticheta „de ce contează pentru tine”. Filtru pe aceeași profesie, nu doar pe cuvânt cheie (notary ≠ notar). |
| Quiz cu 5 întrebări („client ideal”, „obiecție”) | „Obiecție” e neclar. Nu se potrivește pentru notar, veterinar sau recrutare. Limita de 200 de caractere taie povestea. | Exemple sub fiecare întrebare, răspuns vocal, fără limită strictă. Prima întrebare: „ce vrei să obții cu clipurile?” (clienți noi / clienți existenți / angajați). |
| Aprobare blocantă, un singur aprobator | Lăudată, dar nu merge pentru firme cu co-fondator sau asistent și e grea la volum | Roluri: pregătește / aprobă. Aprobare în bloc după pre-flight. Link de previzualizare. |
| Două stiluri: „Animated” și „Authentic” | „Authentic” tot pune efecte sonore, zoom și corecție de culoare. „Animated” pare corporatist sau infantil. | „Authentic” = zero efecte, implicit. Un al treilea stil „sobru” pentru B2B și profesii reglementate. Comutatoare per efect. |
| Ofertă de 49–99 €/lună | Peste ce acceptă majoritatea micro-afacerilor (100–250 lei) | Trei niveluri: Idei + script (~25 €), Standard (~49 €), Pro sau Echipă (~99 €). Fără contract, prima lună gratis. „Fă-mi tu tot” ca serviciu separat. |
| Nimic nu se postează automat | Corect pentru încredere. Dar „ultimii 5 metri” rămân manuali, iar începătorii se blochează acolo. | Descriere și hashtag-uri gata (`ig-caption`), un ghid scurt de postare, apoi programare după aprobare (tot cu aprobarea omului). |

## Ce aș schimba întâi

Aleg ce e cerut de mulți și e ieftin de făcut acum, în faza de plan:

1. **B-roll din materialele proprii implicit, stock-ul cu oameni oprit.** Cel mai cerut lucru și scade costul.
2. **Glosar + diacritice în captions.** Ieftin, iar fără el produsul pare neglijent în română.
3. **Regulă fixă „nu inventa” + câmpuri pentru cifre și cazuri reale în quiz.**
4. **Reguli de profesie aplicate înaintea ideilor, cu scorul hook explicat.** Devine argument de vânzare pentru dentist, avocat sau contabil.
5. **Spune de la primul ecran că e nevoie de vocea ta, apoi adaugă un mod „produs + voce”.** Elimină cea mai mare cauză de abandon.
6. **Procesare pe server + notificare.** Telefonul poate fi închis.

**Pentru demo:** fact-check-ul care prinde o problemă deontologică a fost momentul „wow” cel mai des. Merită să rămână în cele 3 minute și să fie arătat ca protecție, nu ca cenzură.

## De verificat cu oameni reali

- Fondatorii vor într-adevăr să-și folosească propriile clipuri, sau doar spun asta?
- Cât plătesc în realitate micro-afacerile cu bon mic: 50 sau 150 de lei?
- Merită construit modul „fără față” înaintea modului de echipă?
- Freelancerii de social media sunt clienți sau concurenți?
