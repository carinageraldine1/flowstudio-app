// FlowStudio discovery quiz: 15 questions in 5 steps (plan/quiz-discovery.md).
// Only 3 are required (2, 7, 15): the minimum for safe ideas.
import { localModeration } from "../lib/moderation.js";

export const CODE_LINES = [
  "import { discovery, profile } from '@flow/core';",
  "const answers = await discovery.run({ questions: 15, steps: 5 });",
  "QUESTION_BANK: client questions, hesitations, myths, mistakes [OK]",
  "RULES: never_say applied before ideas are generated [READY]",
  "status: 200 OK | profile_saved | ideas_ready: true",
];

export const STEPS = [
  "Your company",
  "Your client",
  "What people ask you",
  "Your stories and proof",
  "How you want to sound",
];

export const CTA_OPTIONS = [
  "Message me",
  "Book a call",
  "Visit my website",
  "Follow me",
];

export const TONE_OPTIONS = ["Calm & expert", "Direct & bold", "Friendly & warm"];

const RAW_QUESTIONS = [
  {
    key: "q1_website",
    step: 0,
    label: "What's your website?",
    example: "We read your services, cases and FAQ for you.",
    placeholder: "yourcompany.com",
    type: "url",
    maxLength: 200,
  },
  {
    key: "q2_whatYouDo",
    step: 0,
    required: true,
    label: "What does your company do, in one sentence?",
    example: "“We help IT companies hire their first sales team.”",
    placeholder: "We help...",
    type: "text",
    minLength: 10,
    maxLength: 200,
  },
  {
    key: "q3_difference",
    step: 0,
    label: "What do you do differently from others in your field?",
    example: "“We only take 5 clients at a time.”",
    placeholder: "Unlike others, we...",
    type: "text",
    maxLength: 200,
  },
  {
    key: "q4_result",
    step: 0,
    label: "What result do your clients get after working with you?",
    example: "Only what you can prove.",
    placeholder: "After working with us, clients...",
    type: "textarea",
    maxLength: 280,
  },
  {
    key: "q5_idealClient",
    step: 1,
    label: "Who is your ideal client?",
    example: "“Founders of IT companies with 10–50 people.”",
    placeholder: "My ideal client is...",
    type: "text",
    maxLength: 200,
  },
  {
    key: "q6_clientPain",
    step: 1,
    label: "What bothers them most before they find you?",
    example: "“They lose deals because nobody follows up.”",
    placeholder: "Before they find us, they...",
    type: "textarea",
    maxLength: 280,
  },
  {
    key: "q7_topQuestion",
    step: 2,
    required: true,
    label: "What question do clients ask you most often?",
    example: "“How long until we see results?”",
    placeholder: "Clients always ask...",
    type: "text",
    minLength: 8,
    maxLength: 200,
  },
  {
    key: "q8_hesitation",
    step: 2,
    label: "What makes people hesitate before working with you?",
    example: "“They think it's too expensive for a small company.”",
    placeholder: "People hesitate because...",
    type: "textarea",
    maxLength: 280,
  },
  {
    key: "q9_myth",
    step: 2,
    label: "What do people in your field believe that's wrong?",
    example: "“That you need a big team to sell B2B.”",
    placeholder: "Everyone thinks...",
    type: "textarea",
    maxLength: 280,
  },
  {
    key: "q10_mistake",
    step: 2,
    label: "What mistake do you see clients make over and over?",
    example: "“They hire a salesperson before they have a process.”",
    placeholder: "The mistake I keep seeing is...",
    type: "textarea",
    maxLength: 280,
  },
  {
    key: "q11_story",
    step: 3,
    label: "Tell us a short story about a client you helped (no names).",
    example:
      "“A 12-person company that hadn't signed anything in 6 months...”",
    placeholder: "A client came to us when...",
    type: "textarea",
    rows: 5,
    maxLength: 800,
  },
  {
    key: "q12_materials",
    step: 3,
    label: "Upload or paste anything that helps us know you",
    example:
      "Presentation, offer, FAQ, testimonials, LinkedIn posts. Paste text or add .txt / .md / .csv files.",
    placeholder: "Paste your FAQ, offer or a few LinkedIn posts...",
    type: "materials",
    rows: 6,
    maxLength: 6000,
  },
  {
    key: "q13_cta",
    step: 4,
    label: "What should viewers do after watching?",
    example: "This becomes the call to action at the end of every video.",
    type: "choice",
    options: CTA_OPTIONS,
  },
  {
    key: "q14_tone",
    step: 4,
    label: "How should your videos sound?",
    example: "You can change it later for any single video.",
    type: "choice",
    options: TONE_OPTIONS,
  },
  {
    key: "q15_neverSay",
    step: 4,
    required: true,
    label: "What should we never say in your videos?",
    example:
      "Client names, prices, results you can't prove, NDA topics. We check every idea and script against this.",
    placeholder: "Client names, prices...",
    type: "textarea",
    minLength: 3,
    maxLength: 400,
    suggestions: [
      "Client names",
      "Prices",
      "Results we can't prove",
      "NDA topics",
      "Competitor names",
    ],
    multi: true,
  },
];

