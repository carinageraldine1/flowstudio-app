// Uniqueness scoring — shared by the browser and the dev-server API.
//
// A "fingerprint" describes a video along five dimensions without keeping
// readable text: words are stored as short hashes, frames as perceptual
// hashes. Two fingerprints are compared dimension by dimension and every
// dimension gets an overlap 0–100 (100 = identical).

export const DIMENSIONS = [
  { id: "visual", label: "Visual Similarity", question: "How closely do the frames match prior outputs?" },
  { id: "structural", label: "Structural Similarity", question: "Do they follow the same scene sequence?" },
  { id: "text", label: "Text Similarity", question: "Do they repeat the same phrases and hooks?" },
  { id: "audio", label: "Audio Similarity", question: "Is the music and pacing rhythm too familiar?" },
  { id: "conceptual", label: "Conceptual Similarity", question: "Does it push the exact same core idea?" },
];

// A dimension at or above this overlap triggers regeneration of that element.
export const DIMENSION_LIMIT = 65;
// The video passes when its uniqueness score is at least this.
export const PASS_SCORE = 55;

const STOP = new Set(
  "a an the and or but if of to in on at for with from by is are was were be been it this that these those you your we our i my me they them he she his her its as so not no do does did have has had will would can could just very really more most than then there here what when where who why how all any each into out up about over also only".split(
    " "
  )
);

export const AUDIO_STYLE = {
  pulse_drive: "electronic",
  clean_minimal: "minimal-synth",
  bold_percussion: "percussion",
};

const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

// FNV-1a → 8 hex chars. Used so fingerprints never carry readable text.
export function hashWord(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

export function words(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9' ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function shingles(text, n = 2) {
  const w = words(text).filter((x) => !STOP.has(x));
  const out = new Set();
  for (let i = 0; i + n <= w.length; i += 1) out.add(hashWord(w.slice(i, i + n).join(" ")));
  if (w.length && w.length < n) out.add(hashWord(w.join(" ")));
  return [...out].slice(0, 500);
}

function keywords(text, max = 10) {
  const freq = {};
  words(text)
    .filter((w) => w.length > 3 && !STOP.has(w))
    .forEach((w) => {
      freq[w] = (freq[w] || 0) + 1;
    });
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([w]) => w);
}

// Scene sequence: one letter per line/beat.
// Q question · S story · N number/proof · X contrast · C call to action · B body
export function sectionSequence(script) {
  return String(script || "")
    .split(/\n+|(?<=[.!?])\s+(?=[A-Z])/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 16)
    .map((line) => {
      if (/\b(book|call|link|dm|follow|buy|try|order|sign up|visit|download|comment|save this)\b/i.test(line)) return "C";
      if (/\?\s*$/.test(line)) return "Q";
      if (/\b(when i|i was|we were|last (week|month|year)|one day|so there|years ago)\b/i.test(line)) return "S";
      if (/\d/.test(line)) return "N";
      if (/\b(but|instead|wrong|vs\.?|versus|not the|stop)\b/i.test(line)) return "X";
      return "B";
    })
    .join("");
}

export function buildFingerprint({
  script = "",
  hook = "",
  structure,
  musicTrack,
  audioStyle,
  bpm = 0,
  duration = 25,
  clipCount = 5,
  conceptWords = [],
  visualTags = [],
  visualHashes = [],
  industry = "",
  category = "",
  label = "",
}) {
  const text = `${hook}\n${script}`;
  return {
    v: 1,
    label,
    industry,
    category,
    text: shingles(text),
    hook: shingles(hook),
    structure: structure || sectionSequence(text),
    audio: {
      track: musicTrack || null,
      style: audioStyle || AUDIO_STYLE[musicTrack] || "",
      bpm: Number(bpm) || 0,
      pace: Math.round((clipCount / Math.max(5, duration)) * 100) / 100,
    },
    concept: [...new Set([...conceptWords.flatMap((c) => words(c)), ...keywords(text)])]
      .filter((w) => w.length > 2 && !STOP.has(w))
      .map(hashWord)
      .slice(0, 60),
    visual: { tags: [...new Set(visualTags)], hashes: visualHashes.slice(0, 12) },
  };
}

