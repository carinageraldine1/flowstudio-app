// /api/edit — the /edit skill as an endpoint. The heavy steps run on Modal
// (generator/modal_edit.py); the plan (step 4, the editing decisions) is written
// by the LLM from the same rules the skill uses, then linted by plan_lint.py.
//
//   POST /api/edit/upload?id=<idea-id>&name=<file>   raw body = one take (video)
//   POST /api/edit/start   { id, profile?, captions?, notes? }   starts the job
//   GET  /api/edit/status?id=<idea-id>               the job record (job.json)
//   GET  /api/edit/list                              every job record
//   GET  /api/edit/file?path=edits/<id>/output/final.mp4   streams a local file
//
// Everything lives in data/edits/<idea-id>/ (input/ work/ build/ output/ job.json),
// the same folder the skill and Modal use. job.json is the record a database row
// should mirror; see server/README.md.
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { ROOT, REF, DATA, readJson, readText, llmConfig, callLlm, parseJson } from "./ideasApi.mjs";
import { publish, playUrl, serveLocal } from "./storage.mjs";

const EDITS = path.join(DATA, "edits");
const SKILL = path.join(ROOT, ".claude", "skills", "edit", "SKILL.md");
const running = new Set();

const safeId = (s) => String(s || "").replace(/[^a-z0-9-]/gi, "").slice(0, 120);
const jobDir = (id) => path.join(EDITS, id);
const jobFile = (id) => path.join(jobDir(id), "job.json");

export function readJob(id) {
  return readJson(jobFile(id), null);
}

function writeJob(id, patch) {
  const job = { ...(readJob(id) || { id, created_at: new Date().toISOString(), log: [] }), ...patch, updated_at: new Date().toISOString() };
  fs.mkdirSync(jobDir(id), { recursive: true });
  fs.writeFileSync(jobFile(id), JSON.stringify(job, null, 2));
  return job;
}

function logJob(id, line) {
  const job = readJob(id) || {};
  writeJob(id, { log: [...(job.log || []), `${new Date().toISOString().slice(11, 19)} ${line}`].slice(-80) });
}

function ensureFolders(id) {
  for (const d of ["footage", "broll", "music", "sfx", "brand"]) fs.mkdirSync(path.join(jobDir(id), "input", d), { recursive: true });
}

// ---------- Modal ----------
function modalStage(id, stage, lang) {
  return new Promise((resolve, reject) => {
    const logFile = path.join(jobDir(id), `modal-${stage}.log`);
    const out = fs.createWriteStream(logFile);
    const p = spawn("modal", ["run", "generator/modal_edit.py", "--job", `data/edits/${id}`, "--stage", stage, "--lang", lang], {
      cwd: ROOT,
      env: { ...process.env, PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1" },
      shell: process.platform === "win32",
    });
    p.stdout.pipe(out);
    p.stderr.pipe(out);
    p.on("error", reject);
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`modal ${stage} exited ${code} (see modal-${stage}.log)`))));
  });
}

// ---------- the plan ----------
function skillPlanRules() {
  const s = readText(SKILL);
  const a = s.indexOf("## 4.");
  const b = s.indexOf("## 5.");
  return a >= 0 && b > a ? s.slice(a, b) : "";
}

function catalog() {
  const res = spawnSync("node", ["motion-library/catalog.mjs", "--props"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 24 });
  try {
    return JSON.parse(res.stdout).map((t) => ({ id: t.id, desc: t.desc, dur: t.dur, props: t.props }));
  } catch {
    return [];
  }
}

const listInputs = (id, kind) => {
  const d = path.join(jobDir(id), "input", kind);
  return fs.existsSync(d) ? fs.readdirSync(d).map((f) => `input/${kind}/${f}`) : [];
};

function rulePlan(script, captions) {
  const n = (script.beats || []).length;
  return {
    theme: { colour: "flow", bg: "flat", card: "lifted", fonts: "grotesk" },
    captions: captions || "headline",
    beats: Array.from({ length: n }, (_, i) => ({ beat: i, layout: i % 2 ? "punch" : "face" })),
  };
}

