#!/usr/bin/env node
// build_edit.mjs - write the HyperFrames project for one FlowStudio edit.
//
// Reads a job folder (data/edits/<idea-id>/):
//   work/talking-head.mp4   the teleprompter recording, normalised (1080x1920, CFR, keyframe every second)
//   work/cutlist.json       from generator/tools/cutlist.py
//   work/plan.json          the edit plan Claude writes (layout per beat, graphics, B-roll, sound)
//   input/...               B-roll, music, sfx, brand files the plan points at
// Writes:
//   build/index.html + build/assets/...   the HyperFrames composition (render with `npx hyperframes render`)
//   output/timeline.json                  every clip on every track
//
//   node generator/tools/build_edit.mjs data/edits/<idea-id>
//
// plan.json
// {
//   "theme":    { "colour": "flow", "bg": "glow", "card": "lifted", "fonts": "grotesk" },   // motion-library style names
//   "captions": "headline" | "words" | "both" | "none",
//   "headline_style": "clean" | "pill" | "box", "headline_size": 96,   // headline card look (default clean, 96 px)       // headline = the script's on-screen cards
//   "music":    { "file": "input/music/x.mp3", "volume": 0.12, "start": 0 } | null,
//   "beats": [
//     { "beat": 0, "layout": "face" | "punch" | "card-top" | "graphic" | "overlay" | "broll",   // overlay = text graphic straight on the face video, no card, no background
//       "graphic": { "id": "e03-big-number", "props": { ... }, "lead": 0.5 }, // card-top / graphic; lead = seconds skipped into its animation
//       "broll":   { "file": "input/broll/x.mp4", "in": 0, "rate": 1.5 },    // broll (image or video)
//       "headline": true,                                                   // default: on, except card-top / graphic
//       "sfx": [ { "file": "input/sfx/pop.wav", "at": "start" | "emphasis" | 1.2, "volume": 0.5 } ] }
//   ]
// }
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..');
const ML = path.join(ROOT, 'motion-library');
const W = 1080, H = 1920;
const LAYOUTS = ['face', 'punch', 'card-top', 'graphic', 'overlay', 'broll'];
const HAS_GRAPHIC = l => l === 'card-top' || l === 'graphic' || l === 'overlay';
const FONTS = {            // motion-library pairing -> fonts HyperFrames bundles
  chakra: ['Montserrat', 'Inter'], grotesk: ['Inter', 'Inter'], condensed: ['Oswald', 'Inter'],
  serif: ['Playfair Display', 'Inter'], unbounded: ['Archivo Black', 'Inter'],
};

const job = path.resolve(process.argv[2] || '');
if (!process.argv[2] || !fs.existsSync(job)) die('usage: node build_edit.mjs <job folder>');
const P = f => path.join(job, f);
const readJson = f => JSON.parse(fs.readFileSync(P(f), 'utf8'));
const cut = readJson('work/cutlist.json');
const plan = readJson('work/plan.json');
const script = JSON.parse(fs.readFileSync(path.resolve(ROOT, cut.script), 'utf8'));
const theme = Object.assign({ colour: 'flow', bg: 'glow', card: 'lifted', fonts: 'grotesk' }, plan.theme || {});
const captions = plan.captions || 'headline';
// headline card look: clean (big, no box, outlined; default) | pill (key word on an accent pill) | box (dark box)
const hlStyle = ['clean', 'pill', 'box'].includes(plan.headline_style) ? plan.headline_style : 'clean';
const hlSize = Number(plan.headline_size) || 96;
const fps = cut.fps || 30;
const total = r3(cut.duration);
const problems = [];

// where the face is (work/face.json from face_track.py, 0..1 of the talking-head frame); centre of frame if missing
const faceTrack = fs.existsSync(P('work/face.json')) ? readJson('work/face.json') : null;
function faceAt(a, b) {
  if (!faceTrack) return { cx: 0.5, cy: 0.45, h: 0.45 };
  const pts = faceTrack.track.filter(p => p.t >= a && p.t <= b);
  const use = pts.length ? pts : [faceTrack.median];
  const avg = k => use.reduce((x, p) => x + p[k], 0) / use.length;
  return { cx: avg('cx'), cy: avg('cy'), h: avg('h') };
}
// card-top: the founder sits in a rounded face card under the graphic, framed on the face
const FC = { left: 60, top: 950, w: W - 120, h: 920 }; // tall enough for forehead to chin (founder note: never cut the face)