export const QUESTIONS = RAW_QUESTIONS.map((q, i) => ({
  ...q,
  number: String(i + 1).padStart(2, "0"),
}));

export const INITIAL_ANSWERS = Object.fromEntries(
  QUESTIONS.map((q) => [q.key, ""])
);

export function pickKnownAnswers(obj) {
  const out = { ...INITIAL_ANSWERS };
  if (!obj || typeof obj !== "object") return out;
  for (const key of Object.keys(INITIAL_ANSWERS)) {
    if (typeof obj[key] === "string") out[key] = obj[key];
  }
  return out;
}

function looksLikeUrl(str) {
  const s = str.trim();
  return /^https?:\/\//i.test(s) || /^www\./i.test(s) || /^\S+\.\S{2,}$/.test(s);
}

export function capitalizeFirstLetter(raw) {
  const str = String(raw || "");
  if (!str || looksLikeUrl(str)) return str;
  return str.replace(
    /^([\s"'“‘([]*)([a-zA-ZÀ-ɏ])/,
    (_, prefix, firstChar) => `${prefix}${firstChar.toUpperCase()}`
  );
}

export function normalizeUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
}

export function getLocalFormatError(question, rawValue) {
  const value = String(rawValue || "");
  const trimmed = value.trim();

  if (!trimmed) {
    if (!question.required) return "";
    return question.type === "choice"
      ? "Please pick one option."
      : "This question is required. A short answer is enough.";
  }

  if (question.type === "choice") {
    return question.options.includes(trimmed) ? "" : "Please pick one option.";
  }

  if (question.type === "url") {
    try {
      const url = new URL(normalizeUrl(trimmed));
      if (!url.hostname.includes(".")) throw new Error("no tld");
      return "";
    } catch {
      return "That doesn't look like a website address (e.g. yourcompany.com).";
    }
  }

  const maxLen = question.maxLength || 280;
  const minLen = question.minLength || 2;
  if (value.length > maxLen) return `Maximum limit is ${maxLen} characters.`;
  if (trimmed.length < minLen) return `Please write at least ${minLen} characters.`;

  const alphaNumCount = (trimmed.match(/[a-zA-Z0-9À-ɏ]/g) || []).length;
  if (alphaNumCount < 2) {
    return "Please enter meaningful text rather than only symbols or numbers.";
  }
  return "";
}

// Local answer check (no backend needed): explicit language, keyboard mashing
// and filler. The AI check (lib/ai.js validateAnswers) runs after it.
export function checkAnswer(question, answer) {
  const text = String(answer || "").trim();
  if (!text || question.type === "choice" || question.type === "url") {
    return { ok: true, reason: "" };
  }
  return localModeration(text, {
    required: Boolean(question.required),
    listsBannedWords: question.key === "q15_neverSay",
  });
}

function splitList(text) {
  return String(text || "")
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\..*$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

// Builds the client profile in the shape of generator/references/profile.schema.json.
// niche.label / slug / queries are left empty: the ideas backend fills them.
// The quiz has no "business name" question: take it from the one-line
// description ("FitFlow — 8-week coaching…", "Acme helps…") or the website.
export function guessBusinessName(answers) {
  const a = pickKnownAnswers(answers || {});
  const line = a.q2_whatYouDo.trim();
  const m = line.match(/^([A-Z0-9][\w&.'’-]*(?:\s+[A-Z0-9][\w&.'’-]*){0,2})\s*(?:—|–|-|:|,|\bis\b|\bhelps\b|\bmakes\b|\bbuilds\b)/);
  if (m && !/^(I|We|My|Our|The|A|An)$/i.test(m[1])) return m[1].trim();
  const site = a.q1_website.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "");
  const label = site.split(/[./]/)[0];
  if (label) return label.charAt(0).toUpperCase() + label.slice(1);
  return "";
}

