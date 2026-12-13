import { useEffect, useMemo, useRef, useState } from "react";
import "./IdeaPool.css";
import { fetchPoolTopics, fetchPillarTopic, fetchPoolSuggestions } from "../lib/ai";

// Idea Pool ("Lake View"): many fresh topics float on the surface. Clicking
// one pushes it deeper; every layer holds fewer, more developed options and
// asks one question that narrows them down:
//   0m  Surface   – topics          · "What should viewers feel first?"
//   12m Mid-depth – hook angles     · "How should the first 2 seconds open?"
//   25m Deep      – film formats    · "How will you film it?"
//   35m Floor     – the blueprint, ready for the studio.

const LAYERS = [
  { id: "surface", name: "Surface Layer", depth: 0, hint: "Fresh ideas", top: 0, height: 42 },
  { id: "mid", name: "Mid-Depth Layer", depth: 12, hint: "Pressed · Developing hooks", top: 42, height: 27 },
  { id: "deep", name: "Deep Water Layer", depth: 25, hint: "Deep synthesis & blueprint", top: 69, height: 31 },
];
const FLOOR_DEPTH = 35;

const FEELS = [
  { id: "trust", label: "Trust" },
  { id: "curiosity", label: "Curiosity" },
  { id: "urgency", label: "Urgency" },
  { id: "connection", label: "Connection" },
  { id: "creative", label: "Wow · Creativity" },
];

const QUESTIONS = [
  {
    text: "What should viewers feel first?",
    key: "feel",
    options: FEELS,
  },
  {
    text: "How should the first 2 seconds open?",
    key: "opener",
    options: [
      { id: "question", label: "A question" },
      { id: "claim", label: "A bold claim" },
      { id: "show", label: "Show it" },
      { id: "story", label: "A story" },
    ],
  },
  {
    text: "How will you film it?",
    key: "film",
    options: [
      { id: "camera", label: "On camera" },
      { id: "voice", label: "Voice-over" },
      { id: "demo", label: "Product shots" },
    ],
  },
];

const clean = (s) => String(s || "").replace(/\s+/g, " ").trim();
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const lowerFirst = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const shorten = (s, words) => clean(s).split(" ").slice(0, words).join(" ").replace(/[.,;:!?]+$/, "");

function readProfileBits(profile, brand) {
  const b = profile?.business || {};
  const c = profile?.client || {};
  const product = shorten(b.services?.[0] || b.one_liner || "what we do", 6);
  const who =
    shorten(clean(c.ideal).split(/\s+(?:who|with|that|which)\s+/i)[0], 4) || "founders";
  return {
    brand: brand || b.name || "our brand",
    product: lowerFirst(product),
    who: lowerFirst(who),
    pain: lowerFirst(shorten(c.pain, 8)) || "wasting time on the wrong things",
    result: lowerFirst(shorten(profile?.provable_claims?.[0] || b.difference, 8)) || "real results",
    cta: profile?.cta || "Book a call",
  };
}

function buildTopics(P) {
  const t = (id, title, feel, subject, promise, onScreen, keyPoints) => ({
    id,
    title,
    feel,
    subject,
    promise,
    onScreen,
    keyPoints,
  });
  return [
    t("7day", "The 7-Day Proof", "trust", "what changes in the first 7 days", `you can see ${P.result} in 7 days`, "7 DAYS. NO FILTER.", ["Day 1: where you start", "Day 3: the first visible change", "Day 7: the result, shown not told"]),
    t("blind", "Blind Test", "trust", "a blind test against the usual option", `${P.brand} holds up in a blind test`, "BLIND TEST", ["Set the test up fairly", "Show the honest reactions", "Reveal which one was ours"]),
    t("numbers", "Real Numbers", "trust", "the real numbers behind our work", `the numbers behind ${P.result}`, "THE REAL NUMBERS", ["The number before", "The one thing we changed", "The number after"]),
    t("beforeafter", "Before / After", "trust", "one client's before and after", `one client went from stuck to ${P.result}`, "BEFORE → AFTER", ["Where they started", "The turning point", "Where they are now"]),
    t("insider", "Insider Secrets", "curiosity", `what insiders know about ${P.product}`, `insiders rarely explain how ${P.product} really works`, "INSIDERS WON'T SAY THIS", ["The thing nobody explains", "Why it stays hidden", "How you can use it today"]),
    t("interrupt", "Pattern Interrupt", "curiosity", "a habit everyone follows without asking why", "the usual way is not the best way", "STOP. WATCH THIS.", ["The habit everyone has", "Why it quietly fails", "The switch that works"]),
    t("myth", "Myth vs Fact", "curiosity", `the biggest myth about ${P.product}`, `the biggest myth about ${P.product} is wrong`, "MYTH vs FACT", ["The myth, said out loud", "The fact that breaks it", "What to do instead"]),
    t("deepdive", "How It's Really Made", "curiosity", `how ${P.product} is actually made`, `there is more behind ${P.product} than people think`, "HOW IT'S REALLY MADE", ["The step nobody sees", "Why it matters", "The detail that makes the difference"]),
    t("budget", "The Wasted Budget", "urgency", `where ${P.who} waste money`, `most ${P.who} waste budget in the same place`, "WHERE THE MONEY GOES", ["Where the money leaks", "How to spot it this week", "What to do instead"]),
    t("hiddencost", "The Hidden Cost", "urgency", `the hidden cost of ${P.pain}`, `${P.pain} costs more than you think`, "THE HIDDEN COST", ["The cost you can see", "The cost you can't", "How to stop paying it"]),
    t("trap", "The Consistent Trap", "urgency", "the trap almost everyone falls into", `almost every one of our ${P.who} fell into the same trap`, "DON'T FALL FOR THIS", ["The trap", "Why it feels right", "The way out"]),
    t("time", "Time Crisis", "urgency", "the hours lost every week", `${P.pain} eats hours every single week`, "HOURS. GONE.", ["Where the hours go", "The 5-minute fix", "What you get back"]),
    t("why", "Why We Built This", "connection", `why we started ${P.brand}`, `we built ${P.brand} because nothing else fixed it`, "WHY WE BUILT THIS", ["The moment it started", "What we couldn't find", "What we built instead"]),
    t("bts", "Behind the Scenes", "connection", "a normal day behind the scenes", `a normal day at ${P.brand} looks nothing like you think`, "BEHIND THE SCENES", ["The first thing we do", "The part clients never see", "Why it matters for you"]),
    t("almostquit", "The Client Who Almost Quit", "connection", "the client who almost gave up", "one client almost quit right before it worked", "SHE ALMOST QUIT", ["Why they wanted to stop", "What changed their mind", "What happened next"]),
  ];
}

