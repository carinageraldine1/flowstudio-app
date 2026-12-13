/* Batch K: process & structure. Every graphic explains a mechanism (cause -> effect): a camera that travels
 * month to month, checks that break, a wheel that speeds up, a path that lights up, a card that moves,
 * a wipe that reveals, tools that connect, a plan that fills, a jam that clears, a role that gets automated.
 * Same rules as batches F/G: deterministic update(t), theme CSS variables only, clips end on a still hold. */
(function () {
  const h = MG.h;
  // a card whose own background is cleared, so a world sits straight on the stage background
  const bare = root => { const c = root.parentElement; if (c) Object.assign(c.style, { background: 'transparent', boxShadow: 'none', border: 'none', overflow: 'visible' }); };
  const arr = (a, n) => (Array.isArray(a) ? a : []).slice(0, n);
  // title + a camera world that fits the area under it (static 'fit' camera): diagrams are laid out in world px
  function diagram(root, title, W, H) {
    const hd = h.head(root, h.esc(title));
    const fill = h.el(root, 'div', 'mg-fill');
    const { view, world } = h.world(fill, W, H);
    const cam = h.camera(view, world, [[0, W / 2, H / 2, 'fit']]);
    return { world, tick: t => { hd(t); cam(t); } };
  }
  // box centred on (cx, cy)
  const box = (parent, cx, cy, w, hh, style, html, cls) => h.el(parent, 'div', cls || '', html || '', Object.assign({ position: 'absolute', left: cx - w / 2 + 'px', top: cy - hh / 2 + 'px', width: w + 'px', height: hh + 'px', boxSizing: 'border-box' }, style));
  const svgLayer = (world, W, H) => { const s = h.svg(null, 'svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }); Object.assign(s.style, { left: 0, top: 0, overflow: 'visible' }); world.appendChild(s); return s; };

  /* ---------- k01: milestones on a line, the camera travels month to month ---------- */
  MG.add({
    id: 'k01-timeline-months', cat: 'Process', title: 'Month 1 → 3 → 6 timeline', dur: 6.4,
    desc: 'A long timeline larger than the frame: the camera opens tight on Month 1, the line fills as it travels to Month 3 and Month 6 (each milestone lights up on arrival), then pulls back to show the whole road.',
    props: { milestones: [{ month: 'Month 1', label: 'Foundations', detail: 'Offer, funnel and first 10 calls' }, { month: 'Month 3', label: 'Momentum', detail: 'Steady inbound, 30 leads a month' }, { month: 'Month 6', label: 'Compounding', detail: 'Pipeline full, revenue up 3x' }] },
    build(root, h, P) {
      bare(root);
      const ms = arr(P.milestones, 4).map(m => ({ month: m.month, label: m.label, detail: m.detail }));
      const n = Math.max(1, ms.length), V = h.vertical();
      const GAP = V ? 760 : 900, NW = V ? 590 : 640, NH = V ? 270 : 250;
      const W = V ? 940 : 2 * 520 + (n - 1) * GAP, HH = V ? 2 * 330 + (n - 1) * GAP : 720;
      const { view, world } = h.world(root, W, HH);
      const pos = i => V ? [170, 330 + i * GAP] : [520 + i * GAP, 450];
      const foc = i => V ? [500, pos(i)[1]] : pos(i);
      const [sx, sy] = pos(0), [ex, ey] = pos(n - 1);
      const pad = 300;
      const base = V ? h.el(world, 'div', '', '', { left: sx - 4 + 'px', top: sy - pad + 'px', width: '8px', height: ey - sy + 2 * pad + 'px', background: 'var(--line)', borderRadius: '4px' })
        : h.el(world, 'div', '', '', { left: sx - pad + 'px', top: sy - 4 + 'px', width: ex - sx + 2 * pad + 'px', height: '8px', background: 'var(--line)', borderRadius: '4px' });
      const fill = V ? h.el(world, 'div', '', '', { left: sx - 4 + 'px', top: sy + 'px', width: '8px', height: '0px', background: 'var(--accent)', borderRadius: '4px' })
        : h.el(world, 'div', '', '', { left: sx + 'px', top: sy - 4 + 'px', width: '0px', height: '8px', background: 'var(--accent)', borderRadius: '4px' });
      const els = ms.map((m, i) => {
        const [x, y] = pos(i);
        const dot = box(world, x, y, 52, 52, { borderRadius: '50%', background: 'var(--card)', border: '8px solid var(--line)', zIndex: 2 });
        const card = V ? box(world, x + 60 + NW / 2, y, NW, NH, {}) : box(world, x, y - 70 - NH / 2, NW, NH, {});
        Object.assign(card.style, { background: 'var(--card)', border: '4px solid var(--line)', borderRadius: '30px', padding: '34px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '12px', boxShadow: '0 24px 50px -28px var(--shadow)' });
        h.el(card, 'div', 'mg-mono', h.esc(String(m.month || '').toUpperCase()), { fontSize: '30px', letterSpacing: '.16em', color: 'var(--accent)', fontWeight: 600 });
        h.el(card, 'div', '', h.esc(m.label), { font: '600 58px/1.05 var(--font-head)' });
        h.el(card, 'div', 'mg-muted', h.esc(m.detail), { fontSize: '32px', lineHeight: 1.25 });
        return { dot, card };
      });
      const per = Math.min(1.5, 3.0 / Math.max(1, n - 1)), HOP = per * 0.5, T0 = 0.6, CLOSE = V ? 940 : 800;
      const arrive = i => T0 + i * per;
      const tEnd = arrive(n - 1) + 0.6;
      const keys = [[0, ...foc(0), CLOSE * 1.1], [T0, ...foc(0), CLOSE]];
      for (let i = 1; i < n; i++) { keys.push([arrive(i), ...foc(i), CLOSE]); keys.push([arrive(i) + 0.6, ...foc(i), CLOSE]); }
      if (n === 1) keys.push([tEnd, ...foc(0), CLOSE]);
      keys.push(V ? [tEnd + 1.0, sx + 30 + NW / 2, (sy + ey) / 2, { w: NW + 160, h: ey - sy + NH + 60 }]
                   : [tEnd + 1.0, (sx + ex) / 2, sy - NH / 2 + 10, { w: ex - sx + NW + 60, h: NH + 200 }]);
      const cam = h.camera(view, world, keys);
      return t => {
        cam(t);
        let len = 0;
        for (let i = 1; i < n; i++) len += h.p(t, arrive(i) - HOP, HOP, 'inOut') * GAP;
        if (V) fill.style.height = len + 'px'; else fill.style.width = len + 'px';
        els.forEach((e, i) => {
          const on = i === 0 ? h.p(t, 0.1, 0.4) : h.p(t, arrive(i) - 0.05, 0.3, 'back');
          e.dot.style.borderColor = on > 0.3 ? 'var(--accent)' : 'var(--line)';
          e.dot.style.background = on > 0.3 ? 'var(--accent)' : 'var(--card)';
          e.dot.style.transform = `scale(${1 + 0.25 * Math.sin(h.clamp(on) * Math.PI)})`;
          e.card.style.opacity = 0.35 + 0.65 * h.clamp(on);
          e.card.style.borderColor = on > 0.3 ? 'var(--accent)' : 'var(--line)';
          e.card.style.transform = `translate(${V ? (1 - on) * 24 : 0}px, ${V ? 0 : (1 - on) * 24}px)`;
        });
        root.parentElement.style.opacity = h.p(t, 0, 0.3);
      };
    },
  });

  /* ---------- k02: a checklist whose checks break ---------- */
  MG.add({
    id: 'k02-checklist-breaks', cat: 'Process', title: 'Checks turn into X', dur: 5.6,
    desc: '"What everyone does": a list of ticked boxes, then one by one every check flips over into a cross and the line is struck out, ending on a verdict.',
    props: { title: 'What everyone does', items: ['Post every single day', 'Copy what competitors post', 'Chase every trend', 'Buy a few followers'], verdict: 'None of it brings buyers' },
    build(root, h, P) {
      const V = h.vertical();
      const hd = h.head(root, h.esc(P.title));
      const items = arr(P.items, 5).map(String);
      const list = h.el(root, 'div', 'mg-col', '', { gap: '16px' });
      const rows = items.map(txt => {
        const row = h.el(list, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '26px', padding: V ? '22px 28px' : '14px 30px', background: 'var(--card-2)', border: '3px solid var(--line)', borderRadius: '22px', minHeight: V ? '110px' : '84px', boxSizing: 'border-box' });
        const bx = h.el(row, 'div', '', '✓', { flex: 'none', width: '56px', height: '56px', borderRadius: '14px', display: 'grid', placeItems: 'center', background: 'var(--ink)', color: 'var(--card)', font: '700 36px var(--font-body)' });
        const tx = h.el(row, 'div', '', h.esc(txt), { fontSize: V ? '38px' : '38px', fontWeight: 500, lineHeight: 1.15 });
        return { row, bx, tx };
      });
      const verdict = h.el(root, 'div', '', h.esc(P.verdict), { marginTop: '4px', padding: '18px 34px', borderRadius: '20px', background: 'var(--accent)', color: 'var(--on-accent)', font: `600 ${V ? 44 : 46}px/1.1 var(--font-head)`, alignSelf: 'flex-start' });
      const n = Math.max(1, rows.length), T0 = 0.8, step = 0.3, B0 = 2.0, bstep = Math.min(0.5, 2.0 / n);
      return t => {
        hd(t);
        rows.forEach((r, i) => {
          const rv = h.p(t, T0 + i * step, 0.4);
          const f = h.p(t, B0 + i * bstep, 0.35, 'inOut');    // 0 = tick, 1 = cross
          h.rise(r.row, rv, 18);
          r.bx.style.transform = `scaleX(${Math.max(0.02, Math.abs(Math.cos(f * Math.PI)))})`;
          const x = f > 0.5;
          r.bx.textContent = x ? '✕' : '✓';
          r.bx.style.background = x ? 'var(--accent)' : 'var(--ink)';
          r.bx.style.color = x ? 'var(--on-accent)' : 'var(--card)';
          r.tx.style.textDecoration = x ? 'line-through' : 'none';
          r.tx.style.color = x ? 'var(--muted)' : 'var(--ink)';
          r.row.style.borderColor = x ? 'var(--accent)' : 'var(--line)';
        });
        h.rise(verdict, h.p(t, B0 + n * bstep + 0.2, 0.5, 'back'), 24);
      };
    },
  });

  /* ---------- k03: flywheel that spins faster ---------- */
  MG.add({
    id: 'k03-flywheel', cat: 'Process', title: 'Flywheel gaining momentum', dur: 5.8,
    desc: 'Four steps around a wheel. A pointer travels the loop and accelerates each lap while the ring thickens and a momentum counter climbs: every turn makes the next one easier.',
    props: { title: 'The flywheel', steps: ['Publish content', 'Get inbound leads', 'Win clients', 'Reinvest in content'], momentum: 'Momentum', caption: 'Each turn makes the next one easier' },
    build(root, h, P) {
      const V = h.vertical();
      const hd = h.head(root, h.esc(P.title));
      const steps = arr(P.steps, 6).map(String), n = Math.max(2, steps.length);
      const D = V ? 440 : 520, R = D / 2, PW = V ? 230 : 270;
      const area = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: V ? '70px' : '120px' });
      const wheel = h.el(area, 'div', '', '', { position: 'relative', width: D + 'px', height: D + 'px', flex: 'none' });
      const svg = h.svg(wheel, 'svg', { width: D, height: D, viewBox: `0 0 ${D} ${D}` });
      Object.assign(svg.style, { position: 'absolute', left: 0, top: 0, overflow: 'visible' });
      const ring = h.svg(svg, 'circle', { cx: R, cy: R, r: R, fill: 'none', stroke: 'var(--line)', 'stroke-width': 6 });
      const prog = h.svg(svg, 'circle', { cx: R, cy: R, r: R, fill: 'none', stroke: 'var(--accent)', 'stroke-linecap': 'round', opacity: 0.55 });
      const trail = [];
      for (let j = 0; j < 7; j++) trail.push(h.svg(svg, 'circle', { r: 16 - j * 1.7, fill: 'var(--accent)' }));
      const ang0 = -Math.PI / 2, nodeAng = i => ang0 + i * 2 * Math.PI / n;
      const nodes = steps.map((s, i) => {
        const a = nodeAng(i);
        const el = box(wheel, R + R * Math.cos(a), R + R * Math.sin(a), PW, V ? 96 : 100, { background: 'var(--card)', border: '4px solid var(--line)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 14px', font: `600 ${V ? 28 : 31}px/1.1 var(--font-head)`, zIndex: 2 }, h.esc(s));
        return el;
      });
      const side = h.el(area, 'div', 'mg-col', '', { alignItems: V ? 'center' : 'flex-start', gap: '10px', width: V ? 'auto' : '520px', textAlign: V ? 'center' : 'left' });
      h.el(side, 'div', 'mg-mono mg-muted', h.esc(P.momentum), { fontSize: '30px', letterSpacing: '.16em', textTransform: 'uppercase' });
      const big = h.el(side, 'div', 'mg-big mg-accent', '×1.0', { fontSize: V ? '150px' : '190px' });
      const bar = h.el(side, 'div', '', '', { width: V ? '480px' : '460px', height: '16px', borderRadius: '8px', background: 'var(--line)', overflow: 'hidden' });
      const barFill = h.el(bar, 'div', '', '', { width: '0%', height: '100%', background: 'var(--accent)' });
      h.el(side, 'div', 'mg-muted', h.esc(P.caption), { fontSize: '30px', marginTop: '10px', maxWidth: '460px' });
      const a0 = 0.18, b0 = 0.02, TS = 0.6;       // laps per second = a0 + b0*s^2
      const theta = s => ang0 + 2 * Math.PI * (a0 * s + b0 * s * s * s / 3);
      const circ = 2 * Math.PI * R;
      return t => {
        hd(t);
        const s = Math.max(0, t - TS), mult = 1 + (b0 / a0) * s * s, th = theta(s);
        const k = h.clamp((mult - 1) / 3.2);
        wheel.style.opacity = h.p(t, 0.1, 0.5);
        ring.setAttribute('stroke-width', 6 + 10 * k);
        // accent arc: the part of the loop covered since the start (wraps around, capped at full)
        const cover = Math.min(1, (th - ang0) / (2 * Math.PI));
        prog.setAttribute('stroke-width', 6 + 10 * k);
        prog.setAttribute('stroke-dasharray', `${circ * cover} ${circ}`);
        prog.setAttribute('transform', `rotate(-90 ${R} ${R})`);
        trail.forEach((c, j) => {
          const a = th - j * (0.1 + 0.09 * k);
          c.setAttribute('cx', R + R * Math.cos(a)); c.setAttribute('cy', R + R * Math.sin(a));
          c.setAttribute('opacity', (1 - j / trail.length) * h.p(t, TS - 0.2, 0.3));
        });
        nodes.forEach((el, i) => {
          let d = Math.abs(((th - nodeAng(i)) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); // 0 = pointer on node
          const lit = h.clamp(1 - d / 0.9) * (s > 0 ? 1 : 0);
          el.style.borderColor = lit > 0.4 ? 'var(--accent)' : 'var(--line)';
          el.style.background = lit > 0.4 ? 'var(--accent-soft)' : 'var(--card)';
          el.style.transform = `scale(${1 + 0.1 * lit})`;
        });
        side.style.opacity = h.p(t, 0.3, 0.5);
        big.textContent = '×' + mult.toFixed(1);
        barFill.style.width = (6 + 94 * k) + '%';
      };
    },
  });

  /* ---------- k04: decision tree, one path lights up ---------- */
  MG.add({
    id: 'k04-decision-path', cat: 'Process', title: 'Decision tree, one path lights', dur: 6.2,
    desc: 'A question branches into yes / no; the other branches fade while a single path lights up question by question and lands on the outcome that matters.',
    props: { title: 'Who gets a call?', q1: 'Budget over €5k?', q2: 'Decision maker on the line?', yes: 'Yes', no: 'No', o1: 'Send the guide', o2: 'Send one-pager', o3: 'Book the demo' },
    build(root, h, P) {
      const V = h.vertical();
      const W = V ? 700 : 1500, HH = V ? 1100 : 600;
      const { world, tick } = diagram(root, P.title, W, HH);
      const f = V ? 30 : 34;
      const NS = V ? { q: [280, 130], o: [240, 120] } : { q: [340, 120], o: [330, 100] };
      const at = V ? { q1: [350, 120], q2: [245, 590], o1: [530, 590], o3: [170, 1010], o2: [480, 1010] }
        : { q1: [200, 330], q2: [740, 190], o1: [740, 500], o3: [1260, 90], o2: [1260, 300] };
      const svg = svgLayer(world, W, HH);
      const mk = (key, txt, out) => {
        const [w, hh] = out ? NS.o : NS.q, [x, y] = at[key];
        const el = box(world, x, y, w, hh, { background: out ? 'var(--card-2)' : 'var(--card)', border: '4px solid var(--line)', borderRadius: out ? '26px' : '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 20px', font: `600 ${f}px/1.1 var(--font-head)`, zIndex: 2 }, h.esc(txt));
        return { el, w, hh, x, y, out };
      };
      const N = { q1: mk('q1', P.q1), q2: mk('q2', P.q2), o1: mk('o1', P.o1, true), o2: mk('o2', P.o2, true), o3: mk('o3', P.o3, true) };
      const edge = (a, b, label) => {
        const x1 = V ? a.x : a.x + a.w / 2, y1 = V ? a.y + a.hh / 2 : a.y, x2 = V ? b.x : b.x - b.w / 2, y2 = V ? b.y - b.hh / 2 : b.y;
        const d = V ? `M${x1} ${y1} C${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}` : `M${x1} ${y1} C${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`;
        const base = h.svg(svg, 'path', { d, fill: 'none', stroke: 'var(--line)', 'stroke-width': 6, 'stroke-linecap': 'round' });
        const lit = h.svg(svg, 'path', { d, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 8, 'stroke-linecap': 'round' }); h.prepDraw(lit);
        const lb = box(world, (x1 + x2) / 2, (y1 + y2) / 2, 84, 46, { background: 'var(--card)', border: '3px solid var(--line)', borderRadius: '23px', display: 'grid', placeItems: 'center', font: `600 ${V ? 26 : 28}px var(--font-mono)`, zIndex: 3 }, h.esc(label));
        return { base, lit, lb };
      };
      const E = { q1q2: edge(N.q1, N.q2, P.yes), q1o1: edge(N.q1, N.o1, P.no), q2o3: edge(N.q2, N.o3, P.yes), q2o2: edge(N.q2, N.o2, P.no) };
      const T = { show: 0.7, e1: 2.0, q2: 2.6, e2: 3.0, o3: 3.6 };
      return t => {
        tick(t);
        const vis = (n, s) => { n.el.style.opacity = h.p(t, s, 0.4); n.el.style.transform = `scale(${0.85 + 0.15 * h.p(t, s, 0.4, 'back')})`; };
        vis(N.q1, 0.2); vis(N.q2, T.show); vis(N.o1, T.show + 0.2); vis(N.o2, T.show + 0.5); vis(N.o3, T.show + 0.5);
        const fade = h.p(t, T.e1, 0.5);
        Object.values(E).forEach((e, i) => { const k = h.p(t, T.show - 0.1 + (i % 2) * 0.2, 0.4); e.base.setAttribute('opacity', k * (1 - 0.6 * (i === 0 || i === 2 ? 0 : fade))); e.lb.style.opacity = k * (1 - 0.6 * (i === 0 || i === 2 ? 0 : fade)); });
        h.draw(E.q1q2.lit, h.p(t, T.e1, 0.6, 'inOut')); h.draw(E.q2o3.lit, h.p(t, T.e2, 0.6, 'inOut'));
        // dim everything that is not on the path
        N.o1.el.style.opacity = h.p(t, T.show + 0.2, 0.4) * (1 - 0.65 * fade);
        N.o2.el.style.opacity = h.p(t, T.show + 0.5, 0.4) * (1 - 0.65 * h.p(t, T.e2, 0.5));
        const q2on = h.p(t, T.q2, 0.3), o3on = h.p(t, T.o3, 0.35, 'back');
        N.q1.el.style.borderColor = 'var(--accent)';
        N.q2.el.style.borderColor = q2on > 0.5 ? 'var(--accent)' : 'var(--line)';
        N.q2.el.style.background = q2on > 0.5 ? 'var(--accent-soft)' : 'var(--card)';
        N.o3.el.style.background = o3on > 0.3 ? 'var(--accent)' : 'var(--card-2)';
        N.o3.el.style.color = o3on > 0.3 ? 'var(--on-accent)' : 'var(--ink)';
        N.o3.el.style.borderColor = o3on > 0.3 ? 'var(--accent)' : 'var(--line)';
        N.o3.el.style.transform = `scale(${0.85 + 0.15 * h.p(t, T.show + 0.5, 0.4, 'back') + 0.1 * Math.sin(h.clamp(o3on) * Math.PI)})`;
        E.q1q2.lb.style.background = fade > 0.5 ? 'var(--accent)' : 'var(--card)'; E.q1q2.lb.style.color = fade > 0.5 ? 'var(--on-accent)' : 'var(--ink)';
        const l2 = h.p(t, T.e2, 0.3) > 0.5; E.q2o3.lb.style.background = l2 ? 'var(--accent)' : 'var(--card)'; E.q2o3.lb.style.color = l2 ? 'var(--on-accent)' : 'var(--ink)';
      };
    },
  });

  /* ---------- k05: kanban card moves across the board ---------- */
  MG.add({
    id: 'k05-kanban-move', cat: 'Process', title: 'Kanban card moves to Done', dur: 5.6,
    desc: 'A three-column board: one card is lifted from To do into Doing, then into Done, while the other cards slide up to fill the gap and the column counters update.',
    props: { title: 'Work in motion', columns: ['To do', 'Doing', 'Done'], cards: ['Send proposal', 'Book intro call', 'Write case study', 'Onboard Acme'] },
    build(root, h, P) {
      const V = h.vertical();
      const W = V ? 700 : 1500, HH = V ? 760 : 600;
      const { world, tick } = diagram(root, P.title, W, HH);
      const cols = arr(P.columns, 3).map(String); while (cols.length < 3) cols.push('');
      const cards = arr(P.cards, 5).map(String);
      const N = cards.length;
      const CW = V ? 210 : 460, GP = V ? 35 : 60, CD = V ? 190 : 420, CH = V ? 150 : 110, SL = CH + 20, TOP = V ? 120 : 112;
      const colX = c => c * (CW + GP);
      const cp = cols.map((c, i) => {
        const col = box(world, colX(i) + CW / 2, HH / 2, CW, HH, { background: 'var(--card-2)', border: '3px solid var(--line)', borderRadius: '26px' });
        h.el(col, 'div', '', h.esc(c), { position: 'absolute', left: '22px', top: '22px', font: `600 ${V ? 28 : 36}px var(--font-head)` });
        const badge = h.el(col, 'div', 'mg-mono', '0', { position: 'absolute', right: '20px', top: V ? '20px' : '22px', minWidth: '44px', height: '44px', padding: '0 8px', boxSizing: 'border-box', borderRadius: '22px', display: 'grid', placeItems: 'center', background: 'var(--card)', border: '3px solid var(--line)', fontSize: '26px', fontWeight: 600 });
        return { col, badge };
      });
      const MV = 0.7, moves = [{ id: 0, to: 1, t: 1.3 }, { id: 0, to: 2, t: 3.1 }];
      const base = i => (i === N - 1 && N >= 3 ? 2 : 0);
      const layoutAt = time => {
        const st = cards.map((_, i) => ({ col: base(i), key: i * 0.001 }));
        moves.forEach(m => { if (m.id < N && m.t <= time) { st[m.id].col = m.to; st[m.id].key = m.t; } });
        return st.map((s, i) => [s.col, st.filter((o, j) => o.col === s.col && (o.key < s.key || (o.key === s.key && j < i))).length]);
      };
      const els = cards.map((txt, i) => {
        const el = h.el(world, 'div', '', '', { width: CD + 'px', height: CH + 'px', boxSizing: 'border-box', background: 'var(--card)', border: '3px solid var(--line)', borderRadius: '20px', padding: V ? '14px 18px' : '0 28px', display: 'flex', alignItems: 'center', font: `500 ${V ? 27 : 34}px/1.15 var(--font-body)`, zIndex: 3, boxShadow: '0 10px 24px -16px var(--shadow)' });
        h.el(el, 'span', '', h.esc(txt));
        const ck = h.el(el, 'div', '', '✓', { position: 'absolute', right: V ? '10px' : '18px', top: V ? '8px' : '50%', marginTop: V ? '0' : '-22px', width: '44px', height: '44px', borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--accent)', color: 'var(--on-accent)', font: '700 26px var(--font-body)', opacity: 0 });
        return { el, ck };
      });
      const xy = ([c, s]) => [colX(c) + (CW - CD) / 2, TOP + s * SL];
      const evs = moves.map(m => m.t);
      return t => {
        tick(t);
        const e = evs.filter(x => x <= t).pop();
        const L1 = layoutAt(e === undefined ? 0 : e), L0 = e === undefined ? L1 : layoutAt(e - 0.001);
        const k = e === undefined ? 1 : h.p(t, e, MV, 'inOut');
        els.forEach((c, i) => {
          const [x0, y0] = xy(L0[i]), [x1, y1] = xy(L1[i]);
          const moving = L0[i][0] !== L1[i][0], lift = moving ? Math.sin(k * Math.PI) : 0;
          c.el.style.left = h.lerp(x0, x1, k) + 'px'; c.el.style.top = h.lerp(y0, y1, k) - 36 * lift + 'px';
          c.el.style.transform = `scale(${1 + 0.07 * lift}) rotate(${-3 * lift}deg)`;
          c.el.style.boxShadow = lift ? '0 30px 40px -18px var(--shadow)' : '0 10px 24px -16px var(--shadow)';
          const hero = i === 0, arrived = L1[i][0] === 2 && (i !== 0 || t > moves[1].t + MV * 0.8);
          c.el.style.borderColor = hero ? 'var(--accent)' : arrived ? 'var(--line)' : 'var(--line)';
          c.el.style.background = hero && arrived ? 'var(--accent-soft)' : 'var(--card)';
          c.ck.style.opacity = arrived ? 1 : 0;
          c.el.style.opacity = h.p(t, 0.2 + i * 0.1, 0.4);
        });
        const cnt = layoutAt(t - MV * 0.5);
        cp.forEach((c, ci) => { c.badge.textContent = cnt.filter(x => x[0] === ci).length; c.col.style.opacity = h.p(t, 0, 0.4); });
      };
    },
  });

  /* ---------- k06: before / after wipe ---------- */
  MG.add({
    id: 'k06-before-after-wipe', cat: 'Compare', title: 'Before / after wipe', dur: 5.2,
    desc: 'A messy version (crooked notes, scraps, struck-out lines) and a clean one share one frame; a drag handle sweeps across and the tidy version is revealed behind it.',
    props: { title: 'Tracking leads', beforeLabel: 'Before', afterLabel: 'After', before: ['leads_final_v3.xlsx', 'email: "follow up?"', 'call Dan!!', 'CRM (half filled)', 'WhatsApp screenshot'], after: ['Every lead in one CRM', 'Follow-up sent in 24 h', 'Next step on every deal', 'Weekly pipeline report'] },
    build(root, h, P) {
      const V = h.vertical();
      const W = V ? 700 : 1500, HH = V ? 1100 : 600;
      const { world, tick } = diagram(root, P.title, W, HH);
      const panel = h.el(world, 'div', '', '', { left: 0, top: 0, width: W + 'px', height: HH + 'px', borderRadius: '30px', overflow: 'hidden', background: 'var(--card-2)', border: '4px solid var(--line)', boxSizing: 'border-box' });
      const layer = (bg, z) => h.el(panel, 'div', '', '', { position: 'absolute', left: 0, top: 0, width: W + 'px', height: HH + 'px', background: bg, zIndex: z });
      const chip = (parent, txt, style, on) => h.el(parent, 'div', 'mg-mono', h.esc(String(txt).toUpperCase()), Object.assign({ position: 'absolute', top: '24px', padding: '8px 22px', borderRadius: '999px', fontSize: '28px', fontWeight: 600, letterSpacing: '.14em', background: on ? 'var(--accent)' : 'var(--ink)', color: on ? 'var(--on-accent)' : 'var(--card)', zIndex: 5 }, style));
      // messy layer (bottom)
      const mess = layer('var(--card-2)', 1);
      chip(mess, P.beforeLabel, { right: '28px' }, false);
      const bf = arr(P.before, 7).map(String);
      const cw = V ? 400 : 440, ch = V ? 96 : 84;
      const px = [0.04, 0.62, 0.3, 0.86, 0.1, 0.55, 0.78], py = V ? [0.1, 0.02, 0.27, 0.42, 0.58, 0.74, 0.88] : [0.2, 0.06, 0.52, 0.22, 0.7, 0.8, 0.45], rot = [-6, 4, -3, 7, -5, 3, -4];
      bf.forEach((s, i) => {
        const el = h.el(mess, 'div', '', h.esc(s), { position: 'absolute', left: px[i] * (W - cw) + 'px', top: 60 + py[i] * (HH - ch - 120) + 'px', width: cw + 'px', height: ch + 'px', boxSizing: 'border-box', background: i % 2 ? 'var(--card)' : 'var(--accent-soft)', border: '3px solid var(--line)', borderRadius: '8px', display: 'flex', alignItems: 'center', padding: '0 22px', font: `500 ${V ? 30 : 32}px var(--font-mono)`, transform: `rotate(${rot[i]}deg)`, textDecoration: i % 3 === 1 ? 'line-through' : 'none', boxShadow: '0 12px 20px -14px var(--shadow)', color: i % 3 === 2 ? 'var(--muted)' : 'var(--ink)' });
      });
      // clean layer (top, clipped by the handle)
      const clean = layer('var(--card)', 2);
      chip(clean, P.afterLabel, { left: '28px' }, true);
      const af = arr(P.after, 5).map(String);
      const pad = V ? 50 : 90, top = V ? 150 : 120, rh = V ? 150 : 100;
      af.forEach((s, i) => {
        const row = h.el(clean, 'div', '', '', { position: 'absolute', left: pad + 'px', right: pad + 'px', top: top + i * (rh + 14) + 'px', height: rh + 'px', background: 'var(--card-2)', border: '3px solid var(--line)', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '24px', padding: '0 28px' });
        h.el(row, 'div', '', '✓', { flex: 'none', width: '52px', height: '52px', borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--accent)', color: 'var(--on-accent)', font: '700 30px var(--font-body)' });
        h.el(row, 'div', '', h.esc(s), { fontSize: V ? '34px' : '40px', fontWeight: 500, lineHeight: 1.15 });
      });
      const handle = h.el(panel, 'div', '', '', { position: 'absolute', top: 0, width: '8px', height: HH + 'px', marginLeft: '-4px', background: 'var(--ink)', zIndex: 6 });
      const knob = h.el(handle, 'div', '', '◂ ▸', { position: 'absolute', left: '50%', top: '50%', width: '120px', height: '72px', marginLeft: '-60px', marginTop: '-36px', borderRadius: '36px', background: 'var(--ink)', color: 'var(--card)', display: 'grid', placeItems: 'center', font: '600 30px var(--font-body)', letterSpacing: '.1em', border: '5px solid var(--card)', boxSizing: 'border-box' });
      const S0 = 0.9, S1 = 3.5;
      return t => {
        tick(t);
        panel.style.opacity = h.p(t, 0, 0.4);
        const hx = W * h.p(t, S0, S1 - S0, 'inOut') + (t < S0 ? W * 0.015 * h.p(t, 0.3, 0.5, 'inOut') : 0);
        handle.style.left = hx + 'px';
        handle.style.opacity = 1 - h.p(t, S1 + 0.1, 0.35);
        clean.style.clipPath = `inset(0 ${Math.max(0, W - hx)}px 0 0)`;
        const rv = h.p(t, S0, S1 - S0, 'inOut');
        mess.style.filter = `saturate(${1 - 0.3 * rv})`;
        void knob;
      };
    },
  });

  /* ---------- k07: tools connect into one hub ---------- */
  MG.add({
    id: 'k07-hub-connect', cat: 'Structure', title: 'Tools connect into one hub', dur: 5.8,
    desc: 'A central system sits alone; tools arrive one by one, a connector draws from each to the hub and data pulses start flowing in. The counter and the hub ring grow with every connection.',
    props: { title: 'One system, every tool', hub: 'Your CRM', unit: 'tools connected', tools: ['Email', 'Calendar', 'Web forms', 'Invoicing', 'Ads', 'Chat'] },
    build(root, h, P) {
      const V = h.vertical();
      const W = V ? 700 : 1500, HH = V ? 1100 : 600;
      const { world, tick } = diagram(root, P.title, W, HH);
      const tools = arr(P.tools, 8).map(String), n = Math.max(1, tools.length);
      const cx = W / 2, cy = HH / 2, rx = V ? 225 : 520, ry = V ? 420 : 215, PW = V ? 200 : 250, PH = V ? 84 : 86, HR = V ? 120 : 125;
      const svg = svgLayer(world, W, HH);
      const pts = tools.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
      const spokes = pts.map(([x, y]) => {
        const dx = cx - x, dy = cy - y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        const x1 = x + ux * (V ? 70 : 110) * (Math.abs(ux) > 0.5 ? 1 : 0.5), y1 = y + uy * (PH / 2 + 4), x2 = cx - ux * HR, y2 = cy - uy * HR;
        const base = h.svg(svg, 'line', { x1, y1, x2, y2, stroke: 'var(--line)', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.5 });
        const line = h.svg(svg, 'line', { x1, y1, x2, y2, stroke: 'var(--accent)', 'stroke-width': 6, 'stroke-linecap': 'round' }); h.prepDraw(line);
        const dot = h.svg(svg, 'circle', { r: 11, fill: 'var(--accent)' });
        return { base, line, dot, x1, y1, x2, y2 };
      });
      const hubRing = h.svg(svg, 'circle', { cx, cy, r: HR + 18, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2, opacity: 0.4 });
      const hub = box(world, cx, cy, HR * 2, HR * 2, { borderRadius: '50%', background: 'var(--accent)', color: 'var(--on-accent)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', zIndex: 4, padding: '0 14px' });
      h.el(hub, 'div', '', h.esc(P.hub), { font: `600 ${V ? 36 : 40}px/1.05 var(--font-head)` });
      const cnt = h.el(hub, 'div', 'mg-mono', '', { fontSize: V ? '22px' : '24px', marginTop: '8px', opacity: 0.85 });
      const tl = tools.map((s, i) => box(world, pts[i][0], pts[i][1], PW, PH, { background: 'var(--card)', border: '4px solid var(--line)', borderRadius: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', font: `600 ${V ? 30 : 34}px var(--font-head)`, zIndex: 3, boxShadow: '0 16px 30px -20px var(--shadow)' }, h.esc(s)));
      const T0 = 0.8, step = Math.min(0.5, 3.0 / n);
      return t => {
        tick(t);
        h.pop(hub, h.p(t, 0.1, 0.5, 'back'));
        let on = 0;
        tools.forEach((_, i) => {
          const st = T0 + i * step, sp = spokes[i];
          const pk = h.p(t, st, 0.4, 'back'), dk = h.p(t, st + 0.3, 0.4, 'inOut');
          tl[i].style.opacity = h.clamp(pk * 2); tl[i].style.transform = `scale(${0.6 + 0.4 * pk})`;
          tl[i].style.borderColor = dk > 0.99 ? 'var(--accent)' : 'var(--line)';
          sp.base.setAttribute('opacity', 0.5 * h.clamp(pk * 2)); h.draw(sp.line, dk);
          if (dk > 0.99) on++;
          const ph = ((t - st - 0.7) * 0.9) % 1;
          const fl = t > st + 0.7 ? 1 : 0;
          sp.dot.setAttribute('cx', h.lerp(sp.x1, sp.x2, ph)); sp.dot.setAttribute('cy', h.lerp(sp.y1, sp.y2, ph));
          sp.dot.setAttribute('opacity', fl * Math.sin(Math.PI * ph));
        });
        cnt.textContent = `${on} ${P.unit}`;
        const g = on / n;
        hubRing.setAttribute('stroke-width', 2 + 10 * g); hubRing.setAttribute('opacity', 0.25 + 0.5 * g);
        hub.style.transform = `scale(${1 + 0.05 * g})`;
      };
    },
  });

  /* ---------- k08: weekly plan, bars fill across the week ---------- */
  MG.add({
    id: 'k08-week-gantt', cat: 'Process', title: 'Weekly plan fills in', dur: 6.0,
    desc: 'A Monday-to-Friday grid with one bar per task. A "today" line sweeps across the week and each bar fills exactly as the line passes over it, so the plan reads as a schedule being carried out.',
    props: { title: 'The week, planned', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], tasks: [{ label: 'Record', from: 0, to: 2 }, { label: 'Edit', from: 1, to: 3 }, { label: 'Review', from: 3, to: 4 }, { label: 'Publish', from: 4, to: 5 }], done: 'Shipped by Friday' },
    build(root, h, P) {
      const V = h.vertical();
      const W = V ? 700 : 1500, HH = V ? 760 : 600;
      const { world, tick } = diagram(root, P.title, W, HH);
      const days = arr(P.days, 7).map(String), nd = Math.max(1, days.length);
      const tasks = arr(P.tasks, 5).map(x => ({ label: x.label, from: Number(x.from) || 0, to: Math.min(nd, Number(x.to) || 1) }));
      const x0 = V ? 30 : 320, dw = V ? (W - 60) / nd : (W - 340) / nd, top = V ? 80 : 90, rh = V ? 150 : Math.min(100, 400 / Math.max(1, tasks.length)), bh = V ? 54 : 60;
      const heads = days.map((d, i) => box(world, x0 + (i + 0.5) * dw, 32, dw, 50, { textAlign: 'center', font: `600 ${V ? 26 : 32}px var(--font-mono)`, color: 'var(--muted)' }, h.esc(d)));
      for (let i = 0; i <= nd; i++) h.el(world, 'div', '', '', { left: x0 + i * dw - 1 + 'px', top: '64px', width: '2px', height: top - 64 + tasks.length * rh + 'px', background: 'var(--line)' });
      const bars = tasks.map((tk, i) => {
        const y = top + i * rh;
        if (V) h.el(world, 'div', '', h.esc(tk.label), { left: x0 + 'px', top: y + 'px', font: '600 30px var(--font-head)' });
        else h.el(world, 'div', '', h.esc(tk.label), { left: '0px', top: y + (rh - 48) / 2 + 'px', width: '290px', font: '600 38px/1.1 var(--font-head)' });
        const by = V ? y + 54 : y + (rh - bh) / 2, bx = x0 + tk.from * dw + 6, bw = (tk.to - tk.from) * dw - 12;
        const track = h.el(world, 'div', '', '', { left: bx + 'px', top: by + 'px', width: bw + 'px', height: bh + 'px', borderRadius: '14px', background: 'var(--card-2)', border: '3px solid var(--line)', boxSizing: 'border-box', overflow: 'hidden' });
        const fillb = h.el(track, 'div', '', '', { position: 'absolute', left: 0, top: 0, bottom: 0, width: '0%', background: 'var(--accent)' });
        const ck = h.el(track, 'div', '', '✓', { position: 'absolute', right: '14px', top: 0, bottom: 0, display: 'flex', alignItems: 'center', color: 'var(--on-accent)', font: '700 30px var(--font-body)', opacity: 0 });
        return { tk, track, fillb, ck };
      });
      const gh = top + tasks.length * rh;
      const play = h.el(world, 'div', '', '', { left: '0px', top: '60px', width: '6px', height: gh - 50 + 'px', marginLeft: '-3px', background: 'var(--ink)', zIndex: 5, borderRadius: '3px' });
      const tag = h.el(play, 'div', 'mg-mono', 'TODAY', { position: 'absolute', left: '50%', top: '100%', marginTop: '6px', transform: 'translateX(-50%)', padding: '4px 14px', borderRadius: '999px', background: 'var(--ink)', color: 'var(--card)', fontSize: '22px', fontWeight: 600, letterSpacing: '.1em', whiteSpace: 'nowrap' });
      const done = box(world, W / 2, gh + (HH - gh) / 2 + 10, V ? 440 : 520, 62, { borderRadius: '31px', background: 'var(--accent)', color: 'var(--on-accent)', display: 'grid', placeItems: 'center', font: `600 ${V ? 32 : 36}px var(--font-head)` }, h.esc(P.done));
      const S0 = 0.8, S1 = 4.8;
      return t => {
        tick(t);
        const ph = nd * h.p(t, S0, S1 - S0, 'lin');
        play.style.left = x0 + ph * dw + 'px';
        play.style.opacity = h.p(t, 0.3, 0.3) * (1 - h.p(t, S1 + 0.1, 0.3));
        heads.forEach((e, i) => { e.style.color = ph > i && ph < i + 1 && t < S1 ? 'var(--ink)' : 'var(--muted)'; });
        bars.forEach((b, i) => {
          b.track.style.opacity = h.p(t, 0.2 + i * 0.1, 0.4);
          const f = h.clamp((ph - b.tk.from) / (b.tk.to - b.tk.from));
          b.fillb.style.width = f * 100 + '%';
          b.ck.style.opacity = f >= 1 ? 1 : 0;
          b.track.style.borderColor = f > 0 ? 'var(--accent)' : 'var(--line)';
        });
        h.pop(done, h.p(t, S1 + 0.2, 0.5, 'back'));
      };
    },
  });

  /* ---------- k09: bottleneck jam, then it widens ---------- */
  MG.add({
    id: 'k09-bottleneck', cat: 'Process', title: 'Bottleneck jams, then widens', dur: 6.6,
    desc: 'Work items stream down a pipe and pile up in front of one narrow manual step (queue counter climbing). When the step is automated the gap opens and the whole backlog flows through.',
    props: { title: 'Where work gets stuck', step: 'Manual approval', fixed: 'Automated', waiting: 'Waiting', cleared: 'Cleared' },
    build(root, h, P) {
      const V = h.vertical();
      const W = V ? 700 : 1500, HH = V ? 1100 : 600;
      const { world, tick } = diagram(root, P.title, W, HH);
      const N = V ? 12 : 14, S = V ? 38 : 42, SP = V ? 46 : 52, VEL = V ? 420 : 480;
      const L0 = 30, G = V ? 640 : 860, END = V ? 1060 : 1470, CY = V ? 350 : 300, HW = V ? 100 : 110; // lane centre across the pipe, half width
      const stopAt = G - 22 - S / 2;
      const walls = V ? [[CY - HW - 3, 0, 6, HH], [CY + HW - 3, 0, 6, HH]] : [[0, CY - HW - 3, W, 6], [0, CY + HW - 3, W, 6]];
      walls.forEach(([x, y, w, hh]) => h.el(world, 'div', '', '', { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px', background: 'var(--line)' }));
      const jawT = h.el(world, 'div', '', '', { background: 'var(--ink)', borderRadius: '6px', zIndex: 4 });
      const jawB = h.el(world, 'div', '', '', { background: 'var(--ink)', borderRadius: '6px', zIndex: 4 });
      const items = Array.from({ length: N }, () => h.el(world, 'div', '', '', { width: S + 'px', height: S + 'px', borderRadius: '10px', zIndex: 3, boxSizing: 'border-box' }));
      const lab = V ? h.el(world, 'div', '', '', { left: '10px', top: G - 60 + 'px', width: '220px', textAlign: 'right', font: '600 32px/1.1 var(--font-head)' })
        : h.el(world, 'div', '', '', { left: G - 200 + 'px', top: CY - HW - 80 + 'px', width: '400px', textAlign: 'center', font: '600 38px/1.1 var(--font-head)' });
      const waitEl = V ? h.el(world, 'div', 'mg-mono', '', { left: '10px', top: G - 260 + 'px', width: '220px', textAlign: 'right', fontSize: '28px' }) : h.el(world, 'div', 'mg-mono', '', { left: G - 520 + 'px', top: CY + HW + 36 + 'px', width: '440px', textAlign: 'right', fontSize: '32px' });
      const clrEl = V ? h.el(world, 'div', 'mg-mono', '', { left: '10px', top: G + 140 + 'px', width: '220px', textAlign: 'right', fontSize: '28px' }) : h.el(world, 'div', 'mg-mono', '', { left: G + 80 + 'px', top: CY + HW + 36 + 'px', width: '440px', fontSize: '32px' });
      const TW = 3.1, GAP0 = 46, GAP1 = 8, spawn = i => 0.3 + i * 0.26;
      const sim = t => {
        const x = new Array(N).fill(null), passed = new Array(N).fill(false);
        let last = -10, dt = 1 / 60, tt = 0, cleared = 0;
        const iv = s => (s < TW ? 0.95 : 0.18);
        while (tt < t - 1e-9) {
          const step = Math.min(dt, t - tt); tt += step;
          for (let i = 0; i < N; i++) {
            if (x[i] === null) { if (tt >= spawn(i)) x[i] = L0; else continue; }
            let mx = i > 0 && x[i - 1] !== null ? x[i - 1] - SP : Infinity;
            if (!passed[i]) {
              let lim = Math.min(mx, stopAt);
              if (x[i] >= stopAt - 0.5 && x[i] + 0.5 >= lim && lim === stopAt && tt - last >= iv(tt)) { passed[i] = true; last = tt; cleared++; mx = i > 0 && x[i - 1] !== null ? x[i - 1] - SP : Infinity; }
              else mx = lim;
            }
            x[i] = Math.min(mx, x[i] + VEL * step);
            if (x[i] > END) x[i] = END;
          }
        }
        return { x, passed, cleared };
      };
      return t => {
        tick(t);
        const { x, passed, cleared } = sim(t);
        const open = h.p(t, TW, 0.5, 'inOut'), gap = h.lerp(S + 6, 2 * HW - 20, open);
        const jl = (2 * HW - gap) / 2;
        if (V) { Object.assign(jawT.style, { left: CY - HW + 'px', top: G - 22 + 'px', width: jl + 'px', height: '44px' }); Object.assign(jawB.style, { left: CY + HW - jl + 'px', top: G - 22 + 'px', width: jl + 'px', height: '44px' }); }
        else { Object.assign(jawT.style, { left: G - 22 + 'px', top: CY - HW + 'px', width: '44px', height: jl + 'px' }); Object.assign(jawB.style, { left: G - 22 + 'px', top: CY + HW - jl + 'px', width: '44px', height: jl + 'px' }); }
        let waiting = 0;
        items.forEach((el, i) => {
          if (x[i] === null) { el.style.opacity = 0; return; }
          if (V) { el.style.left = CY - S / 2 + 'px'; el.style.top = x[i] - S / 2 + 'px'; } else { el.style.left = x[i] - S / 2 + 'px'; el.style.top = CY - S / 2 + 'px'; }
          const p = passed[i];
          if (!p) waiting++;
          el.style.background = p ? 'var(--accent)' : 'var(--card-2)';
          el.style.border = p ? '3px solid var(--accent)' : '3px solid var(--ink)';
          el.style.opacity = 1 - h.clamp((x[i] - (END - 70)) / 70);
        });
        const fixed = t > TW + 0.3;
        lab.textContent = fixed ? P.fixed : P.step;
        lab.style.color = fixed ? 'var(--accent)' : 'var(--ink)';
        waitEl.textContent = `${P.waiting}: ${waiting}`;
        waitEl.style.color = waiting > 5 ? 'var(--accent)' : 'var(--muted)';
        clrEl.textContent = `${P.cleared}: ${cleared}`;
        clrEl.style.color = cleared > 0 ? 'var(--ink)' : 'var(--muted)';
      };
    },
  });

  /* ---------- k10: org map, one role becomes automated ---------- */
  MG.add({
    id: 'k10-org-automated', cat: 'Structure', title: 'Team map, one role automated', dur: 6.0,
    desc: 'An org chart builds up (founder, then each role with its person). One role card flips over and comes back as "Automated" with the hours it frees, while the rest of the team stays untouched.',
    props: { title: 'Your team, restructured', founder: 'Founder', roles: [{ role: 'Sales', who: 'Anna' }, { role: 'Marketing', who: 'Dan' }, { role: 'Delivery', who: 'Maria' }, { role: 'Lead follow-up', who: 'Alex' }], replace: 3, auto: 'Automated', saved: '−12 h / week' },
    build(root, h, P) {
      const V = h.vertical();
      const W = V ? 700 : 1500, HH = V ? 1100 : 600;
      const { world, tick } = diagram(root, P.title, W, HH);
      const roles = arr(P.roles, 4).map(r => ({ role: String(r.role || ''), who: String(r.who || '') }));
      const n = Math.max(1, roles.length), rep = Math.min(n - 1, Math.max(0, P.replace | 0));
      const CWd = V ? 290 : 330, CHt = V ? 200 : 210, FY = V ? 100 : 100;
      const pos = i => V ? [i % 2 ? W - 40 - CWd / 2 : 40 + CWd / 2, 420 + Math.floor(i / 2) * 290] : [(i + 0.5) * W / n, 430];
      const svg = svgLayer(world, W, HH);
      const founder = box(world, W / 2, FY, 300, 110, { background: 'var(--ink)', color: 'var(--card)', borderRadius: '26px', display: 'grid', placeItems: 'center', font: '600 40px var(--font-head)', zIndex: 3 }, h.esc(P.founder));
      const paths = roles.map((r, i) => {
        const [x, y] = pos(i), fy = FY + 55;
        const d = V ? `M${W / 2} ${fy} L${W / 2} ${y} L${x + (x < W / 2 ? CWd / 2 : -CWd / 2)} ${y}` : `M${W / 2} ${fy} L${W / 2} ${(fy + y - CHt / 2) / 2} L${x} ${(fy + y - CHt / 2) / 2} L${x} ${y - CHt / 2}`;
        const p = h.svg(svg, 'path', { d, fill: 'none', stroke: 'var(--line)', 'stroke-width': 6, 'stroke-linejoin': 'round' }); h.prepDraw(p);
        return p;
      });
      const cards = roles.map((r, i) => {
        const [x, y] = pos(i);
        const c = box(world, x, y, CWd, CHt, { background: 'var(--card)', border: '4px solid var(--line)', borderRadius: '28px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', zIndex: 3, boxShadow: '0 20px 40px -26px var(--shadow)' });
        const av = h.el(c, 'div', '', h.esc((r.who || '?').charAt(0).toUpperCase()), { width: '72px', height: '72px', borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--accent-soft)', border: '3px solid var(--line)', font: '600 36px var(--font-head)' });
        const rl = h.el(c, 'div', '', h.esc(r.role), { font: `600 ${V ? 34 : 38}px/1.05 var(--font-head)`, textAlign: 'center' });
        const wh = h.el(c, 'div', 'mg-muted', h.esc(r.who), { fontSize: '28px' });
        return { c, av, rl, wh };
      });
      const rc = cards[rep], [rx, ry] = pos(rep);
      const note = box(world, rx, ry - CHt / 2 - 6, V ? 250 : 260, 54, { borderRadius: '27px', background: 'var(--ink)', color: 'var(--card)', display: 'grid', placeItems: 'center', font: '600 28px var(--font-mono)', zIndex: 5 }, h.esc(P.saved));
      const FL = 3.6;
      return t => {
        tick(t);
        h.pop(founder, h.p(t, 0.2, 0.5, 'back'));
        roles.forEach((_, i) => {
          const st = 0.9 + i * 0.4;
          h.draw(paths[i], h.p(t, st, 0.4, 'inOut'));
          const k = h.p(t, st + 0.3, 0.45, 'back');
          cards[i].c.style.opacity = h.clamp(k * 2); if (i !== rep || t < FL) cards[i].c.style.transform = `scale(${0.7 + 0.3 * k})`;
        });
        const f = h.p(t, FL, 0.6, 'inOut'), on = f > 0.5;
        rc.c.style.transform = `scale(${0.7 + 0.3 * h.p(t, 0.9 + rep * 0.4 + 0.3, 0.45, 'back')}) scaleX(${Math.max(0.02, Math.abs(Math.cos(f * Math.PI)))})`;
        rc.c.style.background = on ? 'var(--accent)' : 'var(--card)';
        rc.c.style.borderColor = on ? 'var(--accent)' : 'var(--line)';
        rc.c.style.color = on ? 'var(--on-accent)' : 'var(--ink)';
        rc.av.textContent = on ? 'AI' : (roles[rep].who || '?').charAt(0).toUpperCase();
        rc.av.style.background = on ? 'var(--on-accent)' : 'var(--accent-soft)';
        rc.av.style.color = on ? 'var(--accent)' : 'var(--ink)';
        rc.wh.textContent = on ? P.auto : roles[rep].who;
        rc.wh.style.color = on ? 'var(--on-accent)' : 'var(--muted)';
        paths[rep].setAttribute('stroke', on ? 'var(--accent)' : 'var(--line)');
        h.pop(note, h.p(t, FL + 0.6, 0.45, 'back'));
        cards.forEach((c, i) => { if (i !== rep) c.c.style.opacity = h.clamp(h.p(t, 0.9 + i * 0.4 + 0.3, 0.45, 'back') * 2) * (1 - 0.25 * f); });
      };
    },
  });
})();
