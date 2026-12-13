# FlowStudio — cât costă un clip și dacă prețul ajunge

*11 decembrie 2026. Calculat pentru oferta finală din `oferta-si-preturi.md` (Script 19 € / Founder 49 € / Team 99 €) și pentru funcțiile din `functii-12h-24h.md`. Sunt estimări din prețurile oficiale; costul real îl aflăm rulând pipeline-ul pe 3–4 clipuri.*

**Presupuneri:** clip final de ~45 s, ~2–3 minute de filmare brută. Modelul principal: Gemini Flash la prețul de după 1 ianuarie 2027 (1,50 $ / 7,50 $ per milion de tokeni intrare / ieșire); Claude Sonnet 5.5 (2 $ / 10 $) costă aproape la fel. Am adăugat 50% rezervă pentru tokenii de „gândire” ai modelului. Curs: 1 € ≈ 1,15 $.

---

## 1. Un clip, pas cu pas

| Pas | Ce face | Cost / clip |
|---|---|---|
| Research „ce merge săptămâna asta” | YouTube API (gratuit) + Gemini se uită la ~10 Shorts | 0,10–0,20 $ dacă rulează pentru fiecare clip · **~0,01 $ dacă îl rulăm o dată pe săptămână pe nișă** (vezi riscul 3) |
| 3 idei + scriptul ales | cu regulile „never say”, fără cifre inventate | 0,05 $ |
| Fact-check pe script | | 0,02 $ |
| Transcriere cu timpi pe cuvânt | ElevenLabs Scribe, 0,20–0,22 $ / oră + glosar 0,05 $ / oră; sau whisper.cpp local, 0 $ | 0,01 $ |
| Plan de tăiere + „repetă fraza” | AI-ul alege ultima variantă bună a fiecărei fraze | 0,04 $ |
| B-roll din pozele tale / mod fără față | pozele se descriu o dată la încărcare; AI-ul alege unde intră | 0,02 $ |
| Pre-flight pe transcriere | cifre, nume, NDA, promisiuni, ton | 0,02 $ |
| Descriere + hashtag-uri | | 0,01 $ |
| Muzică | biblioteca noastră, generată o dată (~2 $ în total) | 0 $ |
| Curățare voce | ffmpeg | 0 $ |
| Randare 9:16 + 1:1 | ffmpeg pe serverul nostru | ~0,01 $ |
| Stocare 90 de zile | filmarea brută + finalele, Cloudflare R2, fără cost de descărcare | ~0,01 $ |
| **Total, fără rezervă** | | **~0,20–0,40 $** |
| **Total cu rezerva de 50%** | | **~0,30–0,60 $** |

**Refaceri:** fiecare refacere repetă tăierea, pre-flight-ul și randarea: ~0,07 $. Cu toate cele 3 refaceri gratuite și o refilmare, un clip ajunge la **~1 $ în cel mai rău caz**.

**Stilul „Animated” poate schimba tot calculul:**

| Cum facem „Animated” | Cost în plus / clip |
|---|---|
| **Șabloane fixe**: AI-ul alege doar cuvintele și momentele de accentuat | ~0,01 $ |
| AI-ul scrie animațiile de la zero (cod Hyperframes, ca în planul de editare inițial) | 0,40–1,50 $ |

## 2. Pe lună, pe plan (folosire completă)

| | **Script** | **Founder** | **Team** |
|---|---|---|---|
| Preț (fără TVA) | 19 € | 49 € | 99 € |
| Cost AI, normal (0,45 $ / clip) | ~1,50 € | ~4,70 € | ~11,70 € |
| Cost AI, cel mai rău caz (1 $ / clip) | ~3 € | ~10,40 € | ~26 € |
| Stripe, card de firmă (2,8% + 0,25 €) | 0,78 € | 1,62 € | 3,02 € |
| **Rămâne, în cel mai rău caz** | **~15 € (80%)** | **~37 € (76%)** | **~70 € (71%)** |

Stripe: 1,5% + 0,25 € pentru carduri europene standard, dar 2,8% + 0,25 € pentru cele „premium”, unde intră și cardurile de firmă. Clienții noștri sunt firme, așa că am calculat cu 2,8%.

## 3. Costuri fixe pe lună

| Ce | Cost |
|---|---|
| Server pentru randare și transcriere (VPS cu 4–8 nuclee) | ~20–40 € |
| Plan ElevenLabs pentru API, dacă folosim Scribe | ~5–22 € |
| Domeniu, stocare de bază | ~2 € |
| **Total** | **~30–65 € / lună** |

