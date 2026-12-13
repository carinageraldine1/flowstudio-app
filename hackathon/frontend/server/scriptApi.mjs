// POST /api/script — the /script skill as a dev-server endpoint.
// Input: { profile, idea, brief: { objective, length_range, angle?, domain? }, topPlan }
// Output: script.schema.json shape. Hook scores and beat timing always come from
// generator/tools/hookscore.py and beats.py (same tools the skill uses).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  ROOT, REF, DATA, readJson, readText, loadMemory, memoryFile, llmConfig, callLlm, loadResearch, NO_PLACEHOLDERS, fillHoles,
} from "./ideasApi.mjs";

const TOOLS = path.join(ROOT, "generator", "tools");
const SKILL = path.join(ROOT, "generator", "skills", "script", "SKILL.md");

export const OBJECTIVES = ["Get clients", "Get leads", "Build trust", "Launch an offer", "Grow followers"];
export const LENGTHS = { "10-20": 15, "20-30": 25, "30-60": 45 };
// With AI the script fills the top of the chosen range instead of the middle,
// and each length gets more to say (shapes below override the skill's table).
const AI_LENGTH = {
  "10-20": { target: 18, shape: "HOOK → STAKE (the pain, in the client's words) → 1 key point with a concrete example → PAYOFF → CTA", beats: "6-8" },
  "20-30": { target: 28, shape: "HOOK → STAKE → 3 key points, each with a concrete example, detail or client moment → PAYOFF (deliver what the hook promised) → CTA reason + CTA → LOOP", beats: "9-12" },
  "30-60": { target: 55, shape: "HOOK → STAKE → MORE PAIN (what it really costs them) → what others get wrong → 3-4 key points, each with a concrete example, story moment or proof → PAYOFF → CTA reason + CTA → LOOP", beats: "14-18" },
};
const WPS = 165 / 60; // speaking rate beats.py times the script with
const HAS_HOLE = /[{[<][^{}[\]<>]{1,80}[}\]>]/;
const hasHoles = (o, lines) => [...lines.map((l) => l.spoken), ...(o.hooks || []).map((h) => h.spoken)].some((t) => HAS_HOLE.test(String(t || "")));
const cap = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
const spokenWords = (lines) => lines.reduce((n, l) => n + String(l.spoken || "").split(/\s+/).filter(Boolean).length, 0);

// ---------- python tools ----------
function runTool(script, args, input) {
  const res = spawnSync("python", [path.join(TOOLS, script), ...args], {
    input,
    encoding: "utf8",
    timeout: 15000,
    env: { ...process.env, PYTHONIOENCODING: "utf-8" },
  });
  if (res.status !== 0 || !res.stdout) throw new Error(`${script} failed: ${res.stderr || res.error}`);
  return JSON.parse(res.stdout);
}

function scoreHooks(hooks) {
  try {
    const out = runTool("hookscore.py", ["-", "--json"], hooks.map((h) => h.spoken.replace(/\n/g, " ")).join("\n"));
    return hooks.map((h, k) => ({ ...h, score: Math.round((out[k]?.score ?? 50) * 10) / 10 }));
  } catch (e) {
    console.warn(`[script] ${e.message}`);
    return hooks.map((h) => ({ ...h, score: 50 }));
  }
}

function timeBeats(lines, target) {
  try {
    const out = runTool("beats.py", ["-", "--json", "--target", String(target)], lines.join("\n"));
    return { beats: out.beats.map((b) => ({ start: b.start, dur: b.dur, flags: b.flags || [] })), total: out.total_seconds };
  } catch (e) {
    console.warn(`[script] ${e.message}`);
    let t = 0;
    const beats = lines.map((l) => {
      const dur = Math.max(0.8, (l.split(/\s+/).length / 165) * 60);
      const b = { start: t, dur, flags: [] };
      t += dur;
      return b;
    });
    return { beats, total: t };
  }
}