// Creative executions: the idea is HOW the video looks, not only what it says.
function buildCreativeTopics(P) {
  const t = (id, title, twist, subject, promise, onScreen, keyPoints) => ({
    id,
    title,
    feel: "creative",
    twist,
    subject,
    promise,
    onScreen,
    keyPoints,
    tag: "Creative",
  });
  return [
    t("pov", "POV: You're the Product", "Film everything from the product's point of view", `a day seen through the eyes of ${P.product}`, `${P.product} has seen it all`, "POV: I'M THE PRODUCT", ["Open on the product's view of the client", "Show the problem from its angle", "End on the moment it fixes it"]),
    t("reverse", "Reverse Reveal", "Start on the final result, then rewind to day one", "the result first, then how we got there", `${P.result} started somewhere very different`, "WAIT FOR THE START", ["Open on the finished result", "Rewind effect back to day one", "Play forward through the 3 key moments"]),
    t("street", "Street Interview", "Ask strangers one question on camera", `what people really think about ${P.pain}`, `nobody we asked knew the answer about ${P.pain}`, "WE ASKED STRANGERS", ["Ask 3–4 people the same question", "Cut their funniest honest answers", "You answer it properly at the end"]),
    t("textstory", "The Text Message Story", "Tell the story as a chat conversation on screen", "a client conversation that changed everything", "one text from a client changed how we work", "READ THIS CHAT", ["Chat bubbles pop in one by one", "The twist arrives in one message", "Cut to you explaining what happened"]),
    t("split", "Split Screen: Them vs Us", "Two halves of the screen, same task, different way", `the usual way vs the ${P.brand} way`, `the same job looks completely different at ${P.brand}`, "THEM vs US", ["Left: the usual, messy way", "Right: your way, in sync", "Freeze both on the result"]),
    t("onetake", "The One-Take Challenge", "Explain it all in one continuous shot, no cuts", `${P.product} explained in one take`, `${P.product} fits into one single take`, "ONE TAKE. NO CUTS.", ["Walk and talk, phone at arm's length", "Reveal each step as you move", "Land the CTA without stopping"]),
    t("stopmotion", "Stop-Motion Build", "Build the result frame by frame with real objects", `how ${P.product} comes together`, `${P.product} builds itself in 15 seconds`, "WATCH IT BUILD", ["Shoot 40–60 photos on a tripod", "Each move adds one piece", "Final frame: the finished result"]),
    t("asmr", "ASMR Close-Up", "No talking at first: only sounds and macro shots", `the details of ${P.product} up close`, `the details most people never notice`, "TURN THE SOUND ON", ["Macro shots with real sound only", "Slow reveal of the key detail", "One quiet line of voice-over at the end"]),
    t("infomercial", "The Retro Infomercial", "Parody of an old TV ad, over-the-top on purpose", `${P.pain}, as a 90s TV ad`, `${P.pain} finally has a solution (call now!)`, "BUT WAIT, THERE'S MORE", ["Black-and-white 'problem' scene", "Over-dramatic product reveal", "Switch to real you for the honest CTA"]),
    t("reaction", "Green-Screen Reaction", "React to bad advice shown behind you", "the worst advice in our industry", "the most popular advice is the worst one", "THIS ADVICE IS WRONG", ["Bad advice on screen behind you", "Your face when you hear it", "The right advice in 2 sentences"]),
    t("skit", "Two-Character Skit", "You play both the client and the expert", `the conversation every client has about ${P.pain}`, `every client asks the same thing about ${P.pain}`, "EVERY CLIENT EVER", ["You as the confused client (hat on)", "You as the expert (hat off)", "Punchline that sells the solution"]),
    t("tinybudget", "The $10 Challenge", "Make the whole video with one phone and $10", `what ${P.brand} can do with almost nothing`, "a $10 budget is enough to show what we do", "$10 CHALLENGE", ["Show the budget and the rules", "Speed-run the making of it", "Reveal the result side by side"]),
    t("countdown", "Countdown: 3 Mistakes", "Big numbers 3-2-1 with fast cuts", `the 3 mistakes ${P.who} make`, `${P.who} make the same 3 mistakes`, "3 · 2 · 1", ["Mistake #3, quick cut", "Mistake #2, quick cut", "Mistake #1: the one that matters most"]),
  ];
}