const build = P('build'), assets = path.join(build, 'assets');
fs.mkdirSync(path.join(assets, 'mg'), { recursive: true });
fs.mkdirSync(P('output'), { recursive: true });
if (!fs.existsSync(P('work/talking-head.mp4'))) die('work/talking-head.mp4 is missing: normalise the recording first');
copy(P('work/talking-head.mp4'), path.join(assets, 'talking-head.mp4'));
// the uncropped recording (same timing): graphic beats frame the founder from further away (founder note: never cut the face)
const WIDE = fs.existsSync(P('work/talking-head-wide.mp4')) && fs.existsSync(P('work/face-wide.json'));
const faceWide = WIDE ? readJson('work/face-wide.json') : null;
if (WIDE) copy(P('work/talking-head-wide.mp4'), path.join(assets, 'talking-head-wide.mp4'));

// motion library: engine, templates and the stage CSS with fonts swapped for bundled ones
// every template file in motion-library/graphics (core.js first), so new batches are picked up
const MG_FILES = ['core.js', ...fs.readdirSync(path.join(ML, 'graphics')).filter(f => f.endsWith('.js') && f !== 'core.js').sort()];
copy(path.join(ML, 'js/engine.js'), path.join(assets, 'mg', 'engine.js'));
for (const f of MG_FILES) copy(path.join(ML, 'graphics', f), path.join(assets, 'mg', f));
const [fh, fb] = FONTS[theme.fonts] || FONTS.grotesk;
let css = fs.readFileSync(path.join(ML, 'css/stage.css'), 'utf8')
  .replace(/--font-head:[^;]+;/, `--font-head: '${fh}', sans-serif;`)
  .replace(/--font-body:[^;]+;/, `--font-body: '${fb}', sans-serif;`)
  .replace(/^\[data-fonts=.*$/gm, '');
fs.writeFileSync(path.join(assets, 'mg', 'stage.css'), css);
const catalog = JSON.parse(execFileSync(process.execPath, [path.join(ML, 'catalog.mjs')], { encoding: 'utf8' }));

const planBeats = new Map((plan.beats || []).map(b => [b.beat, b]));
const timeline = { duration: total, fps, width: W, height: H, tracks: { voice: [], graphics: [], headlines: [], captions: [], broll: [], music: [], sfx: [] } };
const els = [], scripts = [];
let z = 1;

// ---- talking head: one <video> per kept piece, styled by its beat's layout
cut.segments.forEach((s, i) => {
  const pb = planBeats.get(s.beat) || {};
  const layout = LAYOUTS.includes(pb.layout) ? pb.layout : 'face';
  const d = r3(s.out_end - s.out_start);
  const f = faceAt(s.src_in, s.src_out);
  let style = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;object-fit:cover;z-index:1;`;
  // punch: zoom in around the face, so it grows in place instead of sliding off-centre
  if (layout === 'punch') style += `transform:scale(1.18);transform-origin:${(f.cx * 100).toFixed(1)}% ${(f.cy * 100).toFixed(1)}%;`;
  let src = 'talking-head.mp4';
  if (layout === 'card-top' && WIDE) {
    // whole landscape frame, height fits the card, slid sideways so the face is centred
    const pts = faceWide.track.filter(p => p.t >= s.src_in && p.t <= s.src_out);
    const cx = (pts.length ? pts : [faceWide.median]).reduce((a, p) => a + p.cx, 0) / (pts.length || 1);
    const rw = faceWide.width * (FC.h / faceWide.height), over = rw - FC.w;
    const x = over > 0 ? Math.min(100, Math.max(0, ((cx * rw - FC.w / 2) / over) * 100)) : 50;
    src = 'talking-head-wide.mp4';
    style = `position:absolute;left:${FC.left}px;top:${FC.top}px;width:${FC.w}px;height:${FC.h}px;object-fit:cover;object-position:${x.toFixed(1)}% 50%;border-radius:28px;box-shadow:0 24px 60px -20px rgba(0,0,0,.7);z-index:6;`;
  } else if (layout === 'card-top') {
    const sc = Math.max(FC.w / W, FC.h / H), rh = H * sc, over = rh - FC.h;
    const y = over > 0 ? Math.min(100, Math.max(0, (((f.cy + 0.09) * rh - FC.h / 2) / over) * 100)) : 50;
    style = `position:absolute;left:${FC.left}px;top:${FC.top}px;width:${FC.w}px;height:${FC.h}px;object-fit:cover;object-position:50% ${y.toFixed(1)}%;border-radius:28px;box-shadow:0 24px 60px -20px rgba(0,0,0,.7);z-index:6;`;
  }
  els.push(`<video id="v${i}" class="clip" src="assets/${src}" data-start="${r3(s.out_start)}" data-duration="${d}" data-media-start="${r3(s.src_in)}" data-has-audio="true" data-track-index="0" playsinline style="${style}"></video>`);
  timeline.tracks.voice.push({ id: `v${i}`, beat: s.beat, layout, file: 'work/talking-head.mp4', start: r3(s.out_start), end: r3(s.out_end), src_in: s.src_in, src_out: s.src_out });
});

// ---- per beat: graphics, B-roll, headline cards, sound effects
const beatsTimed = cut.beats.filter(b => b.out_start != null);
let gi = 0, bi = 0, hi = 0, si = 0;
for (const b of beatsTimed) {
  const pb = planBeats.get(b.beat) || {};
  const layout = LAYOUTS.includes(pb.layout) ? pb.layout : 'face';
  const start = r3(b.out_start), dur = r3(b.out_end - b.out_start);

  if (HAS_GRAPHIC(layout) && pb.graphic) {
    const def = catalog.find(d => d.id === pb.graphic.id);
    if (!def) problems.push(`beat ${b.beat}: no motion graphic "${pb.graphic.id}"`);
    else {
      const id = `g${gi++}`;
      const cls = layout === 'card-top' ? 'vertical face' : 'vertical';
      els.push(`<div id="${id}" class="clip mg-host ${layout}" data-start="${start}" data-duration="${dur}" data-track-index="2" data-layout-allow-overflow style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:${layout === 'graphic' ? 6 : 5};"><div class="mg-wrap ${cls}" data-colour="${esc(theme.colour)}" data-bg="${layout === 'graphic' ? esc(theme.bg) : 'none'}" data-card="${layout === 'overlay' ? 'none' : esc(theme.card)}"></div></div>`);
      scripts.push(`mountGraphic(${JSON.stringify(id)}, ${JSON.stringify(def.id)}, ${JSON.stringify(pb.graphic.props || {})}, ${start}, ${dur}, ${pb.graphic.lead ?? 0.5});`);
      timeline.tracks.graphics.push({ id, beat: b.beat, template: def.id, layout, start, end: r3(start + dur), props: pb.graphic.props || {} });
    }
  } else if (HAS_GRAPHIC(layout)) problems.push(`beat ${b.beat}: layout ${layout} needs a graphic`);

  if (layout === 'broll') {
    if (!pb.broll || !pb.broll.file || !fs.existsSync(P(pb.broll.file))) problems.push(`beat ${b.beat}: B-roll file missing (${pb.broll && pb.broll.file})`);
    else {
      const id = `b${bi++}`, name = `broll-${path.basename(pb.broll.file)}`;
      copy(P(pb.broll.file), path.join(assets, name));
      const isImg = /\.(png|jpe?g|webp|gif)$/i.test(name);
      const st = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;object-fit:cover;z-index:4;`;
      els.push(isImg
        ? `<img id="${id}" class="clip broll" src="assets/${name}" data-start="${start}" data-duration="${dur}" data-track-index="1" style="${st}">`
        : `<video id="${id}" class="clip broll" src="assets/${name}" data-start="${start}" data-duration="${dur}" data-media-start="${r3(pb.broll.in || 0)}"${pb.broll.rate ? ` data-playback-rate="${pb.broll.rate}"` : ''} data-track-index="1" muted playsinline style="${st}"></video>`);
      if (isImg) scripts.push(`tl.fromTo('#${id}', { scale: 1.0 }, { scale: 1.08, duration: ${dur}, ease: 'none' }, ${start});`);
      timeline.tracks.broll.push({ id, beat: b.beat, file: pb.broll.file, start, end: r3(start + dur), src_in: pb.broll.in || 0 });
    }
  }

  const wantHeadline = pb.headline ?? !HAS_GRAPHIC(layout);
  if (wantHeadline && b.on_screen && (captions === 'headline' || captions === 'both')) {
    const id = `h${hi++}`;
    els.push(`<div id="${id}" class="clip headline" data-start="${start}" data-duration="${dur}" data-track-index="3" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:8;"><div class="hl-box" data-style="${hlStyle}"><span class="hl-text">${emphasise(b.on_screen, b.emphasis)}</span></div></div>`);
    scripts.push(`tl.fromTo('#${id} .hl-box', { opacity: 0, scale: 0.86, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.28, ease: 'back.out(2)' }, ${r3(start + 0.05)});`);
    timeline.tracks.headlines.push({ id, beat: b.beat, text: b.on_screen, emphasis: b.emphasis, start, end: r3(start + dur) });
  }

  for (const fx of pb.sfx || []) {
    if (!fx.file || !fs.existsSync(P(fx.file))) { problems.push(`beat ${b.beat}: sound effect missing (${fx.file})`); continue; }
    let at = Math.max(0, start - 0.015); // a hit lands a hair before the cut it marks
    if (fx.at === 'emphasis') at = b.emphasis_at ?? start;
    else if (typeof fx.at === 'number') at = start + fx.at;
    const id = `sfx${si++}`, name = `sfx-${path.basename(fx.file)}`;
    copy(P(fx.file), path.join(assets, name));
    const fd = Math.min(probe(P(fx.file)), r3(total - at));
    els.push(`<audio id="${id}" class="clip" src="assets/${name}" data-start="${r3(at)}" data-duration="${r3(fd)}" data-volume="${fx.volume ?? 0.5}" data-track-index="6"></audio>`);
    timeline.tracks.sfx.push({ id, beat: b.beat, file: fx.file, start: r3(at), end: r3(at + fd), volume: fx.volume ?? 0.5 });
  }
}

// ---- word captions (optional): 3-word groups under the face, inside the 9:16 safe area
if (captions === 'words' || captions === 'both') {
  let ci = 0;
  for (const s of cut.segments) {
    const pb = planBeats.get(s.beat) || {};
    if (pb.layout === 'graphic') continue;
    // 3-word cues; never end on a weak word (take a 4th); on screen ~0.2 s past the last word and at least
    // 0.5 s when the next cue leaves room; one cue at a time (short-form caption numbers, see edit-principles.md)
    const WEAK = /^(the|a|an|to|of|in|on|for|and|or|but|your|my|our|is|are|with|at|by|that|it)$/i;
    for (let k = 0; k < s.words.length;) {
      let n = Math.min(3, s.words.length - k);
      if (n === 3 && WEAK.test(s.words[k + 2].text.replace(/[^\w']/g, '')) && s.words[k + 3]) n = 4;
      const g = s.words.slice(k, k + n);
      k += n;
      const next = s.words[k];
      const st = r3(g[0].out_start), en = r3(Math.min(Math.max(g[g.length - 1].out_end + 0.2, g[0].out_start + 0.5), s.out_end, next ? next.out_start : Infinity));
      if (en - st < 0.12) continue;
      const id = `c${ci++}`;
      els.push(`<div id="${id}" class="clip cap" data-start="${st}" data-duration="${r3(en - st)}" data-track-index="4" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:9;"><div class="cap-line">${g.map(w => esc(w.text)).join(' ')}</div></div>`);
      timeline.tracks.captions.push({ id, text: g.map(w => w.text).join(' '), start: st, end: en });
    }
  }
}

// ---- music under the voice
if (plan.music && plan.music.file) {
  if (!fs.existsSync(P(plan.music.file))) problems.push(`music file missing (${plan.music.file})`);
  else {
    const name = `music-${path.basename(plan.music.file)}`;
    copy(P(plan.music.file), path.join(assets, name));
    els.push(`<audio id="music" class="clip" src="assets/${name}" data-start="0" data-duration="${total}" data-media-start="${r3(plan.music.start || 0)}" data-volume="${plan.music.volume ?? 0.12}" data-fade-in="0.3" data-fade-out="1.2" data-track-index="5"></audio>`);
    timeline.tracks.music.push({ id: 'music', file: plan.music.file, start: 0, end: total, src_in: plan.music.start || 0, volume: plan.music.volume ?? 0.12 });
  }
}

// ---- the page
const html = `<!doctype html>
<html lang="${esc(script.language || 'en')}" class="vertical" data-colour="${esc(theme.colour)}">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="assets/mg/stage.css">
<style>
  html, body { margin: 0; background: #000; }
  #root { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: #000; }
  .mg-host .mg-stage { left: 0; top: 0; }
  .mg-host.card-top .mg-stage { background: var(--bg); }
  .mg-host.card-top .mg-bg, .mg-host .mg-face { display: none; }
  .mg-host.overlay .mg-stage, .mg-host.overlay .mg-card { background: transparent; box-shadow: none; }
  .vertical .mg-card { top: 290px; }
  .vertical.face .mg-card { bottom: 1000px; }
  .headline { pointer-events: none; }
  /* headline cards, centred (Reels buttons sit lower right, the top band is clear on both sides) */
  .hl-box { position: absolute; left: 90px; right: 90px; top: 236px; display: flex; justify-content: center; text-align: center; }
  .hl-text { display: inline-block; max-width: 900px; box-sizing: border-box; text-align: center; color: #fff; font: 800 ${hlSize}px/1.02 '${fh}', sans-serif; letter-spacing: -0.02em; text-wrap: balance; }
  .hl-text .em { color: var(--accent); }
  .hl-box[data-style="box"] .hl-text { padding: 20px 34px; border-radius: 24px; background: rgba(8, 10, 9, 0.80); }
  .hl-box[data-style="clean"] .hl-text { paint-order: stroke fill; -webkit-text-stroke: 10px rgba(0,0,0,.85); text-shadow: 0 6px 24px rgba(0,0,0,.55); }
  .hl-box[data-style="pill"] .hl-text .em { color: var(--on-accent); background: var(--accent); padding: 0 .18em; border-radius: .16em; -webkit-box-decoration-break: clone; }
  .hl-box[data-style="pill"] .hl-text { paint-order: stroke fill; -webkit-text-stroke: 8px rgba(0,0,0,.8); text-shadow: 0 6px 24px rgba(0,0,0,.5); }
  .hl-box[data-style="pill"] .hl-text .em { -webkit-text-stroke: 0; text-shadow: none; }
  .cap-line { position: absolute; left: 120px; right: 192px; top: 1130px; text-align: center; color: #fff;
    font: 800 64px/1.1 '${fh}', sans-serif; text-shadow: 0 4px 18px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.9); }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="${W}" data-height="${H}" data-fps="${fps}">
${els.map(e => '  ' + e).join('\n')}
</div>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<script src="assets/mg/engine.js"></script>
${MG_FILES.map(f => `<script src="assets/mg/${f}"></script>`).join('\n')}
<script>
  const tl = gsap.timeline({ paused: true });
  // Motion-library graphics are pure functions of time: a GSAP tween drives each one's update(t).
  // lead starts the template that far into its own animation, so its first frame already has content.
  function mountGraphic(id, tpl, props, start, dur, lead) {
    const def = MG.get(tpl);
    const wrap = document.querySelector('#' + id + ' .mg-wrap');
    const m = MG.mount(def, wrap, props);
    const proxy = { t: 0 };
    m.update(lead);
    tl.fromTo(proxy, { t: lead }, { t: lead + dur, duration: dur, ease: 'none', onUpdate: () => m.update(Math.min(proxy.t, def.dur)) }, start);
  }
${scripts.map(s => '  ' + s).join('\n')}
  tl.set({}, {}, ${total});
  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(build, 'index.html'), html);
fs.writeFileSync(P('output/timeline.json'), JSON.stringify(timeline, null, 2) + '\n');

const n = k => timeline.tracks[k].length;
console.log(`built ${path.relative(ROOT, build)}: ${total}s | voice ${n('voice')} | graphics ${n('graphics')} | headlines ${n('headlines')} | captions ${n('captions')} | broll ${n('broll')} | sfx ${n('sfx')} | music ${n('music')}`);
for (const p of problems) console.log('  problem: ' + p);
if (problems.length) process.exitCode = 2;

// ---- helpers
function r3(x) { return Math.round(x * 1000) / 1000; }
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function emphasise(text, word) {
  if (!word) return esc(text);
  const i = text.toLowerCase().indexOf(String(word).toLowerCase());
  if (i < 0) return esc(text);
  return esc(text.slice(0, i)) + `<span class="em">${esc(text.slice(i, i + word.length))}</span>` + esc(text.slice(i + word.length));
}
function copy(a, b) { if (!fs.existsSync(b) || fs.statSync(a).mtimeMs > fs.statSync(b).mtimeMs) fs.copyFileSync(a, b); }
function probe(f) {
  try { return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim()) || 1; }
  catch { return 1; }
}
function die(m) { console.error(m); process.exit(1); }