function lintPlan(id) {
  const r = spawnSync("python", ["generator/tools/plan_lint.py", `data/edits/${id}`], {
    cwd: ROOT, encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8" },
  });
  return { ok: r.status === 0 && !/\bfail\b/i.test(r.stdout), text: (r.stdout || "") + (r.stderr || "") };
}

async function writePlan(id, { env, script, profile, captions, notes }) {
  const work = path.join(jobDir(id), "work");
  const save = (plan) => fs.writeFileSync(path.join(work, "plan.json"), JSON.stringify(plan, null, 2));
  const cfg = llmConfig(env, { task: "edit" });
  if (!cfg) {
    save(rulePlan(script, captions));
    return "rules";
  }
  const cut = readJson(path.join(work, "cutlist.json"), {});
  const system = [
    "You are the FlowStudio Reel editor. Write work/plan.json for one edit, following these rules exactly.",
    readText(path.join(REF, "edit-principles.md")),
    readText(path.join(DATA, "styles", "references", "STYLE.md")),
    profile?.slug ? readText(path.join(DATA, "styles", profile.slug, "style.md")) + readText(path.join(DATA, "styles", profile.slug, "feedback.md")) : "",
    skillPlanRules(),
    "Reply with the plan JSON object only, no prose, no code fences.",
  ].join("\n\n");
  const user = JSON.stringify({
    script: { language: script.language, target_seconds: script.target_seconds, cta: script.cta, beats: script.beats },
    cutlist: { duration: cut.duration, segments: cut.segments, flags: cut.flags },
    profile: profile ? { cta: profile.cta, never_say: profile.never_say, preferences: profile.preferences, provable_claims: profile.provable_claims } : null,
    available_files: { broll: listInputs(id, "broll"), music: listInputs(id, "music"), sfx: listInputs(id, "sfx") },
    captions: captions || "headline",
    founder_notes: notes || "",
    catalog: catalog(),
  });
  let lastLint = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const msg = attempt ? `${user}\n\nYour last plan failed the lint. Fix every fail:\n${lastLint}` : user;
    const text = await callLlm(cfg, { system, user: msg }, { timeoutMs: 240000, maxTokens: 16000 });
    const plan = parseJson(text);
    if (!plan || !Array.isArray(plan.beats)) throw new Error("the plan came back without beats");
    if (captions) plan.captions = captions;
    save(plan);
    const lint = lintPlan(id);
    if (lint.ok) return cfg.model;
    lastLint = lint.text;
  }
  return `${cfg.model} (lint notes left)`;
}

// ---------- the job ----------
async function runJob(id, { env, profile, captions, notes }) {
  running.add(id);
  try {
    const script = readJson(path.join(DATA, "scripts", `${id}.json`));
    if (!script) throw new Error(`no script for ${id} (generate it with /api/script first)`);
    if (profile?.slug) {
      const pf = path.join(DATA, "profiles", `${safeId(profile.slug)}.json`);
      if (!fs.existsSync(pf)) fs.writeFileSync(pf, JSON.stringify(profile, null, 2));
    }
    const lang = script.language || profile?.language || "en";

    writeJob(id, { status: "prep", step: "Cropping, transcribing and cutting on Modal", error: null });
    logJob(id, "prep started on Modal");
    await modalStage(id, "prep", lang);
    if (!fs.existsSync(path.join(jobDir(id), "work", "cutlist.json"))) throw new Error("prep finished without a cut list (see modal-prep.log)");

    writeJob(id, { status: "plan", step: "Planning the edit" });
    const by = await writePlan(id, { env, script, profile, captions, notes });
    logJob(id, `plan written by ${by}`);

    writeJob(id, { status: "render", step: "Rendering on Modal" });
    logJob(id, "render started on Modal");
    await modalStage(id, "render", lang);
    const rel = `edits/${id}/output/final.mp4`;
    if (!fs.existsSync(path.join(DATA, rel))) throw new Error("render finished without output/final.mp4 (see modal-render.log)");

    writeJob(id, { status: "storing", step: "Saving the video" });
    const stored = await publish(env, rel);
    writeJob(id, { status: "done", step: "Done", video: { ...stored, url: await playUrl(env, rel) }, plan_by: by });
    logJob(id, `done, stored in ${stored.kind}`);
  } catch (e) {
    writeJob(id, { status: "error", step: "Failed", error: e.message });
    logJob(id, `error: ${e.message}`);
  } finally {
    running.delete(id);
  }
}