const FEEL_BY_FORMULA = {
  "The Verbatim Question": "curiosity",
  "The Objection": "trust",
  "Mid-Sentence Start": "connection",
  "Wrong Way, Right Way": "urgency",
};

const ANGLES = [
  { id: "question", opener: "question", formula: "The Verbatim Question", label: "Ask the question", hook: (t) => `Why does nobody talk about ${t.subject}?` },
  { id: "claim", opener: "claim", formula: "Bold Claim", label: "Bold claim", hook: (t) => `${cap(t.promise)}. Let me prove it.` },
  { id: "daybyday", opener: "claim", formula: "Day-by-Day Progression", label: "Day-by-day progression", hook: (t) => `Day 1 to day 7: here's ${t.subject}.` },
  { id: "demo", opener: "show", formula: "Demo First", label: "Show it first", hook: (t) => `Watch this first. Then I'll explain ${t.subject}.` },
  { id: "contrast", opener: "show", formula: "Wrong Way, Right Way", label: "Wrong way vs right way", hook: (t, P) => `Most ${P.who} get ${t.subject} wrong. Here's the right way.` },
  { id: "story", opener: "story", formula: "Mid-Sentence Start", label: "Start mid-story", hook: (t) => `So there I was, explaining ${t.subject} to a client...` },
];

const FORMATS = [
  { id: "camera", film: "camera", label: "On camera", detail: "Talking head with the teleprompter", shot: "Face to camera, eye level, one take per beat" },
  { id: "voice", film: "voice", label: "Voice-over + B-roll", detail: "Your voice over everyday footage", shot: "Record the voice first, then 4–6 short clips" },
  { id: "demo", film: "demo", label: "Product shots", detail: "Close-ups that show it working", shot: "Hands and product close-ups, natural light" },
];

// The lake's structure: written by the AI from the profile (pool_topics.lake),
// or the built-in version above when there is no AI.
const DEFAULT_LAKE = { ai: false, feels: FEELS, questions: QUESTIONS, angles: ANGLES, formats: FORMATS };

function lakeFrom(ai) {
  if (!ai) return DEFAULT_LAKE;
  const feels = [...ai.categories, { id: "creative", label: ai.creativeLabel }];
  return {
    ai: true,
    feels,
    questions: [
      { text: ai.questions.feel, key: "feel", options: feels },
      { text: ai.questions.opener, key: "opener", options: ai.openers },
      { text: ai.questions.film, key: "film", options: ai.formats.map((f) => ({ id: f.id, label: f.label })) },
    ],
    angles: ai.angles,
    formats: ai.formats,
  };
}

// Node positions (% inside a layer band).
const SURFACE_SLOTS = [];
for (let r = 0; r < 4; r += 1) {
  for (let c = 0; c < 5; c += 1) {
    SURFACE_SLOTS.push({ x: 11 + c * 18.5 + (r % 2 ? 4 : 0), y: 13 + r * 24.5 });
  }
}
const MID_SLOTS = [
  { x: 12, y: 28 }, { x: 34, y: 22 }, { x: 56, y: 30 },
  { x: 20, y: 74 }, { x: 42, y: 70 }, { x: 62, y: 76 },
];
const DEEP_SLOTS = [{ x: 14, y: 42 }, { x: 36, y: 58 }, { x: 58, y: 42 }];
const FLOOR_SLOT = { x: 36, y: 88 };

