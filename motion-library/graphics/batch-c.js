/* batch C: 12 templates (data, UI, explain, compare, emphasis) */
(function () {
  const fr = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const A = (v, d) => (Array.isArray(v) && v.length ? v : d);
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  /** "43M" / "6,454" / "0.09%" -> same string with the number scaled by k */
  const countStr = (s, k) => {
    s = String(s ?? '');
    const m = s.match(/^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/);
    if (!m) return s;
    const raw = m[2].replace(/,/g, ''), dec = (raw.split('.')[1] || '').length;
    const v = parseFloat(raw) * k;
    const out = m[2].includes(',') ? v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec);
    return m[1] + out + m[3];
  };
  const row = (r, i) => (Array.isArray(r) ? { label: r[0], value: r[1] } : (r && typeof r === 'object' ? r : { label: String(r), value: 0 }));

  /* ---------- d08 effort slider ---------- */
  MG.add({
    id: 'd08-effort-slider', cat: 'Data', title: 'Effort slider', dur: 4.5,
    desc: 'A slider track with gradient fill: the knob glides to a setting and the label below it changes on the way (Low, Medium, High).',
    props: { title: 'Effort setting', sub: 'How hard should the AI think about your proposal?', min: 'Low', max: 'Max', steps: ['Low', 'Medium', 'High', 'Max'], target: 2 },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const steps = A(P.steps, ['Low', 'High']).map(String);
      const n = steps.length;
      const tgt = cl(Number(P.target) || 0, 0, n - 1) / Math.max(1, n - 1);
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center' });
      const box = h.el(area, 'div', '', '', { position: 'relative', height: '260px', margin: '0 8%' });
      const ends = h.el(box, 'div', 'mg-mono mg-muted', `<span>${h.esc(P.min ?? steps[0])}</span><span>${h.esc(P.max ?? steps[n - 1])}</span>`, { position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', justifyContent: 'space-between', fontSize: '28px', letterSpacing: '.08em', textTransform: 'uppercase' });
      const track = h.el(box, 'div', '', '', { position: 'absolute', left: 0, right: 0, top: '70px', height: '28px', borderRadius: '14px', background: 'var(--line)' });
      const fill = h.el(track, 'div', '', '', { height: '100%', width: '0%', borderRadius: '14px', background: 'linear-gradient(90deg, var(--accent-mid), var(--accent))' });
      for (let i = 0; i < n; i++) h.el(track, 'div', '', '', { position: 'absolute', top: '7px', left: `${(i / Math.max(1, n - 1)) * 100}%`, width: '14px', height: '14px', marginLeft: '-7px', borderRadius: '50%', background: 'var(--card)', opacity: 0.8 });
      const knob = h.el(track, 'div', '', '', { position: 'absolute', top: '14px', left: 0, width: '80px', height: '80px', margin: '-40px 0 0 -40px', borderRadius: '50%', background: 'var(--card)', border: '8px solid var(--accent)', boxShadow: '0 8px 22px var(--shadow)' });
      const lab = h.el(box, 'div', '', '', { position: 'absolute', top: '130px', left: 0, transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap' });
      const word = h.el(lab, 'div', '', '', { font: '700 64px/1 var(--font-head)', color: 'var(--accent)' });
      h.el(lab, 'div', 'mg-mono mg-muted', 'EFFORT', { fontSize: '22px', letterSpacing: '.16em', marginTop: '10px' });
      return t => {
        head(t);
        h.rise(box, h.p(t, 0.3, 0.5), 24);
        const k = h.p(t, 0.9, 2.4, 'inOut');
        const pos = tgt * k;
        const idx = Math.round(pos * (n - 1));
        const L = pos * 100 + '%';
        fill.style.width = `calc(${L} + 0px)`;
        knob.style.left = L; lab.style.left = `calc(${L})`;
        word.textContent = steps[idx];
        const near = Math.abs(pos * (n - 1) - idx);
        word.style.transform = `scale(${1 + 0.12 * (1 - cl(near * 3))})`;
        knob.style.transform = `scale(${1 + 0.1 * Math.sin(Math.PI * k)})`;
      };
    },
  });

  /* ---------- u06 prompt typing ---------- */
  MG.add({
    id: 'u06-prompt-typing', cat: 'UI', title: 'Prompt typing', dur: 5,
    desc: 'A code-style card with a filename tab and a step counter; the prompt types in line by line with a blinking caret.',
    props: { filename: 'landing-page.prompt', step: 2, total: 4, lines: ['Write a landing page for a dental clinic in Cluj.', 'Tone: calm, reassuring, no jargon.', 'Add 3 FAQs about anxious first visits.', 'End with one booking button.'] },
    build(root, h, P) {
      const V = h.vertical();
      const fill = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center' });
      const card = h.el(fill, 'div', '', '', { background: 'var(--card-2)', border: '2px solid var(--line)', borderRadius: '22px', overflow: 'hidden', boxShadow: '0 20px 50px -26px var(--shadow)' });
      const bar = h.el(card, 'div', '', '', { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', padding: '0 28px', borderBottom: '2px solid var(--line)', background: 'var(--card)' });
      h.el(bar, 'div', 'mg-mono', `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:var(--accent);margin-right:14px"></span>${h.esc(P.filename)}`, { fontSize: V ? '24px' : '28px', padding: '24px 0', fontWeight: 600 });
      h.el(bar, 'div', 'mg-mono mg-accent', `${h.esc(P.step)}/${h.esc(P.total)}`, { fontSize: V ? '28px' : '34px', fontWeight: 700 });
      const code = h.el(card, 'div', 'mg-mono', '', { padding: V ? '30px 28px' : '40px 40px', fontSize: V ? '27px' : '34px', lineHeight: 1.5, display: 'flex', flexDirection: 'column', gap: '10px' });
      const lines = A(P.lines, ['Write something.']).map(String);
      const total = lines.reduce((a, l) => a + l.length, 0);
      const rows = lines.map((l, i) => {
        const r = h.el(code, 'div', '', '', { display: 'flex', gap: '24px', minHeight: '1.5em' });
        h.el(r, 'span', 'mg-muted', String(i + 1), { width: '1.4em', textAlign: 'right', flex: 'none', opacity: 0.7 });
        const txt = h.el(r, 'span', '', '', { whiteSpace: 'pre-wrap', minWidth: 0 });
        const tx = h.el(txt, 'span');
        const caret = h.el(txt, 'span', '', '', { display: 'inline-block', width: '0.55em', height: '1.05em', background: 'var(--accent)', verticalAlign: '-0.15em', marginLeft: '2px', opacity: 0 });
        return { l, tx, caret };
      });
      return t => {
        h.rise(card, h.p(t, 0.1, 0.5), 30);
        const k = h.p(t, 0.8, Math.max(1.5, 3.2), 'lin');
        const typed = total * k;
        let before = 0;
        const typing = k < 1;
        rows.forEach((r, i) => {
          const n = Math.round(cl(typed - before, 0, r.l.length));
          r.tx.textContent = r.l.slice(0, n);
          const inLine = typed >= before && (typed < before + r.l.length || i === rows.length - 1);
          const blink = typing ? 1 : (Math.floor(t * 2.4) % 2 === 0 ? 1 : 0);
          r.caret.style.opacity = inLine && t > 0.5 ? blink : 0;
          before += r.l.length;
        });
      };
    },
  });

  /* ---------- x03 filter funnel ---------- */
  MG.add({
    id: 'x03-filter-funnel', cat: 'Explain', title: 'Filter funnel', dur: 5.5,
    desc: 'A three-layer funnel drops a stream of dots, fewer surviving each layer, while three stats count up and the tiny kept share lands in accent.',
    props: { title: '20 years of comments, filtered', sub: 'What is left after the noise is removed', stats: [{ label: 'Comments scanned', value: '43M' }, { label: 'After spam filter', value: '40,000' }, { label: 'Actually useful', value: '6,454' }], kept: '0.09%', keptLabel: 'kept' },
    build(root, h, P) {
      const V = h.vertical();
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const body = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: V ? 'column' : 'row', gap: V ? '20px' : '56px', alignItems: 'stretch' });
      const left = h.el(body, 'div', 'mg-col', '', { flex: 1, minWidth: 0, justifyContent: 'center', gap: V ? '12px' : '22px' });
      const stats = A(P.stats, []).slice(0, 4).map(s => (Array.isArray(s) ? { label: s[0], value: s[1] } : s));
      const sBox = h.el(left, 'div', V ? 'mg-row' : 'mg-col', '', { gap: V ? '12px' : '16px' });
      const sEls = stats.map(s => {
        const e = h.el(sBox, 'div', 'mg-tile', `<div class="mg-muted" style="font-size:${V ? 22 : 27}px">${h.esc(s.label)}</div><div class="mg-mono v" style="font-size:${V ? 36 : 58}px;font-weight:700;margin-top:6px">0</div>`, { padding: V ? '14px 16px' : '20px 28px', flex: V ? 1 : 'none', minWidth: 0 });
        return { e, v: e.querySelector('.v'), val: s.value };
      });
      const keptBox = h.el(left, 'div', '', '', { display: 'flex', alignItems: 'baseline', gap: '18px', flexWrap: 'wrap' });
      const kv = h.el(keptBox, 'div', 'mg-accent', '', { font: `700 ${V ? 96 : 128}px/1 var(--font-head)`, letterSpacing: '-0.03em' });
      h.el(keptBox, 'div', 'mg-muted', h.esc(P.keptLabel ?? 'kept'), { fontSize: V ? '34px' : '44px', fontWeight: 600 });
      const right = h.el(body, 'div', '', '', { flex: V ? 'none' : 1, minWidth: 0, height: V ? '440px' : 'auto', position: 'relative' });
      const svg = h.svg(null, 'svg', { viewBox: '0 0 400 540', preserveAspectRatio: 'xMidYMid meet', style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible' });
      right.appendChild(svg);
      const wAt = y => 360 - (cl(y, 0, 510) / 510) * 280;
      const layers = [0, 1, 2].map(i => {
        const y0 = i * 180, y1 = y0 + 150, c = 200;
        const pts = `${c - wAt(y0) / 2},${y0} ${c + wAt(y0) / 2},${y0} ${c + wAt(y1) / 2},${y1} ${c - wAt(y1) / 2},${y1}`;
        const last = i === 2;
        return h.svg(svg, 'polygon', { points: pts, fill: last ? 'var(--accent-soft)' : 'var(--card-2)', stroke: last ? 'var(--accent)' : 'var(--line)', 'stroke-width': 4, 'stroke-linejoin': 'round', opacity: 0 });
      });
      const N = 36;
      const dots = Array.from({ length: N }, (_, j) => {
        const lv = j % 12 === 0 ? 3 : j % 4 === 0 ? 2 : j % 2 === 0 ? 1 : 0;
        const die = lv === 3 ? 9999 : 150 + lv * 180;
        const c = h.svg(svg, 'circle', { r: lv === 3 ? 9 : 7, fill: lv === 3 ? 'var(--accent)' : 'var(--muted)', opacity: 0 });
        return { c, j, lv, die, fx: fr(j * 1.7 + 3) - 0.5, ph: fr(j + 0.5) };
      });
      return t => {
        head(t);
        layers.forEach((l, i) => l.setAttribute('opacity', h.p(t, 0.3 + i * 0.2, 0.5)));
        const on = h.p(t, 0.7, 0.4, 'lin');
        for (const d of dots) {
          const ph = (((t - 0.7) * 0.26 + d.ph) % 1 + 1) % 1;
          const y = -10 + ph * 550;
          const x = 200 + d.fx * 0.8 * wAt(y);
          const alive = y < d.die ? 1 : cl(1 - (y - d.die) / 24);
          d.c.setAttribute('cx', x.toFixed(1)); d.c.setAttribute('cy', y.toFixed(1));
          d.c.setAttribute('opacity', (on * alive * cl(y / 12 + 1)).toFixed(2));
        }
        sEls.forEach((s, i) => {
          const k = h.p(t, 0.7 + i * 0.3, 1.6, 'out');
          h.rise(s.e, h.p(t, 0.5 + i * 0.3, 0.5), 24);
          s.v.textContent = countStr(s.val, k);
        });
        const kk = h.p(t, 3.0, 1.4, 'out');
        kv.textContent = countStr(P.kept, kk);
        keptBox.style.opacity = h.p(t, 2.9, 0.4);
        kv.style.transform = `scale(${1 + 0.1 * Math.sin(Math.PI * h.p(t, 4.2, 0.6, 'lin'))})`;
        kv.style.transformOrigin = '0 70%';
      };
    },
  });

  /* ---------- d09 hours saved ---------- */
  MG.add({
    id: 'd09-hours-saved', cat: 'Data', title: 'Hours saved bars', dur: 4.5,
    desc: 'Horizontal bars grow one after another with the value counting up; the biggest saving takes the accent colour.',
    props: { title: 'Hours saved per workflow', sub: 'Per month, one small practice', unit: 'h', rows: [{ label: 'Client onboarding', value: 12 }, { label: 'Proposals', value: 9 }, { label: 'Invoicing', value: 6 }, { label: 'Follow-ups', value: 8 }, { label: 'Reporting', value: 4 }] },
    build(root, h, P) {
      const V = h.vertical();
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const rows = A(P.rows, []).slice(0, 7).map(row);
      const max = Math.max(1, ...rows.map(r => Number(r.value) || 0));
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: V ? '26px' : '30px' });
      const els = rows.map((r, i) => {
        const big = Number(r.value) === max;
        const w = h.el(area, 'div', '', '', { display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: V ? 'stretch' : 'center', gap: V ? '8px' : '28px' });
        h.el(w, 'div', big ? '' : 'mg-muted', h.esc(r.label), { width: V ? 'auto' : '28%', flex: 'none', fontSize: V ? '30px' : '34px', fontWeight: big ? 700 : 500 });
        const line = h.el(w, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '22px', flex: 1, minWidth: 0 });
        const track = h.el(line, 'div', '', '', { flex: 1, height: '46px', borderRadius: '12px', background: 'var(--card-2)', overflow: 'hidden' });
        const bar = h.el(track, 'div', '', '', { height: '100%', width: '0%', borderRadius: '12px', background: big ? 'var(--accent)' : 'var(--accent-mid)' });
        const val = h.el(line, 'div', 'mg-mono', '0', { width: '3.4em', textAlign: 'right', fontWeight: 700, fontSize: '34px', color: big ? 'var(--accent)' : 'var(--ink)' });
        return { w, bar, val, r, i, big };
      });
      return t => {
        head(t);
        for (const e of els) {
          const at = 0.5 + e.i * 0.3;
          const k = h.p(t, at, 1.1, 'out');
          h.rise(e.w, h.p(t, at - 0.1, 0.4), 18);
          e.bar.style.width = (Number(e.r.value) / max) * 100 * k + '%';
          e.val.textContent = Math.round(Number(e.r.value) * k) + ' ' + (P.unit ?? 'h');
        }
      };
    },
  });

  /* ---------- d10 cost per lead ---------- */
  MG.add({
    id: 'd10-cost-per-lead', cat: 'Data', title: 'Cost per lead drop', dur: 4.8,
    desc: 'A big currency figure counts down while a falling arrow draws beside it, then a before/after strip shows the cut.',
    props: { title: 'Cost per qualified lead', sub: 'Paid ads vs. short video, same budget', from: 180, to: 42, currency: '€', note: 'Average over 90 days, 3 local clinics' },
    build(root, h, P) {
      const V = h.vertical();
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const from = Number(P.from) || 0, to = Number(P.to) || 0, cur = P.currency ?? '€';
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: V ? '34px' : '40px' });
      const top = h.el(area, 'div', 'mg-row', '', { alignItems: 'center', gap: '40px', flexWrap: 'wrap' });
      const big = h.el(top, 'div', 'mg-big', '', { fontSize: 'min(24cqw, 30cqh)' });
      const arrow = h.svg(null, 'svg', { viewBox: '0 0 140 180', style: `height:${V ? 130 : 190}px;width:auto;overflow:visible` });
      top.appendChild(arrow);
      const shaft = h.svg(arrow, 'path', { d: 'M18,14 C60,20 70,80 118,150', fill: 'none', stroke: 'var(--accent)', 'stroke-width': 12, 'stroke-linecap': 'round' });
      h.prepDraw(shaft);
      const head2 = h.svg(arrow, 'path', { d: 'M82,148 L120,156 L124,116', fill: 'none', stroke: 'var(--accent)', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      h.prepDraw(head2);
      const pct = from ? Math.round((1 - to / from) * 100) : 0;
      const pill = h.el(top, 'div', 'mg-pill', `−${pct}%`, { background: 'var(--accent)', color: 'var(--on-accent)', fontSize: '40px', fontFamily: 'var(--font-mono)' });
      const strip = h.el(area, 'div', 'mg-col', '', { gap: '16px' });
      const mk = (lab, val, bg, fg, w) => {
        const r = h.el(strip, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '24px' });
        h.el(r, 'div', 'mg-mono mg-muted', lab, { width: '4.4em', flex: 'none', fontSize: '26px', letterSpacing: '.08em', textTransform: 'uppercase' });
        const tr = h.el(r, 'div', '', '', { flex: 1, minWidth: 0 });
        const b = h.el(tr, 'div', 'mg-mono', `${h.esc(cur)}${h.esc(val)}`, { height: '54px', width: '0%', minWidth: '0px', borderRadius: '12px', background: bg, color: fg, fontSize: '28px', fontWeight: 700, display: 'flex', alignItems: 'center', paddingLeft: '18px', overflow: 'hidden', whiteSpace: 'nowrap' });
        return { r, b, w };
      };
      const b1 = mk('Before', from, 'var(--accent-mid)', 'var(--ink)', 100);
      const b2 = mk('After', to, 'var(--accent)', 'var(--on-accent)', from ? Math.max(14, (to / from) * 100) : 20);
      const note = P.note ? h.el(area, 'div', 'mg-muted', h.esc(P.note), { fontSize: '28px' }) : null;
      return t => {
        head(t);
        const k = h.p(t, 0.6, 2.2, 'inOut');
        const v = from + (to - from) * k;
        big.textContent = cur + Math.round(v);
        big.style.color = k >= 1 ? 'var(--accent)' : '';
        h.rise(big, h.p(t, 0.3, 0.4), 30);
        h.draw(shaft, h.p(t, 0.7, 2.0, 'inOut'));
        h.draw(head2, h.p(t, 2.5, 0.35, 'out'));
        h.pop(pill, h.p(t, 2.8, 0.5, 'back'));
        [b1, b2].forEach((b, i) => { const g = h.p(t, 3.0 + i * 0.35, 0.8); h.rise(b.r, h.p(t, 2.9 + i * 0.35, 0.4), 14); b.b.style.width = b.w * g + '%'; });
        if (note) note.style.opacity = h.p(t, 3.8, 0.5);
      };
    },
  });

  /* ---------- c05 impact / effort quadrant ---------- */
  MG.add({
    id: 'c05-impact-effort', cat: 'Compare', title: 'Impact / effort quadrant', dur: 5.4,
    desc: 'Axes draw, four quadrant names fade in, idea dots drop into place and one quick win lights up with a label.',
    props: { title: 'Which idea first?', sub: 'Plot your content ideas before you film', xLabel: 'Effort', yLabel: 'Impact', quadrants: ['Quick wins', 'Big bets', 'Fill-ins', 'Money pits'], highlight: 0, items: [{ label: 'Client FAQ reel', x: 0.18, y: 0.84 }, { label: 'Case study', x: 0.7, y: 0.86 }, { label: 'Behind the scenes', x: 0.3, y: 0.3 }, { label: 'Webinar series', x: 0.84, y: 0.66 }, { label: 'Trend dance', x: 0.2, y: 0.18 }, { label: 'Podcast', x: 0.78, y: 0.2 }, { label: 'Pricing explainer', x: 0.36, y: 0.64 }, { label: 'Doc series', x: 0.9, y: 0.36 }] },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const fill = h.el(root, 'div', 'mg-fill');
      const plot = h.el(fill, 'div', '', '', { position: 'absolute', left: '64px', right: 0, top: 0, bottom: '60px' });
      const xl = h.el(fill, 'div', 'mg-mono mg-muted', `${h.esc(P.xLabel)} →`, { position: 'absolute', left: '64px', right: 0, bottom: 0, textAlign: 'center', fontSize: '26px', letterSpacing: '.12em', textTransform: 'uppercase' });
      const yl = h.el(fill, 'div', 'mg-mono mg-muted', `${h.esc(P.yLabel)} →`, { position: 'absolute', left: 0, top: 0, bottom: '60px', width: '40px', writingMode: 'vertical-rl', transform: 'rotate(180deg)', textAlign: 'center', fontSize: '26px', letterSpacing: '.12em', textTransform: 'uppercase' });
      const qw = h.el(plot, 'div', '', '', { position: 'absolute', left: 0, top: 0, width: '50%', height: '50%', background: 'var(--accent-soft)', opacity: 0 });
      const ax = h.el(plot, 'div', '', '', { position: 'absolute', left: 0, right: 0, bottom: 0, height: '5px', background: 'var(--ink)', transformOrigin: '0 50%', transform: 'scaleX(0)' });
      const ay = h.el(plot, 'div', '', '', { position: 'absolute', left: 0, top: 0, bottom: 0, width: '5px', background: 'var(--ink)', transformOrigin: '50% 100%', transform: 'scaleY(0)' });
      const mx = h.el(plot, 'div', '', '', { position: 'absolute', left: '50%', top: 0, bottom: 0, borderLeft: '3px dashed var(--line)', opacity: 0 });
      const my = h.el(plot, 'div', '', '', { position: 'absolute', top: '50%', left: 0, right: 0, borderTop: '3px dashed var(--line)', opacity: 0 });
      const qn = A(P.quadrants, ['Quick wins', 'Big bets', 'Fill-ins', 'Money pits']).map(String);
      const pos = [{ left: '3%', top: '3%' }, { right: '3%', top: '3%', textAlign: 'right' }, { left: '3%', bottom: '3%' }, { right: '3%', bottom: '3%', textAlign: 'right' }];
      const qs = qn.slice(0, 4).map((q, i) => h.el(plot, 'div', 'mg-mono', h.esc(q), Object.assign({ position: 'absolute', fontSize: '26px', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--muted)', opacity: 0 }, pos[i])));
      const items = A(P.items, []).slice(0, 10);
      const hi = cl(Number(P.highlight) || 0, 0, Math.max(0, items.length - 1));
      const dots = items.map((it, i) => {
        const d = h.el(plot, 'div', '', '', { position: 'absolute', left: `${cl(Number(it.x)) * 88 + 6}%`, top: `${(1 - cl(Number(it.y))) * 84 + 8}%`, width: '34px', height: '34px', margin: '-17px 0 0 -17px', borderRadius: '50%', background: 'var(--muted)', opacity: 0 });
        return { d, i };
      });
      let labelEl = null;
      if (items[hi]) {
        const it = items[hi], right = Number(it.x) > 0.55;
        const lx = cl(Number(it.x)) * 88 + 6, ty = (1 - cl(Number(it.y))) * 84 + 8;
        labelEl = h.el(plot, 'div', 'mg-pill', h.esc(it.label), Object.assign({ position: 'absolute', top: `${ty}%`, fontSize: '30px', background: 'var(--accent)', color: 'var(--on-accent)', whiteSpace: 'nowrap', marginTop: '-26px', opacity: 0 }, right ? { right: `calc(${100 - lx}% + 28px)` } : { left: `calc(${lx}% + 28px)` }));
      }
      return t => {
        head(t);
        ax.style.transform = `scaleX(${h.p(t, 0.4, 0.8, 'inOut')})`;
        ay.style.transform = `scaleY(${h.p(t, 0.5, 0.8, 'inOut')})`;
        mx.style.opacity = my.style.opacity = h.p(t, 1.1, 0.5);
        qs.forEach((q, i) => { q.style.opacity = h.p(t, 1.2 + i * 0.15, 0.5); });
        const lit = h.p(t, 3.4, 0.5, 'back');
        const lk = h.p(t, 3.4, 0.5);
        qw.style.opacity = lk;
        if (qs[0]) qs[0].style.color = lk > 0.5 ? 'var(--accent)' : 'var(--muted)';
        for (const e of dots) {
          const k = h.p(t, 1.8 + e.i * 0.17, 0.6, 'back');
          const hl = e.i === hi;
          const dim = hl ? 1 : 1 - 0.5 * lk;
          e.d.style.opacity = cl(k * 2) * dim;
          e.d.style.transform = `translateY(${(1 - k) * -60}px) scale(${hl ? 1 + 0.5 * lit : 1})`;
          e.d.style.background = hl && lk > 0.3 ? 'var(--accent)' : 'var(--muted)';
          e.d.style.boxShadow = hl ? `0 0 0 ${12 * lk}px color-mix(in srgb, var(--accent) 25%, transparent)` : 'none';
        }
        if (labelEl) h.rise(labelEl, h.p(t, 3.7, 0.5, 'back'), 10);
      };
    },
  });

  /* ---------- e07 outline statement ---------- */
  MG.add({
    id: 'e07-outline-statement', cat: 'Emphasis', title: 'Outline statement', dur: 5,
    desc: 'A two-line statement: a rounded outline draws around the first phrase and it is struck through, then an accent outline draws around the second.',
    props: { lines: ['Stop hiring more people.', 'Start building better systems.'], strike: 0 },
    build(root, h, P) {
      const lines = A(P.lines, ['Say one thing.']).slice(0, 3).map(String);
      const strike = P.strike === null || P.strike === undefined ? 0 : Number(P.strike);
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: '48px' });
      const pie = k => {
        if (k >= 1) return 'none';
        const c = [[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]];
        const s = Math.max(0.001, k) * 4, i = Math.min(3, Math.floor(s)), f = s - i;
        const pts = ['50% 50%'];
        for (let j = 0; j <= i; j++) pts.push(`${c[j][0]}% ${c[j][1]}%`);
        pts.push(`${c[i][0] + (c[i + 1][0] - c[i][0]) * f}% ${c[i][1] + (c[i + 1][1] - c[i][1]) * f}%`);
        return `polygon(${pts.join(',')})`;
      };
      const els = lines.map((l, i) => {
        const struck = i === strike;
        const wrap = h.el(area, 'div', '', '', { display: 'flex' });
        const ph = h.el(wrap, 'span', '', '', { position: 'relative', display: 'inline-block', padding: '14px 30px', font: '700 clamp(44px, 6.4cqw, 100px)/1.12 var(--font-head)', letterSpacing: '-0.01em' });
        const txt = h.el(ph, 'span', '', h.esc(l), { position: 'relative' });
        const out = h.el(ph, 'span', '', '', { position: 'absolute', inset: 0, border: `7px solid ${struck ? 'var(--ink)' : 'var(--accent)'}`, borderRadius: '30px', opacity: 0 });
        const line = h.el(ph, 'span', '', '', { position: 'absolute', left: '22px', right: '22px', top: '52%', height: '9px', borderRadius: '5px', background: 'var(--accent)', transformOrigin: '0 50%', transform: 'scaleX(0)' });
        return { struck, ph, txt, out, line, i, base: 0.2 + i * 1.9 };
      });
      return t => {
        for (const e of els) {
          const a = h.p(t, e.base, 0.5);
          h.rise(e.txt, a, 30);
          const k = h.p(t, e.base + 0.5, 0.9, 'inOut');
          e.out.style.opacity = k > 0 ? 1 : 0;
          e.out.style.clipPath = pie(k);
          if (e.struck) {
            const s = h.p(t, e.base + 1.5, 0.4, 'inOut');
            e.line.style.transform = `scaleX(${s})`;
            e.txt.style.opacity = a * (1 - 0.55 * s);
            e.out.style.opacity = (k > 0 ? 1 : 0) * (1 - 0.6 * s);
          }
        }
      };
    },
  });

  /* ---------- x04 task split ---------- */
  MG.add({
    id: 'x04-task-split', cat: 'Explain', title: 'Task split to agents', dur: 5.2,
    desc: 'One task card splits through drawn connectors into 3-4 sub-task chips; each gets an agent tag and a tick.',
    props: { title: 'Design one task for agents', sub: 'Split it, assign it, check it', task: 'Launch the spring promo campaign', subtasks: ['Research competitor offers', 'Write the email sequence', 'Design the visuals', 'Schedule the posts'] },
    build(root, h, P) {
      const V = h.vertical();
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const subs = A(P.subtasks, ['Part one', 'Part two', 'Part three']).slice(0, 4).map(String);
      const n = subs.length;
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: 0 });
      const task = h.el(area, 'div', 'mg-tile', `<div class="mg-mono mg-accent" style="font-size:24px;letter-spacing:.14em;font-weight:700">TASK</div><div style="font-size:${V ? 38 : 48}px;font-weight:700;margin-top:8px;line-height:1.1">${h.esc(P.task)}</div>`, { alignSelf: 'center', textAlign: 'center', maxWidth: '100%', borderColor: 'var(--ink)', background: 'var(--card)' });
      const svg = h.svg(null, 'svg', { viewBox: '0 0 1000 120', preserveAspectRatio: 'none', style: 'width:100%;height:120px;overflow:visible;display:block' });
      area.appendChild(svg);
      const paths = subs.map((_, i) => {
        const cx = ((i + 0.5) / n) * 1000;
        const p = h.svg(svg, 'path', { d: `M500,0 V50 H${cx} V120`, fill: 'none', stroke: 'var(--muted)', 'stroke-width': 4, 'stroke-linejoin': 'round' });
        h.prepDraw(p);
        return p;
      });
      const rowEl = h.el(area, 'div', '', '', { display: 'flex', gap: V ? '10px' : '20px', alignItems: 'stretch' });
      const chips = subs.map((s, i) => {
        const c = h.el(rowEl, 'div', 'mg-tile', '', { flex: 1, minWidth: 0, padding: V ? '16px 12px' : '24px 22px', display: 'flex', flexDirection: 'column', gap: '14px' });
        const top = h.el(c, 'div', '', '', { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' });
        h.el(top, 'div', 'mg-mono mg-pill', `AGENT ${i + 1}`, { fontSize: V ? '16px' : '20px', padding: V ? '6px 10px' : '8px 16px', letterSpacing: '.06em' });
        const tk = h.svg(null, 'svg', { viewBox: '0 0 44 44', style: `width:${V ? 34 : 44}px;height:${V ? 34 : 44}px;flex:none;overflow:visible` });
        top.appendChild(tk);
        h.svg(tk, 'circle', { cx: 22, cy: 22, r: 19, fill: 'none', stroke: 'var(--line)', 'stroke-width': 4 });
        const bg = h.svg(tk, 'circle', { cx: 22, cy: 22, r: 21, fill: 'var(--accent)', style: 'transform-origin:22px 22px;transform:scale(0)' });
        const ck = h.svg(tk, 'path', { d: 'M12,23 L19,30 L32,14', fill: 'none', stroke: 'var(--on-accent)', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        h.prepDraw(ck);
        h.el(c, 'div', '', h.esc(s), { fontSize: V ? '22px' : '30px', fontWeight: 600, lineHeight: 1.15 });
        return { c, bg, ck, i };
      });
      return t => {
        head(t);
        h.rise(task, h.p(t, 0.4, 0.5, 'back'), 24);
        paths.forEach((p, i) => h.draw(p, h.p(t, 1.1 + i * 0.12, 0.8, 'inOut')));
        chips.forEach(e => {
          h.rise(e.c, h.p(t, 1.7 + e.i * 0.25, 0.5, 'back'), 30);
          const k = h.p(t, 3.0 + e.i * 0.4, 0.4, 'back');
          e.bg.style.transform = `scale(${k})`;
          h.draw(e.ck, h.p(t, 3.15 + e.i * 0.4, 0.3));
          e.c.style.borderColor = k > 0.5 ? 'var(--accent)' : 'var(--line)';
        });
      };
    },
  });

  /* ---------- e08 flicker title ---------- */
  MG.add({
    id: 'e08-flicker-title', cat: 'Emphasis', title: 'Flicker title', dur: 5,
    desc: 'A hero title flickers on letter by letter like a neon sign, then the subtitle types in with a blinking cursor.',
    props: { kicker: 'Hot take', title: 'Your next client is already watching', sub: 'Short video is your new front door.' },
    build(root, h, P) {
      const V = h.vertical();
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: '30px' });
      const kick = P.kicker ? h.el(area, 'div', 'mg-mono mg-accent', h.esc(P.kicker), { fontSize: '30px', letterSpacing: '.22em', textTransform: 'uppercase', fontWeight: 700 }) : null;
      const ttl = h.el(area, 'h1', '', '', { margin: 0, font: `700 clamp(56px, ${V ? 12 : 8.4}cqw, 170px)/1.02 var(--font-head)`, letterSpacing: '-0.02em' });
      const title = String(P.title ?? '');
      const chars = [];
      title.split(' ').forEach((w, wi, arr) => {
        const ws = h.el(ttl, 'span', '', '', { display: 'inline-block', whiteSpace: 'nowrap' });
        for (const ch of w) chars.push(h.el(ws, 'span', '', h.esc(ch), { display: 'inline-block' }));
        if (wi < arr.length - 1) ttl.appendChild(document.createTextNode(' '));
      });
      const n = chars.length, step = Math.min(0.05, 1.6 / Math.max(1, n));
      const subTxt = String(P.sub ?? '');
      const subEl = h.el(area, 'div', 'mg-mono mg-muted', '', { fontSize: V ? '30px' : '36px', minHeight: '1.3em' });
      const st = Math.min(0.5 + n * step + 0.5, 3.0);
      const sd = Math.min(subTxt.length * 0.035, Math.max(0.5, 4.5 - st));
      const sTx = h.el(subEl, 'span');
      const cur = h.el(subEl, 'span', '', '', { display: 'inline-block', width: '0.5em', height: '1em', background: 'var(--accent)', verticalAlign: '-0.12em', marginLeft: '4px' });
      return t => {
        if (kick) h.rise(kick, h.p(t, 0.1, 0.4), 12);
        chars.forEach((c, i) => {
          const s = t - (0.5 + i * step);
          let o = 1;
          if (s < 0) o = 0; else if (s < 0.5) o = fr(i * 13.1 + Math.floor(s * 28)) > 0.42 ? 1 : 0.1;
          c.style.opacity = o;
          const g = s >= 0 && s < 0.9 ? 1 - s / 0.9 : 0;
          c.style.textShadow = g > 0 ? `0 0 ${(26 * g).toFixed(1)}px var(--accent)` : 'none';
          c.style.color = s >= 0 && s < 0.5 && o === 1 ? 'var(--accent)' : '';
        });
        const k = cl((t - st) / sd);
        sTx.textContent = subTxt.slice(0, Math.round(subTxt.length * k));
        cur.style.opacity = t < st - 0.1 ? 0 : (k < 1 ? 1 : (Math.floor(t * 2.4) % 2 === 0 ? 1 : 0));
      };
    },
  });

  /* ---------- d11 before/after lines ---------- */
  MG.add({
    id: 'd11-before-after-lines', cat: 'Data', title: 'Before / after lines', dur: 5.2,
    desc: 'Two lines draw together, a muted dashed "before" and an accent "after"; the gap between them is shaded and labelled with the gain.',
    props: { title: 'Enquiries per month', sub: 'Before and after we started posting video', beforeLabel: 'Before video', afterLabel: 'After video', before: [32, 34, 31, 38, 36, 40, 39, 42], after: [30, 38, 52, 63, 74, 82, 91, 104], labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'], gain: '+64%' },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const bef = A(P.before, [10, 12, 11]).map(Number), aft = A(P.after, [10, 20, 30]).map(Number);
      const n = Math.min(bef.length, aft.length);
      const b = bef.slice(0, n), a = aft.slice(0, n);
      const labels = A(P.labels, []).map(String);
      const mxv = Math.max(...b, ...a, 1) * 1.1;
      const X = i => (i / Math.max(1, n - 1)) * 1200, Y = v => 500 - (v / mxv) * 470;
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', alignItems: 'center', gap: '20px' });
      const outer = h.el(area, 'div', '', '', { width: 'min(100%, 125cqh)' });
      const legend = h.el(outer, 'div', '', '', { display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '18px' });
      const chip = (txt, sw) => h.el(legend, 'div', 'mg-pill', `<span style="display:inline-block;width:38px;height:0;border-top:${sw}"></span>${h.esc(txt)}`, { fontSize: '26px', background: 'var(--card-2)', border: '2px solid var(--line)' });
      const c1 = chip(P.beforeLabel ?? 'Before', '5px dashed var(--muted)');
      const c2 = chip(P.afterLabel ?? 'After', '7px solid var(--accent)');
      const wrap = h.el(outer, 'div', '', '', { position: 'relative', width: '100%', aspectRatio: '1200 / 520' });
      const svg = h.svg(null, 'svg', { viewBox: '0 0 1200 520', style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible' });
      wrap.appendChild(svg);
      for (let i = 0; i <= 4; i++) h.svg(svg, 'line', { x1: 0, x2: 1200, y1: 30 + i * 117.5, y2: 30 + i * 117.5, stroke: 'var(--line)', 'stroke-width': 2 });
      const gap = h.svg(svg, 'polygon', { points: a.map((v, i) => `${X(i)},${Y(v)}`).concat(b.map((v, i) => `${X(i)},${Y(v)}`).reverse()).join(' '), fill: 'var(--accent-soft)', opacity: 0 });
      const lb = h.svg(svg, 'path', { d: b.map((v, i) => `${i ? 'L' : 'M'}${X(i)},${Y(v)}`).join(' '), fill: 'none', stroke: 'var(--muted)', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const la = h.svg(svg, 'path', { d: a.map((v, i) => `${i ? 'L' : 'M'}${X(i)},${Y(v)}`).join(' '), fill: 'none', stroke: 'var(--accent)', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      h.prepDraw(lb); h.prepDraw(la);
      const db = h.svg(svg, 'circle', { cx: X(n - 1), cy: Y(b[n - 1]), r: 11, fill: 'var(--muted)', opacity: 0 });
      const da = h.svg(svg, 'circle', { cx: X(n - 1), cy: Y(a[n - 1]), r: 14, fill: 'var(--accent)', opacity: 0 });
      const lerpAt = (arr, f) => { const x = f * (n - 1), i0 = Math.min(n - 2, Math.floor(x)); return arr[i0] + (arr[i0 + 1] - arr[i0]) * (x - i0); };
      const fx = 0.84, midY = Y((lerpAt(a, fx) + lerpAt(b, fx)) / 2) / 520;
      const gain = h.el(wrap, 'div', 'mg-pill', h.esc(P.gain), { position: 'absolute', left: `${fx * 100}%`, top: `${midY * 100}%`, transform: 'translate(-50%,-50%)', background: 'var(--accent)', color: 'var(--on-accent)', fontSize: '44px', fontFamily: 'var(--font-mono)', fontWeight: 700, opacity: 0 });
      const lab = h.el(outer, 'div', 'mg-mono mg-muted', '', { position: 'relative', height: '40px', marginTop: '10px', fontSize: '24px' });
      labels.slice(0, n).forEach((l, i) => h.el(lab, 'span', '', h.esc(l), { position: 'absolute', left: `${(i / Math.max(1, n - 1)) * 100}%`, transform: 'translateX(-50%)' }));
      const dashed = k => {
        const seg = 0.034, full = Math.floor(k / seg), rem = k - full * seg;
        let s = '0.02 0.014 '.repeat(full) + `${Math.min(0.02, Math.max(0.0001, rem))} 3`;
        if (k <= 0) s = '0 3';
        return s;
      };
      return t => {
        head(t);
        h.rise(legend, h.p(t, 0.3, 0.5), 14);
        const k = h.p(t, 0.7, 2.4, 'inOut');
        h.draw(la, k);
        lb.style.strokeDasharray = k >= 1 ? '0.02 0.014' : dashed(k);
        lb.style.strokeDashoffset = 0;
        db.setAttribute('opacity', k >= 1 ? 1 : 0); da.setAttribute('opacity', k >= 1 ? 1 : 0);
        gap.setAttribute('opacity', h.p(t, 3.2, 0.7));
        h.pop(gain, h.p(t, 3.7, 0.5, 'back'));
        gain.style.transform = `translate(-50%,-50%) scale(${0.6 + 0.4 * h.p(t, 3.7, 0.5, 'back')})`;
      };
    },
  });

  /* ---------- d12 percent ring ---------- */
  MG.add({
    id: 'd12-percent-ring', cat: 'Data', title: 'Percent ring', dur: 4.5,
    desc: 'A big ring fills to the target percentage while the number counts up in the middle and a caption lands underneath.',
    props: { title: 'Client satisfaction', sub: 'Post-project survey, last 12 months', value: 87, caption: 'of clients would refer us to a friend' },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const v = cl(Number(P.value) || 0, 0, 100);
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { gap: '24px', alignItems: 'center' });
      const box = h.el(area, 'div', '', '', { position: 'relative', flex: 1, minHeight: 0, width: '100%' });
      const inner = h.el(box, 'div', 'mg-center', '', { position: 'absolute', inset: 0 });
      const svg = h.svg(null, 'svg', { viewBox: '0 0 200 200', style: 'height:100%;width:auto;max-width:100%;aspect-ratio:1/1;overflow:visible' });
      inner.appendChild(svg);
      h.svg(svg, 'circle', { cx: 100, cy: 100, r: 84, fill: 'none', stroke: 'var(--line)', 'stroke-width': 20 });
      const ring = h.svg(svg, 'circle', { cx: 100, cy: 100, r: 84, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 20, 'stroke-linecap': 'round', transform: 'rotate(-90 100 100)' });
      h.prepDraw(ring);
      const num = h.el(inner, 'div', 'mg-big', '0%', { position: 'absolute', fontSize: 'min(21cqw, 17cqh)', textAlign: 'center' });
      const cap = h.el(area, 'div', 'mg-muted', h.esc(P.caption), { fontSize: '36px', textAlign: 'center', maxWidth: '90%' });
      return t => {
        head(t);
        h.rise(box, h.p(t, 0.2, 0.4, 'out'), 0);
        const k = h.p(t, 0.6, 2.4, 'inOut');
        h.draw(ring, (v / 100) * k);
        num.textContent = Math.round(v * k) + '%';
        num.style.color = k >= 1 ? 'var(--accent)' : '';
        h.rise(cap, h.p(t, 2.8, 0.5), 20);
      };
    },
  });

  /* ---------- d13 money counter ---------- */
  MG.add({
    id: 'd13-money-counter', cat: 'Data', title: 'Money odometer', dur: 4.6,
    desc: 'Each digit rolls like an odometer until the revenue figure lands, with a strip of month labels lighting up underneath.',
    props: { title: 'Revenue from video clients', sub: 'Closed deals that started on a reel', value: 24800, currency: '€', months: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', alignItems: 'center', gap: '48px' });
      const odo = h.el(area, 'div', 'mg-big', '', { display: 'flex', alignItems: 'center', fontSize: 'min(19cqw, 26cqh)', lineHeight: 1, fontVariantNumeric: 'tabular-nums' });
      const str = String(P.currency ?? '') + h.num(Number(P.value) || 0);
      const cols = [];
      let di = 0;
      for (const ch of str) {
        if (/\d/.test(ch)) {
          const col = h.el(odo, 'span', '', '', { display: 'inline-block', width: '0.62em', height: '1em', overflow: 'hidden', flex: 'none' });
          const strip = h.el(col, 'div');
          for (let r = 0; r < 20; r++) h.el(strip, 'div', '', String(r % 10), { height: '1em', lineHeight: '1em', textAlign: 'center' });
          cols.push({ col, strip, d: Number(ch), i: di++ });
        } else {
          const s = h.el(odo, 'span', '', h.esc(ch), { display: 'inline-block', color: ch === ',' ? 'var(--muted)' : 'var(--accent)', padding: ch === ',' ? '0 0.02em' : '0 0.08em 0 0', alignSelf: 'center' });
          cols.push({ s, i: di });
        }
      }
      const ms = A(P.months, []).slice(0, 8).map(String);
      const strip = h.el(area, 'div', 'mg-row', '', { gap: '14px', flexWrap: 'wrap', justifyContent: 'center' });
      const chips = ms.map((m, i) => h.el(strip, 'div', 'mg-mono', h.esc(m), { padding: '12px 26px', borderRadius: '14px', border: '2px solid var(--line)', background: 'var(--card-2)', fontSize: '28px', fontWeight: 600, color: 'var(--muted)' }));
      return t => {
        head(t);
        for (const c of cols) {
          if (c.strip) {
            const k = h.p(t, 0.5 + c.i * 0.14, 2.1, 'out');
            c.strip.style.transform = `translateY(${-(c.d + 10) * k}em)`;
          } else h.rise(c.s, h.p(t, 0.3, 0.4), 10);
        }
        odo.style.color = t > 2.9 ? 'var(--ink)' : 'var(--ink)';
        chips.forEach((c, i) => {
          const k = h.p(t, 2.5 + i * 0.2, 0.4);
          const last = i === chips.length - 1;
          h.rise(c, k, 14);
          c.style.color = k > 0.5 ? (last ? 'var(--on-accent)' : 'var(--ink)') : 'var(--muted)';
          c.style.background = k > 0.5 && last ? 'var(--accent)' : 'var(--card-2)';
          c.style.borderColor = k > 0.5 && last ? 'var(--accent)' : 'var(--line)';
        });
      };
    },
  });
})();
