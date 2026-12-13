// POST /api/ideas — the /idei skill (Mode B) as a dev-server endpoint.
// Input: { profile, seed?, exclude?: string[] }  Output: ideas.schema.json shape.
// Uses an LLM when one is configured (server-side env only), otherwise a
// rule-based generator that follows generator/references/rules.md.
// Later this moves into the Node backend unchanged.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const REF = path.join(ROOT, "generator", "references");
export const DATA = path.join(ROOT, "data");

export function readJson(file, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

export function readText(file) {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return "";
  }
}

// Newest research file for the niche; with no niche yet, the newest overall.
export function loadResearch(nicheSlug) {
  const base = path.join(DATA, "research");
  if (!fs.existsSync(base)) return null;
  const dirs = nicheSlug && fs.existsSync(path.join(base, nicheSlug))
    ? [nicheSlug]
    : fs.readdirSync(base).filter((d) => fs.statSync(path.join(base, d)).isDirectory());
  const files = dirs.flatMap((d) =>
    fs.readdirSync(path.join(base, d))
      .filter((f) => f.endsWith(".json"))
      .map((f) => path.join(base, d, f))
  );
  if (!files.length) return null;
  files.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  return readJson(files[0]);
}

export function memoryFile(slug) {
  return path.join(DATA, "ideas", `${slug.replace(/[^a-z0-9-]/gi, "")}.json`);
}

export function loadMemory(slug) {
  return readJson(memoryFile(slug), { profile: slug, history: [] });
}

function saveMemory(slug, ideas, date) {
  const mem = loadMemory(slug);
  for (const idea of ideas) mem.history.push({ ...idea, date, status: "proposed" });
  fs.mkdirSync(path.dirname(memoryFile(slug)), { recursive: true });
  fs.writeFileSync(memoryFile(slug), JSON.stringify(mem, null, 2));
}

// ---------- text helpers ----------
const clean = (s) => String(s || "").trim().replace(/^["“'‘]+|["”'’]+$/g, "").replace(/[.!]+$/, "").trim();
const lowerFirst = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const onScreen = (s) => {
  const words = clean(s).split(/\s+/);
  const cut = words.length > 6 ? `${words.slice(0, 5).join(" ")}...` : words.join(" ");
  return cut.toUpperCase();
};
const shortTitle = (s, n = 80) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n))}...`);
const firstSentence = (s) => clean(String(s || "").split(/(?<=[.!?])\s/)[0]);

// ---------- rule-based generator ----------
function contextItems(profile) {
  const items = [];
  for (const q of profile.question_bank || []) {
    items.push({ kind: q.kind === "objection" ? "objection" : "question", text: q.text, used: q.used || 0, source: q.source });
  }
  for (const s of profile.stories || []) items.push({ kind: "story", text: s, used: 0 });
  for (const m of profile.mistakes || []) items.push({ kind: "mistake", text: m, used: 0 });
  for (const m of profile.myths || []) items.push({ kind: "myth", text: m, used: 0 });
  if (profile.client?.pain) items.push({ kind: "pain", text: profile.client.pain, used: 0 });
  return items.filter((i) => clean(i.text));
}

function ideaFromItem(item, profile) {
  const t = clean(item.text);
  const who = clean(profile.client?.ideal) || "your clients";
  const cta = profile.cta || "Book a call";
  switch (item.kind) {
    case "question":
      return {
        title: `Answering "${t}"`,
        angle: "direct answer",
        hook_formula: "The Verbatim Question",
        hook_spoken: `"${t}?" I get this every week.`.replace("??", "?"),
        hook_on_screen: onScreen(t),
        key_points: [
          "Your honest answer in one sentence",
          "What it really depends on (and what it doesn't)",
          "One thing they can check this week",
        ],
        origin: `Your most frequent client question: "${t}"`,
        score: 8,
        score_reason: "It repeats a question your clients already have in their head, so they stop to hear the answer.",
        placeholders: [],
        cta,
      };
    case "objection":
      return {
        title: `"${t}": the honest reply`,
        angle: "objection",
        hook_formula: "The Objection",
        hook_spoken: `"${t}." Fine. Here's the version that works for you.`,
        hook_on_screen: `"${onScreen(t)}"`,
        key_points: [
          "Why the worry makes sense",
          "What it actually looks like for a company like theirs",
          "The smallest first step",
        ],
        origin: `What makes people hesitate: "${t}"`,
        score: 7,
        score_reason: "It says out loud the doubt people won't tell you, which makes them trust the rest.",
        placeholders: [],
        cta,
      };
    case "story":
      return {
        title: "A client story: what changed first",
        angle: "story",
        hook_formula: "Mid-Sentence Start",
        hook_spoken: `${firstSentence(t)}...`,
        hook_on_screen: "WHAT WE CHANGED FIRST",
        key_points: [
          "Where they were when they came to you",
          "The one thing you changed first",
          "Where they are now, and what changed for them",
        ],
        origin: "Your client story from the quiz",
        score: 7,
        score_reason: "A real story starts in the middle of the action, so people want to see how it ends.",
        placeholders: [],
        cta,
      };
    case "mistake":
      return {
        title: `The mistake I see over and over`,
        angle: "mistake",
        hook_formula: "Wrong Way, Right Way",
        hook_spoken: `${t}. It's the mistake I see most, and it's not your fault.`,
        hook_on_screen: "THE MISTAKE I SEE MOST",
        key_points: [
          `Why ${lowerFirst(who)} fall into it`,
          "What it quietly costs them",
          "What to do instead",
        ],
        origin: `The mistake you see clients make: "${t}"`,
        score: 7,
        score_reason: "People watch to check if they're making the mistake themselves.",
        placeholders: [],
        cta,
      };
    case "myth":
      return {
        title: `Myth: ${lowerFirst(t)}`,
        angle: "myth",
        hook_formula: "Permission",
        hook_spoken: `Everyone says ${lowerFirst(t)}. You don't need that.`,
        hook_on_screen: "THIS IS A MYTH",
        key_points: [
          "Where the belief comes from",
          "What you see with your clients instead",
          "What to focus on",
        ],
        origin: `The belief in your field you disagree with: "${t}"`,
        score: 7,
        score_reason: "Disagreeing with something everyone repeats makes people stop and listen.",
        placeholders: [],
        cta,
      };
    default:
      return {
        title: `If this sounds like you, watch this`,
        angle: "what I would do",
        hook_formula: "If This, Then Watch",
        hook_spoken: `If ${lowerFirst(t)}, this is for you.`,
        hook_on_screen: onScreen(t),
        key_points: ["Why it happens", "What you would do first", "How to know it's working"],
        origin: `What bothers your clients before they find you: "${t}"`,
        score: 6,
        score_reason: "It names a problem your client recognises in one line.",
        placeholders: [],
        cta,
      };
  }
}

