// File access for videos and job files: local disk under data/ for now.
// Paths are bucket-style, e.g. "edits/<idea-id>/output/final.mp4".
import fs from "node:fs";
import path from "node:path";
import { DATA } from "./ideasApi.mjs";

const MIME = { ".mp4": "video/mp4", ".mov": "video/quicktime", ".webm": "video/webm", ".json": "application/json", ".md": "text/markdown", ".jpg": "image/jpeg", ".png": "image/png" };
export const mimeOf = (p) => MIME[path.extname(p).toLowerCase()] || "application/octet-stream";

export const localPath = (rel) => path.join(DATA, rel);

// Today every file stays on local disk under data/. The database / storage work
// (Supabase or other) replaces these two functions; nothing else needs to change.
export async function publish(_env, rel) {
  return { kind: "local", path: rel };
}

export async function playUrl(_env, rel) {
  return `/api/edit/file?path=${encodeURIComponent(rel)}`;
}

// Stream a local file with Range support (so <video> can seek).
export function serveLocal(req, res, rel) {
  const file = localPath(rel);
  if (!file.startsWith(DATA) || !fs.existsSync(file)) {
    res.statusCode = 404;
    return res.end();
  }
  const size = fs.statSync(file).size;
  res.setHeader("Content-Type", mimeOf(file));
  res.setHeader("Accept-Ranges", "bytes");
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || "");
  if (m) {
    const start = m[1] ? +m[1] : 0;
    const end = m[2] ? Math.min(+m[2], size - 1) : size - 1;
    res.statusCode = 206;
    res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
    res.setHeader("Content-Length", end - start + 1);
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.setHeader("Content-Length", size);
  fs.createReadStream(file).pipe(res);
}