**Pragul de rentabilitate: 1–2 clienți Founder** acoperă costurile fixe. Nu sunt incluse timpul nostru, suportul și impozitele.

## Decizii (11.12.2026)

- Prețuri afișate **+ TVA**.
- Limită: **pachetul + 3** clipuri procesate pe lună (Founder 15, Team 33). Cost maxim Founder: ~15 $ / lună.
- „Animated” cu **șabloane fixe** (~0,01 $ / clip).
- **3 idei noi pentru fiecare clip**; cele nealese rămân în listă.

## 4. Concluzia: prețul ajunge?

**Da, cu marjă mare.** Costul AI e 5–20% din preț chiar și în cel mai rău caz. Am putea coborî prețul, dar nu e nevoie: documentele din `marketing/` spun să nu concurăm pe preț, iar 49 € e deja la limita de sus a ce au acceptat clienții simulați.

Prețul nu e riscul. Riscurile sunt acestea:

1. **TVA (21% în România).** Dacă afișăm „49 €” cu TVA inclus, rămân ~40,50 €. Clienții sunt firme, deci prețul ar trebui afișat „+ TVA”.
2. **Clipuri procesate dar neaprobate.** „Plătești doar ce aprobi” înseamnă că cineva poate face 40 de clipuri și aproba 12. Fără o limită, costul nu are plafon.
3. **Cota YouTube API: ~100 de căutări pe zi, pentru toată aplicația.** Un research folosește 5–8 căutări, deci ~15 research-uri pe zi în total. Dacă fiecare clip are research propriu, ne oprim la ~30–40 de clienți. Soluția: research-ul se face **o dată pe săptămână pe nișă** (toți consultanții de management văd aceleași dovezi „din săptămâna asta”), iar ideile se personalizează din quiz. Costul research-ului per clip scade aproape la zero.
4. **„Animated” scris de AI de la zero** ar putea dubla sau tripla costul per clip. Cu șabloane, rămâne neglijabil.
5. **Primul clip gratis, fără card.** Costă ~0,50 $ per înscriere. E ieftin, dar fără o limită (un clip pe e-mail confirmat) poate fi abuzat.
6. **Cheia Gemini gratuită** e bună pentru hackathon, nu pentru clienți plătitori: are limite mici, iar datele pot fi folosite de Google. La lansare trecem pe nivelul plătit, care e cel din calculul de mai sus.

---

## 5. Recalcul cu B-roll generat cu AI (11.12.2026)

Cadru B-roll generat: ~0,21 $ (3 s × 0,07 $/s, Gemini Omni Flash, 720p). Limite propuse: **Founder 24 de cadre pe lună** (~2 pe clip), **Team 60** (~2 pe clip, cel mult 3 pe un clip).

| | **Script 19 €** | **Founder 49 €** | **Team 99 €** |
|---|---|---|---|
| Clipuri (normal: 0,45 $; cel mai rău: 1 $) | — | 12 / 15 procesate | 30 / 33 procesate |
| Cadre AI (0,21 $) | — | 24 → 5 $ | 60 → 12,60 $ |
| Cost AI, normal | ~1,50 € | ~9 € | ~23 € |
| Cost AI, cel mai rău caz | ~3 € | ~17,40 € | ~39,70 € |
| Stripe (2,8% + 0,25 €) | 0,78 € | 1,62 € | 3,02 € |
| **Rămâne, normal** | **~16,70 € (88%)** | **~38,40 € (78%)** | **~73 € (74%)** |
| **Rămâne, cel mai rău caz** | **~15 € (80%)** | **~30 € (61%)** | **~56 € (57%)** |

Fără limite (3 cadre pe fiecare clip): Founder ar coborî la ~53%, Team la ~50% în cel mai rău caz.

**Costuri fixe noi:** Supabase ~25 $/lună la lansare (gratuit în hackathon). Total fix: **~50–90 € / lună**, adică 2–3 clienți Founder ca să le acopere.

**Decis (11.12.2026): rămânem la 19 / 49 / 99 € + TVA, cu 24 / 60 de cadre AI pe lună.** Prețurile rămân sănătoase **cu limitele de cadre AI**. Cel mai rău caz rar apare: presupune că fiecare client folosește tot pachetul, toate refacerile și toate cadrele.