// Used when the founder skipped the optional questions: an idea about how they work.
function behindTheScenesIdea(profile) {
  const how = clean(profile.business?.difference) || clean(profile.business?.one_liner);
  return {
    title: "How we actually work, in 30 seconds",
    angle: "behind the scenes",
    hook_formula: "Insider Leak",
    hook_spoken: `Here's what working with us actually looks like.`,
    hook_on_screen: "HOW WE ACTUALLY WORK",
    key_points: [`What we do: ${lowerFirst(how)}`, "What happens in the first week", "What a client gets at the end"],
    cta: profile.cta || "Book a call",
    origin: "What your company does, from the quiz",
    score: 6,
    score_reason: "Showing how you work makes the next step feel less risky for a new client.",
    placeholders: [],
  };
}

function outlierIdea(outlier, item, profile) {
  const t = clean(item?.text) || "{the mistake you see most}";
  const cta = profile.cta || "Book a call";
  const formula = outlier.hook_formula || "Negative Command";
  const negative = formula === "Negative Command";
  const spoken = negative
    ? `Stop doing this: ${lowerFirst(t)}. Do {what to do instead} instead.`
    : formula === "The Verbatim Question"
    ? `"${t}?" I get this every week.`
    : `${t}. Here's what I'd do.`;
  return {
    title: shortTitle(negative ? `Stop doing this: ${lowerFirst(t)}` : t),
    angle: item?.kind === "myth" ? "myth" : "mistake",
    hook_formula: formula,
    hook_spoken: spoken,
    hook_on_screen: negative ? "STOP DOING THIS" : onScreen(t),
    key_points: [
      "Name the mistake in one line",
      "Say what to do instead, in one line",
      "Why it works for your clients",
    ],
    cta,
    origin: `Same shape as a YouTube Short that did ${outlier.multiple}x its channel's usual views, filled with your own point`,
    score: 8,
    score_reason: `This exact shape is working this week (${outlier.multiple}x usual views), and the point is yours.`,
    placeholders: [...new Set(spoken.match(/\{[^}]+\}/g) || [])],
    evidence: {
      url: outlier.url,
      title: outlier.title,
      channel: outlier.channel,
      views: outlier.views,
      multiple: outlier.multiple,
      published: outlier.published,
    },
    evidence_note: outlier.relevance_note || null,
  };
}

