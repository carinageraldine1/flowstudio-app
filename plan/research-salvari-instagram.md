# FlowStudio — research din salvările Instagram (referință condensată)

*Sursa: raportul de research din 11 decembrie 2026, lipit de utilizator în chat. 53 de postări salvate verificate (52 video + 1 imagine), 22 de repo-uri GitHub verificate cu URL exact. DM-urile Instagram nu au fost verificate (conturile frantescu_luca și zipploh nu au mesageria conectată).*

## Ce e FlowStudio

Web app pentru afaceri mici locale (1–10 oameni, de ex. consultanțe), unde fondatorul e fața brandului și nu are echipă de marketing. Fluxul: întrebări despre nișă → idei de video → script editabil → teleprompter → video vertical cu captions și motion graphics → aprobare. Fondatorul rămâne fața și vocea, AI-ul editează. **Nimic nu se postează fără aprobare.**

Poziționare: nu vinzi „video-uri cu AI”, vinzi un sistem prin care fondatorul devine vizibil în fiecare săptămână, cu ~15 minute de efort (@angelotturri: sisteme legate de venit, nu servicii unice).

## Corecții față de sinteza inițială

- **unslop-anything**: autorul clipului scrie în caption că nu îl mai recomandă. Regulile (37 în clip, 45 în README) rămân doar checklist, nu verdict.
- **Composio**: README-ul spune „1.000+ toolkits”, nu 1.500+. Folosim cifra mai mică.
- **Auditul de prompturi** e real, dar nu e skill separat: e subcomanda `prompt-audit` / `harness-audit` a skill-ului `claude-api`.

## Repo-uri verificate, după rolul în FlowStudio

