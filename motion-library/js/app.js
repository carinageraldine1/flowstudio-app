(function () {
  const { registry } = MG;
  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  const CATS = ['Data', 'Process', 'Compare', 'UI', 'Emphasis', 'Explain', 'Structure', 'Camera', 'Editorial', 'Terminal', 'Transition'];
  const HOLD = 1.4; // seconds the last frame holds before looping

  /* ---------- style state (persisted) ---------- */
  const STYLE = {
    colour: { label: 'Colour', opts: [['paper','Paper','#e5432d','#fbfaf6'],['warm','Warm light','#d4552a','#fffcf6'],['charcoal','Clean dark','#e8b04a'],['flow','Flow','#39ff7a'],['ember','Ember','#ff6a2b'],['electric','Electric','#6382ff'],['mint','Mint','#3ee6a0'],['sun','Sun','#ffc93c'],['coral','Coral','#ff6f7d'],['signal','Signal','#ff3b30'],['ocean','Ocean','#22c3e6'],['greyscale','Greyscale','#fafafa']] },
    bg:     { label: 'Background', opts: [['flat','Flat'],['grid','Grid'],['glow','Centre glow'],['wash','Floor wash'],['grain','Grain']] },
    card:   { label: 'Card', opts: [['none','No card'],['flat','Flat'],['lifted','Lifted'],['accent','Accent line'],['lit','Lit edge']] },
    fonts:  { label: 'Fonts', opts: [['chakra','Chakra Petch'],['serif','Instrument Serif + Manrope'],['grotesk','Space Grotesk + Inter'],['condensed','Barlow Condensed'],['unbounded','Unbounded + Manrope']] },
  };
  const saved = JSON.parse(localStorage.getItem('mg-style') || '{}');
  const state = Object.assign({ colour: 'paper', bg: 'grain', card: 'lifted', fonts: 'chakra', face: true, vertical: false }, saved);
  const qs = new URLSearchParams(location.search);
  ['colour','bg','card','fonts'].forEach(k => qs.get(k) && (state[k] = qs.get(k)));
  if (qs.get('format')) state.vertical = qs.get('format') === 'v';
  if (qs.get('face')) state.face = qs.get('face') !== 'off';

  function applyStyle() {
    for (const k of ['colour', 'bg', 'card', 'fonts']) root.dataset[k] = state[k];
    root.classList.toggle('face', state.face);
    root.classList.toggle('vertical', state.vertical);
    root.classList.toggle('vertical-mode', state.vertical);
    $('#face').textContent = `Face cam slot: ${state.face ? 'on' : 'off'}`;
    $('#face').classList.toggle('light', state.face);
    $('#fmt').textContent = `Format: ${state.vertical ? '9:16' : '16:9'}`;
    localStorage.setItem('mg-style', JSON.stringify(state));
    renderStylePanel();
    fitAll();
  }

  function pickString() {
    const name = (k) => STYLE[k].opts.find(o => o[0] === state[k])[1];
    return `Fonts: ${name('fonts')} · Colour: ${name('colour')} · Background: ${name('bg')} · Card: ${name('card')} · Face cam slot: ${state.face ? 'on' : 'off'} · Format: ${state.vertical ? '9:16' : '16:9'}`;
  }

  function renderStylePanel() {
    const g = $('#styleGrid'); g.innerHTML = '';
    for (const k in STYLE) {
      MG.h.el(g, 'label', '', STYLE[k].label);
      const opts = MG.h.el(g, 'div', 'opts');
      for (const [val, label, c1, c2] of STYLE[k].opts) {
        const b = MG.h.el(opts, 'button', 'opt' + (state[k] === val ? ' on' : ''));
        if (c1) MG.h.el(b, 'span', 'dot', '', { background: c2 ? `linear-gradient(90deg, ${c2} 50%, ${c1} 50%)` : c1 });
        b.appendChild(document.createTextNode(label));
        b.onclick = () => { state[k] = val; applyStyle(); };
      }
    }
    const line = MG.h.el(g, 'div', 'pickline');
    MG.h.el(line, 'span', '', pickString());
    const copy = MG.h.el(line, 'button', 'btn', 'Copy my pick');
    copy.onclick = () => { navigator.clipboard?.writeText(pickString()); toast('Style copied'); };
  }

  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1600); }

  /* ---------- fitting the 1920x1080 stage into a preview ---------- */
  function fit(host) {
    const stage = host.querySelector('.mg-stage'); if (!stage) return;
    const W = state.vertical ? 1080 : 1920, H = state.vertical ? 1920 : 1080;
    const r = host.getBoundingClientRect();
    const s = Math.min(r.width / W, r.height / H);
    stage.style.transform = `translate(${(r.width - W * s) / 2}px, ${(r.height - H * s) / 2}px) scale(${s})`;
  }
  const ro = new ResizeObserver(es => es.forEach(e => fit(e.target)));
  function fitAll() { document.querySelectorAll('.preview, #solo .frame').forEach(fit); }

  /* ---------- solo mode: ?solo=<id>[&t=seconds] ---------- */
  const soloId = qs.get('solo');
  if (soloId) {
    document.body.classList.add('solo');
    const def = MG.get(soloId);
    const frame = MG.h.el($('#solo'), 'div', 'frame', '', { inset: 0 });
    applyStyleBasic();
    if (!def) { frame.innerHTML = `<p style="color:#fff;padding:40px">Unknown graphic: ${soloId}</p>`; return; }
    const m = MG.mount(def, frame);
    ro.observe(frame); fit(frame);
    const fixed = qs.get('t');
    // exposed for frame-by-frame export (e.g. Puppeteer: await page.evaluate(t => MGRender(t), 1.25))
    window.MGRender = t => m.update(Math.min(t, def.dur));
    window.MGInfo = { id: def.id, dur: def.dur, fps: 30 };
    if (fixed !== null) { m.update(Number(fixed)); return; }
    let t0 = performance.now();
    (function loop(now) { let t = (now - t0) / 1000; if (t > def.dur + HOLD) { t0 = now; t = 0; } m.update(Math.min(t, def.dur)); requestAnimationFrame(loop); })(t0);
    return;
  }
  function applyStyleBasic() { for (const k of ['colour','bg','card','fonts']) root.dataset[k] = state[k]; root.classList.toggle('face', state.face); root.classList.toggle('vertical', state.vertical); }

  /* ---------- gallery ---------- */
  const items = [];
  let cat = 'All';

  function buildTabs() {
    const tabs = $('#tabs'); tabs.innerHTML = '';
    const counts = { All: registry.length };
    registry.forEach(d => counts[d.cat] = (counts[d.cat] || 0) + 1);
    ['All', ...CATS.filter(c => counts[c]), ...Object.keys(counts).filter(c => c !== 'All' && !CATS.includes(c))].forEach(c => {
      const b = MG.h.el(tabs, 'button', 'chip' + (c === cat ? ' on' : ''), `${c} <span class="n">${counts[c]}</span>`);
      b.onclick = () => { cat = c; buildTabs(); items.forEach(it => it.el.classList.toggle('hidden', c !== 'All' && it.def.cat !== c)); };
    });
    $('#count').textContent = `· ${registry.length} templates`;
  }

  function makeItem(def) {
    const el = MG.h.el($('#gallery'), 'article', 'item');
    const preview = MG.h.el(el, 'div', 'preview');
    const meta = MG.h.el(el, 'div', 'meta');
    meta.innerHTML = `<div class="row1"><h3></h3><span class="tag">${def.cat} · ${def.id}</span></div><p></p>`;
    meta.querySelector('h3').textContent = def.title;
    meta.querySelector('p').textContent = def.desc || '';
    const ctrl = MG.h.el(meta, 'div', 'ctrl');
    const pp = MG.h.el(ctrl, 'button', 'pp', '❚❚'); pp.title = 'Pause / play';
    const range = MG.h.el(ctrl, 'input'); Object.assign(range, { type: 'range', min: 0, max: def.dur, step: 0.01, value: 0 });
    const time = MG.h.el(ctrl, 'span', 'time', '0.00 s');
    const solo = MG.h.el(ctrl, 'button', 'ic', 'Open ↗'); solo.title = 'Open full-frame (for recording / export)';
    const copy = MG.h.el(ctrl, 'button', 'ic copy', 'Copy id');
    const it = { def, el, preview, range, time, pp, t: 0, playing: true, visible: false, m: null };
    it.m = MG.mount(def, preview);
    ro.observe(preview);
    pp.onclick = () => { it.playing = !it.playing; pp.textContent = it.playing ? '❚❚' : '▶'; };
    preview.onclick = () => { it.t = 0; it.playing = true; pp.textContent = '❚❚'; };
    range.oninput = () => { it.t = Number(range.value); it.playing = false; pp.textContent = '▶'; draw(it); };
    solo.onclick = () => window.open(`?solo=${def.id}&colour=${state.colour}&bg=${state.bg}&card=${state.card}&fonts=${state.fonts}&face=${state.face ? 'on' : 'off'}&format=${state.vertical ? 'v' : 'h'}`, '_blank');
    copy.onclick = () => { navigator.clipboard?.writeText(def.id); toast(`Copied ${def.id}`); };
    io.observe(preview); preview._it = it;
    items.push(it);
    draw(it);
  }

  function draw(it) {
    const t = Math.min(it.t, it.def.dur);
    it.m.update(t);
    it.range.value = t;
    it.time.textContent = t.toFixed(2) + ' s';
  }

  const io = new IntersectionObserver(es => es.forEach(e => { e.target._it.visible = e.isIntersecting; }), { rootMargin: '200px' });

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    for (const it of items) {
      if (!it.visible || !it.playing) continue;
      it.t += dt;
      if (it.t > it.def.dur + HOLD) it.t = 0;
      draw(it);
    }
    requestAnimationFrame(loop);
  }

  function rebuildAll() {
    for (const it of items) { it.preview.innerHTML = ''; it.m = MG.mount(it.def, it.preview); it.t = 0; it.playing = true; it.pp.textContent = '❚❚'; fit(it.preview); draw(it); }
  }

  $('#face').onclick = () => { state.face = !state.face; applyStyle(); rebuildAll(); };
  $('#fmt').onclick = () => { state.vertical = !state.vertical; applyStyle(); requestAnimationFrame(() => { fitAll(); rebuildAll(); }); };
  $('#styleBtn').onclick = () => $('#style').classList.toggle('open');
  $('#restart').onclick = rebuildAll;

  applyStyleBasic(); // format/face classes must be set before graphics build
  const rank = c => (CATS.indexOf(c) + 1) || 99;
  registry.sort((a, b) => rank(a.cat) - rank(b.cat) || a.id.localeCompare(b.id));
  buildTabs();
  registry.forEach(makeItem);
  applyStyle();
  requestAnimationFrame(loop);
})();