export function buildProfile(answers) {
  const a = pickKnownAnswers(answers);
  const t = (k) => a[k].trim();
  const website = t("q1_website") ? normalizeUrl(t("q1_website")) : null;
  const slugSource = website || t("q2_whatYouDo").split(/\s+/).slice(0, 4).join(" ");

  const questionBank = [];
  if (t("q7_topQuestion")) {
    questionBank.push({ text: t("q7_topQuestion"), kind: "question", source: "quiz Q7", used: 0 });
  }
  if (t("q8_hesitation")) {
    questionBank.push({ text: t("q8_hesitation"), kind: "objection", source: "quiz Q8", used: 0 });
  }

  return {
    slug: slugify(slugSource) || `client-${Date.now()}`,
    language: "en",
    website,
    business: {
      name: guessBusinessName(answers),
      one_liner: t("q2_whatYouDo"),
      difference: t("q3_difference"),
      services: [],
    },
    client: { ideal: t("q5_idealClient"), pain: t("q6_clientPain") },
    question_bank: questionBank,
    myths: t("q9_myth") ? [t("q9_myth")] : [],
    mistakes: t("q10_mistake") ? [t("q10_mistake")] : [],
    stories: t("q11_story") ? [t("q11_story")] : [],
    provable_claims: t("q4_result") ? [t("q4_result")] : [],
    voice: { tone: t("q14_tone") || "Calm & expert", phrases: [] },
    cta: t("q13_cta") || "Book a call",
    never_say: splitList(t("q15_neverSay")),
    niche: { label: "", slug: "", queries: [] },
    preferences: { liked_angles: [], skipped_angles: [], style_notes: [] },
    materials: t("q12_materials"),
  };
}

// Old 16-question keys still read by ProfileSummary / Upload and the
// brand_profiles columns. Filled from the new answers so those pages keep working.
export function legacyBrief(answers) {
  const a = pickKnownAnswers(answers);
  const t = (k) => a[k].trim();
  return {
    q1_businessName: guessBusinessName(answers),
    q2_industry: "",
    q3_productOrService: t("q2_whatYouDo"),
    q4_differentiator: t("q3_difference"),
    q5_targetAudience: t("q5_idealClient"),
    q6_ageGroup: "",
    q7_interestsNeedsMotivations: t("q6_clientPain"),
    q8_mainGoal: "Attracting new customers",
    q9_desiredAction: t("q13_cta"),
    q10_brandPersonality: t("q14_tone"),
    q11_visualStyle: "",
    q12_emotions: "",
    q13_platform: "Instagram Reels",
    q14_videoType: "",
    q15_assets: t("q12_materials").slice(0, 280),
    q16_avoid: t("q15_neverSay"),
  };
}

