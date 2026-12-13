// Local answer checks, shared by the browser and the AI server. They run
// first (no network), and are all that runs when no AI key is set.

// Explicit, sexual, hateful or abusive words (English and Romanian), matched
// as whole words so "assessment" or "Scunthorpe" never trip them.
const BLOCKED = [
  "fuck", "fucking", "fucker", "motherfucker", "shit", "bullshit", "bitch", "bastard", "asshole",
  "dick", "cock", "pussy", "cunt", "whore", "slut", "porn", "porno", "nude", "nudes", "blowjob",
  "rape", "nazi", "nigger", "nigga", "faggot", "retard",
  "pula", "pizda", "muie", "futu", "fut", "futut", "futui", "cacat", "curva", "curve", "tarfa",
  "bulangiu", "poponar", "handicapatule", "dracu", "sugi", "sugeti", "labagiu", "coaie",
];
const BLOCKED_RE = new RegExp(`(^|[^\\p{L}])(${BLOCKED.join("|")})(?=$|[^\\p{L}])`, "iu");

const FILLER_RE = /^(asdf\w*|qwer\w*|test\w*|n\/?a|none|idk|nothing|nimic|nu stiu|habar n-am|blabla\w*|lorem ipsum.*|-+|\.+|\?+|x+)$/i;

export const SAFE = { ok: true, reason: "", category: "ok" };

// listsBannedWords: the "never say" answer may name the very words to avoid.
export function localModeration(text, { required = false, listsBannedWords = false } = {}) {
  const t = String(text || "").trim();
  if (!t) return SAFE;
  if (!listsBannedWords && BLOCKED_RE.test(t.normalize("NFD").replace(/[̀-ͯ]/g, ""))) {
    return { ok: false, category: "inappropriate", reason: "Please keep it professional: this will be used in your brand's videos." };
  }
  if (/(.)\1{5,}/.test(t)) {
    return { ok: false, category: "gibberish", reason: "That looks like repeated characters. Please write a real answer." };
  }
  const words = t.split(/\s+/).filter(Boolean);
  const mashed = words.filter((w) => w.length >= 6 && /^[a-z]+$/i.test(w) && !/[aeiouy]/i.test(w));
  if (mashed.length > 0 && mashed.length >= words.length / 2) {
    return { ok: false, category: "gibberish", reason: "We couldn't understand that. Please write it in plain words." };
  }
  if (FILLER_RE.test(t)) {
    return required
      ? { ok: false, category: "empty", reason: "This one matters for your ideas. Please give a real answer." }
      : { ok: false, category: "empty", reason: "That isn't a real answer. Write one, or leave it empty to skip." };
  }
  return SAFE;
}