// ---------- http ----------
const send = (res, code, body) => {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
};

const readBody = (req) => new Promise((ok, bad) => {
  let raw = "";
  req.on("data", (c) => (raw += c));
  req.on("end", () => { try { ok(JSON.parse(raw || "{}")); } catch (e) { bad(e); } });
});

function middleware(env) {
  return async (req, res, next) => {
    if (!req.url.startsWith("/api/edit")) return next();
    const u = new URL(req.url, "http://x");
    const id = safeId(u.searchParams.get("id"));
    try {
      if (u.pathname === "/api/edit/upload" && req.method === "POST") {
        if (!id) return send(res, 400, { error: "id required" });
        if (running.has(id)) return send(res, 409, { error: "an edit is running for this idea" });
        ensureFolders(id);
        const name = path.basename(u.searchParams.get("name") || "take.webm").replace(/[^\w.-]/g, "_");
        const dir = path.join(jobDir(id), "input", "footage");
        for (const f of fs.readdirSync(dir)) fs.rmSync(path.join(dir, f)); // one recording per edit; keep it simple
        const file = path.join(dir, name);
        await new Promise((ok, bad) => req.pipe(fs.createWriteStream(file)).on("finish", ok).on("error", bad));
        const rel = `edits/${id}/input/footage/${name}`;
        const stored = await publish(env, rel).catch((e) => ({ kind: "local", path: rel, warning: e.message }));
        const job = writeJob(id, { status: "uploaded", step: "Recording received", footage: stored, error: null, video: null });
        return send(res, 200, job);
      }
      if (u.pathname === "/api/edit/start" && req.method === "POST") {
        const body = await readBody(req);
        const jid = safeId(body.id);
        if (!jid) return send(res, 400, { error: "id required" });
        if (running.has(jid)) return send(res, 409, { error: "already running" });
        const footage = path.join(jobDir(jid), "input", "footage");
        if (!fs.existsSync(footage) || !fs.readdirSync(footage).length) return send(res, 400, { error: "upload the recording first" });
        const job = writeJob(jid, { status: "queued", step: "Starting", error: null, video: null, captions: body.captions || "headline" });
        runJob(jid, { env, profile: body.profile, captions: body.captions, notes: body.notes });
        return send(res, 202, job);
      }
      if (u.pathname === "/api/edit/status") {
        const job = readJob(id);
        return job ? send(res, 200, { ...job, running: running.has(id) }) : send(res, 404, { error: "no job" });
      }
      if (u.pathname === "/api/edit/list") {
        const ids = fs.existsSync(EDITS) ? fs.readdirSync(EDITS) : [];
        return send(res, 200, ids.map(readJob).filter(Boolean));
      }
      if (u.pathname === "/api/edit/file") {
        const rel = (u.searchParams.get("path") || "").replace(/\\/g, "/");
        if (!/^edits\/[\w-]+\/(output|input\/footage)\/[\w.-]+$/.test(rel)) return send(res, 400, { error: "bad path" });
        return serveLocal(req, res, rel);
      }
      return next();
    } catch (e) {
      return send(res, 500, { error: e.message });
    }
  };
}

export function editApi(env = process.env) {
  return {
    name: "flow-edit-api",
    configureServer(server) { server.middlewares.use(middleware(env)); },
    configurePreviewServer(server) { server.middlewares.use(middleware(env)); },
  };
}
