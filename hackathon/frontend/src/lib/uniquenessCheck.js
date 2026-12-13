// Runs the internal + external comparison. Used by the dev-server API and,
// when that API is not available (static hosting), directly in the browser
// against this device's history.
import { AD_CATALOG } from "../data/adCatalog.js";
import { auditAgainst, buildFingerprint, scoreAudit } from "./uniqueness.js";

export function adFingerprint(ad) {
  return buildFingerprint({
    script: ad.script,
    hook: ad.hook,
    structure: ad.structure,
    audioStyle: ad.music.style,
    bpm: ad.music.bpm,
    duration: 20,
    clipCount: ad.structure.length,
    conceptWords: ad.tags,
    visualTags: ad.visual,
    industry: ad.industry,
    category: ad.category,
  });
}

let catalogPrints = null;
function catalogFingerprints() {
  if (!catalogPrints) catalogPrints = AD_CATALOG.map((ad) => ({ ad, fingerprint: adFingerprint(ad) }));
  return catalogPrints;
}

// Same industry + same category first; the whole catalog when nothing matches.
// extraAds: patterns the AI market scan found for this industry (same shape
// as AD_CATALOG entries), compared like the catalog.
function externalLibrary(industry, category, extraAds = []) {
  const all = [...catalogFingerprints(), ...extraAds.map((ad) => ({ ad, fingerprint: adFingerprint(ad) }))];
  let picked = all.filter((c) => c.ad.industry === industry);
  if (picked.length < 3) picked = all.filter((c) => c.ad.industry === industry || (category && c.ad.category === category));
  if (picked.length < 3) picked = all;
  return picked.map((c) => ({
    ref: { id: c.ad.id, label: c.ad.pattern, industry: c.ad.industry, category: c.ad.category, hook: c.ad.hook, ...(c.ad.source ? { source: c.ad.source } : {}) },
    fingerprint: c.fingerprint,
  }));
}

// Category-smart positioning: how crowded each pattern of this industry is
// relative to the new video.
function positioning(external, industry, extraAds = []) {
  const inIndustry = [...AD_CATALOG, ...extraAds].filter((a) => a.industry === industry);
  const closest = external.closest.filter((c) => c.ref.industry === industry || !inIndustry.length);
  return {
    industry: industry || "All industries",
    patternsInCategory: inIndustry.length || AD_CATALOG.length,
    cliches: closest.map((c) => ({ pattern: c.ref.label, hook: c.ref.hook, overlap: c.overlap, category: c.ref.category, source: c.ref.source || "catalog" })),
  };
}

export function runUniquenessCheck(fingerprint, history = [], { excludeId, extraAds = [] } = {}) {
  const internalLib = history
    .filter((h) => h.id !== excludeId && h.fingerprint)
    .map((h) => ({
      ref: {
        id: h.id,
        label: `Run ${String(h.id).slice(-5)} · ${h.industry || "General"}`,
        when: h.createdAt,
      },
      fingerprint: h.fingerprint,
    }));
  const internal = auditAgainst(fingerprint, internalLib);
  const external = auditAgainst(fingerprint, externalLibrary(fingerprint.industry, fingerprint.category, extraAds));
  return {
    internal,
    external,
    positioning: positioning(external, fingerprint.industry, extraAds),
    score: scoreAudit(internal, external),
  };
}
