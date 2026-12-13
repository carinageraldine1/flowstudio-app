/* Core templates (hand-built reference set). Each one shows a pattern the batches follow. */

/* ---------- DATA ---------- */
MG.add({
  id: 'd01-hero-stat', cat: 'Data', title: 'Hero stat', dur: 4,
  desc: 'A single number counts up from zero, a delta pill pops in and a sparkline draws underneath.',
  props: { title: 'Enquiries from short video', sub: 'Last 90 days, one consultancy', value: 172, prefix: '', suffix: '', pill: '▲ 38% vs last quarter' },
  build(root, h, P) {
    const head = h.head(root, h.esc(P.title), h.esc(P.sub));
    const wrap = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: '28px' });
    const row = h.el(wrap, 'div', 'mg-row', '', { alignItems: 'flex-end', gap: '40px', flexWrap: 'wrap' });
    const big = h.el(row, 'div', 'mg-big', '0');
    const pill = h.el(row, 'div', 'mg-pill', h.esc(P.pill), { marginBottom: '34px', background: 'var(--accent)', color: 'var(--on-accent)' });
    const svg = h.svg(wrap, 'svg', { viewBox: '0 0 1000 160', preserveAspectRatio: 'none', style: 'width:100%;height:150px;overflow:visible' });
    const pts = [12, 18, 15, 26, 22, 34, 31, 45, 52, 49, 66, 78, 74, 92, 110, 128];
    const d = pts.map((v, i) => `${i ? 'L' : 'M'}${(i / (pts.length - 1)) * 1000},${150 - v}`).join(' ');
    const area = h.svg(svg, 'path', { d: d + ' L1000,160 L0,160 Z', fill: 'var(--accent-soft)' });
    const line = h.svg(svg, 'path', { d, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 6, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' });
    h.prepDraw(line);
    return t => {
      head(t);
      const k = h.p(t, 0.4, 2, 'out');
      big.textContent = P.prefix + h.num(Number(P.value) * k) + P.suffix;
      h.rise(big, h.p(t, 0.3, 0.4), 30);
      if (P.pill) h.pop(pill, h.p(t, 2.2, 0.5, 'back')); else pill.style.opacity = 0;
      h.draw(line, h.p(t, 0.6, 2.2, 'inOut'));
      area.style.opacity = h.p(t, 1.6, 1);
    };
  },
});

