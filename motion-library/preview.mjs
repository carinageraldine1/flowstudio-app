#!/usr/bin/env node
// preview.mjs - render motion-library templates to a contact sheet, so a template can be checked by eye.
//
//   node motion-library/preview.mjs <out-dir> <id> [<id> ...] [--layout graphic|card-top|over-face] [--colour flow] [--at 0.6,end]
//
// Each template plays for its own `dur` one after another in a 1080x1920 HyperFrames page and is snapshotted at
// the fractions given by --at ("end" = 0.3 s before its end, the still hold). Layouts:
//   graphic    full-frame graphic (default)
//   card-top   graphic in the top card, a face photo in the card below (like /edit)
//   over-face  no card and no background: the graphic sits straight on top of a full-frame face photo
// Output: <out-dir>/contact-sheet-*.jpg plus one PNG per frame.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ML = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const layout = opt('--layout', 'graphic'), colour = opt('--colour', 'flow'), at = opt('--at', '0.5,end').split(',');
const [outDir, ...ids] = args;
if (!outDir || !ids.length) { console.error('usage: node motion-library/preview.mjs <out-dir> <id> [<id> ...] [--layout graphic|card-top|over-face]'); process.exit(1); }

const catalog = JSON.parse(execFileSync(process.execPath, [path.join(ML, 'catalog.mjs')], { encoding: 'utf8' }));
const defs = ids.map(id => catalog.find(d => d.id === id) || (console.error(`no template "${id}"`), process.exit(2)));

const out = path.resolve(outDir), build = path.join(out, 'build'), mg = path.join(build, 'assets', 'mg');
fs.mkdirSync(mg, { recursive: true });
const files = ['core.js', ...fs.readdirSync(path.join(ML, 'graphics')).filter(f => f.endsWith('.js') && f !== 'core.js').sort()];
fs.copyFileSync(path.join(ML, 'js/engine.js'), path.join(mg, 'engine.js'));
for (const f of files) fs.copyFileSync(path.join(ML, 'graphics', f), path.join(mg, f));
fs.writeFileSync(path.join(mg, 'stage.css'), fs.readFileSync(path.join(ML, 'css/stage.css'), 'utf8')
  .replace(/--font-head:[^;]+;/, "--font-head: 'Inter', sans-serif;").replace(/--font-body:[^;]+;/, "--font-body: 'Inter', sans-serif;").replace(/^\[data-fonts=.*$/gm, ''));
const face = path.join(ML, 'references', 'face-sample.jpg');
const hasFace = fs.existsSync(face);
if (hasFace) fs.copyFileSync(face, path.join(build, 'assets', 'face.jpg'));

let t = 0; const els = [], mounts = [], snaps = [];
defs.forEach((d, i) => {
  const dur = d.dur || 4;
  const cls = layout === 'card-top' ? 'vertical face' : 'vertical';
  const card = layout === 'over-face' ? 'none' : 'lifted', bg = layout === 'graphic' ? 'flat' : 'none';
  if (layout !== 'graphic' && hasFace) {
    const st = layout === 'card-top' ? 'left:60px;top:950px;width:960px;height:920px;border-radius:28px;' : 'left:0;top:0;width:1080px;height:1920px;';
    els.push(`<img class="clip" src="assets/face.jpg" data-start="${t}" data-duration="${dur}" data-track-index="1" style="position:absolute;${st}object-fit:cover;z-index:4;">`);
  }
  els.push(`<div id="g${i}" class="clip mg-host ${layout}" data-start="${t}" data-duration="${dur}" data-track-index="2" data-layout-allow-overflow style="position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:5;"><div class="mg-wrap ${cls}" data-colour="${colour}" data-bg="${bg}" data-card="${card}"></div></div>`);
  mounts.push(`mountGraphic("g${i}", ${JSON.stringify(d.id)}, ${JSON.stringify(d.props || {})}, ${t}, ${dur});`);
  for (const a of at) snaps.push(+(t + (a === 'end' ? dur - 0.3 : dur * Number(a))).toFixed(2));
  t += dur;
});

fs.writeFileSync(path.join(build, 'index.html'), `<!doctype html>
<html lang="en" class="vertical" data-colour="${colour}"><head><meta charset="utf-8">
<link rel="stylesheet" href="assets/mg/stage.css">
<style>html,body{margin:0;background:#000}#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000}
.mg-host .mg-stage{left:0;top:0}.mg-host.card-top .mg-stage{background:var(--bg)}.mg-host.card-top .mg-bg,.mg-host .mg-face{display:none}
.mg-host.over-face .mg-stage{background:transparent}
.vertical .mg-card{top:290px}.vertical.face .mg-card{bottom:1000px}</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="${t}" data-width="1080" data-height="1920" data-fps="30">
${els.join('\n')}
</div>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<script src="assets/mg/engine.js"></script>
${files.map(f => `<script src="assets/mg/${f}"></script>`).join('\n')}
<script>
const tl = gsap.timeline({ paused: true });
function mountGraphic(id, tpl, props, start, dur) {
  const def = MG.get(tpl), wrap = document.querySelector('#' + id + ' .mg-wrap'), m = MG.mount(def, wrap, props), proxy = { t: 0 };
  m.update(0);
  tl.fromTo(proxy, { t: 0 }, { t: dur, duration: dur, ease: 'none', onUpdate: () => m.update(Math.min(proxy.t, def.dur)) }, start);
}
${mounts.join('\n')}
tl.set({}, {}, ${t});
window.__timelines = { main: tl };
</script></body></html>
`);
execFileSync('npx', ['hyperframes', 'snapshot', '--at', snaps.join(','), '-o', out], { cwd: build, stdio: 'inherit', shell: true });
console.log(`${defs.length} template(s), ${snaps.length} frame(s) -> ${out}`);