// ---------- helpers ----------
const clean = (s) => String(s || "").trim().replace(/^["“'‘]+|["”'’]+$/g, "").replace(/[.!]+$/, "").trim();
const lowerFirst = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const toYou = (s) => clean(s).replace(/^they\b/i, "You").replace(/\btheir\b/gi, "your").replace(/\bthem\b/gi, "you").replace(/\bthey\b/gi, "you");
const headline = (s) => {
  const w = clean(s).replace(/[{}]/g, "").split(/\s+/);
  return (w.length > 6 ? w.slice(0, 5).join(" ") : w.join(" ")).replace(/[:;,.-]+$/, "").toUpperCase();
};
// "They lose deals because nobody follows up" -> "You lose deals"
const painShort = (s) => toYou(s).split(/\s+(?:because|when|after|since|so)\s+|[,;:]/i)[0].trim();
const emphasisOf = (card) => (card ? card.split(/\s+/).find((w) => w.replace(/\W/g, "").length > 3) || null : null);
const round1 = (n) => Math.round(n * 10) / 10;

function ctaFor(objective, profile) {
  const cta = profile.cta || "Book a call";
  const what = clean(profile.business?.services?.[0]) || "what we do";
  switch (objective) {
    case "Get leads":
      return { cta: cta === "Book a call" ? "Message me" : cta, reason: "Send me a message and I'll tell you where I'd start with yours." };
    case "Build trust":
      return { cta: "Follow me", reason: "Save this for the next time it happens to you." };
    case "Launch an offer":
      return { cta, reason: `This is exactly what our ${lowerFirst(what)} is for.` };
    case "Grow followers":
      return { cta: "Follow me", reason: "I post one of these every week, so you don't have to guess." };
    default:
      return { cta, reason: "If this sounds like your company, a short call shows you where to start." };
  }
}

function boxesFrom(profile, objective) {
  const story = clean(profile.stories?.[0]);
  return {
    who: clean(profile.client?.ideal) || null,
    pain: clean(profile.client?.pain) || null,
    more_pain: null,
    others_get_wrong: clean(profile.business?.difference) || null,
    why_you: null,
    proof: clean(profile.provable_claims?.[0]) || (story ? `${story} (founder's story, no name)` : null),
    what_you_do: (profile.business?.services || []).join(", ") || clean(profile.business?.one_liner) || null,
    feeling: null,
    action: ctaFor(objective, profile).cta,
  };
}

function shotFor(section, k, domain) {
  const screen = /tech|software|finance|professional/i.test(domain || "")
    ? "Show a real screen or document you use (names blurred)"
    : "Hold up a real object or notebook from your work";
  if (section === "hook") return "Front, close-up, already mid-gesture at frame 0";
  if (section === "stake") return "Same setup, slight push-in";
  if (section === "cta") return "Back to front, relaxed, point down to the caption";
  if (section === "payoff") return screen;
  return k % 2 === 0 ? "Side angle, waist up" : "Cut-in close-up of hands while explaining";
}

// ---------- rule-based script ----------
function ruleBasedLines(profile, idea, brief, hookLine) {
  const range = brief.length_range;
  const nPoints = range === "10-20" ? 1 : range === "20-30" ? 2 : 3;
  const { reason, cta } = ctaFor(brief.objective, profile);
  const pain = clean(profile.client?.pain);
  const lines = [{ section: "hook", spoken: hookLine.spoken, on_screen: hookLine.on_screen }];
  if (range !== "10-20" && pain) {
    lines.push({ section: "stake", spoken: `${toYou(pain)}.`, on_screen: "SOUND FAMILIAR?" });
  }
  for (const kp of (idea.key_points || []).slice(0, nPoints)) {
    lines.push({ section: "body", spoken: `${cap(fillHoles(clean(kp)))}.`.replace(/([.!?])\.$/, "$1"), on_screen: headline(fillHoles(kp)) });
  }
  const proof = clean(profile.provable_claims?.[0]);
  if (range === "30-60" && proof && ["Get clients", "Launch an offer", "Build trust"].includes(brief.objective)) {
    lines.push({ section: "payoff", spoken: `${proof}.`, on_screen: headline(proof) });
  }
  lines.push({ section: "cta", spoken: reason, on_screen: null });
  lines.push({ section: "cta", spoken: `${cta}.`, on_screen: cta.toUpperCase() });
  return lines;
}

function buildHooks(profile, idea) {
  const pain = clean(profile.client?.pain);
  const whoShort = clean(profile.client?.ideal).split(/\s+(?:who|with|that)\s+/i)[0] || "Founders";
  const own = { formula: idea.hook_formula || "The Verbatim Question", spoken: idea.hook_spoken, on_screen: idea.hook_on_screen };
  const alts = [
    pain && { formula: "If This, Then Watch", spoken: `If ${lowerFirst(painShort(pain))}, watch this.`, on_screen: "SOUND FAMILIAR?" },
    { formula: "Nobody Tells You", spoken: `${whoShort}: nobody tells you this part.`, on_screen: "NOBODY SAYS THIS" },
    { formula: "The Callout", spoken: `${whoShort}, this one's for you.`, on_screen: headline(whoShort) },
  ].filter((h) => h && h.formula !== own.formula);
  return [own, ...alts.slice(0, 2)];
}

// ---------- LLM script ----------
async function llmScript(cfg, profile, idea, brief, research, retry = null) {
  const hooks = (readJson(path.join(REF, "hooks.json"), { hooks: [] }).hooks || []).map((h) => ({ name: h.name, template: h.template, on_screen: h.on_screen }));
  const outlier = idea.source === "outlier" && idea.evidence
    ? (research?.outliers || []).find((o) => o.url === idea.evidence.url) || null
    : null;
  const len = AI_LENGTH[brief.length_range];
  const minWords = Math.round(len.target * WPS * 0.85);
  const maxWords = Math.round(len.target * WPS * 1.05);
  const system = `You write one Instagram Reel script for a founder. Follow this skill and these rules exactly; the local tools are run for you afterwards.

${readText(SKILL)}

${readText(path.join(REF, "rules.md"))}

Return ONLY JSON:
{"hooks":[{"formula","spoken","on_screen"}x3, different levers],
 "beats":[{"section":"hook|stake|body|payoff|cta|loop","spoken","on_screen" (<=6 words or null),"shot","emphasis"}],
 "cta","cta_reason","boxes":{"who","pain","more_pain","others_get_wrong","why_you","proof","what_you_do","feeling","action"},
 "ab_test":{"learn_if_a","learn_if_b"},
 "shot_list":[{"n","setup","frame","covers_beats":[beat numbers from 1],"essential"}],
 "notes":["anything you changed from the founder's angle and why"]}
beats[0].spoken must be the first hook's spoken line. Tone = profile.voice.tone. Unknown facts are never invented: boxes stay null, and spoken lines are written so they are true without them.
${NO_PLACEHOLDERS}

LENGTH (this overrides the length table in the skill): the founder wants a full, substantial script, not a skeleton.
- Shape: ${len.shape}.
- ${len.beats} beats, about ${minWords}-${maxWords} spoken words in total (target ${len.target} s at 165 words per minute). Count them before answering.
- Every key point gets its own beats: say the point, then make it concrete (an example, a detail from the founder's work, what a client said or did, a before/after). Use the profile's stories, client questions, objections, myths and results; that is what makes it theirs.

QUALITY BAR — before answering, write a draft in your head, check it against this list and rewrite until all pass:
- The hook creates a gap the viewer needs closed; the next 3 seconds raise the stakes, not repeat the hook.
- Each beat says one new thing. No filler ("so", "basically", "in this video", "let me tell you"), no generic advice anyone could give.
- Sounds like the founder talking to one client: spoken rhythm, short sentences, contractions, their phrases. Easy to read off a teleprompter.
- The payoff really delivers what the hook promised; the viewer learns or feels something specific.
- The CTA reason makes acting feel obvious; one ask only.
- Lines flow into each other (but, so, here's the thing, that's why), so it plays as one story, not a list.${retry ? `

YOUR LAST ATTEMPT NEEDS FIXING: ${retry.problems.join(" ")} Write the whole script again with ${minWords}-${maxWords} spoken words, every line complete.` : ""}`;
  const user = JSON.stringify({ profile, idea, brief, target_seconds: len.target, outlier_structure: outlier?.structure || null, hook_formulas: hooks });
  const text = await callLlm(cfg, { system, user }, { timeoutMs: 180000, maxTokens: 16000, effort: "high" });
  return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
}

// ---------- assemble ----------
function assemble({ profile, idea, brief, hooks, lines: inputLines, boxes, cta, ctaReason, shotList, abLearn, extraFlags = [], target = LENGTHS[brief.length_range] }) {
  let lines = [...inputLines];
  const scored = scoreHooks(hooks);
  let chosen = 0;
  scored.forEach((h, k) => { if (h.score > scored[chosen].score) chosen = k; });
  // The hook beat speaks the chosen hook.
  lines[0] = { ...lines[0], spoken: scored[chosen].spoken, on_screen: scored[chosen].on_screen };
  // Don't say the pain twice when the chosen hook already names it.
  const pain = painShort(profile.client?.pain || "");
  if (pain && scored[chosen].spoken.toLowerCase().includes(pain.toLowerCase())) {
    // Keep only the part the hook didn't say: "...because nobody follows up" -> "Nobody follows up".
    const rest = toYou(profile.client.pain).slice(pain.length)
      .replace(/^[\s,;:]*(?:because|when|after|since|so)?\s*/i, "").trim();
    lines = rest
      ? lines.map((l) => (l.section === "stake" ? { ...l, spoken: `${rest.charAt(0).toUpperCase()}${rest.slice(1)}.` } : l))
      : lines.filter((l) => l.section !== "stake");
  }

  const timing = timeBeats(lines.map((l) => l.spoken), target);
  const beats = lines.map((l, k) => {
    const t = timing.beats[k] || { start: 0, dur: 1 };
    const card = l.on_screen ? l.on_screen.split(/\s+/).slice(0, 6).join(" ") : null;
    return {
      section: l.section,
      start: round1(t.start),
      end: round1(t.start + t.dur),
      spoken: l.spoken,
      on_screen: card,
      shot: l.shot || shotFor(l.section, k, brief.domain),
      emphasis: l.emphasis ?? emphasisOf(card),
    };
  });
  const order = scored.map((h, k) => k).sort((a, b) => scored[b].score - scored[a].score);
  const [hookA, hookB] = [order[0], order[1] ?? order[0]];
  const allSpoken = beats.map((b) => b.spoken).join("\n");
  const flags = [
    ...timing.beats.flatMap((b, k) => b.flags.map((f) => `Beat ${k + 1}: ${f}`)),
    ...extraFlags,
  ];
  const [lo, hi] = brief.length_range.split("-").map(Number);
  if (timing.total < lo || timing.total > hi) {
    flags.push(`Spoken length ${round1(timing.total)} s is outside ${brief.length_range} s : add or cut a line.`);
  }

  const defaultShots = [
    { n: 1, setup: "Front, eye level, window light", frame: "Close-up, phone at eye level", covers_beats: beats.map((b, k) => (["hook", "stake", "cta", "loop"].includes(b.section) ? k + 1 : null)).filter(Boolean), essential: true },
    { n: 2, setup: "Side angle, same spot", frame: "Waist up, 45 degrees", covers_beats: beats.map((b, k) => (b.section === "body" ? k + 1 : null)).filter(Boolean), essential: true },
    { n: 3, setup: "Detail", frame: "Hands, screen or object close-up", covers_beats: beats.map((b, k) => (b.section === "payoff" || (b.section === "body" && k % 2 === 1) ? k + 1 : null)).filter(Boolean), essential: false },
  ].filter((s) => s.covers_beats.length);

  return {
    idea_id: idea.id,
    profile: profile.slug,
    language: profile.language || "en",
    target_seconds: target,
    brief: { objective: brief.objective, length_range: brief.length_range, angle: brief.angle || null, domain: brief.domain || null },
    hooks: scored,
    chosen_hook: chosen,
    beats,
    estimated_seconds: round1(timing.total),
    cta,
    placeholders: [...new Set(allSpoken.match(/\{[^}]+\}/g) || [])],
    teleprompter: beats.map((b) => b.spoken).join("\n"),
    checks: { hook_score: scored[chosen].score, beat_flags: flags, human_score: null },
    boxes,
    cta_reason: ctaReason,
    ab_test: {
      hook_a: hookA,
      hook_b: hookB,
      learn_if_a: abLearn?.learn_if_a || `Leading with "${scored[hookA].formula}" stops your viewers better.`,
      learn_if_b: abLearn?.learn_if_b || `Leading with "${scored[hookB].formula}" stops your viewers better.`,
      hold_constant: ["cover", "length", "caption", "posting time", "everything after the hook"],
      decide_by: "3-second retention after roughly 1,000 views each, not likes",
    },
    shot_list: shotList?.length ? shotList : defaultShots,
  };
}

async function generateScript(body, env) {
  const { profile, idea } = body || {};
  if (!profile?.business?.one_liner || !idea?.hook_spoken) {
    const err = new Error("Pick an idea first (profile or idea missing).");
    err.status = 400;
    throw err;
  }
  const brief = {
    objective: OBJECTIVES.includes(body.brief?.objective) ? body.brief.objective : "Get clients",
    length_range: LENGTHS[body.brief?.length_range] ? body.brief.length_range : "20-30",
    angle: clean(body.brief?.angle) || null,
    domain: clean(body.brief?.domain) || null,
  };
  if (brief.length_range === "30-60" && !body.topPlan) {
    const err = new Error("30-60 s videos are part of the Team plan.");
    err.status = 403;
    throw err;
  }
  profile.slug = String(profile.slug || "client").toLowerCase().replace(/[^a-z0-9-]/g, "") || "client";
  idea.id = idea.id || `${profile.slug}-${Date.now().toString(36)}`;

  let script = null;
  let generator = "rules";
  const cfg = llmConfig(env, { task: "script" });
  if (cfg) {
    try {
      const research = loadResearch(profile.niche?.slug);
      const toLines = (o) => (o.beats || []).map((b) => ({
        section: ["hook", "stake", "body", "payoff", "cta", "loop"].includes(b.section) ? b.section : "body",
        spoken: String(b.spoken || "").trim(),
        on_screen: b.on_screen ? String(b.on_screen) : null,
        shot: b.shot ? String(b.shot) : null,
        emphasis: b.emphasis ?? null,
      })).filter((l) => l.spoken);
      let out = await llmScript(cfg, profile, idea, brief, research);
      let lines = toLines(out);
      // Too short, or a {placeholder} slipped in: one more try.
      const minWords = Math.round(AI_LENGTH[brief.length_range].target * WPS * 0.8);
      const problemsOf = (o, ls) => [
        spokenWords(ls) < minWords && `It had only ${spokenWords(ls)} spoken words: deepen every key point with a concrete example instead of adding filler.`,
        hasHoles(o, ls) && "It still had placeholders or instructions in braces/brackets: write those lines out in full.",
      ].filter(Boolean);
      const problems = problemsOf(out, lines);
      if (problems.length) {
        try {
          const again = await llmScript(cfg, profile, idea, brief, research, { problems });
          const againLines = toLines(again);
          if (problemsOf(again, againLines).length < problems.length || spokenWords(againLines) > spokenWords(lines)) { out = again; lines = againLines; }
        } catch (e) {
          console.warn(`[script] longer retry failed, keeping the first script: ${e.message}`);
        }
      }
      lines = lines.map((l) => ({ ...l, spoken: fillHoles(l.spoken), on_screen: l.on_screen && fillHoles(l.on_screen) }));
      const hooks = (out.hooks || []).slice(0, 3).map((h) => ({ formula: String(h.formula || ""), spoken: fillHoles(h.spoken), on_screen: fillHoles(h.on_screen) }));
      if (lines.length < 2 || hooks.length < 2) throw new Error("LLM output incomplete");
      script = assemble({
        profile, idea, brief, hooks, lines,
        boxes: { ...boxesFrom(profile, brief.objective), ...(out.boxes || {}) },
        cta: String(out.cta || ctaFor(brief.objective, profile).cta),
        ctaReason: String(out.cta_reason || ctaFor(brief.objective, profile).reason),
        shotList: Array.isArray(out.shot_list) ? out.shot_list : null,
        abLearn: out.ab_test,
        extraFlags: (out.notes || []).map(String),
        target: AI_LENGTH[brief.length_range].target,
      });
      generator = `llm:${cfg.model}`;
    } catch (e) {
      console.warn(`[script] LLM failed, using rule-based script: ${e.message}`);
    }
  }
  if (!script) {
    const hooks = buildHooks(profile, idea);
    const { cta, reason } = ctaFor(brief.objective, profile);
    const extraFlags = ["Written from templates (the AI was not available): read it once and make it sound like you."];
    if (brief.angle) extraFlags.push(`Your direction ("${brief.angle}") is saved; it shapes the lines once an LLM is connected.`);
    script = assemble({
      profile, idea, brief, hooks,
      lines: ruleBasedLines(profile, idea, brief, hooks[0]),
      boxes: boxesFrom(profile, brief.objective),
      cta, ctaReason: reason, shotList: null, abLearn: null, extraFlags,
    });
  }

  // Save like the skill does, and mark the idea chosen in idea memory.
  try {
    fs.mkdirSync(path.join(DATA, "scripts"), { recursive: true });
    fs.writeFileSync(path.join(DATA, "scripts", `${idea.id.replace(/[^a-z0-9-]/gi, "")}.json`), JSON.stringify(script, null, 2));
    const mem = loadMemory(profile.slug);
    let touched = false;
    for (const h of mem.history || []) {
      if (h.id === idea.id) { h.status = "chosen"; touched = true; }
    }
    if (touched) fs.writeFileSync(memoryFile(profile.slug), JSON.stringify(mem, null, 2));
  } catch (e) {
    console.warn(`[script] could not save: ${e.message}`);
  }
  return { script, generator };
}

function middleware(env) {
  return (req, res, next) => {
    if (req.url !== "/api/script") return next();
    if (req.method !== "POST") {
      res.statusCode = 405;
      return res.end();
    }
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", async () => {
      res.setHeader("Content-Type", "application/json");
      try {
        const { script, generator } = await generateScript(JSON.parse(raw || "{}"), env);
        res.setHeader("X-Flow-Generator", generator);
        res.end(JSON.stringify(script));
      } catch (e) {
        res.statusCode = e.status || 500;
        res.end(JSON.stringify({ error: e.message }));
      }
    });
  };
}

export function scriptApi(env = process.env) {
  return {
    name: "flow-script-api",
    configureServer(server) {
      server.middlewares.use(middleware(env));
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware(env));
    },
  };
}