MG.add({
  id: 'd02-bar-week', cat: 'Data', title: 'Weekly bars', dur: 4.2,
  desc: 'Seven bars grow in sequence, values tick up and the best day lights up in the accent colour.',
  build(root, h) {
    const head = h.head(root, 'Calls booked per weekday', 'After posting 3 videos a week');
    const chart = h.el(root, 'div', 'mg-fill mg-row', '', { alignItems: 'flex-end', gap: '3%', paddingTop: '30px' });
    const data = [['Mon', 6], ['Tue', 9], ['Wed', 14], ['Thu', 11], ['Fri', 8], ['Sat', 3], ['Sun', 2]];
    const max = 14;
    const bars = data.map(([lab, v], i) => {
      const col = h.el(chart, 'div', 'mg-col', '', { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center', gap: '14px' });
      const val = h.el(col, 'div', 'mg-mono', '0', { fontSize: '30px', fontWeight: 600 });
      const bar = h.el(col, 'div', '', '', { width: '100%', borderRadius: '14px 14px 4px 4px', background: v === max ? 'var(--accent)' : 'var(--accent-mid)', height: '0%' });
      h.el(col, 'div', 'mg-muted', lab, { fontSize: '28px' });
      return { bar, val, v, i };
    });
    return t => {
      head(t);
      for (const b of bars) {
        const k = h.p(t, 0.5 + b.i * 0.18, 0.9, 'back');
        b.bar.style.height = `calc(${(b.v / max) * 100 * Math.max(0, k)}% - 90px)`;
        b.val.textContent = Math.round(b.v * Math.min(1, Math.max(0, k)));
        b.val.style.opacity = h.p(t, 0.6 + b.i * 0.18, 0.4);
        if (b.v === max) { const g = h.p(t, 2.4, 0.5); b.bar.style.boxShadow = `0 0 ${50 * g}px color-mix(in srgb, var(--accent) ${60 * g}%, transparent)`; b.val.style.color = g > 0.5 ? 'var(--accent)' : ''; }
      }
    };
  },
});

MG.add({
  id: 'd03-line-trend', cat: 'Data', title: 'Trend line', dur: 4.5,
  desc: 'Grid fades in, the line draws left to right and a callout pins to the moment things changed.',
  build(root, h) {
    const head = h.head(root, 'Profile visits per week', 'Before and after the first video');
    const box = h.el(root, 'div', 'mg-fill');
    const svg = h.svg(box, 'svg', { viewBox: '0 0 1200 520', preserveAspectRatio: 'none', style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible' });
    const grid = h.svg(svg, 'g', { opacity: 0 });
    for (let i = 0; i <= 4; i++) h.svg(grid, 'line', { x1: 0, x2: 1200, y1: i * 125 + 10, y2: i * 125 + 10, stroke: 'var(--line)', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' });
    const v = [40, 44, 38, 46, 42, 48, 45, 120, 160, 190, 240, 260];
    const X = i => (i / (v.length - 1)) * 1200, Y = n => 510 - n * 1.8;
    const d = v.map((n, i) => `${i ? 'L' : 'M'}${X(i)},${Y(n)}`).join(' ');
    const line = h.svg(svg, 'path', { d, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' });
    h.prepDraw(line);
    const mark = h.svg(svg, 'line', { x1: X(6.5), x2: X(6.5), y1: 0, y2: 520, stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-dasharray': '6 8', 'vector-effect': 'non-scaling-stroke', opacity: 0 });
    const tip = h.el(box, 'div', 'mg-tile', '<b>First video live</b><div class="mg-muted" style="font-size:26px">visits ×4 in 5 weeks</div>', { position: 'absolute', left: '56%', top: '4%', padding: '18px 26px' });
    const dot = h.el(box, 'div', '', '', { position: 'absolute', width: '26px', height: '26px', borderRadius: '50%', background: 'var(--accent)', border: '5px solid var(--card)', transform: 'translate(-50%,-50%)', opacity: 0 });
    return t => {
      head(t);
      grid.setAttribute('opacity', h.p(t, 0.3, 0.6));
      const k = h.p(t, 0.6, 2.6, 'inOut');
      h.draw(line, k);
      const fi = k * (v.length - 1), i0 = Math.floor(fi), f = fi - i0;
      const yv = h.lerp(v[i0], v[Math.min(i0 + 1, v.length - 1)], f);
      dot.style.left = (fi / (v.length - 1)) * 100 + '%';
      dot.style.top = (Y(yv) / 520) * 100 + '%';
      dot.style.opacity = k > 0 ? 1 : 0;
      mark.setAttribute('opacity', h.p(t, 2.2, 0.4));
      h.rise(tip, h.p(t, 2.4, 0.5, 'back'), 20);
    };
  },
});

/* ---------- PROCESS ---------- */
MG.add({
  id: 'p01-numbered-steps', cat: 'Process', title: 'Numbered steps', dur: 5,
  desc: 'A rail draws across, numbered nodes light up one by one and each step card rises under its node. 2-4 steps.',
  props: { title: 'Client onboarding, automated', sub: 'Four steps, no manual work', steps: [['Form sent', 'Lead fills in the intake form'], ['Call booked', 'Calendar link, auto reminder'], ['Proposal', 'Drafted from the call notes'], ['Signed', 'E-sign + invoice in one go']], tags: ['T+0:00', 'T+0:04', 'T+1:20', 'T+2:05'] },
  build(root, h, P) {
    const head = h.head(root, h.esc(P.title), h.esc(P.sub));
    const steps = P.steps.slice(0, 4).map(s => Array.isArray(s) ? s : [s, '']);
    const n = steps.length, slot = 100 / n, tags = P.tags || [];
    const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: '30px' });
    const rail = h.el(area, 'div', '', '', { position: 'relative', height: '70px' });
    const track = h.el(rail, 'div', '', '', { position: 'absolute', left: '6%', right: '6%', top: '33px', height: '4px', background: 'var(--line)' });
    const fill = h.el(track, 'div', '', '', { height: '100%', width: '0%', background: 'var(--accent)' });
    const cards = h.el(area, 'div', 'mg-row', '', { gap: '2.4%' });
    const nodes = steps.map(([a, b], i) => {
      const nd = h.el(rail, 'div', 'mg-center', String(i + 1), { position: 'absolute', left: `${slot / 2 + i * slot}%`, top: 0, width: '70px', height: '70px', marginLeft: '-35px', borderRadius: '50%', background: 'var(--card)', border: '4px solid var(--line)', fontWeight: 700, fontSize: '32px' });
      const V = h.vertical();
      const c = h.el(cards, 'div', 'mg-tile', `<div style="font-weight:700;font-size:${V ? 28 : 38}px">${h.esc(a)}</div>${b ? `<div class="mg-muted" style="font-size:${V ? 21 : 27}px;margin-top:8px">${h.esc(b)}</div>` : ''}${tags[i] ? `<div class="mg-mono mg-accent" style="font-size:22px;margin-top:22px">${h.esc(tags[i])}</div>` : ''}`, { flex: 1, minWidth: 0, padding: V ? '18px 16px' : '' });
      return { n: nd, c, i };
    });
    return t => {
      head(t);
      const k = h.p(t, 0.6, 3.2, 'inOut');
      fill.style.width = k * 100 + '%';
      for (const s of nodes) {
        const at = 0.6 + s.i * (3.8 / n);
        const on = h.p(t, at, 0.35);
        s.n.style.background = on > 0.5 ? 'var(--accent)' : 'var(--card)';
        s.n.style.color = on > 0.5 ? 'var(--on-accent)' : 'var(--ink)';
        s.n.style.borderColor = on > 0.5 ? 'var(--accent)' : 'var(--line)';
        s.n.style.transform = `scale(${1 + 0.25 * Math.sin(Math.PI * on)})`;
        h.rise(s.c, h.p(t, at + 0.1, 0.5), 40);
        s.c.style.borderColor = on > 0.5 ? 'var(--accent)' : 'var(--line)';
      }
    };
  },
});

/* ---------- COMPARE ---------- */
MG.add({
  id: 'c01-before-after', cat: 'Compare', title: 'Before / after wipe', dur: 4.5,
  desc: 'A divider sweeps across the frame revealing the "after" panel over the "before" one, then settles at the middle.',
  build(root, h) {
    const V = h.vertical();
    const head = h.head(root, 'Your week, before and after', 'Same consultant, same clients');
    const box = h.el(root, 'div', 'mg-fill', '', { borderRadius: '22px', overflow: 'hidden', border: '2px solid var(--line)' });
    const panel = (cls, label, rows, bg, fg) => {
      const p = h.el(box, 'div', cls, '', { position: 'absolute', inset: 0, background: bg, color: fg, padding: V ? '26px 34px' : '40px 48px', display: 'flex', flexDirection: 'column', gap: V ? '8px' : '18px' });
      h.el(p, 'div', 'mg-mono', label, { fontSize: '24px', letterSpacing: '.12em', opacity: 0.75 });
      rows.forEach(([a, b]) => h.el(p, 'div', '', `<span style="display:inline-block;min-width:5.2em;font-weight:700">${b}</span>${a}`, { fontSize: V ? '28px' : '34px' }));
      return p;
    };
    panel('', 'BEFORE', [['chasing referrals', '9 h'], ['writing proposals', '6 h'], ['posting', '0 h']], 'var(--card-2)', 'var(--muted)');
    const after = panel('', 'AFTER', [['client work', '14 h'], ['1 filming session', '1 h'], ['inbound calls', '5']], 'var(--accent)', 'var(--on-accent)');
    // content lives in the second half, so it reads when the divider settles at 50%
    if (V) after.style.paddingTop = 'calc(50% + 24px)'; else after.style.paddingLeft = 'calc(50% + 48px)';
    const bar = h.el(box, 'div', '', `<div style="position:absolute;top:50%;left:50%;width:64px;height:64px;margin:-32px;border-radius:50%;background:var(--card);box-shadow:0 6px 20px var(--shadow);display:grid;place-items:center;font-size:28px;color:var(--ink)">${V ? '⇅' : '⇆'}</div>`,
      V ? { position: 'absolute', left: 0, right: 0, height: '6px', marginTop: '-3px', background: 'var(--card)' } : { position: 'absolute', top: 0, bottom: 0, width: '6px', marginLeft: '-3px', background: 'var(--card)' });
    return t => {
      head(t);
      // sweep 0 → 100% → settle 50%
      const a = h.p(t, 0.6, 1.4, 'inOut'), b = h.p(t, 2.3, 1, 'inOut');
      const x = 100 - (a * 100 - b * 50);
      after.style.clipPath = V ? `inset(${x}% 0 0 0)` : `inset(0 0 0 ${x}%)`;
      bar.style[V ? 'top' : 'left'] = x + '%';
      bar.style.opacity = h.p(t, 0.5, 0.2);
    };
  },
});

/* ---------- UI ---------- */
MG.add({
  id: 'u01-notifications', cat: 'UI', title: 'Notification stack', dur: 4.5,
  desc: 'Phone-style notifications drop in one after another, pushing the older ones down; a counter badge ticks up.',
  build(root, h) {
    const head = h.head(root, 'What a good week looks like', 'Notifications after one post');
    const area = h.el(root, 'div', 'mg-fill mg-center');
    const stack = h.el(area, 'div', '', '', { position: 'relative', width: 'min(820px, 100%)', height: '100%' });
    const badge = h.el(root, 'div', 'mg-center', '0', { position: 'absolute', right: '80px', top: '72px', width: '96px', height: '96px', borderRadius: '50%', background: 'var(--accent)', color: 'var(--on-accent)', fontWeight: 700, fontSize: '44px' });
    const notes = [
      ['Calendly', 'New call booked: Thu 10:30', 'now'],
      ['Instagram', '@ana.legal sent you a message', '2m'],
      ['Gmail', 'Re: proposal for Q1 — "let’s do it"', '9m'],
      ['LinkedIn', '14 people viewed your profile', '21m'],
      ['Stripe', 'Payment received €1,200', '1h'],
    ];
    const els = notes.map(([app, msg, ago], i) => h.el(stack, 'div', 'mg-tile', `<div style="display:flex;justify-content:space-between;font-size:24px" class="mg-muted"><span class="mg-mono">${app.toUpperCase()}</span><span>${ago}</span></div><div style="font-size:34px;font-weight:600;margin-top:6px">${msg}</div>`, { position: 'absolute', left: 0, right: 0, top: 0, background: 'var(--card)', boxShadow: '0 14px 34px -14px var(--shadow)' }));
    return t => {
      head(t);
      let count = 0;
      const n = els.length;
      els.forEach((el, i) => {
        const order = n - 1 - i; // last in array arrives first
        const at = 0.5 + order * 0.6;
        const k = h.p(t, at, 0.5, 'back');
        if (t >= at) count++;
        // how many arrived after this one → push down
        let shift = 0;
        for (let j = order + 1; j < n; j++) shift += h.p(t, 0.5 + j * 0.6, 0.5, 'out');
        el.style.opacity = Math.min(1, k * 1.5) * (1 - Math.max(0, shift - 2.4));
        el.style.transform = `translateY(${-60 * (1 - k) + shift * 150}px) scale(${1 - shift * 0.04})`;
        el.style.zIndex = 10 + order;
      });
      badge.textContent = count;
      badge.style.transform = `scale(${1 + 0.15 * Math.max(0, Math.sin(((t - 0.5) % 0.6) / 0.6 * Math.PI)) * (count < n ? 1 : 0)})`;
    };
  },
});

/* ---------- EMPHASIS ---------- */
MG.add({
  id: 'e01-kinetic-quote', cat: 'Emphasis', title: 'Kinetic quote', dur: 4.5,
  desc: 'Words land one at a time; the key phrase gets an accent marker sweep behind it.',
  props: { kicker: '— WHAT CLIENTS ACTUALLY BUY', text: 'Stop hiring more people. Start building better systems.', key: 'Start building better systems.' },
  build(root, h, P) {
    const box = h.el(root, 'div', 'mg-fill mg-center', '', { flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' });
    if (P.kicker) h.el(box, 'div', 'mg-mono mg-muted', h.esc(P.kicker), { fontSize: '26px', letterSpacing: '.12em', marginBottom: '30px' });
    const q = h.el(box, 'div', '', '', { font: '600 calc(104px * var(--head-scale))/1.08 var(--font-head)', letterSpacing: '-0.01em' });
    const all = String(P.text).split(/\s+/).filter(Boolean);
    const kw = String(P.key || '').split(/\s+/).filter(Boolean);
    let k0 = -1;
    for (let i = 0; kw.length && i + kw.length <= all.length; i++) if (kw.every((w, j) => all[i + j] === w)) k0 = i;
    const key = new Set(k0 < 0 ? [] : kw.map((_, j) => String(k0 + j)));
    const words = all.map((w, i) => {
      const s = h.el(q, 'span', '', h.esc(w), { display: 'inline-block', position: 'relative', marginRight: '0.24em', padding: '0 .06em' });
      if (key.has(String(i))) {
        const m = h.el(s, 'span', '', '', { position: 'absolute', left: 0, right: 0, bottom: '0.08em', height: '0.42em', background: 'var(--accent-mid)', zIndex: -1, transformOrigin: 'left', transform: 'scaleX(0)' });
        s.style.zIndex = 0; s._m = m;
      }
      return s;
    });
    q.style.position = 'relative'; q.style.zIndex = 0;
    return t => {
      words.forEach((w, i) => {
        const k = h.p(t, 0.3 + i * 0.18, 0.45, 'back');
        w.style.opacity = Math.min(1, k * 1.4);
        w.style.transform = `translateY(${(1 - k) * 50}px)`;
        const at = 0.3 + all.length * 0.18 + 0.25;
        if (w._m) w._m.style.transform = `scaleX(${h.p(t, at + (i - k0) * 0.22, 0.4, 'inOut')})`;
      });
    };
  },
});

MG.add({
  id: 'e02-lower-third', cat: 'Emphasis', title: 'Lower third', dur: 4,
  desc: 'Accent bar wipes in, name and role slide out of it, then a small tag drops in. Sits low-left like a broadcast name strap.',
  props: { name: 'Maria Ionescu', role: 'Founder · Ionescu Tax Advisory', tag: 'Bucharest', placeholder: true },
  build(root, h, P) {
    root.style.justifyContent = 'flex-end';
    const hint = h.el(root, 'div', 'mg-fill mg-center mg-muted mg-mono', P.placeholder ? 'speaker footage' : '', { border: '2px dashed var(--line)', borderRadius: '22px', fontSize: '26px', letterSpacing: '.1em', textTransform: 'uppercase' });
    const strap = h.el(root, 'div', '', '', { position: 'relative', display: 'flex', alignItems: 'stretch', gap: '0', alignSelf: 'flex-start', maxWidth: '100%' });
    const bar = h.el(strap, 'div', '', '', { width: '14px', background: 'var(--accent)', borderRadius: '6px', transformOrigin: 'bottom', transform: 'scaleY(0)' });
    const clip = h.el(strap, 'div', '', '', { overflow: 'hidden', padding: '8px 0 8px 28px' });
    const name = h.el(clip, 'div', '', h.esc(P.name), { font: '700 76px/1 var(--font-head)' });
    const role = h.el(clip, 'div', 'mg-muted', h.esc(P.role), { fontSize: '36px', marginTop: '10px' });
    const tag = h.el(strap, 'div', 'mg-pill', h.esc(P.tag), { alignSelf: 'flex-start', marginLeft: '28px', background: 'var(--accent)', color: 'var(--on-accent)', fontSize: '26px' });
    return t => {
      hint.style.opacity = P.placeholder ? 0.7 : 0;
      bar.style.transform = `scaleY(${h.p(t, 0.2, 0.45, 'out')})`;
      const k1 = h.p(t, 0.55, 0.6), k2 = h.p(t, 0.75, 0.6);
      name.style.transform = `translateX(${(1 - k1) * -110}%)`;
      role.style.transform = `translateX(${(1 - k2) * -110}%)`;
      name.style.opacity = k1; role.style.opacity = k2;
      if (P.tag) h.pop(tag, h.p(t, 1.4, 0.45, 'back')); else tag.style.display = 'none';
    };
  },
});