function ruleBasedIdeas(profile, research, { seed = 0, exclude = [] }) {
  const items = contextItems(profile);
  const excluded = new Set(exclude.map((e) => clean(e).toLowerCase()));
  const fresh = items.filter((i) => !excluded.has(clean(i.text).toLowerCase()));
  const pool = fresh.length >= 2 ? fresh : items;
  const rot = (arr) => (arr.length ? arr.map((_, k) => arr[(k + seed) % arr.length]) : arr);

  const questions = rot(pool.filter((i) => i.kind === "question").sort((a, b) => a.used - b.used));
  const others = rot(["story", "objection", "myth", "mistake"].flatMap((k) => pool.filter((i) => i.kind === k)));
  const first = questions[0] || pool[0];
  const second = others.find((i) => i !== first) || pool.find((i) => i !== first);

  const ideas = [];
  if (first) ideas.push({ ...ideaFromItem(first, profile), source: "quiz", evidence: null, evidence_note: null, _item: first });
  if (second) ideas.push({ ...ideaFromItem(second, profile), source: "quiz", evidence: null, evidence_note: null, _item: second });
  else ideas.push({ ...behindTheScenesIdea(profile), source: "quiz", evidence: null, evidence_note: null, _item: null });

  const outliers = (research?.outliers || [])
    .filter((o) => o.relevant === true && !excluded.has(clean(o.url).toLowerCase()))
    .sort((a, b) => b.multiple - a.multiple);
  const unused = pool.filter((i) => !ideas.some((x) => x._item === i));
  const leftover = ["mistake", "myth", "pain", "objection", "story"]
    .map((k) => unused.find((i) => i.kind === k))
    .find(Boolean);

  if (outliers[0]) {
    ideas.push({ ...outlierIdea(outliers[0], leftover, profile), source: "outlier" });
  } else {
    const third = leftover ? ideaFromItem(leftover, profile) : behindTheScenesIdea(profile);
    ideas.push({ ...third, source: "quiz", evidence: null, evidence_note: "No proof found this week" });
  }
  return ideas.map(({ _item, ...rest }) => rest);
}

// ---------- LLM generator ----------
// One key in .env.local turns on every AI step (server-side only):
//   ANTHROPIC_API_KEY=...            Claude (default model claude-opus-5-5)
//   OPENAI_API_KEY=...               OpenAI (default model gpt-4o-mini)
//   FLOW_LLM_BASE_URL=... (+ FLOW_LLM_API_KEY)  any OpenAI-compatible server
// FLOW_LLM_MODEL overrides the model; FLOW_LLM_FAST_MODEL the one used for
// quick checks (answer validation), which otherwise is the same model.
// Every line the founder will read is final. Overrides any rule (rules.md
// rule 3, the skills) that asks for {placeholders}.
export const NO_PLACEHOLDERS = `EVERYTHING THE FOUNDER WILL SAY IS WRITTEN OUT IN FULL. Never write placeholders, braces or brackets ({...}, [...], <...>), blanks, or instructions to the founder ("say what you mean", "add your example", "insert result"). Every spoken line is final, word for word, ready for the teleprompter. This overrides any rule that asks for {placeholders}. When a fact is not in the profile (a number, a name, a result), do not invent it: write the line so it is true without it (e.g. "in the first few weeks", "most of the people I work with", "a client of mine"). The "placeholders" list stays empty.`;

// Last resort when a model still leaves a hole: instructions to the speaker
// ("[say why]", "{add an example}") are dropped, other holes keep their words
// without brackets ("{your result}" -> "the result"), so nothing reads as a blank.
const HOLE = /\s*[{[<]([^{}[\]<>]{1,80})[}\]>]/g;
const INSTRUCTION = /^\s*(say|add|insert|describe|explain|mention|write|tell|give|name|share|e\.g\.|example|pause|beat|cut)\b/i;
export function fillHoles(text) {
  return String(text ?? "")
    .split("\n")
    .map((line) =>
      line
        .replace(HOLE, (m, inner) => (INSTRUCTION.test(inner) ? "" : ` ${inner.replace(/^\s*your\s+/i, "the ").trim()}`))
        .replace(/\s+([.,!?;:])/g, "$1")
        .replace(/\s{2,}/g, " ")
        .trim()
    )
    .join("\n");
}

