// FlowStudio — weekly YouTube Shorts outlier research for one niche.
// Run from the project folder (the one that holds data/ and .env):
// Usage:  node .claude/skills/idei/tools/youtube-outliers.mjs data/profiles/<slug>.json
//    or:  node .claude/skills/idei/tools/youtube-outliers.mjs --niche "b2b sales consulting" "how to price consulting" "b2b sales tips"
// Needs:  YOUTUBE_API_KEY in the environment (YouTube Data API v3, free key from Google Cloud Console).
// Output: data/research/<niche-slug>/<YYYY-Www>.json  (reused for every client in the niche that week)
// Outlier math adapted from melvynx/video-agent-skills `outliers` (MIT) — see LICENSES.md in the package root.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

try { process.loadEnvFile(".env"); } catch {}
const KEY = process.env.YOUTUBE_API_KEY;
if (!KEY) { console.error("Missing YOUTUBE_API_KEY."); process.exit(1); }

const API = "https://www.googleapis.com/youtube/v3";
const DAY = 86400000;
const MAX_SHORT_SECONDS = 180;
const MIN_VIEWS = 1000;
const MIN_SAMPLE = 10;
const AD_RE = /#ad\b|#sponsored|#partner|paid partnership|#reclama/i;
let quota = 0;

// ---------- input ----------
const args = process.argv.slice(2);
let label, queries, nicheSlug;
if (args[0] === "--niche") {
  label = args[1]; queries = args.slice(2);
} else if (args[0]) {
  const p = JSON.parse(readFileSync(args[0], "utf8"));
  label = p.niche.label; queries = p.niche.queries; nicheSlug = p.niche.slug;
} else {
  console.error("Give a profile JSON or --niche <label> <query...>"); process.exit(1);
}
if (!queries?.length) { console.error("No search queries."); process.exit(1); }
const slug = nicheSlug || label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---------- helpers ----------
async function yt(path, params, cost) {
  const url = new URL(`${API}/${path}`);
  for (const [k, v] of Object.entries({ ...params, key: KEY })) url.searchParams.set(k, v);
  const r = await fetch(url);
  quota += cost;
  if (!r.ok) throw new Error(`${path} ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
}
const chunks = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
function seconds(iso) { // PT1M5S -> 65
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || "") || [];
  return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0);
}
function median(nums) { // upper middle for even counts, as in the source method
  const s = [...nums].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}
function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / DAY + 1) / 7);
  return `${y}-W${String(w).padStart(2, "0")}`;
}
async function videoDetails(ids) {
  const out = [];
  for (const c of chunks(ids, 50)) {
    const r = await yt("videos", { part: "snippet,statistics,contentDetails", id: c.join(","), maxResults: 50 }, 1);
    out.push(...r.items);
  }
  return out;
}

// ---------- 1. find candidates ----------
const candCache = new Map();
async function findCandidates(days) { // cached: the 30-day/2x retry reuses the 30-day search (saves 500 quota)
  if (!candCache.has(days)) candCache.set(days, searchCandidates(days));
  return candCache.get(days);
}
async function searchCandidates(days) {
  const after = new Date(Date.now() - days * DAY).toISOString();
  const ids = new Set();
  for (const q of queries) {
    const r = await yt("search", { part: "id", type: "video", q, publishedAfter: after, videoDuration: "short", order: "viewCount", maxResults: 25 }, 100);
    r.items.forEach(i => ids.add(i.id.videoId));
  }
  const vids = await videoDetails([...ids]);
  return vids.filter(v => {
    const text = `${v.snippet.title} ${v.snippet.description}`;
    return seconds(v.contentDetails.duration) <= MAX_SHORT_SECONDS
      && +(v.statistics.viewCount || 0) >= MIN_VIEWS
      && !AD_RE.test(text);
  });
}

// ---------- 2. channel medians ----------
const medianCache = new Map();
async function channelMedian(channelId) {
  if (medianCache.has(channelId)) return medianCache.get(channelId);
  const ch = await yt("channels", { part: "contentDetails", id: channelId }, 1);
  const uploads = ch.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  let result = null;
  if (uploads) {
    const pl = await yt("playlistItems", { part: "contentDetails", playlistId: uploads, maxResults: 50 }, 1);
    const ids = pl.items.map(i => i.contentDetails.videoId);
    const vids = await videoDetails(ids);
    const now = Date.now();
    const window = vids.filter(v => {
      const age = (now - Date.parse(v.snippet.publishedAt)) / DAY;
      return age >= 7 && age <= 180 && seconds(v.contentDetails.duration) <= MAX_SHORT_SECONDS;
    }).map(v => +(v.statistics.viewCount || 0));
    result = window.length >= MIN_SAMPLE ? { median: median(window), sample: window.length } : { median: null, sample: window.length };
  }
  medianCache.set(channelId, result);
  return result;
}

// ---------- 3. top comments = real audience questions (raw; the LLM extracts questions) ----------
async function topComments(videoId) {
  try {
    const r = await yt("commentThreads", { part: "snippet", videoId, order: "relevance", maxResults: 20, textFormat: "plainText" }, 1);
    return r.items.map(i => i.snippet.topLevelComment.snippet.textDisplay).filter(t => t.length > 15);
  } catch { return []; } // comments disabled
}

// ---------- run, widening when nothing is found ----------
async function run() {
  const attempts = [{ days: 7, min: 3 }, { days: 30, min: 3 }, { days: 30, min: 2 }];
  for (const a of attempts) {
    const cands = await findCandidates(a.days);
    const scored = [];
    for (const v of cands) {
      const m = await channelMedian(v.snippet.channelId);
      if (!m?.median) continue; // sample too small
      const views = +v.statistics.viewCount;
      const multiple = +(views / m.median).toFixed(1);
      if (multiple >= a.min) scored.push({ v, views, median: m.median, sample: m.sample, multiple });
    }
    scored.sort((x, y) => y.multiple - x.multiple);
    const perChannel = new Map(); // max 2 per channel, so one small channel can't fill the list
    const picked = scored.filter(s => { const n = perChannel.get(s.v.snippet.channelId) || 0; perChannel.set(s.v.snippet.channelId, n + 1); return n < 2; });
    if (picked.length) return { window: a, outliers: picked.slice(0, 5) };
    console.error(`Nothing at ${a.days} days / ${a.min}x, widening...`);
  }
  return { window: null, outliers: [] };
}

const { window, outliers } = await run();
const result = {
  niche: label, niche_slug: slug, week: isoWeek(), generated_at: new Date().toISOString(),
  queries, window, quota_used: null,
  outliers: [],
};
for (const o of outliers) {
  result.outliers.push({
    url: `https://www.youtube.com/shorts/${o.v.id}`,
    title: o.v.snippet.title,
    description: o.v.snippet.description.slice(0, 500),
    channel: o.v.snippet.channelTitle,
    published: o.v.snippet.publishedAt,
    seconds: seconds(o.v.contentDetails.duration),
    views: o.views, channel_median: o.median, channel_sample: o.sample, multiple: o.multiple,
    comments: await topComments(o.v.id),
    // filled by the LLM step afterwards: hook_formula, structure, spoken_hook, audience_questions
  });
}
result.quota_used = quota;

const dir = join(process.cwd(), "data", "research", slug);
mkdirSync(dir, { recursive: true });
const file = join(dir, `${result.week}.json`);
writeFileSync(file, JSON.stringify(result, null, 2));
console.log(`${result.outliers.length} outliers -> ${file} (quota used: ${quota} of 10,000/day)`);
for (const o of result.outliers) console.log(`  ${o.multiple}x  ${o.views} views  ${o.channel}: ${o.title}`);
