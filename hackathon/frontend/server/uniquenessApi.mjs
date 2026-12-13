// POST /api/uniqueness — pre-render uniqueness audit.
//   { action: "check", fingerprint, excludeId?, ai?, brief? } → internal + external scores
//   { action: "save",  id, fingerprint, mode?, brief? }      → adds the video to the platform history
// With an AI key (see llmConfig) and ai: true, the check also runs the AI layer
// (server/uniquenessAi.mjs): market scan of the industry, and a judgement by
// meaning. brief = the founder's own hook/script/twist, used for that and,
// on save, turned into an abstract description; the script itself is not stored.
// The platform history keeps fingerprints only (hashed words, frame hashes),
// never readable scripts, and answers with scores, not other people's content.
import fs from "node:fs";
import path from "node:path";
import { DATA } from "./ideasApi.mjs";
import { runUniquenessCheck } from "../src/lib/uniquenessCheck.js";
import { AD_CATALOG } from "../src/data/adCatalog.js";
import { uniquenessAiConfig, marketPatterns, describeVideo, aiJudge, mergeJudgement } from "./uniquenessAi.mjs";

const STORE = path.join(DATA, "uniqueness", "fingerprints.json");
const MAX_ENTRIES = 1000;

function readStore() {
  try {
    return JSON.parse(fs.readFileSync(STORE, "utf8"));
  } catch {
    return [];
  }
}

function writeStore(list) {
  fs.mkdirSync(path.dirname(STORE), { recursive: true });
  fs.writeFileSync(STORE, JSON.stringify(list.slice(-MAX_ENTRIES)));
}

function valid(fp) {
  return fp && fp.v === 1 && Array.isArray(fp.text) && Array.isArray(fp.concept) && fp.audio && fp.visual;
}

function briefOf(body) {
  const b = body.brief;
  if (!b || typeof b !== "object") return null;
  const brief = { hook: String(b.hook || "").slice(0, 400), script: String(b.script || "").slice(0, 4000), twist: String(b.twist || "").slice(0, 200) };
  return brief.hook || brief.script ? brief : null;
}

// The AI description is written after the answer, then added to the entry.
async function describeLater(cfg, id, brief, industry) {
  try {
    const descriptor = await describeVideo(cfg, { ...brief, industry });
    const list = readStore();
    const entry = list.find((e) => e.id === id);
    if (!entry) return;
    entry.descriptor = descriptor;
    writeStore(list);
  } catch (e) {
    console.warn(`[uniqueness] description failed: ${e.message}`);
  }
}

async function check(body, store, env) {
  const fp = body.fingerprint;
  const cfg = body.ai ? uniquenessAiConfig(env) : null;
  const brief = briefOf(body);
  if (!cfg || !brief) {
    return { ...runUniquenessCheck(fp, store, { excludeId: body.excludeId }), source: "platform", generator: "hashes" };
  }
  let extraAds = [];
  try {
    extraAds = await marketPatterns(cfg, fp.industry, fp.category);
  } catch (e) {
    console.warn(`[uniqueness] market scan failed: ${e.message}`);
  }
  const result = runUniquenessCheck(fp, store, { excludeId: body.excludeId, extraAds });
  try {
    const ads = [...AD_CATALOG, ...extraAds];
    const judged = await aiJudge(cfg, { brief, fingerprint: fp, result, store, excludeId: body.excludeId, ads });
    const merged = mergeJudgement(result, judged, { store, ads, model: cfg.model });
    return { ...merged, source: "platform", generator: judged ? `llm:${cfg.model}` : "hashes" };
  } catch (e) {
    console.warn(`[uniqueness] AI judgement failed, hash scores only: ${e.message}`);
    return { ...result, source: "platform", generator: "hashes" };
  }
}

function middleware(env) {
  return (req, res, next) => {
    if (req.url !== "/api/uniqueness") return next();
    if (req.method !== "POST") {
      res.statusCode = 405;
      return res.end();
    }
    let raw = "";
    req.on("data", (c) => {
      raw += c;
      if (raw.length > 400_000) req.destroy();
    });
    req.on("end", async () => {
      res.setHeader("Content-Type", "application/json");
      try {
        const body = JSON.parse(raw || "{}");
        if (!valid(body.fingerprint)) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: "fingerprint missing or malformed" }));
        }
        const store = readStore();
        if (body.action === "save") {
          const id = String(body.id || `run_${Date.now().toString(36)}`).slice(0, 64);
          const next = store.filter((e) => e.id !== id);
          next.push({
            id,
            createdAt: new Date().toISOString(),
            industry: body.fingerprint.industry || "",
            mode: String(body.mode || "").slice(0, 4),
            fingerprint: body.fingerprint,
          });
          writeStore(next);
          res.end(JSON.stringify({ saved: true, platformSize: next.length }));
          const cfg = uniquenessAiConfig(env);
          const brief = briefOf(body);
          if (cfg && brief) describeLater(cfg, id, brief, body.fingerprint.industry || "");
          return;
        }
        const result = await check(body, store, env);
        return res.end(JSON.stringify(result));
      } catch (e) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: e.message }));
      }
    });
  };
}

export function uniquenessApi(env = process.env) {
  return {
    name: "flow-uniqueness-api",
    configureServer(server) {
      server.middlewares.use(middleware(env));
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware(env));
    },
  };
}