// Which steps may call the AI. Default: only the profile (Account page); every
// other step uses its built-in version. Widen with FLOW_AI_TASKS in .env.local,
// e.g. FLOW_AI_TASKS=profile,validate,pool,suggest,pillar,revise,simplify,regenerate,ideas,script,uniqueness,edit
// or FLOW_AI_TASKS=all.
export function aiTaskAllowed(env, task) {
  const list = String(env.FLOW_AI_TASKS || "profile").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  return list.includes("all") || list.includes(String(task || "").toLowerCase());
}

export function llmConfig(env, { fast = false, task = null } = {}) {
  if (!aiTaskAllowed(env, task)) return null;
  const pick = (dflt) => (fast && env.FLOW_LLM_FAST_MODEL) || env.FLOW_LLM_MODEL || dflt;
  if (env.FLOW_LLM_BASE_URL) {
    return { kind: "openai", base: env.FLOW_LLM_BASE_URL.replace(/\/$/, ""), key: env.FLOW_LLM_API_KEY || "", model: pick("auto") };
  }
  if (env.ANTHROPIC_API_KEY) {
    return { kind: "anthropic", key: env.ANTHROPIC_API_KEY, model: pick("claude-opus-5-5") };
  }
  if (env.OPENAI_API_KEY) {
    return { kind: "openai", base: "https://api.openai.com/v1", key: env.OPENAI_API_KEY, model: pick("gpt-4o-mini") };
  }
  return null;
}

function buildPrompt(profile, research, memory, exclude) {
  const hooks = (readJson(path.join(REF, "hooks.json"), { hooks: [] }).hooks || []).map(
    (h) => ({ name: h.name, template: h.template, on_screen: h.on_screen, best_for: h.best_for })
  );
  const outliers = (research?.outliers || []).map((o) => ({
    url: o.url, title: o.title, channel: o.channel, views: o.views, multiple: o.multiple,
    published: o.published, hook_formula: o.hook_formula, structure: o.structure,
    relevant: o.relevant, relevance_note: o.relevance_note, comments: (o.comments || []).slice(0, 5),
  }));
  const recent = (memory.history || []).slice(-15).map((h) => ({ title: h.title, status: h.status, date: h.date }));
  const system = `You generate 3 Instagram Reel ideas for a founder, following these rules exactly.

${readText(path.join(REF, "rules.md"))}

Task (Mode B of the /idei skill):
- 2 context ideas (source "quiz") from two DIFFERENT profile items: one from question_bank (prefer least used), the other a story, myth, mistake or objection. Different angles and hook formulas.
- 1 outlier idea (source "outlier"): the best outlier whose topic this founder's clients would care about (skip off-topic or relevant:false ones). Keep its form (hook formula, structure, length), fill it with the founder's own content, copy no wording, fill "evidence" from the outlier fields exactly. If none fits: a third context idea with evidence null and evidence_note "No proof found this week". Never invent evidence.
- Never repeat a "made" idea; avoid titles proposed recently or listed in "avoid".
- Write in the profile's language. hook_on_screen max 6 words. Max 3 key_points. cta = the profile cta.
- angle must be one of: direct answer, myth, mistake, story, objection, what I would do, comparison, behind the scenes.
- score 1-10 with a one-sentence plain score_reason. Numbers not in provable_claims are left out, never invented.
${NO_PLACEHOLDERS}

Return ONLY JSON: {"ideas":[{"source","title","angle","hook_formula","hook_spoken","hook_on_screen","key_points","cta","origin","score","score_reason","placeholders","evidence","evidence_note"}]}`;
  const user = JSON.stringify({ profile, hook_formulas: hooks, outliers, recent_ideas: recent, avoid: exclude });
  return { system, user };
}

export async function callLlm(cfg, { system, user }, { timeoutMs = 90000, maxTokens = 8000, effort = null } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    if (cfg.kind === "openai") {
      const res = await fetch(`${cfg.base}/chat/completions`, {
        method: "POST",
        signal: ctrl.signal,
        headers: { "Content-Type": "application/json", ...(cfg.key ? { Authorization: `Bearer ${cfg.key}` } : {}) },
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.8,
          response_format: { type: "json_object" },
          messages: [{ role: "system", content: system }, { role: "user", content: user }],
        }),
      });
      if (!res.ok) throw new Error(`LLM ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json();
      return data.choices?.[0]?.message?.content || "";
    }
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", "x-api-key": cfg.key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: cfg.model,
        max_tokens: maxTokens,
        ...(effort ? { output_config: { effort } } : {}),
        system,
        messages: [{ role: "user", content: user }],
      }),
    });
    if (!res.ok) throw new Error(`LLM ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const data = await res.json();
    if (data.stop_reason === "refusal") throw new Error("LLM declined the request");
    return (data.content || []).filter((c) => c.type === "text").map((c) => c.text || "").join("");
  } finally {
    clearTimeout(timer);
  }
}