function seeded(seed) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function shuffle(list, seed) {
  const rand = seeded(seed + 1);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const unique = (list) => list.filter((x, i) => x && list.indexOf(x) === i);
const headline = (s) => {
  const words = clean(s).replace(/[.!?]+$/, "").split(" ");
  return (words.length <= 6 ? words.join(" ") : `${words.slice(0, 5).join(" ")}…`).toUpperCase();
};

// Collage plan: the clips to cut together, in order, with timings.
function buildCollage(onScreen, keyPoints, cta, f) {
  const hookShot = {
    camera: "Face to camera, say the hook in one breath",
    voice: "Your strongest clip, hook as big text",
    demo: "Product in motion, extreme close-up",
  }[f.film];
  const beatShot = (p) =>
    ({
      camera: `Talking head + cut-in B-roll for “${p}”`,
      voice: `B-roll that shows “${p}”`,
      demo: `Close-up that shows “${p}”`,
    })[f.film];
  const clips = [{ type: "hook", label: "Hook", start: 0, end: 3, shot: hookShot, text: onScreen }];
  keyPoints.forEach((p, i) => {
    clips.push({ type: "beat", label: `Beat ${i + 1}`, start: 3 + i * 5, end: 8 + i * 5, shot: beatShot(p), text: headline(p) });
  });
  const last = clips[clips.length - 1].end;
  clips.push({
    type: "cta",
    label: "CTA",
    start: last,
    end: last + 3,
    shot: f.film === "camera" ? "Back to camera, point at the caption" : "End card over the last clip",
    text: String(cta).toUpperCase(),
  });
  return { format: f.label, total: last + 3, clips };
}

const CODE_SNIPPETS = (P) => [
  `function surfaceIdeas(profile) {\n  const pool = topics.filter(fresh);\n  return pool.map(rank);\n}`,
  `const audience = "${P.who}";\nconst pain = "${shorten(P.pain, 4)}";\nif (hook.stops(audience)) {\n  depth += 12;\n}`,
  `function dive(idea, depth) {\n  idea.angles = develop(idea);\n  return narrow(idea.angles);\n}`,
  `while (depth < 35) {\n  ask(question[level]);\n  options = options.filter(fit);\n}`,
  `export const blueprint = {\n  brand: "${P.brand}",\n  cta: "${P.cta}",\n  format: "9:16",\n};`,
  `function synthesize(hook, format) {\n  return { beats, shots, script };\n}`,
];

// Topics the AI wrote from the profile are kept on it (flow_profile.pool_topics),
// so the lake doesn't ask again on every visit.
function storeTopics(profile, poolTopics) {
  const next = { ...profile, pool_topics: poolTopics };
  try {
    localStorage.setItem("flow_profile", JSON.stringify(next));
  } catch {
    /* storage full: keep them for this visit only */
  }
  return next;
}

export default function IdeaPool({ profile, brand, apiIdeas = [], onUse, onSuggestions, onProfileChange }) {
  const lakeRef = useRef(null);
  const P = useMemo(() => readProfileBits(profile, brand), [profile, brand]);
  // Topics from before the lake was AI-written (no .lake) are asked again.
  const aiTopics =
    profile?.pool_topics?.lake && profile.pool_topics.topics?.length ? profile.pool_topics.topics : null;
  const lake = useMemo(() => lakeFrom(aiTopics ? profile.pool_topics.lake : null), [aiTopics, profile]);
  const FEELS = lake.feels;
  const QUESTIONS = lake.questions;
  const ANGLES = lake.angles;
  const FORMATS = lake.formats;
  const [aiStatus, setAiStatus] = useState(aiTopics ? "ready" : "idle"); // idle | loading | ready | off
  const [customError, setCustomError] = useState("");
  const [customBusy, setCustomBusy] = useState(false);
  const askedRef = useRef(false);

  const [enabled, setEnabled] = useState(true);
  const [seed, setSeed] = useState(0);
  const [customTopics, setCustomTopics] = useState([]);
  const [customOpen, setCustomOpen] = useState(false);
  const [customText, setCustomText] = useState("");
  const [guideOpen, setGuideOpen] = useState(true);
  const [path, setPath] = useState([]); // [topicId, angleId, formatId]
  const [answers, setAnswers] = useState({}); // { feel, opener, film }
  const [pressedId, setPressedId] = useState("");

  const level = path.length; // 0..3

  const loadAiTopics = (exclude = []) => {
    if (!profile?.business?.one_liner) return;
    setAiStatus("loading");
    fetchPoolTopics(profile, exclude)
      .then((data) => {
        const next = storeTopics(profile, {
          lake: data.lake,
          topics: data.topics,
          created_at: data.created_at,
          generator: data.generator,
        });
        setAiStatus("ready");
        setPath([]);
        setAnswers({});
        onProfileChange?.(next);
      })
      .catch(() => setAiStatus(aiTopics ? "ready" : "off"));
  };

  // First visit with a profile: let the AI fill the lake from it.
  useEffect(() => {
    if (aiTopics || askedRef.current || !profile?.business?.one_liner) return;
    askedRef.current = true;
    loadAiTopics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);


  const topics = useMemo(() => {
    const fromApi = apiIdeas.slice(0, 3).map((idea, k) => ({
      id: `api-${idea.id || k}`,
      title: shorten(idea.title.replace(/[{}"“”]/g, ""), 5),
      feel: lake.ai ? FEELS[k % (FEELS.length - 1)].id : FEEL_BY_FORMULA[idea.hook_formula] || "curiosity",
      subject: lowerFirst(shorten(idea.title, 8)),
      promise: lowerFirst(shorten(idea.title, 8)),
      onScreen: idea.hook_on_screen || idea.title,
      keyPoints: idea.key_points || [],
      baseIdea: idea,
      tag: "From your answers",
    }));
    const creativeSource = aiTopics ? aiTopics.filter((t) => t.feel === "creative") : [];
    const baseSource = aiTopics ? aiTopics.filter((t) => t.feel !== "creative") : [];
    const creative = shuffle(creativeSource.length >= 4 ? creativeSource : buildCreativeTopics(P), seed + 3).slice(0, 8);
    const base = shuffle(baseSource.length >= 8 ? baseSource : buildTopics(P), seed).slice(
      0,
      20 - fromApi.length - customTopics.length - creative.length
    );
    return shuffle([...customTopics, ...fromApi, ...creative, ...base], seed + 7);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [P, apiIdeas, seed, customTopics, aiTopics, lake]);

  const topic = topics.find((t) => t.id === path[0]);
  const angle = ANGLES.find((a) => a.id === path[1]);
  const format = FORMATS.find((f) => f.id === path[2]);

  const hookFor = (a, t) =>
    t.baseIdea && t.baseIdea.hook_formula === a.formula && t.baseIdea.hook_spoken
      ? t.baseIdea.hook_spoken
      : t.hooks?.[a.id] || (a.hook ? a.hook(t, P) : `${cap(t.promise)}.`);

  // Nodes per band; the deeper the band, the fewer the options.
  const bands = useMemo(() => {
    const surface = topics.map((t, i) => ({
      id: t.id,
      label: t.title,
      sub: t.tag || FEELS.find((f) => f.id === t.feel)?.label,
      tip: t.twist ? `Creative: ${t.twist}` : `Angle: ${cap(t.subject)}`,
      creative: t.feel === "creative",
      match: !answers.feel || t.feel === answers.feel || t.feel === "custom",
      pos: SURFACE_SLOTS[i % SURFACE_SLOTS.length],
    }));
    const mid = topic
      ? ANGLES.map((a, i) => ({
          id: a.id,
          label: a.label,
          sub: `${LAYERS[1].depth}m`,
          tip: `“${hookFor(a, topic)}”`,
          match: !answers.opener || a.opener === answers.opener,
          pos: MID_SLOTS[i],
        }))
      : [];
    const deep = angle
      ? FORMATS.map((f, i) => ({
          id: f.id,
          label: f.label,
          sub: `${LAYERS[2].depth}m`,
          tip: f.detail,
          match: !answers.film || f.id === answers.film,
          pos: DEEP_SLOTS[i],
        }))
      : [];
    return [surface, mid, deep];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topics, topic, angle, answers, P, lake]);

  const depth = level === 0 ? 0 : level === 3 ? FLOOR_DEPTH : LAYERS[level].depth;
  const visibleCount = level < 3 ? bands[level].filter((n) => n.match).length : 1;
  const totalCount = level < 3 ? bands[level].length : 1;

  const dive = (band, id) => {
    setPressedId(id);
    setTimeout(() => setPressedId(""), 700);
    setPath((prev) => [...prev.slice(0, band), id]);
    setAnswers((prev) => {
      const keep = {};
      QUESTIONS.slice(0, band + 1).forEach((q) => {
        if (prev[q.key]) keep[q.key] = prev[q.key];
      });
      return keep;
    });
  };

  const goUp = (toLevel) => {
    setPath((prev) => prev.slice(0, toLevel));
    setAnswers((prev) => {
      const keep = {};
      QUESTIONS.slice(0, toLevel + 1).forEach((q) => {
        if (prev[q.key]) keep[q.key] = prev[q.key];
      });
      return keep;
    });
  };

  const answer = (key, id) => setAnswers((prev) => ({ ...prev, [key]: prev[key] === id ? undefined : id }));

  // Proximity reveal: nodes near the cursor come up, the rest sink back.
  const handleMove = (e) => {
    const lake = lakeRef.current;
    if (!lake) return;
    const rect = lake.getBoundingClientRect();
    lake.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    lake.style.setProperty("--my", `${e.clientY - rect.top}px`);
    lake.querySelectorAll(".pool-node.is-live").forEach((node) => {
      const r = node.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      node.style.setProperty("--near", Math.max(0, 1 - d / 240).toFixed(2));
    });
    lake.classList.add("is-probing");
  };

  const handleLeave = () => {
    const lake = lakeRef.current;
    if (!lake) return;
    lake.classList.remove("is-probing");
  };

  const templatePillar = (title) => ({
    id: `custom-${Date.now().toString(36)}`,
    title: shorten(title, 6),
    feel: "custom",
    subject: lowerFirst(title),
    promise: lowerFirst(title),
    onScreen: title.toUpperCase().slice(0, 40),
    keyPoints: ["Why this matters to your client", "Your take, in one sentence", "One thing they can do today"],
    tag: "Your pillar",
  });

  // The AI checks the pillar (no explicit language or nonsense) and writes it
  // up as a topic for this business; without AI, the template version.
  const addCustom = async (e) => {
    e.preventDefault();
    const title = clean(customText);
    if (!title || customBusy) return;
    setCustomBusy(true);
    setCustomError("");
    let topic = null;
    try {
      const data = await fetchPillarTopic(profile, title, lake.ai ? ANGLES : []);
      if (data.rejected) {
        setCustomError(data.rejected.reason);
        setCustomBusy(false);
        return;
      }
      topic = { ...data.topic, id: `custom-${Date.now().toString(36)}` };
    } catch {
      topic = templatePillar(title);
    }
    setCustomBusy(false);
    setCustomTopics((prev) => [topic, ...prev].slice(0, 4));
    setCustomText("");
    setCustomOpen(false);
    setPath([]);
  };

  // One finished idea (same shape as /api/ideas) plus its collage plan.
  const buildIdea = (t, a, f) => {
    const base = t.baseIdea;
    const keyPoints = (t.keyPoints.length ? t.keyPoints : base?.key_points || []).slice(0, 3);
    const cta = base?.cta || P.cta;
    const hookSpoken = hookFor(a, t);
    const idea = {
      id: `pool-${t.id}-${a.id}-${f.id}`.replace(/[^a-z0-9-]/gi, ""),
      title: base?.title || t.title,
      source: "pool",
      angle: a.label,
      hook_formula: a.formula,
      hook_spoken: hookSpoken,
      hook_on_screen: t.onScreen,
      key_points: keyPoints,
      format: f.label,
      shot: f.shot,
      ...(t.twist ? { creative_twist: t.twist } : {}),
      origin: `Idea Pool: ${t.title} → ${a.label} → ${f.label}`,
      score: base?.score ?? 8,
      score_reason: "Narrowed down from the pool by your own answers at every depth.",
      placeholders: base?.placeholders || [],
      cta,
      collage: buildCollage(t.onScreen, keyPoints, cta, f),
      ...(base?.evidence ? { evidence: base.evidence } : {}),
    };
    return {
      id: idea.id,
      category: "pool",
      tag: "Idea Pool • Deep dive",
      title: idea.title,
      styleBadge: a.formula,
      description: hookSpoken,
      idea,
    };
  };

  const blueprint = useMemo(
    () => (topic && angle && format ? buildIdea(topic, angle, format) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [topic, angle, format, P]
  );

  // Everything picked in the lake (answers + dives) becomes 3 suggested
  // videos for "Here are 3 ideas", each with its own angle and collage plan.
  const suggestions = useMemo(() => {
    const filmFormat = format || FORMATS.find((f) => f.id === answers.film);
    if (!topic && !answers.feel && !answers.opener && !filmFormat) return null;
    const feel = answers.feel || (topic?.feel !== "custom" ? topic?.feel : null);
    const others = topics.filter((t) => t.id !== topic?.id);
    const picks = unique([
      topic,
      ...others.filter((t) => feel && t.feel === feel),
      ...others,
    ]).slice(0, 3);
    const angles = unique([
      angle,
      ...ANGLES.filter((a) => answers.opener && a.opener === answers.opener),
      ...ANGLES.filter((a) => !angle || a.opener !== angle.opener),
      ...ANGLES,
    ]);
    const steps = [
      feel && FEELS.find((f) => f.id === feel)?.label,
      topic?.title,
      angle?.label || QUESTIONS[1].options.find((o) => o.id === answers.opener)?.label,
      filmFormat?.label,
    ].filter(Boolean);
    return {
      steps,
      ideas: picks.map((t, k) => buildIdea(t, angles[k], filmFormat || FORMATS[k % FORMATS.length])),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topics, topic, angle, format, answers, P, lake]);

  // With AI, the 3 ideas are written by the AI from the same picks; the rule
  // version above shows until they arrive (or if the AI fails).
  const sig = suggestions ? JSON.stringify([topic?.id, angle?.id, format?.id, answers, profile?.pool_topics?.created_at]) : "";
  const [aiIdeas, setAiIdeas] = useState({ sig: "", status: "idle", ideas: null });
  useEffect(() => {
    if (!sig || aiStatus !== "ready" || aiIdeas.sig === sig) return undefined;
    const picks = {
      category: FEELS.find((f) => f.id === (answers.feel || topic?.feel))?.label || "",
      topic: topic
        ? { title: topic.title, subject: topic.subject, promise: topic.promise, key_points: topic.keyPoints, twist: topic.twist || "" }
        : null,
      angle: angle ? { label: angle.label, formula: angle.formula } : null,
      opener: QUESTIONS[1].options.find((o) => o.id === answers.opener)?.label || "",
      format: FORMATS.find((f) => f.id === (format?.id || answers.film))?.label || "",
      steps: suggestions.steps,
    };
    // Wait for the clicks to settle before asking.
    const timer = setTimeout(() => {
      setAiIdeas({ sig, status: "loading", ideas: null });
      fetchPoolSuggestions(profile, picks, FORMATS)
        .then((ideas) => setAiIdeas((cur) => (cur.sig === sig ? { sig, status: "ready", ideas } : cur)))
        .catch(() => setAiIdeas((cur) => (cur.sig === sig ? { sig, status: "off", ideas: null } : cur)));
    }, 1200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, aiStatus]);

  const shownSuggestions = useMemo(() => {
    if (!suggestions) return null;
    const mine = aiIdeas.sig === sig;
    if (mine && aiIdeas.ideas) {
      return {
        key: sig,
        steps: suggestions.steps,
        ai: true,
        ideas: aiIdeas.ideas.map((i, k) => {
          const f = FORMATS.find((x) => x.id === i.format_id) || FORMATS[k % FORMATS.length];
          const idea = {
            id: `pool-ai-${k}-${i.title}`.replace(/[^a-z0-9-]/gi, "").slice(0, 60),
            title: i.title,
            source: "pool",
            angle: i.angle,
            hook_formula: i.hook_formula,
            hook_spoken: i.hook_spoken,
            hook_on_screen: i.hook_on_screen,
            key_points: i.key_points,
            format: f.label,
            shot: f.shot,
            ...(i.creative_twist ? { creative_twist: i.creative_twist } : {}),
            origin: `Idea Pool (AI): ${suggestions.steps.join(" → ")}`,
            score: 8,
            score_reason: i.why || "Written by AI from your picks in the Idea Pool.",
            placeholders: [],
            cta: P.cta,
            collage: buildCollage(i.hook_on_screen, i.key_points, P.cta, f),
          };
          return { id: idea.id, category: "pool", tag: "Idea Pool • AI", title: idea.title, styleBadge: idea.hook_formula, description: idea.hook_spoken, idea };
        }),
      };
    }
    const failed = mine && aiIdeas.status === "off";
    return { ...suggestions, key: sig, pending: aiStatus === "ready" && !failed };
  }, [suggestions, aiIdeas, sig, aiStatus, FORMATS, P]);

  useEffect(() => {
    onSuggestions?.(enabled ? shownSuggestions : null);
  }, [shownSuggestions, enabled, onSuggestions]);

  // Light beam linking the chosen nodes down to the current depth.
  const beam = useMemo(() => {
    const pts = [];
    const chosen = [
      bands[0].find((n) => n.id === path[0]),
      bands[1].find((n) => n.id === path[1]),
      bands[2].find((n) => n.id === path[2]),
    ];
    chosen.forEach((n, b) => {
      if (n) pts.push({ x: n.pos.x, y: LAYERS[b].top + (n.pos.y * LAYERS[b].height) / 100 });
    });
    if (level === 3) pts.push({ x: FLOOR_SLOT.x, y: LAYERS[2].top + (FLOOR_SLOT.y * LAYERS[2].height) / 100 });
    else if (level > 0) pts.push({ x: 36, y: LAYERS[level].top + 6 });
    if (pts.length < 2) return null;
    return pts
      .map((p, i) => {
        if (i === 0) return `M ${p.x} ${p.y}`;
        const prev = pts[i - 1];
        const my = (prev.y + p.y) / 2;
        return `C ${prev.x} ${my}, ${p.x} ${my}, ${p.x} ${p.y}`;
      })
      .join(" ");
  }, [bands, path, level]);

  const beamHead = path[0] ? bands[0].find((n) => n.id === path[0])?.pos : null;
  const snippets = useMemo(() => CODE_SNIPPETS(P), [P]);
  const question = level < 3 ? QUESTIONS[level] : null;
  const filterValue = answers.feel || "all";

  return (
    <section className="pool" aria-label="Idea pool">
      <header className="pool-head">
        <div>
          <span className="pool-kicker">AI Ad Lab / Ideas &amp; Content Matrix</span>
          <h2>Idea Pool &amp; Content Synthesis</h2>
          <p>
            Explore content pillars, idea clusters and depth in the Lake View.
            {aiStatus === "loading" && " The AI is designing your lake from your profile…"}
            {aiStatus === "ready" && " Categories, questions and topics written by AI from your profile."}
          </p>
        </div>
        <div className="pool-head-side">
          <label className="pool-switch">
            <input
              type="checkbox"
              role="switch"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
            />
            <span aria-hidden="true" />
            Lake depth view {enabled ? "– active" : "– off"}
          </label>
          {enabled && (
            <div className="pool-actions">
              <label className="pool-filter">
                <span>Filters:</span>
                <select
                  value={filterValue}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      feel: e.target.value === "all" ? undefined : e.target.value,
                    }))
                  }
                >
                  <option value="all">All Concepts ({topics.length})</option>
                  {FEELS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label} ({topics.filter((t) => t.feel === f.id).length})
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="pool-btn"
                disabled={aiStatus === "loading"}
                onClick={() => {
                  // With AI: new topics, none of the ones on the lake now.
                  if (aiStatus === "ready") loadAiTopics(topics.map((t) => t.title));
                  else setSeed((s) => s + 1);
                  setPath([]);
                }}
              >
                {aiStatus === "loading" ? "Writing topics…" : "⤨ Remix Topics"}
              </button>
              <button type="button" className="pool-btn is-primary" onClick={() => setCustomOpen((o) => !o)}>
                + Custom Pillar
              </button>
            </div>
          )}
        </div>
      </header>

      {enabled && customOpen && (
        <form className="pool-custom" onSubmit={addCustom}>
          <input
            autoFocus
            value={customText}
            maxLength={60}
            onChange={(e) => {
              setCustomText(e.target.value);
              setCustomError("");
            }}
            placeholder="Your own topic, e.g. “The question every client asks”"
          />
          <button type="submit" className="pool-btn is-primary" disabled={!customText.trim() || customBusy}>
            {customBusy ? "Checking…" : "Drop it in the lake"}
          </button>
          {customError && (
            <p className="pool-custom-error" role="alert">
              {customError}
            </p>
          )}
        </form>
      )}

      {enabled && (
        <>
          <div className="pool-question" aria-live="polite">
            {question ? (
              <>
                <span className="pool-q-depth">
                  Q{level + 1} · {depth}m
                </span>
                <strong>{question.text}</strong>
                <div className="pool-q-options" role="group" aria-label={question.text}>
                  {question.options.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={answers[question.key] === o.id ? "is-active" : ""}
                      aria-pressed={answers[question.key] === o.id}
                      onClick={() => answer(question.key, o.id)}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
                <span className="pool-q-count">
                  {visibleCount} of {totalCount} {level === 0 ? "ideas" : "options"} · click one to dive
                </span>
              </>
            ) : (
              <>
                <span className="pool-q-depth">{FLOOR_DEPTH}m</span>
                <strong>Blueprint ready. Take it to the studio or dive again.</strong>
              </>
            )}
          </div>

          <div
            ref={lakeRef}
            className={`pool-lake is-level-${level}`}
            style={{ "--depth": depth / FLOOR_DEPTH }}
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
          >
            <div className="pool-gutter" aria-hidden="true">
              <span className="pool-gutter-line">
                <span style={{ height: `${(depth / FLOOR_DEPTH) * 100}%` }} />
              </span>
              {LAYERS.map((layer, b) => (
                <div
                  key={layer.id}
                  className={`pool-layer-label ${b === Math.min(level, 2) ? "is-current" : ""}`}
                  style={{ top: `${layer.top + (b === 0 ? 30 : 16)}%` }}
                >
                  <i />
                  <strong>{layer.name}</strong>
                  <small>
                    {layer.depth}m · {layer.hint}
                  </small>
                </div>
              ))}
            </div>

            <div className="pool-body">
              <div className="pool-surface-bg" aria-hidden="true" />
              <svg className="pool-waterline" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 5 C 10 1, 20 9, 30 5 S 50 1, 60 5 S 80 9, 90 5 S 100 3, 100 5 L100 10 L0 10 Z" />
              </svg>
              <div className="pool-water-bg" aria-hidden="true">
                {snippets.map((code, i) => (
                  <pre key={i} style={{ left: `${(i % 3) * 30 + 4}%`, top: `${44 + Math.floor(i / 3) * 27}%` }}>
                    {code}
                  </pre>
                ))}
              </div>
              <div className="pool-light" aria-hidden="true" />

              {beam && (
                <svg className="pool-beam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d={beam} className="pool-beam-glow" />
                  <path d={beam} className="pool-beam-core" />
                </svg>
              )}
              {beamHead && level > 0 && (
                <span className="pool-bubbles" style={{ left: `${beamHead.x}%` }} aria-hidden="true">
                  <i /> <i /> <i /> <i />
                </span>
              )}

              {LAYERS.map((layer, b) => (
                <div
                  key={layer.id}
                  className={`pool-band is-${layer.id} ${b === level ? "is-active" : ""} ${
                    b < level ? "is-passed" : ""
                  } ${b > level ? "is-locked" : ""}`}
                  style={{ top: `${layer.top}%`, height: `${layer.height}%` }}
                >
                  <span className="pool-band-title">
                    {layer.name} · {layer.depth}m
                  </span>
                  {b > level && bands[b].length === 0 && (
                    <span className="pool-band-empty">
                      {b === level + 1 ? "Click an idea above to dive here" : "Deeper layers unlock as you dive"}
                    </span>
                  )}
                  {bands[b].map((node, i) => {
                    const chosen = path[b] === node.id;
                    const live = b === level;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        className={`pool-node is-${layer.id} ${live ? "is-live" : ""} ${
                          chosen ? "is-chosen" : ""
                        } ${node.match ? "" : "is-dim"} ${pressedId === node.id ? "is-pressed" : ""} ${
                          node.creative ? "is-creative" : ""
                        }`}
                        style={{
                          left: `${node.pos.x}%`,
                          top: `${node.pos.y}%`,
                          "--i": i,
                        }}
                        onClick={() => dive(b, node.id)}
                        aria-pressed={chosen}
                      >
                        <span className="pool-node-label">
                          <span className="pool-node-text">
                            {node.creative && <i className="pool-spark" aria-hidden="true">✦ </i>}
                            {node.label}
                          </span>
                        </span>
                        {b > 0 && <small className="pool-node-depth">{node.sub}</small>}
                        <span className="pool-tip" role="tooltip">
                          <em>{chosen ? "Pressed" : `Dive to ${b === 2 ? FLOOR_DEPTH : LAYERS[b + 1].depth}m ↓`}</em>
                          {node.tip}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}

              {level === 3 && (
                <div className="pool-floor" style={{ left: `${FLOOR_SLOT.x}%`, top: `${LAYERS[2].top + (FLOOR_SLOT.y * LAYERS[2].height) / 100}%` }}>
                  <span className="pool-dome" aria-hidden="true" />
                  AI Production Blueprint
                </div>
              )}
            </div>

            {guideOpen && (
              <aside className="pool-guide">
                <div>
                  <strong>ⓘ Lake interaction guide</strong>
                  <button type="button" onClick={() => setGuideOpen(false)} aria-label="Close guide">
                    ×
                  </button>
                </div>
                <p>
                  Move over the water to reveal ideas near the cursor. Click to submerge one:
                  each click pushes it deeper, with fewer and sharper options. Answer the
                  question to narrow them down.
                </p>
              </aside>
            )}

            <aside className="pool-gauge">
              <span className="pool-gauge-bar" aria-hidden="true">
                <span style={{ height: `${(depth / FLOOR_DEPTH) * 100}%` }} />
              </span>
              <div>
                <small>Selected idea depth</small>
                <strong>{topic ? `“${topic.title}”` : "Nothing submerged yet"}</strong>
                <span className="pool-gauge-state">{level === 0 ? "· On the surface" : "· Submerged"}</span>
                <b>{depth ? `-${depth}m` : "0m"}</b>
                <small>
                  (Level {level + 1}{" "}
                  {["· Surface", "· Hooks", "· Deep dive", "· Blueprint"][level]})
                </small>
                {level > 0 && (
                  <button type="button" className="pool-up" onClick={() => goUp(level - 1)}>
                    ↑ Rise one level
                  </button>
                )}
              </div>
            </aside>
          </div>

          {blueprint && (
            <div className="pool-blueprint">
              <div className="pool-bp-main">
                <span className="pool-kicker">AI Production Blueprint · {FLOOR_DEPTH}m</span>
                <h3>{blueprint.title}</h3>
                {blueprint.idea.creative_twist && (
                  <p className="pool-bp-twist">
                    <span>✦ Creative idea</span>
                    {blueprint.idea.creative_twist}
                  </p>
                )}
                <div className="pool-bp-grid">
                  <p>
                    <span>Say</span>
                    {blueprint.idea.hook_spoken}
                  </p>
                  <p>
                    <span>On screen</span>
                    {blueprint.idea.hook_on_screen}
                  </p>
                  <p>
                    <span>Format</span>
                    {format.label} · {format.shot}
                  </p>
                </div>
                <ul>
                  {blueprint.idea.key_points.map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
                <small className="pool-bp-path">
                  {topic.title} → {angle.label} → {format.label}
                </small>
              </div>
              <div className="pool-bp-actions">
                <button type="button" className="pool-btn is-primary is-big" onClick={() => onUse(blueprint)}>
                  Use this idea →
                </button>
                <button type="button" className="pool-btn" onClick={() => goUp(0)}>
                  ↑ Back to surface
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
