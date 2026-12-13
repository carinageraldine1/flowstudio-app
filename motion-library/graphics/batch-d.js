/* Batch D: Data / Process / Compare / UI templates (d14-d15, p06-p08, c06-c08, u08-u11). */
(function () {
  const H = MG.h;
  const A = (a, def) => (Array.isArray(a) && a.length ? a : def);
  const S = (v, d = '') => (v == null ? d : String(v));
  const N = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
  const clamp = H.clamp;
  const wrapText = (s, n) => {
    const words = S(s).split(/\s+/).filter(Boolean), lines = []; let cur = '';
    for (const w of words) {
      if (cur && (cur + ' ' + w).length > n) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
    }
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  };
  /* multi-line svg text; o.mid centres the block vertically on y */
  const stext = (parent, lines, x, y, o = {}) => {
    const el = H.svg(parent, 'text', { x, y, 'text-anchor': o.anchor || 'middle', fill: o.fill || 'var(--ink)', 'font-size': o.size || 30, 'font-weight': o.weight || 600 });
    el.style.fontFamily = o.mono ? 'var(--font-mono)' : 'var(--font-body)';
    if (o.halo) { el.setAttribute('stroke', o.halo); el.setAttribute('stroke-width', 8); el.setAttribute('stroke-linejoin', 'round'); el.style.paintOrder = 'stroke'; }
    const lh = o.lh || 1.15;
    lines.forEach((ln, i) => {
      const dy = i ? lh + 'em' : (o.mid ? (0.35 - (lines.length - 1) * lh / 2) + 'em' : '0');
      const sp = H.svg(el, 'tspan', { x, dy });
      sp.textContent = ln;
    });
    return el;
  };
  const centre = el => { el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center'; };

  /* ================= DATA ================= */
  MG.add({
    id: 'd14-streak-heatmap', cat: 'Data', title: 'Posting streak heatmap', dur: 5,
    desc: 'A 7-row calendar of squares fills in column by column in three intensity levels while a streak counter counts up.',
    props: { title: 'Posting streak', sub: 'One reel a day, last 12 weeks', weeks: 12, streak: 38, streakLabel: 'day streak', legendLess: 'Less', legendMore: 'More' },
    build(root, h, P) {
      const V = h.vertical();
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const W = clamp(Math.round(N(P.weeks, 12)), 4, 20), total = W * 7;
      const streak = clamp(Math.round(N(P.streak, 0)), 0, total);
      const hash = i => { let x = (Math.imul(i + 1, 2654435761) + 97) >>> 0; x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
      const lv = Array.from({ length: total }, (_, i) => {
        const r = hash(i);
        if (i >= total - streak) return r < 0.2 ? 1 : r < 0.6 ? 2 : 3;
        if (i === total - streak - 1) return 0;
        return r < 0.5 ? 0 : r < 0.78 ? 1 : r < 0.94 ? 2 : 3;
      });
      const fills = ['var(--line)', 'var(--accent-soft)', 'var(--accent-mid)', 'var(--accent)'];
      const area = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: V ? 'stretch' : 'center', gap: V ? '28px' : '56px' });
      const counter = h.el(area, 'div', 'mg-col', '', { gap: '8px', flex: 'none', alignItems: V ? 'flex-start' : 'flex-start', order: V ? 0 : 1 });
      const num = h.el(counter, 'div', 'mg-big mg-accent', '0', { fontSize: V ? '150px' : '190px' });
      h.el(counter, 'div', 'mg-muted', h.esc(P.streakLabel), { fontSize: '36px', fontWeight: 600 });
      const lg = h.el(counter, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px', fontSize: '22px', color: 'var(--muted)' });
      lg.appendChild(document.createTextNode(S(P.legendLess)));
      fills.forEach(f => h.el(lg, 'span', '', '', { width: '22px', height: '22px', borderRadius: '5px', background: f, display: 'inline-block' }));
      lg.appendChild(document.createTextNode(S(P.legendMore)));
      const gridWrap = h.el(area, 'div', '', '', { flex: '1 1 0', minWidth: 0, minHeight: 0, position: 'relative', alignSelf: 'stretch', order: V ? 1 : 0 });
      const svg = h.svg(gridWrap, 'svg', { viewBox: `0 0 ${W * 48 - 8} ${7 * 48 - 8}`, preserveAspectRatio: 'xMidYMid meet', style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible' });
      const cells = lv.map((l, i) => {
        const c = Math.floor(i / 7), r = i % 7;
        const rect = h.svg(svg, 'rect', { x: c * 48, y: r * 48, width: 40, height: 40, rx: 9, fill: fills[l] });
        centre(rect);
        return { rect, at: 0.5 + (c / W) * 2.2 + r * 0.02 };
      });
      return t => {
        head(t);
        for (const c of cells) {
          const k = h.p(t, c.at, 0.35, 'back');
          c.rect.style.opacity = clamp(k * 2);
          c.rect.style.transform = `scale(${0.5 + 0.5 * k})`;
        }
        const k = h.p(t, 0.7, 2.4, 'inOut');
        num.textContent = h.num(Math.round(streak * k));
        h.rise(counter, h.p(t, 0.3, 0.5), 20);
      };
    },
  });

  MG.add({
    id: 'd15-you-vs-average', cat: 'Data', title: 'You vs industry average', dur: 5,
    desc: 'Two horizontal bars per metric (you and the industry average) grow in turn; the metric with the biggest gap gets a multiplier tag.',
    props: {
      title: 'You vs the average', sub: 'Per reel, last 30 days', youLabel: 'You', avgLabel: 'Industry average', tag: '+2.4×',
      metrics: [['Saves per reel', 48, 20, ''], ['Avg. watch time', 62, 41, '%'], ['Profile visits', 26, 18, '']],
    },
    build(root, h, P) {
      const V = h.vertical();
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const ms = A(P.metrics, []).slice(0, 4).map(m => ({ label: S(m[0]), you: N(m[1]), avg: N(m[2]), suf: S(m[3]) }));
      let best = 0, bestR = -1;
      ms.forEach((m, i) => { const r = m.avg > 0 ? m.you / m.avg : 0; if (r > bestR) { bestR = r; best = i; } });
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: V ? '34px' : '24px' });
      const leg = h.el(area, 'div', 'mg-row', '', { gap: '40px', fontSize: '28px', flexWrap: 'wrap' });
      const sw = (txt, bg) => h.el(leg, 'div', '', `<span style="display:inline-block;width:26px;height:26px;border-radius:7px;background:${bg};vertical-align:-4px;margin-right:12px"></span>${h.esc(txt)}`);
      const AVG = 'color-mix(in srgb, var(--ink) 22%, var(--card))';
      sw(P.youLabel, 'var(--accent)'); sw(P.avgLabel, AVG);
      const bh = V ? 42 : 46;
      const rows = ms.map((m, i) => {
        const blk = h.el(area, 'div', 'mg-col', '', { gap: '8px' });
        const top = h.el(blk, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '20px' });
        const lab = h.el(top, 'div', '', h.esc(m.label), { fontSize: V ? '32px' : '36px', fontWeight: 700 });
        const tag = i === best && P.tag ? h.el(top, 'div', 'mg-pill', h.esc(P.tag), { background: 'var(--accent)', color: 'var(--on-accent)', fontSize: '30px', padding: '4px 20px' }) : null;
        const mx = Math.max(m.you, m.avg, 1e-9);
        const bar = (v, bg) => {
          const tr = h.el(blk, 'div', '', '', { position: 'relative', height: bh + 'px' });
          const b = h.el(tr, 'div', '', '', { position: 'absolute', left: 0, top: 0, bottom: 0, width: '0%', borderRadius: '10px', background: bg });
          const val = h.el(tr, 'div', 'mg-mono', '', { position: 'absolute', top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: '32px', fontWeight: 600 });
          return { b, val, pct: (v / mx) * 86, v };
        };
        return { m, i, lab, tag, y: bar(m.you, 'var(--accent)'), a: bar(m.avg, AVG), blk };
      });
      return t => {
        head(t);
        h.rise(leg, h.p(t, 0.3, 0.5), 16);
        for (const r of rows) {
          const s = 0.6 + r.i * 0.6;
          [[r.y, 0], [r.a, 0.25]].forEach(([b, d]) => {
            const k = h.p(t, s + d, 0.9, 'out');
            b.b.style.width = b.pct * k + '%';
            b.val.style.left = `calc(${b.pct * k}% + 16px)`;
            const dec = Number.isInteger(b.v) ? 0 : 1;
            b.val.textContent = h.num(b.v * k, dec) + r.m.suf;
            b.val.style.opacity = clamp(k * 3);
          });
          if (r.tag) {
            const g = h.p(t, s + 1.4, 0.5, 'back');
            h.pop(r.tag, g);
            r.lab.style.color = g > 0.5 ? 'var(--accent)' : '';
          }
        }
      };
    },
  });

  /* ================= PROCESS ================= */
  MG.add({
    id: 'p06-decision-flow', cat: 'Process', title: 'Decision flowchart', dur: 5,
    desc: 'A start box leads to a diamond question; Yes and No branches draw out to two outcomes and the Yes path lights up.',
    props: { title: 'The 2-second hook test', sub: 'Run every draft through this', start: 'New reel draft', question: 'Does the hook land in 2 s?', yes: 'Keep', no: 'Rewrite', yesLabel: 'Yes', noLabel: 'No' },
    build(root, h, P) {
      const V = h.vertical();
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const box = h.el(root, 'div', 'mg-fill');
      const g = V
        ? { vb: '0 0 640 780', s: { x: 190, y: 20, w: 260, h: 90 }, q: { cx: 320, cy: 330, hw: 180, hh: 120 }, y: { x: 10, y: 640, w: 200, h: 90 }, n: { x: 430, y: 640, w: 200, h: 90 },
            c1: 'M320 110 V210', yp: 'M140 330 H110 V640', np: 'M500 330 H530 V640', a1: [320, 210, 'd'], ay: [110, 640, 'd'], an: [530, 640, 'd'], yl: [96, 500, 'end'], nl: [546, 500, 'start'] }
        : { vb: '0 0 1000 560', s: { x: 20, y: 230, w: 200, h: 90 }, q: { cx: 480, cy: 275, hw: 170, hh: 105 }, y: { x: 730, y: 55, w: 250, h: 90 }, n: { x: 730, y: 405, w: 250, h: 90 },
            c1: 'M220 275 H310', yp: 'M480 170 V100 H730', np: 'M480 380 V450 H730', a1: [310, 275, 'r'], ay: [730, 100, 'r'], an: [730, 450, 'r'], yl: [610, 80, 'middle'], nl: [610, 432, 'middle'] };
      const svg = h.svg(box, 'svg', { viewBox: g.vb, preserveAspectRatio: 'xMidYMid meet', style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible' });
      const line = (d, col, w) => { const p = h.svg(svg, 'path', { d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); h.prepDraw(p); return p; };
      const arrow = (x, y, dir, col) => {
        const pts = dir === 'r' ? `${x},${y} ${x - 22},${y - 14} ${x - 22},${y + 14}` : `${x},${y} ${x - 14},${y - 22} ${x + 14},${y - 22}`;
        const a = h.svg(svg, 'polygon', { points: pts, fill: col, opacity: 0 }); return a;
      };
      const MUT = 'var(--muted)';
      const c1 = line(g.c1, MUT, 5), cy = line(g.yp, MUT, 5), cn = line(g.np, MUT, 5);
      const hy = line(g.yp, 'var(--accent)', 8);
      const a1 = arrow(...g.a1, MUT), an = arrow(...g.an, MUT), ay = arrow(...g.ay, MUT), ayH = arrow(...g.ay, 'var(--accent)');
      const boxNode = (r, label, bg, fg, stroke) => {
        const gr = h.svg(svg, 'g'); centre(gr);
        const rc = h.svg(gr, 'rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 20, fill: bg, stroke, 'stroke-width': 4 });
        const tx = stext(gr, wrapText(label, 16), r.x + r.w / 2, r.y + r.h / 2, { mid: true, size: 34, weight: 700, fill: fg });
        return { gr, rc, tx };
      };
      const sN = boxNode(g.s, P.start, 'var(--card-2)', 'var(--ink)', 'var(--line)');
      const yN = boxNode(g.y, P.yes, 'var(--card-2)', 'var(--ink)', 'var(--line)');
      const nN = boxNode(g.n, P.no, 'var(--card-2)', 'var(--ink)', 'var(--line)');
      const qg = h.svg(svg, 'g'); centre(qg);
      const q = g.q;
      h.svg(qg, 'polygon', { points: `${q.cx - q.hw},${q.cy} ${q.cx},${q.cy - q.hh} ${q.cx + q.hw},${q.cy} ${q.cx},${q.cy + q.hh}`, fill: 'var(--card-2)', stroke: 'var(--ink)', 'stroke-width': 5, 'stroke-linejoin': 'round' });
      stext(qg, wrapText(P.question, V ? 15 : 14), q.cx, q.cy, { mid: true, size: V ? 30 : 28, weight: 700 });
      const yl = stext(svg, [S(P.yesLabel)], g.yl[0], g.yl[1], { anchor: g.yl[2], size: 30, weight: 700, mono: true, fill: 'var(--accent)' });
      const nl = stext(svg, [S(P.noLabel)], g.nl[0], g.nl[1], { anchor: g.nl[2], size: 30, weight: 700, mono: true, fill: 'var(--muted)' });
      const pop = (n, k) => { n.style.opacity = clamp(k * 2); n.style.transform = `scale(${0.7 + 0.3 * k})`; };
      return t => {
        head(t);
        pop(sN.gr, h.p(t, 0.5, 0.5, 'back'));
        h.draw(c1, h.p(t, 1.0, 0.45, 'inOut')); a1.setAttribute('opacity', h.p(t, 1.35, 0.15));
        pop(qg, h.p(t, 1.4, 0.5, 'back'));
        const kd = h.p(t, 2.0, 0.7, 'inOut');
        h.draw(cy, kd); h.draw(cn, kd);
        ay.setAttribute('opacity', h.p(t, 2.6, 0.15)); an.setAttribute('opacity', h.p(t, 2.6, 0.15));
        yl.style.opacity = h.p(t, 2.2, 0.3); nl.style.opacity = h.p(t, 2.2, 0.3);
        pop(yN.gr, h.p(t, 2.6, 0.5, 'back')); pop(nN.gr, h.p(t, 2.7, 0.5, 'back'));
        h.draw(hy, h.p(t, 3.3, 0.6, 'inOut')); ayH.setAttribute('opacity', h.p(t, 3.85, 0.15));
        const on = h.p(t, 3.8, 0.4);
        yN.rc.setAttribute('fill', on > 0.5 ? 'var(--accent)' : 'var(--card-2)');
        yN.rc.setAttribute('stroke', on > 0.5 ? 'var(--accent)' : 'var(--line)');
        yN.tx.setAttribute('fill', on > 0.5 ? 'var(--on-accent)' : 'var(--ink)');
        yN.gr.style.transform = `scale(${(0.7 + 0.3 * h.p(t, 2.6, 0.5, 'back')) * (1 + 0.08 * Math.sin(Math.PI * on))})`;
        nN.gr.style.opacity = clamp(h.p(t, 2.7, 0.5) * 2) * (1 - 0.4 * on);
      };
    },
  });

  MG.add({
    id: 'p07-roadmap', cat: 'Process', title: 'Winding roadmap', dur: 4.5,
    desc: 'A winding path draws through the milestones; each marker pops as the line reaches it and labels alternate sides.',
    props: { title: 'Your first 90 days', sub: 'What to expect, milestone by milestone', milestones: [['Week 1', 'First 3 reels live'], ['Week 4', 'First inbound DM'], ['Month 2', 'Booked calls'], ['Month 3', 'Signed clients']] },
    build(root, h, P) {
      const V = h.vertical();
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const ms = A(P.milestones, []).slice(0, 6).map(m => Array.isArray(m) ? [S(m[0]), S(m[1])] : [S(m), '']);
      const n = ms.length, d = Math.max(1, n - 1);
      const box = h.el(root, 'div', 'mg-fill');
      const svg = h.svg(box, 'svg', { viewBox: V ? '0 0 640 1000' : '0 0 1000 560', preserveAspectRatio: 'xMidYMid meet', style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible' });
      const pts = ms.map((_, i) => V ? { x: i % 2 ? 480 : 160, y: 90 + (i / d) * 820 } : { x: 90 + (i / d) * 820, y: i % 2 ? 160 : 400 });
      let dd = `M${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < n; i++) {
        const a = pts[i - 1], b = pts[i];
        dd += V ? ` C${a.x} ${(a.y + b.y) / 2} ${b.x} ${(a.y + b.y) / 2} ${b.x} ${b.y}` : ` C${(a.x + b.x) / 2} ${a.y} ${(a.x + b.x) / 2} ${b.y} ${b.x} ${b.y}`;
      }
      if (n === 1) dd += ' l0 0';
      h.svg(svg, 'path', { d: dd, fill: 'none', stroke: 'var(--line)', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-dasharray': '1 18' });
      const path = h.svg(svg, 'path', { d: dd, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 10, 'stroke-linecap': 'round' });
      h.prepDraw(path);
      const mc = V ? 16 : (n <= 4 ? 18 : 11);
      const items = ms.map((m, i) => {
        const p = pts[i], last = i === n - 1;
        const gm = h.svg(svg, 'g', { transform: `translate(${p.x} ${p.y})` });
        const inner = h.svg(gm, 'g'); centre(inner);
        h.svg(inner, 'circle', { r: 32, fill: last ? 'var(--accent)' : 'var(--card)', stroke: last ? 'var(--accent)' : 'var(--ink)', 'stroke-width': 6 });
        stext(inner, [String(i + 1)], 0, 0, { mid: true, size: 30, weight: 700, fill: last ? 'var(--on-accent)' : 'var(--ink)' });
        const sub = ms[i][1] ? wrapText(ms[i][1], mc) : [];
        const lg = h.svg(svg, 'g');
        if (V) {
          const right = i % 2 === 0, x = right ? p.x + 56 : p.x - 56, an = right ? 'start' : 'end';
          const y0 = p.y - 6 - sub.length * 14;
          stext(lg, [ms[i][0]], x, y0, { anchor: an, size: 38, weight: 700, halo: 'var(--card)', fill: last ? 'var(--accent)' : 'var(--ink)' });
          if (sub.length) stext(lg, sub, x, y0 + 40, { anchor: an, size: 28, weight: 500, fill: 'var(--muted)', halo: 'var(--card)', lh: 1.2 });
        } else {
          const below = i % 2 === 0;
          if (below) {
            stext(lg, [ms[i][0]], p.x, p.y + 82, { size: 36, weight: 700, fill: last ? 'var(--accent)' : 'var(--ink)' });
            if (sub.length) stext(lg, sub, p.x, p.y + 122, { size: 26, weight: 500, fill: 'var(--muted)', lh: 1.2 });
          } else {
            const y0 = p.y - 62 - (sub.length ? sub.length * 31 + 6 : 0);
            stext(lg, [ms[i][0]], p.x, y0, { size: 36, weight: 700, fill: last ? 'var(--accent)' : 'var(--ink)' });
            if (sub.length) stext(lg, sub, p.x, y0 + 40, { size: 26, weight: 500, fill: 'var(--muted)', lh: 1.2 });
          }
        }
        return { inner, lg, at: i === 0 ? 0.4 : 0.5 + (i / d) * 2.6 - 0.05 };
      });
      return t => {
        head(t);
        h.draw(path, h.p(t, 0.5, 2.6, 'lin'));
        for (const it of items) {
          const k = h.p(t, it.at, 0.45, 'back');
          it.inner.style.opacity = clamp(k * 2); it.inner.style.transform = `scale(${0.4 + 0.6 * k})`;
          const l = h.p(t, it.at + 0.12, 0.45);
          it.lg.style.opacity = l; it.lg.style.transform = `translateY(${(1 - l) * 14}px)`;
        }
      };
    },
  });

  MG.add({
    id: 'p08-countdown', cat: 'Process', title: 'Countdown ring', dur: 5,
    desc: 'A ring drains while the number counts 3-2-1, then the ring refills and a Go burst fires.',
    props: { title: '60 seconds to a better hook', sub: 'Ready? Pen down, timer on', from: 3, unit: 'seconds', go: 'Go' },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const n = clamp(Math.round(N(P.from, 3)), 1, 5);
      const box = h.el(root, 'div', 'mg-fill');
      const svg = h.svg(box, 'svg', { viewBox: '0 0 600 600', preserveAspectRatio: 'xMidYMid meet', style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible' });
      h.svg(svg, 'circle', { cx: 300, cy: 300, r: 230, fill: 'none', stroke: 'var(--line)', 'stroke-width': 26 });
      const disc = h.svg(svg, 'circle', { cx: 300, cy: 300, r: 215, fill: 'var(--accent)', opacity: 0 }); centre(disc);
      const ring = h.svg(svg, 'circle', { cx: 300, cy: 300, r: 230, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 26, 'stroke-linecap': 'round', transform: 'rotate(-90 300 300)' });
      h.prepDraw(ring);
      const bursts = [0, 0.12, 0.24].map(() => h.svg(svg, 'circle', { cx: 300, cy: 300, r: 230, fill: 'none', stroke: 'var(--accent)', opacity: 0 }));
      const num = stext(svg, ['3'], 300, 300, { mid: true, size: 280, weight: 700 }); centre(num);
      const unit = stext(svg, [S(P.unit)], 300, 440, { size: 30, weight: 600, mono: true, fill: 'var(--muted)' });
      const S0 = 0.7;
      return t => {
        head(t);
        const s = t - S0;
        if (s < 0) {
          h.draw(ring, h.p(t, 0.3, 0.4)); num.style.opacity = 0; unit.style.opacity = 0; disc.setAttribute('opacity', 0);
        } else if (s < n) {
          const idx = Math.floor(s), f = s - idx;
          h.draw(ring, clamp(1 - s / n));
          num.firstChild.textContent = String(n - idx);
          num.style.opacity = 1; num.style.fill = 'var(--ink)';
          num.style.transform = `scale(${1 + 0.35 * (1 - h.ease.out(clamp(f * 3)))})`;
          unit.style.opacity = 1; disc.setAttribute('opacity', 0);
        } else {
          const g = s - n, k = h.p(t, S0 + n, 0.45, 'back');
          h.draw(ring, 1);
          num.firstChild.textContent = S(P.go);
          num.setAttribute('font-size', 230);
          num.style.fill = 'var(--on-accent)';
          num.style.opacity = clamp(k * 2); num.style.transform = `scale(${0.4 + 0.6 * k})`;
          unit.style.opacity = 0;
          disc.setAttribute('opacity', clamp(k * 2)); disc.style.transform = `scale(${0.5 + 0.5 * k})`;
          void g;
        }
        bursts.forEach((b, i) => {
          const k = h.p(t, S0 + n + i * 0.12, 0.8, 'out');
          b.setAttribute('r', 230 + 110 * k);
          b.setAttribute('opacity', k > 0 && k < 1 ? 1 - k : 0);
          b.setAttribute('stroke-width', 3 + 12 * (1 - k));
        });
        if (s >= n) num.setAttribute('font-size', 230); else num.setAttribute('font-size', 280);
      };
    },
  });

  /* ================= COMPARE ================= */
  MG.add({
    id: 'c06-balance-scale', cat: 'Compare', title: 'Balance scale', dur: 5,
    desc: 'Weights drop onto the two pans one by one and the beam tilts towards the heavier side, which lights up in the accent colour.',
    props: { title: 'Where should the effort go?', sub: 'Same month, same budget', leftLabel: 'Ads', rightLabel: 'Content', leftWeights: [['$', 2], ['$', 2]], rightWeights: [['Trust', 3], ['Reach', 2], ['Leads', 3]] },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const box = h.el(root, 'div', 'mg-fill');
      const svg = h.svg(box, 'svg', { viewBox: '0 0 1000 620', preserveAspectRatio: 'xMidYMid meet', style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible' });
      const Lw = A(P.leftWeights, []).slice(0, 5).map(w => [S(w[0]), N(w[1], 1)]);
      const Rw = A(P.rightWeights, []).slice(0, 5).map(w => [S(w[0]), N(w[1], 1)]);
      const sumL = Lw.reduce((a, b) => a + b[1], 0), sumR = Rw.reduce((a, b) => a + b[1], 0);
      const heavy = sumR > sumL ? 'R' : sumL > sumR ? 'L' : '';
      const norm = Math.max(sumL, sumR, 1);
      h.svg(svg, 'rect', { x: 370, y: 560, width: 260, height: 26, rx: 13, fill: 'var(--ink)' });
      h.svg(svg, 'rect', { x: 488, y: 140, width: 24, height: 430, rx: 10, fill: 'var(--ink)' });
      const beam = h.svg(svg, 'g');
      h.svg(beam, 'line', { x1: -360, y1: 0, x2: 360, y2: 0, stroke: 'var(--ink)', 'stroke-width': 16, 'stroke-linecap': 'round' });
      const mkPan = (side, label, weights) => {
        const win = heavy === side;
        const gp = h.svg(svg, 'g');
        h.svg(gp, 'line', { x1: 0, y1: 0, x2: -115, y2: 200, stroke: 'var(--muted)', 'stroke-width': 4 });
        h.svg(gp, 'line', { x1: 0, y1: 0, x2: 115, y2: 200, stroke: 'var(--muted)', 'stroke-width': 4 });
        h.svg(gp, 'rect', { x: -130, y: 200, width: 260, height: 18, rx: 9, fill: win ? 'var(--accent)' : 'var(--ink)' });
        const bh = Math.min(46, 150 / Math.max(1, weights.length));
        const bl = weights.map(([lab, w], i) => {
          const gb = h.svg(gp, 'g');
          h.svg(gb, 'rect', { x: -95, y: 200 - (i + 1) * (bh + 4) + 4, width: 190, height: bh, rx: 8, fill: win ? 'var(--accent)' : 'var(--muted)' });
          stext(gb, [lab], 0, 200 - (i + 1) * (bh + 4) + 4 + bh / 2, { mid: true, size: Math.min(28, bh * 0.62), weight: 700, fill: win ? 'var(--on-accent)' : 'var(--card)' });
          return { gb, w, i };
        });
        stext(gp, [S(label)], 0, 275, { size: 46, weight: 700, fill: win ? 'var(--accent)' : 'var(--ink)' });
        return { gp, bl };
      };
      const lp = mkPan('L', P.leftLabel, Lw), rp = mkPan('R', P.rightLabel, Rw);
      h.svg(svg, 'circle', { cx: 500, cy: 140, r: 24, fill: 'var(--ink)' });
      h.svg(svg, 'circle', { cx: 500, cy: 140, r: 9, fill: 'var(--card)' });
      /* drop schedule, left and right alternating */
      const sched = [];
      const m = Math.max(Lw.length, Rw.length);
      for (let j = 0; j < m; j++) { if (Lw[j]) sched.push({ side: 'L', j }); if (Rw[j]) sched.push({ side: 'R', j }); }
      const step = Math.min(0.45, 2.6 / Math.max(1, sched.length));
      sched.forEach((s, i) => { s.at = 0.7 + i * step; });
      const lastAt = sched.length ? sched[sched.length - 1].at + 0.5 : 0.7;
      return t => {
        head(t);
        let wl = 0, wr = 0;
        for (const s of sched) {
          const pan = s.side === 'L' ? lp : rp, b = pan.bl[s.j];
          const k = h.p(t, s.at, 0.5, 'out');
          b.gb.setAttribute('transform', `translate(0 ${-(1 - k) * 420})`);
          b.gb.setAttribute('opacity', clamp(k * 5));
          const q = h.p(t, s.at + 0.25, 0.3, 'inOut') * b.w;
          if (s.side === 'L') wl += q; else wr += q;
        }
        let th = 13 * (wr - wl) / norm;
        if (t > lastAt) th += 3.5 * Math.exp(-3 * (t - lastAt)) * Math.sin(11 * (t - lastAt)) * Math.sign(wr - wl || 1);
        const r = th * Math.PI / 180;
        beam.setAttribute('transform', `translate(500 140) rotate(${th})`);
        lp.gp.setAttribute('transform', `translate(${500 - 360 * Math.cos(r)} ${140 - 360 * Math.sin(r)})`);
        rp.gp.setAttribute('transform', `translate(${500 + 360 * Math.cos(r)} ${140 + 360 * Math.sin(r)})`);
      };
    },
  });

  MG.add({
    id: 'c07-myth-fact', cat: 'Compare', title: 'Myth / fact flip', dur: 4.5,
    desc: 'A card with a muted myth and a cross flips in 3D to reveal the accent-coloured fact with a tick.',
    props: { title: 'Short video myths', sub: 'Say it, then flip it', mythKicker: 'Myth', mythText: 'You need to go viral', factKicker: 'Fact', factText: '300 right viewers beat 30k random ones' },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const area = h.el(root, 'div', 'mg-fill', '', { perspective: '2200px' });
      const card = h.el(area, 'div', '', '', { position: 'absolute', inset: 0, transformStyle: 'preserve-3d' });
      const face = (bg, fg, kick, icon, iconBg, iconFg, iconBorder, text, back) => {
        const f = h.el(card, 'div', '', '', { position: 'absolute', inset: 0, backfaceVisibility: 'hidden', webkitBackfaceVisibility: 'hidden', background: bg, color: fg, borderRadius: '28px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '3cqh', padding: '28px 56px', textAlign: 'center', border: '3px solid var(--line)' });
        if (back) f.style.transform = 'rotateY(180deg)';
        h.el(f, 'div', 'mg-mono', h.esc(kick), { fontSize: '30px', letterSpacing: '.2em', textTransform: 'uppercase', fontWeight: 700, opacity: 0.85 });
        h.el(f, 'div', 'mg-center', icon, { width: 'min(150px, 18cqh)', height: 'min(150px, 18cqh)', borderRadius: '50%', background: iconBg, color: iconFg, border: iconBorder, fontSize: 'min(84px, 10cqh)', fontWeight: 700, lineHeight: 1 });
        const tx = h.el(f, 'div', '', h.esc(text), { fontSize: 'clamp(34px, min(5.4cqw, 8cqh), 84px)', fontWeight: 700, lineHeight: 1.1, maxWidth: '100%' });
        tx._face = f;
        return tx;
      };
      const mythTx = face('var(--card-2)', 'var(--muted)', P.mythKicker, '×', 'transparent', 'var(--muted)', '6px solid var(--muted)', P.mythText, false);
      const factTx = face('var(--accent)', 'var(--on-accent)', P.factKicker, '✓', 'var(--on-accent)', 'var(--accent)', '6px solid var(--on-accent)', P.factText, true);
      return t => {
        head(t);
        h.rise(area, h.p(t, 0.3, 0.5), 30);
        mythTx.style.textDecoration = t > 1.2 ? 'line-through' : 'none';
        const k = h.p(t, 2.0, 0.9, 'inOut');
        const wob = t > 1.5 && t < 2.0 ? Math.sin((t - 1.5) * 40) * 2.2 * (1 - (t - 1.5) / 0.5) : 0;
        card.style.transform = `rotateY(${180 * k}deg) rotateZ(${wob}deg)`;
        // hide the face turned away too (renderers and overlap checks don't all honour backface-visibility)
        mythTx._face.style.visibility = k < 0.5 ? 'visible' : 'hidden';
        factTx._face.style.visibility = k >= 0.5 ? 'visible' : 'hidden';
      };
    },
  });

  MG.add({
    id: 'c08-spectrum', cat: 'Compare', title: 'Spectrum with sweet spot', dur: 5,
    desc: 'Example markers drop onto a line between two extremes, then a Sweet spot marker slides into the middle and lights up the target zone.',
    props: {
      title: 'Find your tone', sub: 'Where does your copy sit?', leftLabel: 'Too salesy', rightLabel: 'Too vague',
      examples: [['Buy now, last chance!', 0.08], ['Book a call today', 0.22], ['We deliver solutions', 0.84], ['Helping businesses grow', 0.94]],
      sweetLabel: 'Sweet spot', sweetText: 'One client, one number',
    },
    build(root, h, P) {
      const V = h.vertical();
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const ex = A(P.examples, []).slice(0, 6).map((e, i) => ({ text: S(e[0]), pos: clamp(N(e[1], 0.5), 0.1, 0.9), i }));
      const area = h.el(root, 'div', 'mg-fill');
      const mid = '46%';
      h.el(area, 'div', '', '', { position: 'absolute', left: 0, right: 0, top: mid, height: '14px', marginTop: '-7px', borderRadius: '7px', background: 'var(--line)' });
      const zone = h.el(area, 'div', '', '', { position: 'absolute', left: '37%', width: '26%', top: mid, height: '84px', marginTop: '-42px', borderRadius: '18px', background: 'var(--accent-soft)', border: '3px dashed var(--accent)', opacity: 0 });
      const ends = h.el(area, 'div', 'mg-row', '', { position: 'absolute', left: 0, right: 0, bottom: 0, justifyContent: 'space-between' });
      h.el(ends, 'div', 'mg-mono mg-muted', '← ' + h.esc(P.leftLabel), { fontSize: V ? '26px' : '30px', fontWeight: 600 });
      h.el(ends, 'div', 'mg-mono mg-muted', h.esc(P.rightLabel) + ' →', { fontSize: V ? '26px' : '30px', fontWeight: 600 });
      const mk = (up, text, accent, sub) => {
        const m = h.el(area, 'div', '', '', { position: 'absolute', top: mid, width: 0, height: 0 });
        h.el(m, 'div', '', '', { position: 'absolute', left: 0, top: 0, width: '30px', height: '30px', borderRadius: '50%', transform: 'translate(-50%,-50%)', background: accent ? 'var(--accent)' : 'var(--ink)', border: '6px solid var(--card)', boxSizing: 'border-box' });
        h.el(m, 'div', '', '', { position: 'absolute', left: '-2px', width: '4px', height: '30px', background: accent ? 'var(--accent)' : 'var(--muted)', [up ? 'bottom' : 'top']: '14px' });
        const c = h.el(m, 'div', accent ? '' : 'mg-tile', h.esc(text) + (sub ? `<div style="font-size:${V ? 22 : 26}px;font-weight:500;margin-top:6px;opacity:.85">${h.esc(sub)}</div>` : ''), {
          position: 'absolute', left: 0, transform: 'translateX(-50%)', [up ? 'bottom' : 'top']: '42px', width: 'max-content', maxWidth: V ? '230px' : '300px', textAlign: 'center',
          padding: '14px 22px', fontSize: V ? '26px' : '30px', fontWeight: 700, lineHeight: 1.15,
          ...(accent ? { background: 'var(--accent)', color: 'var(--on-accent)', borderRadius: '20px', fontSize: V ? '30px' : '36px', padding: '18px 28px' } : {}),
        });
        return { m, c };
      };
      const exs = ex.map(e => ({ ...e, ...mk(e.i % 2 === 1, e.text, false), at: 0.7 + e.i * 0.35 }));
      const sw = mk(true, P.sweetLabel, true, P.sweetText);
      const sAt = 0.7 + ex.length * 0.35 + 0.3;
      return t => {
        head(t);
        for (const e of exs) {
          const k = h.p(t, e.at, 0.55, 'back');
          e.m.style.left = e.pos * 100 + '%';
          e.m.style.opacity = clamp(k * 3) * (1 - 0.45 * h.p(t, sAt + 0.8, 0.4));
          e.m.style.transform = `translateY(${-(1 - k) * 110}px)`;
        }
        const k = h.p(t, sAt, 0.8, 'inOut');
        sw.m.style.left = h.lerp(8, 50, k) + '%';
        sw.m.style.opacity = h.p(t, sAt, 0.25);
        const lit = h.p(t, sAt + 0.8, 0.5, 'back');
        zone.style.opacity = h.p(t, sAt + 0.8, 0.4);
        sw.c.style.boxShadow = `0 0 ${50 * lit}px color-mix(in srgb, var(--accent) ${60 * lit}%, transparent)`;
        sw.c.style.transform = `translateX(-50%) scale(${1 + 0.08 * Math.sin(Math.PI * clamp(lit))})`;
      };
    },
  });

  /* ================= UI ================= */
  MG.add({
    id: 'u08-insta-post', cat: 'UI', title: 'Instagram post', dur: 5,
    desc: 'A post card with avatar, handle and image placeholder; a big heart pops over the image, likes roll up and a comment types in.',
    props: { title: 'One post, one new lead', sub: 'What a good reel feels like', handle: 'northside.advisory', likes: 1248, likesLabel: 'likes', commentHandle: 'sarah.m', comment: 'Just booked a call with you, great reel!' },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const area = h.el(root, 'div', 'mg-fill mg-center', '', { minHeight: 0 });
      const card = h.el(area, 'div', '', '', { height: '100%', maxWidth: '100%', aspectRatio: '4 / 5', display: 'flex', flexDirection: 'column', background: 'var(--card)', border: '2px solid var(--line)', borderRadius: '22px', overflow: 'hidden', boxShadow: '0 20px 50px -24px var(--shadow)' });
      const top = h.el(card, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 18px', flex: 'none' });
      h.el(top, 'div', 'mg-center', h.esc(S(P.handle).slice(0, 1).toUpperCase()), { width: '48px', height: '48px', borderRadius: '50%', background: 'var(--accent)', color: 'var(--on-accent)', fontWeight: 700, fontSize: '26px', flex: 'none' });
      h.el(top, 'div', '', h.esc(P.handle), { fontWeight: 700, fontSize: '28px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
      const img = h.el(card, 'div', '', '', { flex: '1 1 0', minHeight: 0, position: 'relative', background: 'var(--card-2)', overflow: 'hidden' });
      const art = h.svg(img, 'svg', { viewBox: '0 0 400 400', preserveAspectRatio: 'xMidYMid slice', style: 'position:absolute;inset:0;width:100%;height:100%' });
      h.svg(art, 'rect', { width: 400, height: 400, fill: 'var(--accent-soft)' });
      h.svg(art, 'circle', { cx: 290, cy: 120, r: 54, fill: 'var(--accent-mid)' });
      h.svg(art, 'polygon', { points: '0,400 0,280 120,170 240,300 300,240 400,330 400,400', fill: 'var(--accent-mid)' });
      h.svg(art, 'polygon', { points: '0,400 0,340 90,290 200,360 320,300 400,360 400,400', fill: 'var(--line)' });
      const HEART = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
      const big = h.el(img, 'div', 'mg-center', '', { position: 'absolute', inset: 0, pointerEvents: 'none' });
      const bigSvg = h.svg(big, 'svg', { viewBox: '0 0 24 24', style: 'width:42%;height:42%;filter:drop-shadow(0 8px 20px rgba(0,0,0,.3))' });
      h.svg(bigSvg, 'path', { d: HEART, fill: 'var(--accent)' });
      const foot = h.el(card, 'div', '', '', { padding: '12px 18px 16px', flex: 'none', display: 'flex', flexDirection: 'column', gap: '8px' });
      const row = h.el(foot, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '14px' });
      const small = h.svg(null, 'svg', { viewBox: '0 0 24 24', style: 'width:38px;height:38px;flex:none' });
      const sp = h.svg(small, 'path', { d: HEART, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-linejoin': 'round' });
      row.appendChild(small); centre(small);
      const likes = h.el(row, 'div', '', '', { fontWeight: 700, fontSize: '28px' });
      const cm = h.el(foot, 'div', '', '', { fontSize: '26px', lineHeight: 1.25, minHeight: '1.25em' });
      const total = N(P.likes, 0);
      return t => {
        head(t);
        h.rise(card, h.p(t, 0.3, 0.6), 40);
        const pk = h.p(t, 1.5, 0.45, 'back'), fade = 1 - h.p(t, 2.3, 0.4);
        big.style.opacity = clamp(pk * 3) * fade;
        big.style.transform = `scale(${0.3 + 0.9 * pk})`;
        const liked = t >= 1.8;
        sp.setAttribute('fill', liked ? 'var(--accent)' : 'none');
        sp.setAttribute('stroke', liked ? 'var(--accent)' : 'var(--ink)');
        small.style.transform = `scale(${1 + 0.4 * Math.sin(Math.PI * clamp((t - 1.8) / 0.4))})`;
        likes.textContent = h.num(total * h.p(t, 1.7, 1.5, 'out')) + ' ' + S(P.likesLabel);
        const typed = h.type(S(P.comment), h.p(t, 3.2, 1.0, 'lin'));
        cm.innerHTML = t < 3.2 ? '&nbsp;' : `<b>${h.esc(P.commentHandle)}</b> ${h.esc(typed)}`;
      };
    },
  });

  MG.add({
    id: 'u09-follow-button', cat: 'UI', title: 'Follow button click', dur: 4.5,
    desc: 'A profile card with avatar, bio and stats; a cursor clicks Follow, the button switches to Following and the followers count ticks up by one.',
    props: { title: 'Viewers become followers', sub: 'One tap at a time', name: 'Dr. Ana Pop', handle: '@ana.dental', initials: 'AP', bio: 'Family dentist in Cluj. Calm answers to the questions you are afraid to ask.', stats: [['Posts', 128], ['Followers', 4820], ['Following', 312]], bumpIndex: 1, follow: 'Follow', following: 'Following' },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const area = h.el(root, 'div', 'mg-fill mg-center');
      const card = h.el(area, 'div', '', '', { width: '100%', maxWidth: '820px', background: 'var(--card-2)', border: '2px solid var(--line)', borderRadius: '28px', padding: '30px 36px', display: 'flex', flexDirection: 'column', gap: '22px' });
      const hd = h.el(card, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '28px' });
      h.el(hd, 'div', 'mg-center', h.esc(P.initials), { width: '124px', height: '124px', borderRadius: '50%', background: 'var(--accent-soft)', border: '5px solid var(--accent)', color: 'var(--accent)', fontWeight: 700, fontSize: '46px', flex: 'none', boxSizing: 'border-box' });
      const tx = h.el(hd, 'div', 'mg-col', '', { gap: '4px', minWidth: 0 });
      h.el(tx, 'div', '', h.esc(P.name), { fontWeight: 700, fontSize: '44px', lineHeight: 1.05 });
      h.el(tx, 'div', 'mg-mono mg-muted', h.esc(P.handle), { fontSize: '24px' });
      h.el(tx, 'div', '', h.esc(P.bio), { fontSize: '26px', lineHeight: 1.2, marginTop: '6px' });
      const st = h.el(card, 'div', '', '', { display: 'flex', justifyContent: 'space-between', gap: '12px' });
      const stats = A(P.stats, []).slice(0, 3).map((s, i) => {
        const col = h.el(st, 'div', 'mg-col', '', { flex: 1, alignItems: 'center', gap: '2px' });
        const isNum = Number.isFinite(Number(s[1]));
        const val = h.el(col, 'div', '', '', { display: 'grid', overflow: 'hidden', fontWeight: 700, fontSize: '42px', lineHeight: 1.15 });
        const old = h.el(val, 'span', '', '', { gridArea: '1 / 1', textAlign: 'center' });
        const nw = h.el(val, 'span', '', '', { gridArea: '1 / 1', textAlign: 'center', opacity: 0 });
        h.el(col, 'div', 'mg-mono mg-muted', h.esc(s[0]), { fontSize: '22px' });
        const base = isNum ? Number(s[1]) : 0;
        old.textContent = isNum ? h.num(base) : S(s[1]);
        nw.textContent = isNum ? h.num(base + 1) : '';
        return { old, nw, bump: isNum && i === N(P.bumpIndex, 1) };
      });
      const bw = h.el(card, 'div', '', '', { position: 'relative', height: '92px', flex: 'none' });
      const btn = h.el(bw, 'div', 'mg-center', '', { position: 'absolute', inset: 0, borderRadius: '18px', fontWeight: 700, fontSize: '36px', boxSizing: 'border-box' });
      const CX = 62, CY = 62;
      const rip = h.el(bw, 'div', '', '', { position: 'absolute', left: CX + '%', top: CY + '%', width: '90px', height: '90px', borderRadius: '50%', border: '5px solid var(--accent)', boxSizing: 'border-box', transform: 'translate(-50%,-50%) scale(0)', opacity: 0, pointerEvents: 'none' });
      const cur = h.el(bw, 'div', '', '', { position: 'absolute', width: '52px', height: '65px', pointerEvents: 'none', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.35))' });
      const csv = h.svg(cur, 'svg', { viewBox: '0 0 40 50', style: 'width:100%;height:100%' });
      h.svg(csv, 'path', { d: 'M3 2 L3 40 L13 31 L20 47 L28 43 L21 28 L35 28 Z', fill: 'var(--ink)', stroke: 'var(--card)', 'stroke-width': 3, 'stroke-linejoin': 'round' });
      return t => {
        head(t);
        h.rise(card, h.p(t, 0.3, 0.6), 40);
        const mv = h.p(t, 1.2, 1.0, 'inOut');
        cur.style.left = h.lerp(112, CX, mv) + '%'; cur.style.top = h.lerp(240, CY, mv) + '%';
        cur.style.opacity = h.p(t, 1.0, 0.3) * (1 - h.p(t, 3.6, 0.5));
        cur.style.transform = `scale(${1 - 0.15 * Math.sin(Math.PI * clamp((t - 2.25) / 0.3))})`;
        const done = t >= 2.45;
        btn.textContent = done ? '✓ ' + S(P.following) : S(P.follow);
        btn.style.background = done ? 'var(--card)' : 'var(--accent)';
        btn.style.color = done ? 'var(--ink)' : 'var(--on-accent)';
        btn.style.border = done ? '4px solid var(--line)' : '4px solid var(--accent)';
        btn.style.transform = `scale(${1 - 0.06 * Math.sin(Math.PI * clamp((t - 2.25) / 0.4)) + 0.04 * Math.sin(Math.PI * clamp((t - 2.45) / 0.4))})`;
        const rk = h.p(t, 2.3, 0.55, 'out');
        rip.style.transform = `translate(-50%,-50%) scale(${rk * 1.6})`; rip.style.opacity = rk > 0 ? 1 - rk : 0;
        const k = h.p(t, 2.45, 0.45, 'out');
        for (const s of stats) if (s.bump) {
          s.old.style.transform = `translateY(${-k * 100}%)`; s.old.style.opacity = 1 - k;
          s.nw.style.transform = `translateY(${(1 - k) * 100}%)`; s.nw.style.opacity = k;
          s.nw.style.color = k > 0.5 ? 'var(--accent)' : '';
        }
      };
    },
  });

  MG.add({
    id: 'u10-search-bar', cat: 'UI', title: 'Search bar to top result', dur: 5.5,
    desc: 'A query types into a search box, autocomplete rows appear, then the dropdown gives way to a result card with the business highlighted at position 1.',
    props: {
      title: 'Be what they find', sub: 'When a client searches for you', query: 'tax advisor near me',
      suggestions: ['tax advisor near me open now', 'tax advisor near me for small business', 'tax advisor near me reviews', 'tax advisor near me free consultation'],
      resultName: 'Nowak & Partners Tax Advisors', resultMeta: '4.9 ★ (212 reviews) · Tax consultant · Open now', resultUrl: 'nowakpartners.com', resultDesc: 'Straight answers on VAT, payroll and year-end. First call is free.', rankLabel: 'Position 1',
    },
    build(root, h, P) {
      const V = h.vertical();
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { gap: '18px' });
      const bar = h.el(area, 'div', '', '', { flex: 'none', display: 'flex', alignItems: 'center', gap: '20px', height: '92px', padding: '0 34px', borderRadius: '999px', border: '3px solid var(--line)', background: 'var(--card)', boxShadow: '0 10px 30px -14px var(--shadow)' });
      const mag = h.svg(null, 'svg', { viewBox: '0 0 24 24', style: 'width:38px;height:38px;flex:none' });
      h.svg(mag, 'circle', { cx: 10, cy: 10, r: 6.5, fill: 'none', stroke: 'var(--muted)', 'stroke-width': 2.5 });
      h.svg(mag, 'line', { x1: 15, y1: 15, x2: 21, y2: 21, stroke: 'var(--muted)', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
      bar.appendChild(mag);
      const qt = h.el(bar, 'div', '', '', { fontSize: V ? '36px' : '40px', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', flex: 1 });
      const sugg = A(P.suggestions, []).slice(0, 4).map(S);
      const q = S(P.query);
      const zone = h.el(area, 'div', '', '', { flex: '1 1 0', minHeight: 0, position: 'relative' });
      const dd = h.el(zone, 'div', 'mg-col', '', { position: 'absolute', left: '24px', right: '24px', top: 0, gap: 0, border: '2px solid var(--line)', borderRadius: '24px', background: 'var(--card)', overflow: 'hidden', boxShadow: '0 16px 40px -20px var(--shadow)' });
      const rows = sugg.map(s => {
        const inner = s.toLowerCase().startsWith(q.toLowerCase()) ? `${h.esc(s.slice(0, q.length))}<b>${h.esc(s.slice(q.length))}</b>` : h.esc(s);
        const r = h.el(dd, 'div', '', inner, { padding: V ? '16px 30px' : '14px 30px', fontSize: V ? '30px' : '32px', display: 'flex', alignItems: 'center', gap: '8px' });
        return r;
      });
      const res = h.el(zone, 'div', 'mg-tile', '', { position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', flexDirection: 'column', gap: '10px', padding: V ? '26px 30px' : '24px 36px' });
      const tr = h.el(res, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' });
      h.el(tr, 'div', 'mg-pill', h.esc(P.rankLabel), { background: 'var(--accent)', color: 'var(--on-accent)', fontSize: '24px', padding: '4px 18px' });
      h.el(tr, 'div', 'mg-mono mg-muted', h.esc(P.resultUrl), { fontSize: '24px' });
      const nm = h.el(res, 'div', '', '', { fontSize: V ? '40px' : '48px', fontWeight: 700, lineHeight: 1.15 });
      const hl = h.el(nm, 'span', '', h.esc(P.resultName), { backgroundImage: 'linear-gradient(var(--accent-mid), var(--accent-mid))', backgroundRepeat: 'no-repeat', backgroundSize: '0% 100%', padding: '0 10px', margin: '0 -10px', borderRadius: '8px', boxDecorationBreak: 'clone', webkitBoxDecorationBreak: 'clone' });
      h.el(res, 'div', '', h.esc(P.resultMeta), { fontSize: '28px', color: 'var(--muted)' });
      h.el(res, 'div', '', h.esc(P.resultDesc), { fontSize: '28px', lineHeight: 1.25 });
      return t => {
        head(t);
        h.rise(bar, h.p(t, 0.3, 0.5), 20);
        const typed = h.type(q, h.p(t, 0.8, 1.2, 'lin'));
        const caretOn = t < 3.4 && Math.floor(t * 2.5) % 2 === 0;
        qt.innerHTML = h.esc(typed) + `<span style="display:inline-block;width:3px;height:1em;vertical-align:-0.12em;margin-left:3px;background:${caretOn ? 'var(--accent)' : 'transparent'}"></span>`;
        const out = h.p(t, 3.3, 0.35);
        rows.forEach((r, i) => h.rise(r, h.p(t, 2.2 + i * 0.15, 0.35), 12));
        dd.style.opacity = t < 2.2 ? 0 : 1 - out;
        dd.style.transform = `translateY(${-out * 20}px)`;
        h.rise(res, h.p(t, 3.5, 0.5, 'back'), 40);
        hl.style.backgroundSize = `${h.p(t, 4.1, 0.6, 'inOut') * 100}% 100%`;
      };
    },
  });

  MG.add({
    id: 'u11-inbox', cat: 'UI', title: 'Inbox new message', dur: 4.5,
    desc: 'An email list of five read rows; a new bold unread row with an accent dot slides in at the top and pushes the rest down.',
    props: {
      title: 'The inbox moment', sub: 'What a reel can do overnight', inboxLabel: 'Inbox', unreadLabel: 'unread',
      rows: [['Notion', 'Your weekly digest', '9:02'], ['Stripe', 'Payout of 1,240 on its way', '8:41'], ['Calendly', 'Reminder: call at 14:00', 'Tue'], ['Accountant', 'Q3 VAT figures attached', 'Mon'], ['Newsletter', '5 tools for solo founders', 'Sun']],
      newRow: ['Daniela Pop', 'Can we book a call this week?', 'now'],
    },
    build(root, h, P) {
      const V = h.vertical();
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const panel = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: 'column', border: '2px solid var(--line)', borderRadius: '22px', overflow: 'hidden', background: 'var(--card)' });
      const bar = h.el(panel, 'div', '', '', { flex: 'none', display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 32px', borderBottom: '2px solid var(--line)', background: 'var(--card-2)' });
      h.el(bar, 'div', '', h.esc(P.inboxLabel), { fontWeight: 700, fontSize: '32px' });
      const badge = h.el(bar, 'div', 'mg-pill', '1 ' + h.esc(P.unreadLabel), { background: 'var(--accent)', color: 'var(--on-accent)', fontSize: '24px', padding: '2px 16px' });
      const list = h.el(panel, 'div', '', '', { flex: '1 1 0', minHeight: 0, display: 'flex', flexDirection: 'column' });
      const mkRow = (parent, r, isNew) => {
        const row = h.el(parent, 'div', '', '', { flex: isNew ? 1 : '1 1 0', minHeight: 0, minWidth: 0, display: 'flex', alignItems: 'center', gap: '22px', padding: '0 32px', borderBottom: '2px solid var(--line)', boxSizing: 'border-box', background: isNew ? 'var(--accent-soft)' : '', boxShadow: isNew ? 'inset 8px 0 0 var(--accent)' : '' });
        h.el(row, 'div', '', '', { width: '18px', height: '18px', borderRadius: '50%', flex: 'none', background: isNew ? 'var(--accent)' : 'transparent' });
        const sender = S(r[0]), subj = S(r[1]), time = S(r[2]);
        const fs = V ? 28 : 30, w = isNew ? 700 : 500;
        const txt = h.el(row, 'div', '', '', { flex: 1, minWidth: 0, display: 'flex', flexDirection: V ? 'column' : 'row', gap: V ? '2px' : '28px', alignItems: V ? 'stretch' : 'center' });
        h.el(txt, 'div', '', h.esc(sender), { fontSize: fs + 'px', fontWeight: isNew ? 700 : 600, flex: V ? 'none' : '0 0 24%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: isNew ? 'var(--ink)' : 'var(--muted)' });
        h.el(txt, 'div', '', h.esc(subj), { fontSize: fs + 'px', fontWeight: w, flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: isNew ? 'var(--ink)' : 'var(--muted)' });
        h.el(row, 'div', 'mg-mono', h.esc(time), { fontSize: '24px', flex: 'none', color: isNew ? 'var(--accent)' : 'var(--muted)', fontWeight: isNew ? 700 : 500 });
        return row;
      };
      const nw = h.el(list, 'div', '', '', { display: 'flex', flex: '0 1 0px', minHeight: 0, overflow: 'hidden' });
      const nrow = mkRow(nw, A(P.newRow, ['', '', '']), true);
      const olds = A(P.rows, []).slice(0, 5).map(r => mkRow(list, r, false));
      return t => {
        head(t);
        h.rise(panel, h.p(t, 0.3, 0.5), 24);
        const k = h.p(t, 1.6, 0.8, 'inOut');
        nw.style.flex = `${k} 1 0px`;
        nrow.style.opacity = h.p(t, 1.7, 0.4);
        nrow.style.transform = `translateX(${-(1 - h.p(t, 1.6, 0.8, 'out')) * 80}px)`;
        badge.style.opacity = h.p(t, 2.4, 0.3);
        badge.style.transform = `scale(${0.6 + 0.4 * h.p(t, 2.4, 0.4, 'back')})`;
        void olds;
      };
    },
  });
})();
