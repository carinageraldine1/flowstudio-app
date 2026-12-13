# FlowStudio — editarea video și costul per videoclip

*Plan, 10 decembrie 2026. Nimic instalat încă. Prețurile sunt cele verificate la această dată.*

## Fluxul

Research („ce merge săptămâna asta”) → 3 scripturi → fondatorul filmează cu teleprompterul → AI-ul editează un video complet (tăieturi, voce curată, captions, motion graphics, B-roll, efecte sonore, muzică, color) → aprobare → export.

Vocea AI rămâne o opțiune pentru mai târziu. Acum lucrăm doar cu video filmat de fondator.

---

## 1. Skill-urile din pachetul Instagram agent (instalate, 13)

| Skill | Ce face | În FlowStudio |
|---|---|---|
| **ig-viral** | Găsește reel-urile care merg acum în nișă (outlieri) și face un swipe file | ✅ research |
| **ig-reel** | Script: 3 hook-uri cu scor, text vorbit, text pe ecran, durata pe secvențe | ✅ script |
| **ig-human** | Scoate tonul „de AI”, dă un scor de „uman” | ✅ verificarea scriptului |
| **ig-caption** | Descrierea postării, hashtag-uri, CTA | ✅ după editare |
| ig-carousel | Postări carusel | ❌ nu e video |
| ig-story | Secvențe de Stories | mai târziu |
| ig-plan | Plan de postare pe săptămână | mai târziu |
| ig-repurpose | Împarte un video lung în reel-uri | mai târziu |
| ig-audit | Ce a mers din postările trecute | mai târziu (bucla de învățare) |
| ig-profile | Notează profilul din 100 | ❌ |
| ig-comment / ig-reply / ig-dm | Comentarii, răspunsuri, mesaje | ❌ |

Licența pentru `hooks.json` și scripturile de scor (pachetul jakeschincariol/instagram-agent-skill) trebuie verificată înainte să intre în produs.

---

## 2. Editarea video: skill pentru fiecare etapă (de pe skills.sh)

| Etapă | Skill recomandat | Instalări | Cost |
|---|---|---|---|
| Transcriere cu timpi pe cuvânt | whisper.cpp local (folosit de `melvynx/short-editing`) | – | gratuit |
| Tăiat pauze, „ăăă”, dubluri | `wyattblue/auto-editor` | 2,5K | gratuit, local. Claude alege dubla bună |
| Editare completă talking-head | `heygen-com/hyperframes@talking-head-recut` | 408K (repo 98K ⭐) | titluri, lower-thirds, callout-uri, citate peste video |
| | `melvynx/video-agent-skills@short-editing` (alternativă) | 3,9K | clip brut intră, short finit iese, muzică inclusă |
| Captions animate | `remotion-dev/skills@remotion-captions` (oficial) | 550K | |
| | `iart-ai/tiktok-video-skills@caption-animation` | 8,5K | stiluri tip TikTok |
| Motion graphics / text animat | `heygen-com/hyperframes@graphic-overlays`, `iart-ai/kinetic-typography-skills@kinetic-typography` | 29K / 8,8K | |
| B-roll | `reelary/skills@broll-finder`, `melvynx/video-agent-skills@broll` | 2,7K / 3,2K | stock gratuit (Pexels) sau generat cu AI |
| Efecte sonore | `elevenlabs/skills@sound-effects` (oficial), `remotion-dev/remotion@add-sfx` | 22K | 0,12 $ / efect generat |
| Curățare voce | `elevenlabs/skills@voice-isolator` (oficial) | 15K | 0,12 $ / minut |
| Color correction | `calesthio/generative-media-skills@color-grading-finishing` (direcția) + `digitalsamba/agent-video-toolkit@ffmpeg` (aplicarea) | 1,1K / 21K | gratuit, prin ffmpeg/LUT |
| Randare | Remotion Lambda sau Hyperframes | – | ~0,02 $ / video + licența Remotion 0,01 $ / randare |

**Punct slab:** color correction-ul automat e cel mai puțin acoperit. Skill-urile dau doar indicații, aplicarea se face cu ffmpeg. Pentru talking-head filmat cu telefonul ajunge o corecție de bază: expunere, balansul de alb, tonul pielii.

---

## 3. Costul per videoclip

Presupuneri: video final de ~45 s, ~2 minute de material brut, research împărțit la 3 scripturi.

