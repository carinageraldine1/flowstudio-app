// FlowStudio as its own web app: one Node server that serves the built site (dist/)
// and every /api route. No Vite needed in production.
//   npm run build && npm start          → http://localhost:3000 (PORT to change)
// Reads the same .env.local / .env as the dev server.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { aiApi } from "./aiApi.mjs";
import { ideasApi } from "./ideasApi.mjs";
import { scriptApi } from "./scriptApi.mjs";
import { uniquenessApi } from "./uniquenessApi.mjs";
import { editApi } from "./editApi.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(HERE, "..");
const DIST = path.join(APP, "dist");

function loadEnvFiles() {
  const env = {};
  for (const f of [".env", ".env.local"]) {
    const file = path.join(APP, f);
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i.exec(line);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  return { ...env, ...process.env };
}

const env = loadEnvFiles();
const stack = [];
for (const plugin of [aiApi(env), ideasApi(env), scriptApi(env), uniquenessApi(env), editApi(env)]) {
  plugin.configureServer({ middlewares: { use: (fn) => stack.push(fn) } });
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".woff2": "font/woff2", ".ico": "image/x-icon", ".mp4": "video/mp4", ".webp": "image/webp" };

function serveStatic(req, res) {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = path.join(DIST, p);
  if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, "index.html"); // SPA routes
  if (!fs.existsSync(file)) {
    res.statusCode = 503;
    return res.end("Run `npm run build` first.");
  }
  res.setHeader("Content-Type", TYPES[path.extname(file)] || "application/octet-stream");
  fs.createReadStream(file).pipe(res);
}

http.createServer((req, res) => {
  let i = 0;
  const next = () => (i < stack.length ? stack[i++](req, res, next) : serveStatic(req, res));
  next();
}).listen(+env.PORT || 3000, () => console.log(`FlowStudio on http://localhost:${+env.PORT || 3000}`));
