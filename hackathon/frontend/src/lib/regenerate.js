// Automatic regeneration: for every dimension that is too similar, change
// that element of the video and nothing else.
import { AUDIO_STYLE } from "./uniqueness.js";

const CLICHES = [
  [/\blink in bio\b/gi, "details are in the caption"],
  [/\bgame[- ]changer\b/gi, "the part that actually moved the needle"],
  [/\byou won't believe\b/gi, "here is what surprised us"],
  [/\bwatch this\b/gi, "stay for the last line"],
  [/\bno filter\b/gi, "unedited"],
  [/\bshop now\b/gi, "see it for yourself"],
  [/\bsave this\b/gi, "keep this for later"],
  [/\bchanged everything\b/gi, "changed one thing that mattered"],
  [/\bbook a call\b/gi, "grab 15 minutes with us"],
];

const HOOK_TEMPLATES = [
  (b, p) => `Nobody explains this part of ${p}. So I will.`,
  (b, p) => `I almost didn't post this about ${p}.`,
  (b, p) => `Here's the unpopular truth about ${p}.`,
  (b) => `The detail ${b} customers notice second, but remember first.`,
];

const TWISTS = [
  "Told backwards: result first, then the steps",
  "Split screen: the usual way vs your way",
  "Shot as a text-message conversation",
  "One continuous take, no cuts",
  "Point of view of the product",
];

const EDIT_TREATMENTS = [
  { tag: "warm-grade", label: "warm colour grade" },
  { tag: "punch-in-cuts", label: "punch-in zoom cuts on key words" },
  { tag: "reverse-broll", label: "B-roll order reversed" },
  { tag: "letterbox", label: "cinematic letterbox crop" },
  { tag: "handheld", label: "handheld re-frame" },
];

const rotateBody = (lines) => {
  if (lines.length < 4) return [...lines].reverse();
  const [first, ...rest] = lines;
  const last = rest.pop();
  const body = rest;
  body.push(body.shift());
  return [first, ...body, last];
};

// Every track at three tempos and two cut speeds, except the current mix.
export function audioOptions(variant, tracks) {
  const options = [];
  tracks.forEach((t) => {
    const base = parseInt(t.bpm, 10) || 0;
    [0, -22, 22].forEach((shift) => {
      [3, -2].forEach((clips) => {
        const bpm = Math.max(70, base + shift);
        const clipCount = Math.max(3, variant.clipCount + clips);
        if (t.id === variant.musicTrack && bpm === variant.bpm && clipCount === variant.clipCount) return;
        options.push({ track: t, shift, clips, patch: { musicTrack: t.id, bpm, clipCount } });
      });
    });
  });
  return options;
}

// ctx.audioScores (from the caller's real check, lower = more original) picks
// the least familiar option, so the loop cannot bounce between two tracks that
// are both common in the category. Without scores: any track of another style.
function pickAudio(variant, ctx) {
  const options = audioOptions(variant, ctx.tracks);
  if (!options.length) return null;
  const score = (o, k) =>
    ctx.audioScores ? ctx.audioScores[k] : AUDIO_STYLE[o.track.id] === AUDIO_STYLE[variant.musicTrack] ? 1 : 0;
  let bestK = 0;
  options.forEach((o, k) => {
    if (score(o, k) < score(options[bestK], bestK)) bestK = k;
  });
  const best = options[bestK];
  const tempo = best.shift ? ` re-timed to ${best.patch.bpm} BPM` : "";
  const cuts = best.clips > 0 ? "faster cuts" : "slower, longer cuts";
  return { patch: best.patch, text: `Music: ${best.track.title}${tempo}, with ${cuts}` };
}

export function regenerateElements(variant, flagged, ctx) {
  const next = { ...variant, visualTags: [...variant.visualTags], conceptWords: [...variant.conceptWords] };
  const changes = [];
  const round = variant.round || 0;

  if (flagged.includes("text")) {
    const hook = HOOK_TEMPLATES[round % HOOK_TEMPLATES.length](ctx.brand, ctx.product);
    let script = variant.script;
    CLICHES.forEach(([re, rep]) => {
      script = script.replace(re, rep);
    });
    next.hook = hook;
    next.script = script;
    changes.push({ dim: "text", text: `New hook: “${hook}” and common ad phrases replaced` });
  }

  if (flagged.includes("structural")) {
    const lines = variant.script.split("\n").filter(Boolean);
    next.script = rotateBody(lines).join("\n");
    next.structureNote = "Beats re-ordered: proof moves before the explanation";
    changes.push({ dim: "structural", text: "Scene order changed: the proof beat now comes before the explanation" });
  }

  if (flagged.includes("audio")) {
    const pick = pickAudio(variant, ctx);
    if (pick) {
      Object.assign(next, pick.patch);
      changes.push({ dim: "audio", text: pick.text });
    }
  }

  if (flagged.includes("conceptual")) {
    const twist = TWISTS[round % TWISTS.length];
    next.twist = twist;
    next.conceptWords.push(...twist.toLowerCase().split(/\W+/));
    changes.push({ dim: "conceptual", text: `New creative angle: ${twist}` });
  }

  if (flagged.includes("visual")) {
    const treatment = EDIT_TREATMENTS[round % EDIT_TREATMENTS.length];
    next.visualTags = [...next.visualTags.filter((t) => t !== "talking-head" || round > 0), treatment.tag];
    changes.push({
      dim: "visual",
      text: variant.hasFootage
        ? `Re-edit: ${treatment.label} (frames still come from your footage, so a new take helps most)`
        : `New look: ${treatment.label}`,
    });
  }

  next.round = round + 1;
  return { variant: next, changes };
}