| Pas | Economic | Standard | Premium |
|---|---|---|---|
| Research (YouTube API gratuit, Gemini pe ~15 clipuri) ÷ 3 | 0,02 $ | 0,05 $ | 0,10 $ |
| 3 scripturi (Claude) ÷ 3 | 0,07 $ (Sonnet 5.5) | 0,15 $ (Opus 5.5) | 0,15 $ |
| Teleprompter + filmare | 0 $ | 0 $ | 0 $ |
| Transcriere | 0 $ (local) | 0,01 $ | 0,01 $ |
| Tăiat pauze și dubluri + decizii Claude | 0,03 $ | 0,05 $ | 0,05 $ |
| Curățare voce | 0 $ (ffmpeg) | 0,25 $ (ElevenLabs) | 0,25 $ |
| Plan de editare + cod pentru grafică și captions (Claude, cu o corectură) | 0,40 $ (Sonnet) | 1,00 $ (Opus) | 1,50 $ |
| Efecte sonore | 0 $ (bibliotecă proprie) | 0,50 $ (4 generate) | 0,70 $ |
| Muzică | 0 $ (bibliotecă) | 0 $ | 0,20 $ |
| B-roll | 0 $ (stock) | 0 $ (stock) | 0,60–1,00 $ (3 clipuri AI) |
| Color + randare + stocare | 0,04 $ | 0,05 $ | 0,05 $ |
| **Total per videoclip** | **≈ 0,55 $** | **≈ 2,05 $** | **≈ 3,50–4 $** |
| Fiecare rundă de modificări | +0,20 $ | +0,50 $ | +0,70 $ |

### Prețurile folosite

- Claude Opus 5.5: 4 $ / 20 $ per milion de tokeni (input / output). Sonnet 5.5: 2 $ / 10 $. Haiku 5.5: 0,10 $ / 0,50 $.
- Gemini 3.8 Flash: 0,75 $ / 3,75 $ per milion de tokeni până la 31.12.2026, apoi 1,50 $ / 7,50 $.
- ElevenLabs API: voice isolator 0,12 $ / min, efecte sonore 0,12 $ / generare, muzică 0,15–0,30 $ / min. Planuri de la 22 $/lună (Creator).
- OpenAI: `whisper-1` 0,006 $ / min (singurul cu timpi pe cuvânt; se închide pe 26.02.2027), `gpt-transcribe` 0,0045 $ / min (fără timpi pe cuvânt).
- Remotion: gratuit pentru echipe de până la 3 oameni, altfel 0,01 $ / randare cu minim 100 $/lună. Lambda: ~0,017–0,021 $ pentru un video de 1 minut.
- Gemini Omni Flash (B-roll generat): ~0,07 $ / secundă la 720p.
- YouTube Data API: gratuit, ~100 de căutări pe zi.

---

## 4. Ce contează pentru ofertă

- **Costul AI e mic față de preț.** 10 videoclipuri pe lună în Standard costă ~20–25 $, plus ~5 $ pentru modificări. Un abonament de 49–99 €/lună lasă marjă mare.
- **Cele mai mari costuri sunt planul de editare făcut de Claude și efectele sonore generate.** Le reduci cu o bibliotecă proprie de efecte sonore și muzică, generată o dată și refolosită, plus Sonnet 5.5 pentru editările simple. Standard coboară spre ~1 $.
- **Costuri fixe lunare, separat de costul per video:** licența Remotion (dacă echipa are peste 3 oameni), un plan ElevenLabs, serverul pentru ffmpeg/whisper.
- **Schimbări de preț în curând:** Gemini Flash se dublează la 1 ianuarie 2027 (impact de câțiva cenți); `whisper-1` se închide pe 26 februarie 2027, de aceea transcrierea e locală.
- **Cifrele sunt estimări** din prețurile oficiale și din presupuneri despre tokeni. Costul real îl aflăm rulând pipeline-ul pe 3–4 videoclipuri de test.

## De decis

- Ce nivel de editare intră în fiecare pachet al ofertei: Economic, Standard sau Premium.
- Hyperframes sau Remotion ca motor de randare. Hyperframes e Apache 2.0 (verificat în research, 11.12.2026), deci fără licență per randare, spre deosebire de Remotion.
- Cum se leagă cele două stiluri de editare din demo („Animated” / „Authentic”) de nivelurile de cost: stilul nu e același lucru cu nivelul.
- Câte runde de modificări intră în preț.
