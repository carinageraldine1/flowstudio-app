/* Batch A: 12 templates (data, process, compare, structure). Wrapped in an IIFE so helpers don't leak. */
(function () {
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  /** colour mix helper: pct of colour a over colour b */
  const mixc = (a, pct, b) => `color-mix(in srgb, ${a} ${(cl(pct / 100) * 100).toFixed(1)}%, ${b})`;

  /* ---------- DATA ---------- */
  MG.add({
    id: 'd04-donut', cat: 'Data', title: 'Donut breakdown', dur: 4.5,
    desc: 'Donut segments sweep in one after another, the legend fades in and the biggest slice takes the accent.',
    build(root, h) {
      const head = h.head(root, 'Where new clients come from', 'Last 12 months, 94 new clients');
      const area = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '36px', containerType: 'inline-size' });
      const dwrap = h.el(area, 'div', '', '', { position: 'relative', flex: '1 1 300px', maxWidth: '440px' });
      const svg = h.svg(dwrap, 'svg', { viewBox: '0 0 400 400', style: 'width:100%;display:block' });
      const R = 140, C = 2 * Math.PI * R;
      h.svg(svg, 'circle', { cx: 200, cy: 200, r: R, fill: 'none', 'stroke-width': 54, style: 'stroke:var(--card-2)' });
      const data = [['Referrals', 38, 'var(--accent)'], ['Instagram video', 27, 'var(--ink)'], ['Google Maps', 20, 'var(--muted)'], ['LinkedIn', 15, mixc('var(--muted)', 45, 'var(--card)')]];
      let acc = 0;
      const segs = data.map(([name, pct, col], i) => {
        const len = (pct / 100) * C, start = acc; acc += len;
        const c = h.svg(svg, 'circle', { cx: 200, cy: 200, r: R, fill: 'none', 'stroke-width': 54, transform: 'rotate(-90 200 200)' });
        c.style.stroke = col;
        return { c, len, start, pct, i };
      });
      const mid = h.el(dwrap, 'div', 'mg-center', '', { position: 'absolute', inset: 0, flexDirection: 'column' });
      const big = h.el(mid, 'div', '', '0', { font: '600 clamp(48px, 9cqw, 120px)/1 var(--font-head)' });
      h.el(mid, 'div', 'mg-muted', 'new clients', { fontSize: '26px' });
      const legend = h.el(area, 'div', 'mg-col', '', { flex: '1 1 300px', gap: '18px', minWidth: 0 });
      const rows = data.map(([name, pct, col], i) => {
        const r = h.el(legend, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '16px', fontSize: '32px' });
        const sw = h.el(r, 'span', '', '', { width: '24px', height: '24px', borderRadius: '7px', background: col, flex: '0 0 auto' });
        h.el(r, 'span', '', name, { flex: 1, fontWeight: i === 0 ? 700 : 500, color: i === 0 ? 'var(--ink)' : 'var(--muted)' });
        const v = h.el(r, 'span', 'mg-mono', '0%', { fontWeight: 600, color: i === 0 ? 'var(--accent)' : 'var(--ink)' });
        return { r, v, pct, i };
      });
      return t => {
        head(t);
        segs.forEach(s => {
          const k = h.p(t, 0.5 + s.i * 0.55, 0.8, 'inOut');
          const vis = Math.max(0, s.len * k - (k > 0 ? 2 : 0));
          s.c.style.strokeDasharray = `${vis} ${C}`;
          s.c.style.strokeDashoffset = -s.start;
        });
        big.textContent = Math.round(94 * h.p(t, 0.5, 2, 'out'));
        rows.forEach(r => {
          const at = 0.9 + r.i * 0.55;
          h.rise(r.r, h.p(t, at, 0.5), 0, 40);
          r.v.textContent = Math.round(r.pct * h.p(t, at, 0.9, 'out')) + '%';
        });
      };
    },
  });

  MG.add({
    id: 'd05-leaderboard', cat: 'Data', title: 'Leaderboard overtake', dur: 5,
    desc: 'Five ranked rows slide in; the runner-up counts past the leader, they swap places and the winner lights up.',
    build(root, h) {
      const head = h.head(root, 'Which video format wins', 'Enquiries per 100 posts');
      const area = h.el(root, 'div', 'mg-fill', '', { display: 'flex', alignItems: 'center' });
      const PITCH = 82, RH = 70;
      const list = h.el(area, 'div', '', '', { position: 'relative', width: '100%', height: `${PITCH * 5 - (PITCH - RH)}px` });
      const data = [['Client case story', 84], ['Myth busting', 71], ['Behind the scenes', 58], ['Client Q&A', 44], ['Talking head', 31]];
      const rows = data.map(([name, v], i) => {
        const r = h.el(list, 'div', '', '', { position: 'absolute', left: 0, right: 0, top: 0, height: `${RH}px`, display: 'flex', alignItems: 'center', gap: '18px', padding: '0 22px', background: 'var(--card-2)', border: '2px solid var(--line)', borderRadius: '16px', boxSizing: 'border-box' });
        const rank = h.el(r, 'span', 'mg-mono mg-muted', String(i + 1), { width: '30px', fontSize: '28px', fontWeight: 600 });
        h.el(r, 'span', '', name, { flex: '0 1 38%', fontSize: '30px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
        const track = h.el(r, 'div', '', '', { flex: 1, height: '18px', borderRadius: '9px', background: 'var(--line)', overflow: 'hidden' });
        const bar = h.el(track, 'div', '', '', { height: '100%', width: '0%', borderRadius: '9px', background: mixc('var(--ink)', 22, 'var(--card)') });
        const val = h.el(r, 'span', 'mg-mono', '0', { width: '60px', textAlign: 'right', fontSize: '30px', fontWeight: 700 });
        return { r, rank, bar, val, v, i };
      });
      return t => {
        head(t);
        const sw = h.p(t, 0, 1);
        const kc = h.p(t, 2.0, 1.4, 'inOut');
        const bVal = 71 * h.p(t, 0.55, 0.9, 'out') + 25 * kc;
        const s = h.ease.inOut(cl((bVal - 80) / 8));
        const w = h.p(t, 3.5, 0.5);
        rows.forEach(o => {
          const k = h.p(t, 0.4 + o.i * 0.15, 0.55, 'out');
          const val = o.i === 1 ? bVal : o.v * h.p(t, 0.55 + o.i * 0.15, 0.9, 'out');
          let y = o.i * PITCH;
          if (o.i === 0) y = s * PITCH;
          if (o.i === 1) y = (1 - s) * PITCH;
          o.r.style.opacity = k;
          o.r.style.transform = `translate(${(1 - k) * -90}px, ${y}px) scale(${o.i === 1 ? 1 + 0.03 * Math.sin(Math.PI * s) : 1})`;
          o.r.style.zIndex = o.i === 1 ? 5 : 1;
          o.val.textContent = Math.round(val);
          o.bar.style.width = cl(val / 100) * 100 + '%';
          if (o.i === 0) o.rank.textContent = s > 0.5 ? '2' : '1';
          if (o.i === 1) {
            o.rank.textContent = s > 0.5 ? '1' : '2';
            o.r.style.borderColor = mixc('var(--accent)', w * 100, 'var(--line)');
            o.r.style.background = mixc('var(--accent-soft)', w * 100, 'var(--card-2)');
            o.bar.style.background = mixc('var(--accent)', w * 100, mixc('var(--ink)', 22, 'var(--card)'));
            o.val.style.color = w > 0.5 ? 'var(--accent)' : 'var(--ink)';
            o.rank.style.color = w > 0.5 ? 'var(--accent)' : 'var(--muted)';
          }
        });
      };
    },
  });

  MG.add({
    id: 'd06-kpi-trio', cat: 'Data', title: 'KPI trio', dur: 4,
    desc: 'Three KPI tiles rise in, their numbers count up and small delta pills pop in. Tiles wrap into a column in narrow boxes.',
    build(root, h) {
      const head = h.head(root, 'Q3 at a glance', 'Law firm, after 12 weeks of short video');
      const area = h.el(root, 'div', 'mg-fill', '', { containerType: 'inline-size', display: 'flex', alignItems: 'center' });
      const row = h.el(area, 'div', '', '', { display: 'flex', flexWrap: 'wrap', gap: '16px 24px', width: '100%' });
      const data = [['Qualified calls', 47, '', '', '▲ 62%'], ['Cost per lead', 38, '€', '', '▼ 24%'], ['Show-up rate', 86, '', '%', '▲ 11 pts']];
      const tiles = data.map(([label, v, pre, suf, delta], i) => {
        const tile = h.el(row, 'div', 'mg-tile', '', { flex: '1 1 340px', minWidth: 0, padding: '18px 26px', display: 'flex', flexDirection: 'column', gap: '4px' });
        h.el(tile, 'div', 'mg-mono mg-muted', label.toUpperCase(), { fontSize: '24px', letterSpacing: '.1em' });
        const line = h.el(tile, 'div', '', '', { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px 22px' });
        const num = h.el(line, 'div', '', '0', { font: '600 clamp(64px, 9cqw, 130px)/1 var(--font-head)', letterSpacing: '-0.02em' });
        const pill = h.el(line, 'div', 'mg-pill', delta, { fontSize: '26px', padding: '6px 18px', background: i === 0 ? 'var(--accent)' : 'var(--accent-soft)', color: i === 0 ? 'var(--on-accent)' : 'var(--ink)' });
        return { tile, num, pill, v, pre, suf, i };
      });
      return t => {
        head(t);
        tiles.forEach(o => {
          h.rise(o.tile, h.p(t, 0.4 + o.i * 0.2, 0.55), 40);
          o.num.textContent = o.pre + Math.round(o.v * h.p(t, 0.7 + o.i * 0.2, 1.6, 'out')) + o.suf;
          h.pop(o.pill, h.p(t, 2.1 + o.i * 0.25, 0.5, 'back'));
        });
      };
    },
  });

  MG.add({
    id: 'd07-goal-progress', cat: 'Data', title: 'Goal progress bar', dur: 5,
    desc: 'A thick bar fills towards a goal, milestone ticks pop as it passes 25, 50 and 75, then a badge confirms the goal.',
    build(root, h) {
      const head = h.head(root, 'Goal: 100 Google reviews', 'Dental clinic, review requests sent after every visit');
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: '44px' });
      const top = h.el(area, 'div', '', '', { display: 'flex', alignItems: 'flex-end', flexWrap: 'wrap', gap: '8px 24px' });
      const big = h.el(top, 'div', 'mg-big', '0', { fontSize: '150px' });
      h.el(top, 'div', 'mg-muted', '/ 100 reviews', { fontSize: '36px', marginBottom: '14px' });
      const wrap = h.el(area, 'div', '', '', { position: 'relative', height: '64px', margin: '0 22px 40px' });
      const track = h.el(wrap, 'div', '', '', { position: 'absolute', inset: 0, borderRadius: '32px', background: 'var(--card-2)', border: '2px solid var(--line)', overflow: 'hidden', boxSizing: 'border-box' });
      const fill = h.el(track, 'div', '', '', { height: '100%', width: '0%', background: 'var(--accent)', borderRadius: '32px' });
      const ms = [25, 50, 75, 100].map(m => {
        const dot = h.el(wrap, 'div', 'mg-center', '', { position: 'absolute', left: m + '%', top: '50%', width: '40px', height: '40px', marginLeft: '-20px', marginTop: '-20px', borderRadius: '50%', background: 'var(--card)', border: '4px solid var(--line)', boxSizing: 'border-box' });
        h.el(wrap, 'div', 'mg-mono mg-muted', String(m), { position: 'absolute', left: m + '%', top: '100%', marginTop: '14px', transform: 'translateX(-50%)', fontSize: '26px' });
        return { dot, m };
      });
      const badgeRow = h.el(area, 'div', '', '', { display: 'flex' });
      const badge = h.el(badgeRow, 'div', 'mg-pill', '★ Goal reached in 11 weeks', { background: 'var(--accent)', color: 'var(--on-accent)', fontSize: '32px', padding: '14px 30px' });
      return t => {
        head(t);
        const f = 100 * h.p(t, 0.7, 2.8, 'inOut');
        fill.style.width = f + '%';
        big.textContent = Math.round(f);
        ms.forEach(o => {
          const g = cl((f - o.m) / 6 + 0.5);
          const hit = f >= o.m - 0.01 ? 1 : 0;
          const pulse = hit ? Math.sin(Math.PI * cl((f - o.m) / 10)) : 0;
          o.dot.style.transform = `scale(${1 + 0.45 * pulse})`;
          o.dot.style.background = hit ? 'var(--on-accent)' : 'var(--card)';
          o.dot.style.borderColor = hit ? 'var(--card)' : 'var(--line)';
        });
        h.pop(badge, h.p(t, 3.7, 0.5, 'back'));
      };
    },
  });

  /* ---------- PROCESS ---------- */
  MG.add({
    id: 'p02-pipeline-token', cat: 'Process', title: 'Pipeline with token', dur: 5,
    desc: 'Five stage boxes in a row; a token travels through them and each stage lights up as it passes, ending on Paid.',
    build(root, h) {
      const head = h.head(root, 'From stranger to paid client', 'One lead, five stages');
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: '18px', containerType: 'inline-size' });
      const track = h.el(area, 'div', '', '', { position: 'relative', height: '56px' });
      h.el(track, 'div', '', '', { position: 'absolute', left: '10%', right: '10%', top: '26px', height: '4px', background: 'var(--line)', borderRadius: '2px' });
      const lineWrap = h.el(track, 'div', '', '', { position: 'absolute', left: '10%', width: '80%', top: '26px', height: '4px' });
      const lineFill = h.el(lineWrap, 'div', '', '', { height: '100%', width: '0%', background: 'var(--accent)', borderRadius: '2px' });
      const token = h.el(track, 'div', '', '', { position: 'absolute', top: '28px', left: '10%', width: '38px', height: '38px', marginLeft: '-19px', marginTop: '-19px', borderRadius: '50%', background: 'var(--accent)', border: '5px solid var(--card)', boxSizing: 'border-box', boxShadow: '0 4px 14px var(--shadow)', zIndex: 3 });
      const cells = h.el(area, 'div', '', '', { display: 'flex' });
      const names = ['Capture', 'Enrich', 'Qualify', 'Propose', 'Paid'];
      const boxes = names.map((n, i) => {
        const cell = h.el(cells, 'div', '', '', { width: '20%', padding: '0 5px', boxSizing: 'border-box' });
        const b = h.el(cell, 'div', 'mg-col', '', { alignItems: 'center', gap: '8px', padding: '26px 4px', borderRadius: '18px', border: '3px solid var(--line)', background: 'var(--card-2)', boxSizing: 'border-box' });
        h.el(b, 'div', 'mg-mono', '0' + (i + 1), { fontSize: 'clamp(15px, 1.8cqw, 24px)', opacity: 0.7 });
        h.el(b, 'div', '', n, { fontSize: 'clamp(19px, 2.7cqw, 38px)', fontWeight: 700 });
        return { b, i };
      });
      const foot = h.el(area, 'div', 'mg-muted', 'Average lead to paid: 9 days', { textAlign: 'center', fontSize: '30px', marginTop: '10px' });
      return t => {
        head(t);
        let x = 0;
        for (let i = 0; i < 4; i++) x += h.p(t, 0.8 + i * 0.75, 0.55, 'inOut');
        token.style.left = (10 + x * 20) + '%';
        lineFill.style.width = (x / 4) * 100 + '%';
        const arrive = h.p(t, 3.8, 0.5, 'back');
        token.style.transform = `scale(${1 + 0.3 * Math.sin(Math.PI * cl(arrive))})`;
        h.rise(track, h.p(t, 0.3, 0.5), 0);
        boxes.forEach(o => {
          const g = cl((x - o.i + 0.6) / 0.6);
          const last = o.i === 4;
          const e = h.p(t, 0.3 + o.i * 0.1, 0.5);
          o.b.style.opacity = e;
          const near = Math.max(0, 1 - Math.abs(x - o.i) * 2.5);
          o.b.style.transform = `translateY(${(1 - e) * 24}px) scale(${1 + 0.06 * near})`;
          o.b.style.borderColor = mixc('var(--accent)', g * 100, 'var(--line)');
          o.b.style.background = last && g >= 1 ? 'var(--accent)' : mixc('var(--accent-soft)', g * 100, 'var(--card-2)');
          o.b.style.color = last && g >= 1 ? 'var(--on-accent)' : 'var(--ink)';
        });
        foot.style.opacity = h.p(t, 4.0, 0.5);
      };
    },
  });

  MG.add({
    id: 'p03-timeline', cat: 'Process', title: 'Day timeline', dur: 4.5,
    desc: 'A horizontal timeline draws left to right; five time stamps pop above and below the line in turn.',
    build(root, h) {
      const head = h.head(root, 'One filming day', 'A full month of posts, before lunch');
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { gap: 0 });
      const topHalf = h.el(area, 'div', '', '', { flex: 1, position: 'relative' });
      const axis = h.el(area, 'div', '', '', { position: 'relative', height: '40px' });
      const botHalf = h.el(area, 'div', '', '', { flex: 1, position: 'relative' });
      h.el(axis, 'div', '', '', { position: 'absolute', left: '6%', right: '6%', top: '17px', height: '6px', borderRadius: '3px', background: 'var(--line)' });
      const lineWrap = h.el(axis, 'div', '', '', { position: 'absolute', left: '6%', width: '88%', top: '17px', height: '6px' });
      const line = h.el(lineWrap, 'div', '', '', { height: '100%', width: '0%', borderRadius: '3px', background: 'var(--ink)' });
      const ev = [['09:00', 'Set up'], ['09:30', 'Script run'], ['10:00', 'Film'], ['12:30', 'Review'], ['13:00', 'Wrap']];
      const items = ev.map(([time, label], i) => {
        const pos = 14 + i * 18, up = i % 2 === 0, last = i === 4;
        const dot = h.el(axis, 'div', '', '', { position: 'absolute', left: pos + '%', top: '20px', width: '30px', height: '30px', marginLeft: '-15px', marginTop: '-15px', borderRadius: '50%', border: '5px solid var(--card)', background: last ? 'var(--accent)' : 'var(--ink)', boxSizing: 'border-box' });
        const w = h.el(up ? topHalf : botHalf, 'div', '', '', { position: 'absolute', left: pos + '%', width: '28%', [up ? 'bottom' : 'top']: 0, display: 'flex', flexDirection: up ? 'column' : 'column-reverse', alignItems: 'center', gap: '10px', textAlign: 'center' });
        const card = h.el(w, 'div', 'mg-tile', '', { padding: '12px 18px', width: '100%', boxSizing: 'border-box', borderColor: last ? 'var(--accent)' : 'var(--line)', background: last ? 'var(--accent-soft)' : 'var(--card-2)' });
        h.el(card, 'div', 'mg-mono', time, { fontSize: '30px', fontWeight: 700, color: last ? 'var(--accent)' : 'var(--ink)' });
        h.el(card, 'div', 'mg-muted', label, { fontSize: '28px' });
        h.el(w, 'div', '', '', { width: '4px', height: '26px', background: 'var(--line)', flex: '0 0 auto' });
        return { dot, w, pos, up, frac: (pos - 6) / 88 };
      });
      return t => {
        head(t);
        const L = h.p(t, 0.6, 2.6, 'inOut');
        line.style.width = L * 100 + '%';
        items.forEach(o => {
          const k = h.ease.back(cl((L - o.frac + 0.04) / 0.12));
          o.dot.style.transform = `scale(${Math.max(0, k)})`;
          o.w.style.opacity = cl(k * 1.5);
          o.w.style.transform = `translateX(-50%) translateY(${(1 - cl(k, 0, 1.2)) * (o.up ? 30 : -30)}px)`;
        });
      };
    },
  });

  MG.add({
    id: 'p04-cycle', cat: 'Process', title: 'Four-step cycle', dur: 5,
    desc: 'Four nodes sit on a circle; each lights up in turn while an arrow arc draws to the next one, closing the loop.',
    build(root, h) {
      const head = h.head(root, 'The weekly content loop', 'Same four steps, every week');
      const box = h.el(root, 'div', 'mg-fill');
      const svg = h.svg(box, 'svg', { viewBox: '0 0 480 480', preserveAspectRatio: 'xMidYMid meet', style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible' });
      const CX = 240, CY = 240, R = 150, NR = 56, GAP = 25, SPAN = 90 - 2 * GAP;
      const rad = d => d * Math.PI / 180;
      const P = d => [CX + R * Math.cos(rad(d)), CY + R * Math.sin(rad(d))];
      const labels = ['Film', 'Edit', 'Post', 'Learn'];
      const arcs = labels.map((_, i) => {
        const a0 = -90 + 90 * i + GAP, a1 = a0 + SPAN;
        const [x0, y0] = P(a0), [x1, y1] = P(a1);
        const path = h.svg(svg, 'path', { d: `M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1}`, fill: 'none', 'stroke-width': 6, 'stroke-linecap': 'round' });
        path.style.stroke = 'var(--muted)';
        const L = R * rad(SPAN);
        h.prepDraw(path);
        const tx = -Math.sin(rad(a1)), ty = Math.cos(rad(a1)), rx = Math.cos(rad(a1)), ry = Math.sin(rad(a1));
        const hx = x1 + tx * 14, hy = y1 + ty * 14;
        const head2 = h.svg(svg, 'path', { d: `M${hx},${hy} L${x1 - tx * 6 + rx * 13},${y1 - ty * 6 + ry * 13} L${x1 - tx * 6 - rx * 13},${y1 - ty * 6 - ry * 13} Z` });
        head2.style.fill = 'var(--muted)';
        return { path, head2, L, i };
      });
      const center = h.svg(svg, 'text', { x: CX, y: CY + 10, 'text-anchor': 'middle' });
      center.textContent = 'repeat'; center.style.cssText = 'font:500 30px var(--font-mono);fill:var(--muted)';
      const nodes = labels.map((lab, i) => {
        const [x, y] = P(-90 + 90 * i);
        const g = h.svg(svg, 'g', {});
        g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
        const c = h.svg(g, 'circle', { cx: x, cy: y, r: NR, 'stroke-width': 4 });
        const n = h.svg(g, 'text', { x, y: y - 16, 'text-anchor': 'middle' }); n.textContent = '0' + (i + 1); n.style.cssText = 'font:500 20px var(--font-mono)';
        const tx = h.svg(g, 'text', { x, y: y + 18, 'text-anchor': 'middle' }); tx.textContent = lab; tx.style.cssText = 'font:700 30px var(--font-head)';
        return { g, c, n, tx, i };
      });
      return t => {
        head(t);
        center.style.opacity = h.p(t, 3.9, 0.5);
        nodes.forEach(o => {
          const s = 0.7 + o.i * 0.8;
          const appear = h.p(t, 0.3 + o.i * 0.1, 0.5, 'back');
          const act = h.p(t, s, 0.25) * (1 - h.p(t, s + 0.6, 0.25));
          const passed = h.p(t, s + 0.6, 0.25);
          o.g.style.opacity = cl(appear * 2);
          o.g.style.transform = `scale(${(0.6 + 0.4 * appear) * (1 + 0.12 * act * (0.6 + 0.4 * Math.sin((t - s) * 14)))})`;
          o.c.style.fill = act > 0.5 ? 'var(--accent)' : mixc('var(--accent-soft)', passed * 100, 'var(--card-2)');
          o.c.style.stroke = act > 0.5 ? 'var(--accent)' : mixc('var(--accent)', passed * 100, 'var(--line)');
          const fg = act > 0.5 ? 'var(--on-accent)' : 'var(--ink)';
          o.n.style.fill = fg; o.tx.style.fill = fg;
        });
        arcs.forEach(a => {
          const k = h.p(t, 0.95 + a.i * 0.8, 0.6, 'inOut');
          h.draw(a.path, k);
          a.head2.style.opacity = cl((k - 0.85) / 0.15);
        });
      };
    },
  });

  MG.add({
    id: 'p05-checklist', cat: 'Process', title: 'Pre-flight checklist', dur: 5,
    desc: 'Up to six checklist items tick off one by one: the check mark draws itself and the text darkens. A final pill confirms approval.',
    props: { title: 'Pre-flight check', sub: 'Before any video goes live', items: ['Hook lands in 3 seconds', 'Captions proofed', 'Logo and colours on', 'One clear call to action', 'Claims fact-checked', 'Posting time set'], done: '✓ Ready to approve' },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: '8px' });
      const items = P.items.slice(0, 6);
      const step = Math.min(0.5, 3 / Math.max(1, items.length));
      const rows = items.map((txt, i) => {
        const r = h.el(area, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '22px', height: '54px' });
        const bx = h.el(r, 'div', '', '', { position: 'relative', width: '44px', height: '44px', flex: '0 0 auto', borderRadius: '12px', border: '3px solid var(--line)', boxSizing: 'border-box' });
        const svg = h.svg(bx, 'svg', { viewBox: '0 0 24 24', style: 'position:absolute;inset:0;width:100%;height:100%' });
        const p = h.svg(svg, 'path', { d: 'M5.5 12.5 L10 17 L18.5 7.5', fill: 'none', 'stroke-width': 3.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        p.style.stroke = 'var(--on-accent)';
        h.prepDraw(p);
        const lab = h.el(r, 'div', '', h.esc(txt), { fontSize: '34px', fontWeight: 600 });
        return { r, bx, p, lab, i };
      });
      const pillRow = h.el(area, 'div', '', '', { display: 'flex', marginTop: '14px' });
      const pill = h.el(pillRow, 'div', 'mg-pill', h.esc(P.done), { background: 'var(--accent)', color: 'var(--on-accent)', fontSize: '34px', padding: '12px 30px' });
      return t => {
        head(t);
        rows.forEach(o => {
          const at = 0.7 + o.i * step;
          h.rise(o.r, h.p(t, 0.3 + o.i * 0.06, 0.4), 0, -30);
          const k = h.p(t, at, 0.35);
          o.bx.style.background = mixc('var(--accent)', k * 100, 'transparent');
          o.bx.style.borderColor = mixc('var(--accent)', k * 100, 'var(--line)');
          o.bx.style.transform = `scale(${1 + 0.18 * Math.sin(Math.PI * k)})`;
          h.draw(o.p, h.p(t, at + 0.1, 0.3));
          o.lab.style.color = mixc('var(--ink)', k * 100, 'var(--muted)');
        });
        if (P.done) h.pop(pill, h.p(t, 0.9 + items.length * step, 0.5, 'back')); else pill.style.display = 'none';
      };
    },
  });

  /* ---------- COMPARE ---------- */
  MG.add({
    id: 'c02-versus', cat: 'Compare', title: 'Versus', dur: 4.5,
    desc: 'Two cards slide in from opposite sides, a VS badge pops between them and the bullet rows stagger in. The right card is the good one.',
    props: { title: 'A month of marketing', sub: 'Same consultant, two approaches', left: 'Without video', leftItems: ['Leads go cold in days', '3 hours a week on posts', 'Referrals only'], right: 'With video', rightItems: ['Always-on proof of expertise', '1 filming day a month', 'Inbound enquiries weekly'] },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const row = h.el(root, 'div', 'mg-fill mg-row mg-stack-v', '', { gap: '28px', alignItems: 'stretch' });
      const mk = (title, bullets, good) => {
        const c = h.el(row, 'div', 'mg-col', '', { flex: '1 1 0', minWidth: 0, minHeight: 0, justifyContent: 'center', gap: '14px', padding: '24px 28px', borderRadius: '22px', boxSizing: 'border-box', border: good ? '3px solid var(--accent)' : '3px solid var(--line)', background: good ? 'var(--accent-soft)' : 'var(--card-2)' });
        h.el(c, 'div', '', h.esc(title), { fontSize: '40px', fontWeight: 700, color: good ? 'var(--ink)' : 'var(--muted)', marginBottom: '6px' });
        const bl = bullets.map(b => {
          const r = h.el(c, 'div', '', '', { display: 'flex', gap: '14px', alignItems: 'flex-start', fontSize: '29px', color: good ? 'var(--ink)' : 'var(--muted)' });
          h.el(r, 'span', '', good ? '✓' : '×', { fontWeight: 700, color: good ? 'var(--accent)' : 'var(--muted)' });
          h.el(r, 'span', '', h.esc(b));
          return r;
        });
        return { c, bl };
      };
      const L = mk(P.left, P.leftItems.slice(0, 4), false);
      const Rr = mk(P.right, P.rightItems.slice(0, 4), true);
      const vsWrap = h.el(row, 'div', '', '', { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', zIndex: 5 });
      const vs = h.el(vsWrap, 'div', 'mg-center mg-mono', 'VS', { width: '92px', height: '92px', borderRadius: '50%', background: 'var(--ink)', color: 'var(--card)', fontWeight: 700, fontSize: '34px', border: '6px solid var(--card)', boxSizing: 'border-box' });
      row.style.position = 'relative';
      return t => {
        head(t);
        h.rise(L.c, h.p(t, 0.4, 0.7), 0, -160);
        h.rise(Rr.c, h.p(t, 0.4, 0.7), 0, 160);
        h.pop(vs, h.p(t, 1.1, 0.5, 'back'));
        [L, Rr].forEach((s, si) => s.bl.forEach((b, i) => h.rise(b, h.p(t, 1.4 + i * 0.4 + si * 0.15, 0.45), 16)));
      };
    },
  });

  MG.add({
    id: 'c03-pros-cons', cat: 'Compare', title: 'Pros and cons', dur: 5,
    desc: 'A two-column table of pros and cons; rows stagger in and one trade-off row is highlighted at the end.',
    build(root, h) {
      const head = h.head(root, 'Is short video worth it?', 'The honest trade-offs');
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: '12px' });
      const hd = h.el(area, 'div', '', '', { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' });
      h.el(hd, 'div', 'mg-mono', '✓ PROS', { fontSize: '26px', letterSpacing: '.12em', fontWeight: 700 });
      h.el(hd, 'div', 'mg-mono mg-muted', '× CONS', { fontSize: '26px', letterSpacing: '.12em', fontWeight: 700 });
      const data = [
        ['Builds trust before the first call', 'Needs a filming day each month'],
        ['One shoot gives 20+ clips', 'Results take 6 to 8 weeks'],
        ['Works while you sleep', 'A weak hook gets ignored'],
        ['Cheaper than ads over time', 'Needs a clear offer first'],
      ];
      const rows = data.map(([pro, con], i) => {
        const r = h.el(area, 'div', '', '', { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' });
        const cell = (txt, icon, ink) => {
          const c = h.el(r, 'div', 'mg-tile', '', { display: 'flex', gap: '14px', alignItems: 'flex-start', padding: '14px 20px', fontSize: '28px', color: ink ? 'var(--ink)' : 'var(--muted)', minWidth: 0 });
          h.el(c, 'span', '', icon, { fontWeight: 700, color: ink ? 'var(--ink)' : 'var(--muted)' });
          h.el(c, 'span', '', txt);
          return c;
        };
        return { r, a: cell(pro, '✓', true), b: cell(con, '×', false), i };
      });
      return t => {
        head(t);
        h.rise(hd, h.p(t, 0.4, 0.4), 16);
        rows.forEach(o => {
          h.rise(o.r, h.p(t, 0.7 + o.i * 0.45, 0.5), 28);
          if (o.i === 2) {
            const g = h.p(t, 3.3, 0.5);
            [o.a, o.b].forEach(c => {
              c.style.borderColor = mixc('var(--accent)', g * 100, 'var(--line)');
              c.style.background = mixc('var(--accent-soft)', g * 100, 'var(--card-2)');
            });
            o.a.firstChild.style.color = g > 0.5 ? 'var(--accent)' : 'var(--ink)';
            o.r.style.transform += ` scale(${1 + 0.02 * Math.sin(Math.PI * g)})`;
          }
        });
      };
    },
  });

  MG.add({
    id: 'c04-price-tiers', cat: 'Compare', title: 'Price tiers', dur: 4.5,
    desc: 'Three pricing columns rise in; the middle one lifts, takes an accent border and a "Most picked" tag.',
    build(root, h) {
      const head = h.head(root, 'Pick your plan', 'Cancel any time');
      const area = h.el(root, 'div', 'mg-fill', '', { containerType: 'inline-size', display: 'flex', alignItems: 'center' });
      const row = h.el(area, 'div', '', '', { display: 'flex', gap: '2.5%', alignItems: 'stretch', width: '100%', paddingTop: '36px' });
      const tiers = [['Script', 19, ['4 scripts', 'Teleprompter', 'Templates']], ['Founder', 49, ['12 scripts', 'Auto-edit', 'Captions']], ['Team', 99, ['40 scripts', '5 seats', 'Approval flow']]];
      const cols = tiers.map(([name, price, feats], i) => {
        const mid = i === 1;
        const c = h.el(row, 'div', 'mg-col', '', { flex: 1, minWidth: 0, gap: '10px', alignItems: 'center', textAlign: 'center', padding: '28px 8px', borderRadius: '22px', border: '3px solid var(--line)', background: 'var(--card-2)', boxSizing: 'border-box', position: 'relative' });
        h.el(c, 'div', '', name, { fontSize: 'clamp(22px, 2.8cqw, 38px)', fontWeight: 700 });
        const pr = h.el(c, 'div', '', '€' + price, { font: '600 clamp(48px, 8cqw, 120px)/1 var(--font-head)', letterSpacing: '-0.02em' });
        h.el(c, 'div', 'mg-muted', 'per month', { fontSize: 'clamp(16px, 1.9cqw, 26px)', marginBottom: '10px' });
        feats.forEach(f => h.el(c, 'div', '', f, { fontSize: 'clamp(17px, 2.1cqw, 30px)', color: 'var(--ink)' }));
        let tag = null;
        if (mid) tag = h.el(c, 'div', 'mg-pill', 'Most picked', { position: 'absolute', top: '-24px', left: '50%', background: 'var(--accent)', color: 'var(--on-accent)', fontSize: 'clamp(17px, 2.1cqw, 28px)', padding: '6px 20px', whiteSpace: 'nowrap' });
        return { c, tag, pr, mid, i };
      });
      return t => {
        head(t);
        cols.forEach(o => {
          const k = h.p(t, 0.5 + o.i * 0.2, 0.6);
          let lift = 0;
          if (o.mid) {
            const g = h.p(t, 2.2, 0.5, 'back');
            lift = -24 * g;
            const gg = h.p(t, 2.2, 0.4);
            o.c.style.borderColor = mixc('var(--accent)', gg * 100, 'var(--line)');
            o.c.style.background = mixc('var(--accent-soft)', gg * 100, 'var(--card-2)');
            o.c.style.boxShadow = `0 ${24 * gg}px ${40 * gg}px -18px var(--shadow)`;
            o.tag.style.opacity = h.p(t, 2.7, 0.3);
            o.tag.style.transform = `translateX(-50%) scale(${0.6 + 0.4 * h.p(t, 2.7, 0.5, 'back')})`;
          }
          o.c.style.opacity = k;
          o.c.style.transform = `translateY(${(1 - k) * 90 + lift}px) scale(${o.mid ? 1 + 0.04 * h.p(t, 2.2, 0.5, 'back') : 1})`;
        });
      };
    },
  });

  /* ---------- STRUCTURE ---------- */
  MG.add({
    id: 's01-delegation-tree', cat: 'Structure', title: 'Delegation tree', dur: 5,
    desc: 'A top node, lines draw down to four child nodes and each child sprouts two small leaf chips.',
    build(root, h) {
      const head = h.head(root, 'What you stop doing yourself', 'One founder, four helpers');
      const area = h.el(root, 'div', 'mg-fill', '', { containerType: 'inline-size' });
      const A = (parent, css) => h.el(parent, 'div', '', '', Object.assign({ position: 'absolute', boxSizing: 'border-box' }, css));
      const LC = 'var(--muted)';
      // lines (HTML divs so they stay crisp at any size). Geometry in % of the area.
      const stem = A(area, { left: '50%', top: '14%', height: '10%', width: '4px', marginLeft: '-2px', background: LC, transformOrigin: 'top' });
      const bus = A(area, { left: '12.5%', width: '75%', top: '24%', height: '4px', marginTop: '-2px', background: LC, transformOrigin: 'center' });
      const names = ['Script AI', 'Teleprompter', 'Auto-edit', 'Approval'];
      const leaves = [['Hooks', 'Story'], ['Pace', 'Mirror'], ['Cuts', 'Captions'], ['Review', 'Post']];
      const topNode = A(area, { left: '50%', top: 0, height: '14%', width: '40%', transform: 'translateX(-50%)', background: 'var(--accent)', color: 'var(--on-accent)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 'clamp(20px, 3.2cqw, 44px)', whiteSpace: 'nowrap' });
      topNode.textContent = 'You, the founder';
      const kids = names.map((n, i) => {
        const x = 12.5 + i * 25;
        const drop = A(area, { left: x + '%', top: '24%', height: '12%', width: '4px', marginLeft: '-2px', background: LC, transformOrigin: 'top' });
        const stemL = A(area, { left: x + '%', top: '52%', height: '28%', width: '4px', marginLeft: '-2px', background: LC, transformOrigin: 'top', zIndex: 0 });
        const node = A(area, { left: x + '%', top: '36%', height: '16%', width: '23%', transform: 'translateX(-50%)', background: 'var(--card-2)', border: '3px solid var(--ink)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 'clamp(18px, 2.6cqw, 36px)', padding: '0 6px', zIndex: 2, textAlign: 'center' });
        node.textContent = n;
        const chips = leaves[i].map((lf, j) => {
          const c = A(area, { left: x + '%', top: (60 + j * 20) + '%', height: '14%', width: '23%', transform: 'translateX(-50%)', background: 'var(--accent-soft)', border: '2px solid var(--accent-mid)', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 'clamp(16px, 2.2cqw, 30px)', fontWeight: 600, zIndex: 2 });
          c.textContent = lf;
          return c;
        });
        return { drop, stemL, node, chips, i };
      });
      return t => {
        head(t);
        h.pop(topNode, h.p(t, 0.4, 0.5, 'back'));
        topNode.style.transform = `translateX(-50%) scale(${0.6 + 0.4 * h.p(t, 0.4, 0.5, 'back')})`;
        stem.style.transform = `scaleY(${h.p(t, 0.9, 0.35)})`;
        bus.style.transform = `scaleX(${h.p(t, 1.2, 0.6, 'inOut')})`;
        kids.forEach(o => {
          const s = 1.5 + o.i * 0.18;
          // drops reach outer children later (they sit further along the bus)
          const dk = h.p(t, 1.35 + Math.abs(o.i - 1.5) * 0.25, 0.35);
          o.drop.style.transform = `scaleY(${dk})`;
          const nk = h.p(t, s + 0.3, 0.45, 'back');
          o.node.style.opacity = cl(nk * 2);
          o.node.style.transform = `translateX(-50%) scale(${0.6 + 0.4 * nk})`;
          o.stemL.style.transform = `scaleY(${h.p(t, 2.5 + o.i * 0.15, 0.6, 'inOut')})`;
          o.chips.forEach((c, j) => {
            const ck = h.p(t, 2.8 + o.i * 0.15 + j * 0.3, 0.45, 'back');
            c.style.opacity = cl(ck * 2);
            c.style.transform = `translateX(-50%) scale(${0.6 + 0.4 * ck})`;
          });
        });
      };
    },
  });
})();
