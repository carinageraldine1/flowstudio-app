# FlowStudio server: how it runs, where data lives, what a database replaces

## Run it

| | Command | URL |
|---|---|---|
| Development (hot reload) | `npm run dev` | http://localhost:5173 |
| Own web app (production) | `npm run build` then `npm start` | http://localhost:3000 (`PORT=...` to change) |

`npm start` runs `server/app.mjs`: one Node server for the built site (`dist/`) and every `/api` route. The dev server uses the same route code through `vite.config.js`.

## Keys (`.env.local`, server side only, never commit)

| Key | What it turns on |
|---|---|
| `ANTHROPIC_API_KEY` | every AI step: profile reading, ideas (/idei), script (/script), the edit plan (/edit) |
| `OPENAI_API_KEY` or `FLOW_LLM_BASE_URL` + `FLOW_LLM_API_KEY` | the same steps on another model |
| `FLOW_LLM_MODEL`, `FLOW_LLM_FAST_MODEL` | override the model |

If there's no LLM key, every step still answers from the rules, without AI. Modal uses the machine's `modal` login (`modal token new`). On a server, set `MODAL_TOKEN_ID` and `MODAL_TOKEN_SECRET`.

## The skills behind each route

| Route | Skill | Code |
|---|---|---|
| `POST /api/ai` | profile reading, quiz checks | `aiApi.mjs` |
| `POST /api/ideas` | `/idei` | `ideasApi.mjs` |
| `POST /api/script` | `/script` | `scriptApi.mjs` (+ `generator/tools/hookscore.py`, `beats.py`) |
| `POST /api/uniqueness` | uniqueness audit | `uniquenessApi.mjs`, `uniquenessAi.mjs` |
| `/api/edit/*` | `/edit` on Modal | `editApi.mjs` (+ `generator/modal_edit.py`) |

### Export flow (`/api/edit`)

1. `POST /api/edit/upload?id=<idea-id>&name=<file>`: the raw request body is the recording. It goes to `data/edits/<id>/input/footage/`.
2. `POST /api/edit/start {id, profile, captions, notes}` returns 202 right away. The job runs in the background:
   - `prep` runs on Modal: face-following 9:16 crop, transcription and the cut list.
   - `plan`: the LLM writes `work/plan.json` from the `/edit` skill rules (step 4), then `plan_lint.py` checks it, with one retry.
   - `render` runs on Modal: HyperFrames, mastering to -14 LUFS and the checks. The result is `output/final.mp4`.
   - `storing`: hook for storage (today the file stays local; `storage.mjs`).
3. `GET /api/edit/status?id=` returns `job.json`. The page polls it every 4 s.
4. `GET /api/edit/list` returns every job.
5. `GET /api/edit/file?path=edits/<id>/output/final.mp4` streams the local copy and supports seeking.

The script must already exist in `data/scripts/<id>.json`. `/api/script` saves it there.

## Where data lives today (files) and what each becomes in a database

| Today (file) | Written by | Suggested table / storage |
|---|---|---|
| `data/profiles/<slug>.json` | quiz, `/api/edit/start` | `profiles` (slug PK, JSON body) |
| `data/ideas/<slug>.json` (idea memory) | `/api/ideas` | `ideas` (id PK, profile_slug FK, status, JSON) |
| `data/scripts/<idea-id>.json` | `/api/script` | `scripts` (idea_id PK, JSON) |
| `data/edits/<id>/job.json` | `/api/edit` | `edits` (id PK, status, step, error, video_path, plan_by, created_at, updated_at) |
| `data/edits/<id>/input/footage/*` | upload | Storage: `edits/<id>/input/footage/...` |
| `data/edits/<id>/output/final.mp4` | Modal render | Storage: `edits/<id>/output/final.mp4` |
| `data/uniqueness/` | `/api/uniqueness` | `fingerprints` |

`job.json` has this shape. One database row per job should match it.

```json
{ "id": "idea-id", "status": "uploaded|queued|prep|plan|render|storing|done|error",
  "step": "human text", "error": null, "captions": "headline",
  "footage": { "kind": "local|supabase", "path": "edits/<id>/input/footage/take.mov" },
  "video":   { "kind": "local|supabase", "bucket": "flow-videos", "path": "edits/<id>/output/final.mp4", "url": "signed or /api/edit/file url" },
  "plan_by": "claude-opus-5-5 | rules", "log": ["hh:mm:ss line"], "created_at": "...", "updated_at": "..." }
```

To move to a database, swap `readJob` and `writeJob` in `editApi.mjs`, and do the same in the other APIs. Keep the files in `data/edits/<id>/` as a working folder, because Modal uploads them from there.

Storage is not built in. Every file stays in `data/`. The paths are already bucket-style (`edits/<id>/...`), so connecting storage only means rewriting `publish()` (upload the file) and `playUrl()` (a URL for the player) in `storage.mjs`.