// First JSON object in a model reply (tolerates code fences or a stray sentence).
export function parseJson(text) {
  const s = String(text || "");
  return JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1));
}

const ANGLES = ["direct answer", "myth", "mistake", "story", "objection", "what I would do", "comparison", "behind the scenes"];

function normalizeLlmIdeas(text, profile) {
  const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  const ideas = (json.ideas || []).slice(0, 3).map((i) => ({
    source: ["quiz", "outlier", "custom"].includes(i.source) ? i.source : "quiz",
    title: String(i.title || "").trim(),
    angle: ANGLES.includes(i.angle) ? i.angle : "direct answer",
    hook_formula: String(i.hook_formula || ""),
    hook_spoken: String(i.hook_spoken || ""),
    hook_on_screen: String(i.hook_on_screen || "").split(/\s+/).slice(0, 6).join(" "),
    key_points: (Array.isArray(i.key_points) ? i.key_points : []).slice(0, 3).map(String),
    cta: profile.cta || String(i.cta || ""),
    origin: String(i.origin || ""),
    score: Math.min(10, Math.max(1, parseInt(i.score, 10) || 6)),
    score_reason: String(i.score_reason || ""),
    placeholders: Array.isArray(i.placeholders) ? i.placeholders.map(String) : [],
    evidence: i.evidence && i.evidence.url ? {
      url: String(i.evidence.url), title: String(i.evidence.title || ""), channel: String(i.evidence.channel || ""),
      views: parseInt(i.evidence.views, 10) || 0, multiple: Number(i.evidence.multiple) || 0, published: String(i.evidence.published || ""),
    } : null,
    evidence_note: i.evidence_note ?? null,
  }));
  if (ideas.length !== 3 || ideas.some((i) => !i.title || !i.hook_spoken || !i.key_points.length)) {
    throw new Error("LLM output incomplete");
  }
  return ideas;
}

// ---------- handler ----------
async function generateIdeas(body, env) {
  const profile = body?.profile;
  if (!profile || !profile.business?.one_liner) {
    const err = new Error("Profile missing. Finish the discovery quiz first.");
    err.status = 400;
    throw err;
  }
  const slug = String(profile.slug || "client").toLowerCase().replace(/[^a-z0-9-]/g, "") || "client";
  const date = new Date().toISOString().slice(0, 10);
  const research = loadResearch(profile.niche?.slug);
  const memory = loadMemory(slug);
  const exclude = Array.isArray(body.exclude) ? body.exclude.map(String) : [];

  let ideas = null;
  let generator = "rules";
  const cfg = llmConfig(env, { task: "ideas" });
  if (cfg) {
    try {
      ideas = normalizeLlmIdeas(await callLlm(cfg, buildPrompt(profile, research, memory, exclude)), profile);
      generator = `llm:${cfg.model}`;
    } catch (e) {
      console.warn(`[ideas] LLM failed, using rule-based ideas: ${e.message}`);
    }
  }
  if (!ideas) ideas = ruleBasedIdeas(profile, research, { seed: Number(body.seed) || 0, exclude });

  const withIds = ideas.map((idea, k) => ({
    id: `${slug}-${date}-${Date.now().toString(36)}-${k + 1}`,
    ...idea,
  }));
  try {
    saveMemory(slug, withIds, date);
  } catch (e) {
    console.warn(`[ideas] could not save idea memory: ${e.message}`);
  }
  return { response: { profile: slug, date, ideas: withIds }, generator };
}

function middleware(env) {
  return async (req, res, next) => {
    if (req.url !== "/api/ideas") return next();
    if (req.method !== "POST") {
      res.statusCode = 405;
      return res.end();
    }
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", async () => {
      res.setHeader("Content-Type", "application/json");
      try {
        const { response, generator } = await generateIdeas(JSON.parse(raw || "{}"), env);
        res.setHeader("X-Flow-Generator", generator);
        res.end(JSON.stringify(response));
      } catch (e) {
        res.statusCode = e.status || 500;
        res.end(JSON.stringify({ error: e.message }));
      }
    });
  };
}

export function ideasApi(env = process.env) {
  return {
    name: "flow-ideas-api",
    configureServer(server) {
      server.middlewares.use(middleware(env));
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware(env));
    },
  };
}