| Rol | Repo | Notă |
|---|---|---|
| Motion graphics / randare | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Apache 2.0, randare deterministă (același input → același video aprobat) |
| UI aplicație | [shadcn-ui/ui](https://github.com/shadcn-ui/ui), [kuratlielia/uiarc](https://github.com/kuratlielia/uiarc) (Arc, 260+ componente, MCP: `claude mcp add --transport http arc https://uiarc.dev/api/mcp`) | MIT |
| Animații UI | [greensock/GSAP](https://github.com/greensock/GSAP), [greensock/gsap-skills](https://github.com/greensock/gsap-skills), [motiondivision/motion](https://github.com/motiondivision/motion) | |
| Design anti-slop | [anthropics/skills](https://github.com/anthropics/skills/) → `skills/frontend-design` | oficial |
| Cercetare nișă / site-uri | [firecrawl/firecrawl](https://github.com/firecrawl/firecrawl), [perplexityai/modelcontextprotocol](https://github.com/perplexityai/modelcontextprotocol) | |
| Testare și demo | [microsoft/playwright](https://github.com/microsoft/playwright) | |
| Unde abandonează fondatorul în flux | [PostHog/posthog](https://github.com/PostHog/posthog) | |
| Integrări (calendar, email, CRM) | [ComposioHQ/composio](https://github.com/ComposioHQ/composio) | pentru demo: o integrare care merge, nu o listă |
| Backend ieftin | [cloudflare/workers-sdk](https://github.com/cloudflare/workers-sdk) | |
| Ingestie PDF-uri client, local | [baidu/Unlimited-OCR](https://github.com/baidu/Unlimited-OCR) | MIT, 3B parametri |
| Comentariu → DM după postare | [jasonc00person/fewchat](https://github.com/jasonc00person/fewchat) | API oficial Meta, ~5 $/lună pe Cloudflare; atenție la lookalike-ul `freeChat` |
| Model de agent cu ICP + urmărire | [ethanplusai/sellbird](https://github.com/ethanplusai/sellbird) | inspirație, nu componentă |
| Metodă „pornește de la recenzii” | [Jakeschincariol/replica-skill](https://github.com/Jakeschincariol/replica-skill), [Appllama/appllama-skills](https://github.com/Appllama/appllama-skills) | doar metodă/patternuri, nu clonare |
| Local SEO (pentru clienți) | [semrush/skills](https://github.com/semrush/skills), [local-falcon/mcp](https://github.com/local-falcon/mcp) | produse comerciale în spate |
| Costuri LLM în test | [tashfeenahmed/freellmapi](https://github.com/tashfeenahmed/freellmapi) | **nu în produs**: agregă free tier-uri, risc de termeni și ton inconsistent |

Fără repo public: Klint AI (tryklint.ai), Claude Team (nume de repo lipsă), Mods, skill-ul de editare de pe Gumroad (@eightsenses.media), Sequence MCP (`https://app.sequencesocial.com/api/mcp`, plan Pro), Chrome MCP (neverificat).

**De evitat** (@itstonytakeda): Watermark Remover, Digital Footprint Eraser, GeoSleuth, clonarea aplicațiilor plătite. Competitor Ad Spy și Reddit Buyer Hunter doar ca cercetare din surse publice, fără ton de spionaj.

## Sfaturile care modelează produsul

1. **Ideile pornesc din întrebări reale.** Prima întrebare din onboarding: „ce te întreabă clienții cel mai des?”. Search Console: interogări de 8+ cuvinte, multe afișări, CTR mic (regex `^(\S+\s+){7,}\S+$`, @davi.d_roberts).
2. **Bucla de feedback**: fiecare idee aprobată/respinsă îmbunătățește următoarea (@enzoaic, @contentlab.cc).
3. **Done-for-you, maxim 5–6 întrebări** în onboarding (@theromanknox). Quiz-ul e produsul în miniatură (@kailodebiz).
4. **Fiecare idee are rol de funnel** (TOF / MOF / BOF, @august_carlsson) și vine cu hook scris și hook score (@cracked.artificial).
5. **Fact-check înainte de editare**, când schimbarea e ieftină (@shanepduggan).
6. **Trei roluri mici** (scrie / verifică / notează) bat un prompt uriaș; modele ieftine pentru sarcini simple (@artificial.corner, @opusjake).
7. **Script-model**: dovadă → explicație → adresare directă (@tombradley___).
8. **Două stiluri de editare**: „Animated” și „Authentic”, nu un singur șablon (@minolee.mp4).
9. **Aprobarea e pas blocant vizibil**, cu pre-flight check: captions, politici, afirmații, accesibilitate (@sequencesocial, @quentin_aimarketing, @michaelpkocher).
10. **Anti-slop**: fără statistici inventate, fără look generic (@charles.unemployed).

## Demo de 3 minute

Personaj: fondator de consultanță, 1–10 oameni. Nicio afirmație de client inventată.

| Timp | Pas | Sursă |
|---|---|---|
| 0:00–0:25 | Quiz despre firmă (~15 întrebări, după cumpărare) | @kailodebiz |
| 0:25–0:55 | 3 idei pentru azi (2 din quiz + 1 din outlier YouTube) + „scrie-ți ideea”, cu hook score | @davi.d_roberts, @shanepduggan |
| 0:55–1:30 | Script editabil, fondatorul editează o frază | @tombradley___ |
| 1:30–1:55 | Teleprompter, un singur cadru | — |
| 1:55–2:35 | Același clip în „Animated” vs. „Authentic” | @eightsenses.media, @minolee.mp4 |
| 2:35–3:00 | Pre-flight check + aprobare blocantă | @quentin_aimarketing, @sequencesocial, @michaelpkocher |

Nu arăta: postare automată, rezultate inventate, un singur șablon.

### Quiz (5 întrebări) — înlocuit pe 12.12.2026

> Fluxul nou: după cumpărarea planului, un quiz de ~15 întrebări despre firmă; apoi un tab nou cu 3 idei pentru clipul de azi (2 din quiz + 1 adaptată după un outlier YouTube) și opțiunea „scrie-ți propria idee”; alegi una → script generat → îl poți modifica. Lista de mai jos rămâne ca punct de plecare pentru întrebări.

1. Cu ce se ocupă firma ta, într-o propoziție?
2. Cine e clientul ideal și ce problemă are?
3. Ce obiecție auzi cel mai des înainte să semneze?
4. Ce întrebare îți pun clienții cel mai des? → prima idee de video
5. Ton (direct / calm / energic) și stil de editare (Animated / Authentic)

## Goluri

- Teleprompter: niciun exemplu în salvări (viteză, pauze, contact vizual, reluare de la orice frază).
- Captions automate, accesibilitate, editare audio: nimic în salvări (acoperite acum în `editare-video-si-costuri.md`).
- Caz concret „consultant 1–10 oameni”: lipsește.
- Măsurare după publicare: doar ca idee.
- Data hackathonului: necunoscută.