export function legacyColumns(answers) {
  const l = legacyBrief(answers);
  return {
    business_name: l.q1_businessName,
    industry: l.q2_industry,
    product_or_service: l.q3_productOrService,
    differentiator: l.q4_differentiator,
    target_audience: l.q5_targetAudience,
    age_group: l.q6_ageGroup,
    interests_needs_motivations: l.q7_interestsNeedsMotivations,
    main_goal: l.q8_mainGoal,
    desired_action: l.q9_desiredAction,
    brand_personality: l.q10_brandPersonality,
    visual_style: l.q11_visualStyle,
    emotions: l.q12_emotions,
    platform: l.q13_platform,
    video_type: l.q14_videoType,
    assets: l.q15_assets,
    avoid: l.q16_avoid,
  };
}

// Most likely studio "Domain" from what the founder said they do (quiz Q2/Q3).
// Order matters: what they do beats who their clients are ("we help IT companies
// hire sales people" is professional services, not technology).
const DOMAIN_KEYWORDS = [
  ["Professional Services", /\b(consult\w*|advis\w*|agency|legal|law(yer)?|account(ant|ing)|recruit\w*|hiring|hire|sales|marketing|coach\w*|hr|strategy)\b/i],
  ["Technology & Software", /\b(software|saas|app|apps|platform|developer\w*|tech|it)\b/i],
  ["Finance & Fintech", /\b(financ\w*|tax|invest\w*|bank\w*|insurance|fintech)\b/i],
  ["Health & Wellness", /\b(health|clinic|therap\w*|nutrition\w*|dental|dentist|medical|wellness)\b/i],
  ["Fitness & Sports", /\b(fitness|gym|sport\w*|personal train\w*)\b/i],
  ["Education & E-learning", /\b(course\w*|school|teach\w*|education|learning|tutor\w*)\b/i],
  ["Real Estate", /\b(real estate|propert\w*|mortgage|realtor)\b/i],
  ["Food & Beverage", /\b(restaurant|food|caf[eé]|catering|bakery)\b/i],
  ["Beauty & Cosmetics", /\b(beauty|salon|skin\w*|cosmetic\w*|hair)\b/i],
  ["Architecture & Construction", /\b(construction|architect\w*|renovat\w*|build\w*)\b/i],
  ["Home & Interior Design", /\b(interior|furniture|home design)\b/i],
  ["Events & Experiences", /\b(event\w*|wedding\w*)\b/i],
  ["Retail & E-commerce", /\b(shop|store|e-?commerce|retail)\b/i],
];

export function inferDomain(profile) {
  const what = `${profile?.business?.one_liner || ""} ${profile?.business?.difference || ""}`;
  const who = profile?.client?.ideal || "";
  for (const text of [what, who]) {
    const hit = DOMAIN_KEYWORDS.find(([, re]) => re.test(text));
    if (hit) return hit[0];
  }
  return "Professional Services";
}

export function getStoredProfile() {
  try {
    const raw = localStorage.getItem("flow_profile");
    if (raw) return JSON.parse(raw);
    const answers = localStorage.getItem("flow_discovery_answers");
    return answers ? buildProfile(JSON.parse(answers)) : null;
  } catch {
    return null;
  }
}

// Studio defaults derived from the quiz answers (all editable in the studio).
export function studioDefaults(profile) {
  let brand = "";
  if (profile?.website) {
    try {
      const host = new URL(profile.website).hostname.replace(/^www\./, "");
      const name = host.split(".")[0].replace(/[-_]+/g, " ");
      brand = name.replace(/\b\w/g, (c) => c.toUpperCase());
    } catch {
      brand = "";
    }
  }
  const product =
    profile?.business?.services?.[0] || profile?.business?.one_liner || "";
  const objectiveByCta = {
    "Message me": "Get leads",
    "Follow me": "Grow followers",
    "Visit my website": "Get leads",
    "Book a call": "Get clients",
  };
  return {
    brand,
    product: product.slice(0, 120),
    objective: objectiveByCta[profile?.cta] || "Get clients",
  };
}
