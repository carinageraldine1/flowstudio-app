import { runUniquenessCheck } from "./uniquenessCheck.js";

const LOCAL_KEY = "flow_uniqueness_history";

function localHistory() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
  } catch {
    return [];
  }
}

// Platform check through the API; this device's history when it is offline.
// ai: also judge by meaning (needs brief = { hook, script, twist } and an AI
// key on the server); off for the many quick checks of the regeneration loop.
export async function checkUniqueness(fingerprint, { excludeId, ai = false, brief = null } = {}) {
  try {
    const res = await fetch("/api/uniqueness", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "check", fingerprint, excludeId, ai, brief }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    return { ...runUniquenessCheck(fingerprint, localHistory(), { excludeId }), source: "device" };
  }
}

export async function saveFingerprint(id, fingerprint, mode, brief = null) {
  const list = localHistory().filter((e) => e.id !== id);
  list.push({ id, createdAt: new Date().toISOString(), industry: fingerprint.industry, fingerprint });
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(-200)));
  } catch {
    /* storage full: the platform copy is enough */
  }
  try {
    await fetch("/api/uniqueness", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save", id, fingerprint, mode, brief }),
    });
  } catch {
    /* offline: kept on this device */
  }
}
