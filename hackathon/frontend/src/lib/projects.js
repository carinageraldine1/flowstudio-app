// My projects: every video run made in the studio. Each run is kept locally
// (flow_projects) and, when Supabase is connected, in ad_runs; the two are
// merged by id. A run that was rendered points at its edit job (editId), whose
// status and video come from /api/edit/status.
import { supabase } from "./supabaseClient";

const KEY = "flow_projects";
const MAX = 60;

function readLocal() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeLocal(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  } catch {
    /* storage full: the Supabase copy still has it */
  }
}

// Add or update one project (matched by id).
export function recordProject(project) {
  if (!project?.id) return;
  const list = readLocal();
  const k = list.findIndex((p) => p.id === project.id);
  const next = k >= 0 ? { ...list[k], ...project } : { created_at: new Date().toISOString(), ...project };
  writeLocal([next, ...list.filter((p) => p.id !== project.id)]);
}

function fromRun(row) {
  const out = row.output_json || {};
  return {
    id: row.id,
    title: out.title || "",
    brand: row.brand_name || "",
    product: row.product_name || "",
    objective: row.objective || "",
    mode: row.mode || "",
    modeLabel: out.modeLabel || "",
    hook: out.hook || "",
    script: out.script || row.generated_script || "",
    uniqueness: row.uniqueness_pct ?? out.stats?.uniquenessPct ?? null,
    status: row.status || "",
    duration: row.duration_sec || null,
    created_at: row.created_at || row.completed_at || null,
  };
}

async function loadRuns() {
  if (!supabase) return [];
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];
    const { data, error } = await supabase
      .from("ad_runs")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(MAX);
    return error || !data ? [] : data.map(fromRun);
  } catch {
    return [];
  }
}

// Local and database projects, newest first. The local copy adds what the
// database does not keep (the idea title and the edit job).
export async function loadProjects() {
  const local = readLocal();
  const runs = await loadRuns();
  const byId = new Map(runs.map((r) => [r.id, r]));
  for (const p of local) byId.set(p.id, { ...(byId.get(p.id) || {}), ...p });
  return [...byId.values()].sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
}

// The render job of a project: { status, step, video: { url } } or null.
export async function loadVideo(editId) {
  if (!editId) return null;
  try {
    const res = await fetch(`/api/edit/status?id=${encodeURIComponent(editId)}`);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export const projectTitle = (p) =>
  p.title || [p.brand, p.product].filter(Boolean).join(" · ") || "Untitled video";

export const projectDate = (p) => {
  const d = p.created_at ? new Date(p.created_at) : null;
  return d && !Number.isNaN(d.getTime())
    ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "";
};