function jaccard(a, b) {
  const A = new Set(a);
  const B = new Set(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  A.forEach((x) => {
    if (B.has(x)) inter += 1;
  });
  return inter / (A.size + B.size - inter);
}

function containment(a, b) {
  const A = new Set(a);
  if (!A.size) return 0;
  const B = new Set(b);
  let inter = 0;
  A.forEach((x) => {
    if (B.has(x)) inter += 1;
  });
  return inter / A.size;
}

function levenshtein(s, t) {
  if (!s.length) return t.length;
  if (!t.length) return s.length;
  let prev = Array.from({ length: t.length + 1 }, (_, i) => i);
  for (let i = 1; i <= s.length; i += 1) {
    const cur = [i];
    for (let j = 1; j <= t.length; j += 1) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[t.length];
}

function hamming(h1, h2) {
  let d = 0;
  for (let i = 0; i < Math.min(h1.length, h2.length); i += 1) {
    let x = parseInt(h1[i], 16) ^ parseInt(h2[i], 16);
    while (x) {
      d += x & 1;
      x >>= 1;
    }
  }
  return d;
}

function frameSimilarity(a, b) {
  if (!a.length || !b.length) return null;
  const sims = a.map((ha) => Math.max(...b.map((hb) => 1 - hamming(ha, hb) / (ha.length * 4))));
  const avg = sims.reduce((s, x) => s + x, 0) / sims.length;
  // Unrelated footage still lands around 0.5; only the part above that counts.
  return clamp(((avg - 0.55) / 0.4) * 100);
}

export function compareFingerprints(a, b) {
  const tagSim = jaccard(a.visual.tags, b.visual.tags) * 100;
  const frames = frameSimilarity(a.visual.hashes, b.visual.hashes);
  const visual = frames === null ? tagSim : 0.75 * frames + 0.25 * tagSim;

  const seqA = a.structure || "";
  const seqB = b.structure || "";
  const structural = seqA && seqB ? (1 - levenshtein(seqA, seqB) / Math.max(seqA.length, seqB.length)) * 100 : 0;

  const text = Math.max(
    Math.min(1, jaccard(a.text, b.text) * 2.2),
    containment(a.hook, b.text) * 0.9
  ) * 100;

  // The exact same track is a strong match; only the same genre is a weak one
  // (every category's ads share a handful of genres). Tempo and cut pace then
  // decide whether it actually sounds alike.
  const sameTrack = Boolean(a.audio.track && a.audio.track === b.audio.track);
  const sameStyle = Boolean(a.audio.style && a.audio.style === b.audio.style);
  const sound = sameTrack ? 0.5 : sameStyle ? 0.3 : 0;
  const bpmSim = a.audio.bpm && b.audio.bpm ? Math.max(0, 1 - Math.abs(a.audio.bpm - b.audio.bpm) / 25) : 0.4;
  const paceSim = Math.max(0, 1 - Math.abs(a.audio.pace - b.audio.pace) / 0.3);
  const audio = (sound + 0.3 * bpmSim + 0.2 * paceSim) * 100;

  const sameMarket = (a.industry && a.industry === b.industry ? 0.12 : 0) + (a.category && a.category === b.category ? 0.08 : 0);
  const conceptual = Math.min(1, jaccard(a.concept, b.concept) * 1.8 + sameMarket) * 100;

  return {
    visual: Math.round(clamp(visual)),
    structural: Math.round(clamp(structural)),
    text: Math.round(clamp(text)),
    audio: Math.round(clamp(audio)),
    conceptual: Math.round(clamp(conceptual)),
  };
}

// Compare one fingerprint against a library. For every dimension keep the
// closest match, because one near-copy is enough to be a problem.
export function auditAgainst(fp, library) {
  const dims = Object.fromEntries(DIMENSIONS.map((d) => [d.id, { overlap: 0, match: null }]));
  const ranked = [];
  library.forEach((entry) => {
    const o = compareFingerprints(fp, entry.fingerprint);
    const avg = DIMENSIONS.reduce((s, d) => s + o[d.id], 0) / DIMENSIONS.length;
    ranked.push({ ref: entry.ref, overlap: Math.round(avg), dims: o });
    DIMENSIONS.forEach((d) => {
      if (o[d.id] > dims[d.id].overlap) dims[d.id] = { overlap: o[d.id], match: entry.ref };
    });
  });
  ranked.sort((x, y) => y.overlap - x.overlap);
  return { dims, compared: library.length, closest: ranked.slice(0, 3) };
}

export function scoreAudit(internal, external) {
  const dims = {};
  DIMENSIONS.forEach((d) => {
    const i = internal?.dims[d.id]?.overlap ?? 0;
    const e = external?.dims[d.id]?.overlap ?? 0;
    dims[d.id] = { overlap: Math.max(i, e), source: e > i ? "external" : "internal" };
  });
  const values = DIMENSIONS.map((d) => dims[d.id].overlap);
  const avg = Math.round(values.reduce((s, x) => s + x, 0) / values.length);
  const max = Math.max(...values);
  const score = Math.round(clamp(100 - (0.65 * avg + 0.35 * max)));
  const flagged = DIMENSIONS.filter((d) => dims[d.id].overlap >= DIMENSION_LIMIT).map((d) => d.id);
  return { dims, avgOverlap: avg, score, flagged, pass: score >= PASS_SCORE && flagged.length === 0 };
}
