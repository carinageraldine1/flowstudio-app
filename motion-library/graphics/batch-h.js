/* Batch H: money and proof.
 * Ten templates that make a price, a cost or a result felt in numbers: a calculator that combines price and clients
 * into a loss, an invoice that fills line by line, a KPI screen where one number climbs, a price tag that changes, a
 * profit/loss waterfall, a contract clause the camera pushes into, payment toasts that pile up, hidden costs that
 * topple a budget, a break-even chart and a discount that eats the profit.
 * Same rules as batches F and G: every motion is cause -> effect, text comes only from props, 16:9 and 9:16 both
 * work (h.vertical() branches the layout), clips end on a still hold of >= 1 s. */
(function () {
  const h = MG.h;
  const bare = root => { const c = root.parentElement; if (c) Object.assign(c.style, { background: 'transparent', boxShadow: 'none', border: 'none', overflow: 'visible' }); };
  // font size that keeps `str` inside `w` px (digits are ~0.62em wide), never above `max`
  const fit = (str, w, max) => Math.min(max, Math.floor(w / (Math.max(1, String(str).length) * 0.62)));
  const fm = (v, c, dec = 0) => (v < 0 ? '−' : '') + c + h.num(Math.abs(v), dec);
  const cap = (parent, text, size, extra) => h.el(parent, 'div', 'mg-mono mg-muted', h.esc(text), Object.assign({ fontSize: size + 'px', letterSpacing: '.1em', textTransform: 'uppercase' }, extra));
  const mix = (pct, col = 'var(--ink)', base = 'var(--card)') => `color-mix(in srgb, ${col} ${pct}%, ${base})`;

  /* ---------- h01: price x clients = loss ---------- */
  MG.add({
    id: 'h01-loss-calculator', cat: 'Explain', title: 'Loss calculator', dur: 6,
    desc: 'Three tiles read price x clients = result: the price gap ticks up, the client count ticks up, the operators drop in, and the result tile counts to the total and pulses in the accent colour.',
    props: { title: 'What a low price costs', subtitle: 'Every month, in plain maths', priceLabel: 'Price gap per client', price: 150, clientsLabel: 'Clients per month', clients: 12, resultLabel: 'Left on the table', currency: '€' },
    build(root, h, P) {
      const V = h.vertical(), c = String(P.currency ?? '');
      const hd = h.head(root, h.esc(P.title), h.esc(P.subtitle));
      const price = Number(P.price) || 0, clients = Number(P.clients) || 0, total = price * clients;
      const fill = h.el(root, 'div', 'mg-fill');
      const row = h.el(fill, 'div', '', '', { position: 'absolute', inset: '0', display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'stretch', gap: V ? '16px' : '22px' });
      const mk = (label, flex, finalStr, base, inner, hot) => {
        const box = h.el(row, 'div', '', '', { flex, boxSizing: 'border-box', minWidth: 0, minHeight: 0, background: hot ? 'var(--accent-soft)' : 'var(--card-2)', border: '3px solid var(--line)', borderRadius: '28px', padding: '0 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '14px', textAlign: 'center' });
        cap(box, label, V ? 28 : 26);
        const val = h.el(box, 'div', '', '', { font: `600 ${fit(finalStr, inner, base)}px/1 var(--font-head)`, letterSpacing: '-0.02em', whiteSpace: 'nowrap' });
        return { box, val };
      };
      const op = ch => h.el(row, 'div', '', ch, { flex: 'none', width: V ? 'auto' : '64px', display: 'grid', placeItems: 'center', font: `600 ${V ? 80 : 90}px/1 var(--font-head)`, color: 'var(--muted)' });
      const A = mk(P.priceLabel, 1, fm(price, c), 120, V ? 740 : 311, false);
      const o1 = op('×');
      const B = mk(P.clientsLabel, 1, h.num(clients), 120, V ? 740 : 311, false);
      const o2 = op('=');
      const R = mk(P.resultLabel, 1.5, fm(total, c), 130, V ? 740 : 494, true);
      R.box.style.borderColor = 'var(--accent)';
      R.val.style.color = 'var(--accent)';
      return t => {
        hd(t);
        h.rise(A.box, h.p(t, 0.3, 0.5), 30); h.rise(o1, h.p(t, 1.5, 0.3), 10);
        h.rise(B.box, h.p(t, 1.5, 0.5), 30); h.rise(o2, h.p(t, 2.9, 0.3), 10);
        const rk = h.p(t, 3.0, 0.5);
        h.rise(R.box, rk, 30);
        A.val.textContent = fm(Math.round(price * h.p(t, 0.6, 0.9)), c);
        B.val.textContent = h.num(Math.round(clients * h.p(t, 1.8, 0.9)));
        R.val.textContent = fm(Math.round(total * h.p(t, 3.3, 1.2)), c);
        const pulse = Math.sin(h.clamp((t - 4.5) / 0.5) * Math.PI);
        R.box.style.transform = `translate(0px, ${(1 - rk) * 30}px) scale(${1 + 0.05 * pulse})`;
      };
    },
  });

  /* ---------- h02: invoice fills line by line ---------- */
  MG.add({
    id: 'h02-invoice-total', cat: 'UI', title: 'Invoice total', dur: 6.4,
    desc: 'An invoice paper where the lines appear one by one while the total at the bottom runs up with them; at the end the total row flips to the accent colour and a stamp slams on.',
    props: {
      from: 'Studio Nord', invoiceNo: 'INV-0042', client: 'Billed to Northgate Dental', totalLabel: 'Total due', stamp: 'Unpaid', currency: '€',
      lines: [{ label: 'Strategy call', amount: 300 }, { label: 'Reel edits x 8', amount: 1200 }, { label: 'Extra revisions', amount: 450 }, { label: 'Rush delivery', amount: 250 }, { label: 'Platform fees', amount: 180 }],
    },
    build(root, h, P) {
      const V = h.vertical(), c = String(P.currency ?? '');
      const lines = (P.lines || []).slice(0, 6).map(l => ({ label: String(l.label ?? ''), amount: Number(l.amount) || 0 }));
      const n = lines.length, total = lines.reduce((s, l) => s + l.amount, 0);
      const wrap = h.el(root, 'div', 'mg-fill', '', { display: 'grid', placeItems: 'center' });
      const rowH = V ? 104 : 66;
      const paper = h.el(wrap, 'div', '', '', { width: V ? '100%' : '1120px', boxSizing: 'border-box', padding: V ? '44px 44px 40px' : '32px 48px 30px', background: 'var(--card)', border: '3px solid var(--line)', borderRadius: '14px', boxShadow: '0 40px 80px -40px var(--shadow), 0 10px 20px -12px var(--shadow)', display: 'flex', flexDirection: 'column', position: 'relative' });
      const top = h.el(paper, 'div', '', '', { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px', paddingBottom: V ? '28px' : '18px', borderBottom: '3px solid var(--ink)' });
      const l = h.el(top, 'div', '', '', { display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 });
      h.el(l, 'div', '', h.esc(P.from), { font: `600 ${V ? 54 : 48}px/1.05 var(--font-head)` });
      h.el(l, 'div', 'mg-muted', h.esc(P.client), { fontSize: (V ? 30 : 28) + 'px' });
      const r = h.el(top, 'div', '', '', { textAlign: 'right', flex: 'none' });
      h.el(r, 'div', 'mg-mono', 'INVOICE', { fontSize: '24px', letterSpacing: '.2em', color: 'var(--muted)' });
      h.el(r, 'div', 'mg-mono', h.esc(P.invoiceNo), { fontSize: (V ? 34 : 30) + 'px', fontWeight: 600 });
      const rows = lines.map(ln => {
        const el = h.el(paper, 'div', '', '', { height: rowH + 'px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px', borderBottom: '2px solid var(--line)', fontSize: (V ? 38 : 34) + 'px' });
        h.el(el, 'div', '', h.esc(ln.label), { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 });
        h.el(el, 'div', 'mg-mono', fm(ln.amount, c), { flex: 'none', fontWeight: 600 });
        return el;
      });
      const tot = h.el(paper, 'div', '', '', { marginTop: V ? '28px' : '18px', padding: V ? '26px 30px' : '16px 28px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', border: '3px solid var(--line)', background: 'var(--card-2)' });
      const tl = h.el(tot, 'div', '', h.esc(P.totalLabel), { font: `600 ${V ? 40 : 36}px var(--font-head)` });
      const tv = h.el(tot, 'div', '', '', { font: `700 ${fit(fm(total, c), V ? 520 : 600, V ? 104 : 92)}px/1 var(--font-head)`, letterSpacing: '-0.02em', whiteSpace: 'nowrap' });
      const stamp = h.el(paper, 'div', '', h.esc(P.stamp), { position: 'absolute', right: V ? '40px' : '60px', top: V ? '34%' : '24%', padding: '6px 28px', border: '8px solid var(--accent)', borderRadius: '14px', color: 'var(--accent)', font: `700 ${V ? 84 : 72}px/1.1 var(--font-head)`, letterSpacing: '.06em', textTransform: 'uppercase', transformOrigin: '50% 50%', pointerEvents: 'none' });
      const T0 = 0.6, STEP = 0.55, END = T0 + n * STEP + 0.3, ST = END + 0.7;
      return t => {
        const f = h.p(t, 0, 0.5);
        paper.style.opacity = f; paper.style.transform = `translateY(${(1 - f) * 30}px) scale(${1 + 0.02 * h.p(t, 0, 6.4, 'lin')})`;
        let sum = 0;
        rows.forEach((el, i) => {
          const k = h.p(t, T0 + i * STEP, 0.35);
          el.style.opacity = k; el.style.transform = `translateX(${(1 - k) * -24}px)`;
          sum += lines[i].amount * h.p(t, T0 + i * STEP + 0.1, 0.35);
        });
        tv.textContent = fm(Math.round(sum), c);
        const hot = t >= END, pop = Math.sin(h.clamp((t - END) / 0.4) * Math.PI);
        tot.style.background = hot ? 'var(--accent)' : 'var(--card-2)';
        tot.style.borderColor = hot ? 'var(--accent)' : 'var(--line)';
        tot.style.color = hot ? 'var(--on-accent)' : 'var(--ink)';
        tot.style.transform = `scale(${1 + 0.04 * pop})`;
        // the stamp slams from large to flat, with a tilt
        const sk = h.p(t, ST, 0.22, 'in');
        stamp.style.opacity = sk > 0 ? 1 : 0;
        stamp.style.transform = `rotate(-9deg) scale(${1 + (1 - sk) * 1.6})`;
        stamp.style.background = 'var(--card)';
      };
    },
  });

  /* ---------- h03: KPI dashboard, one number climbs ---------- */
  MG.add({
    id: 'h03-kpi-climb', cat: 'Data', title: 'KPI dashboard climb', dur: 6,
    desc: 'A payments-style dashboard window: the main metric climbs from its starting value to the result while the line chart draws with it, then a delta pill pops; two side tiles sit still for context.',
    props: { app: 'Revenue', range: 'Last 30 days', metricLabel: 'Gross volume', from: 12400, to: 48900, currency: '€', delta: '+294%', side: [{ label: 'New customers', value: '87' }, { label: 'Average order', value: '€562' }] },
    build(root, h, P) {
      const V = h.vertical(), c = String(P.currency ?? '');
      const from = Number(P.from) || 0, to = Number(P.to) || 0;
      const win = h.el(root, 'div', 'mg-fill', '', { border: '3px solid var(--line)', borderRadius: '26px', background: 'var(--card-2)', display: 'flex', flexDirection: 'column', overflow: 'hidden' });
      const bar = h.el(win, 'div', '', '', { height: '78px', flex: 'none', display: 'flex', alignItems: 'center', gap: '14px', padding: '0 28px', borderBottom: '2px solid var(--line)', background: 'var(--card)' });
      for (let i = 0; i < 3; i++) h.el(bar, 'span', '', '', { width: '18px', height: '18px', borderRadius: '50%', background: 'var(--line)' });
      h.el(bar, 'span', '', h.esc(P.app), { marginLeft: '12px', font: '600 32px var(--font-head)' });
      h.el(bar, 'span', 'mg-mono mg-muted', h.esc(P.range), { marginLeft: 'auto', fontSize: '24px', padding: '6px 18px', border: '2px solid var(--line)', borderRadius: '999px' });
      const main = h.el(win, 'div', '', '', { flex: 1, minHeight: 0, padding: V ? '26px' : '30px', display: 'flex', flexDirection: V ? 'column' : 'row', gap: '22px' });
      const big = h.el(main, 'div', '', '', { flex: V ? '1.6' : '2.1', minWidth: 0, minHeight: 0, background: 'var(--card)', border: '3px solid var(--line)', borderRadius: '22px', padding: V ? '28px 30px' : '26px 34px', display: 'flex', flexDirection: 'column', gap: '8px' });
      cap(big, P.metricLabel, 26);
      const vr = h.el(big, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' });
      const val = h.el(vr, 'div', '', '', { font: `600 ${fit(fm(to, c), V ? 520 : 640, V ? 128 : 150)}px/1 var(--font-head)`, letterSpacing: '-0.02em', whiteSpace: 'nowrap' });
      const pill = h.el(vr, 'div', 'mg-pill', h.esc(P.delta), { fontSize: '34px', background: 'var(--accent)', color: 'var(--on-accent)' });
      const chart = h.el(big, 'div', '', '', { flex: 1, minHeight: 0, position: 'relative', marginTop: '10px' });
      const svg = h.svg(chart, 'svg', { viewBox: '0 0 1000 400', preserveAspectRatio: 'none' });
      Object.assign(svg.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' });
      for (let i = 0; i < 4; i++) h.svg(svg, 'line', { x1: 0, x2: 1000, y1: 20 + i * 120, y2: 20 + i * 120, stroke: 'var(--line)', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' });
      const area = h.svg(svg, 'path', { d: '', fill: 'var(--accent-soft)', opacity: 0.9 });
      const line = h.svg(svg, 'path', { d: '', fill: 'none', stroke: 'var(--accent)', 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' });
      const dot = h.el(chart, 'div', '', '', { position: 'absolute', width: '30px', height: '30px', borderRadius: '50%', background: 'var(--accent)', border: '5px solid var(--card)', transform: 'translate(-50%,-50%)' });
      // monotone climbing series (seeded): cumulative positive increments with a growth bias
      const N = 24; let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      const cum = [0]; for (let i = 1; i < N; i++) cum.push(cum[i - 1] + (0.35 + rnd()) * (1 + i / 9));
      const s01 = cum.map(v => v / cum[N - 1]);
      const sample = k => { const p = h.clamp(k) * (N - 1), i = Math.min(N - 2, Math.floor(p)), f = p - i; return h.lerp(s01[i], s01[i + 1], f); };
      const X = i => (i / (N - 1)) * 1000, Y = v => 370 - v * 330;
      const side = (P.side || []).slice(0, 2);
      const sc = h.el(main, 'div', '', '', { flex: 1, minWidth: 0, display: 'flex', flexDirection: V ? 'row' : 'column', gap: '22px' });
      const tiles = side.map(s => {
        const tl = h.el(sc, 'div', '', '', { flex: 1, minWidth: 0, boxSizing: 'border-box', background: 'var(--card)', border: '3px solid var(--line)', borderRadius: '22px', padding: '22px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px' });
        cap(tl, s.label, 24);
        h.el(tl, 'div', '', h.esc(s.value), { font: `600 ${V ? 64 : 72}px/1 var(--font-head)`, whiteSpace: 'nowrap' });
        return tl;
      });
      return t => {
        h.rise(bar, h.p(t, 0, 0.4), 0); h.rise(big, h.p(t, 0.15, 0.5), 24);
        tiles.forEach((o, i) => h.rise(o, h.p(t, 0.4 + i * 0.15, 0.5), 24));
        const k = h.p(t, 0.9, 3.3, 'inOut');
        const pts = []; const p = k * (N - 1), last = Math.floor(p);
        for (let i = 0; i <= last && i < N; i++) pts.push([X(i), Y(s01[i])]);
        const cur = sample(k); if (last < N - 1) pts.push([k * 1000, Y(cur)]);
        const d = 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L');
        line.setAttribute('d', d);
        area.setAttribute('d', d + ` L${pts[pts.length - 1][0].toFixed(1)} 400 L0 400 Z`);
        dot.style.left = pts[pts.length - 1][0] / 10 + '%'; dot.style.top = pts[pts.length - 1][1] / 4 + '%';
        dot.style.opacity = h.p(t, 0.9, 0.2);
        val.textContent = fm(Math.round(from + (to - from) * cur), c);
        const pk = h.p(t, 4.3, 0.45, 'back');
        pill.style.opacity = h.clamp(pk * 2); pill.style.transform = `scale(${0.6 + 0.4 * pk})`;
      };
    },
  });

  /* ---------- h04: price tag change ---------- */
  MG.add({
    id: 'h04-price-tag', cat: 'Emphasis', title: 'Price tag change', dur: 5.6,
    desc: 'A hanging price tag: the old price is struck through, the new price drops in from above and sets the tag swinging, then the percentage change and a one-line reason arrive.',
    props: { label: 'Monthly retainer', oldPrice: 500, newPrice: 900, period: '/ month', note: 'Same work, priced for what it delivers.', currency: '€' },
    build(root, h, P) {
      const V = h.vertical(), c = String(P.currency ?? '');
      const o = Number(P.oldPrice) || 0, nw = Number(P.newPrice) || 0, pct = o ? Math.round((nw - o) / o * 100) : 0;
      const fill = h.el(root, 'div', 'mg-fill', '', { display: 'grid', placeItems: 'center' });
      const stage = h.el(fill, 'div', '', '', { position: 'relative', width: V ? '100%' : '820px', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' });
      const swing = h.el(stage, 'div', '', '', { transformOrigin: '50% 0%', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' });
      h.el(swing, 'div', '', '', { width: '6px', height: V ? '90px' : '40px', background: 'var(--ink)', flex: 'none' });
      const tag = h.el(swing, 'div', '', '', { width: '100%', boxSizing: 'border-box', background: 'var(--card)', border: '4px solid var(--ink)', borderRadius: '40px', boxShadow: '0 40px 80px -40px var(--shadow)', padding: V ? '70px 50px 50px' : '56px 60px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: V ? '18px' : '10px', position: 'relative' });
      h.el(tag, 'div', '', '', { position: 'absolute', top: '22px', left: '50%', width: '30px', height: '30px', marginLeft: '-15px', borderRadius: '50%', background: 'var(--bg)', border: '4px solid var(--ink)' });
      cap(tag, P.label, V ? 32 : 28, { textAlign: 'center' });
      const slotH = V ? 170 : 140, newH = V ? 260 : 210;
      const oldSlot = h.el(tag, 'div', '', '', { position: 'relative', height: slotH + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center' });
      const oldTxt = h.el(oldSlot, 'div', '', h.esc(fm(o, c)), { font: `600 ${V ? 130 : 110}px/1 var(--font-head)`, color: 'var(--muted)', position: 'relative' });
      const strike = h.el(oldTxt, 'div', '', '', { position: 'absolute', left: '-4%', top: '52%', height: '10px', width: '108%', background: 'var(--accent)', borderRadius: '6px', transformOrigin: '0 50%', transform: 'scaleX(0) rotate(-4deg)' });
      const newSlot = h.el(tag, 'div', '', '', { position: 'relative', height: newH + 'px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '16px', overflow: 'visible' });
      const newBox = h.el(newSlot, 'div', '', '', { display: 'flex', alignItems: 'flex-end', gap: '16px' });
      h.el(newBox, 'div', '', h.esc(fm(nw, c)), { font: `700 ${fit(fm(nw, c), V ? 560 : 500, V ? 220 : 200)}px/0.95 var(--font-head)`, color: 'var(--accent)', letterSpacing: '-0.03em' });
      if (P.period) h.el(newBox, 'div', 'mg-muted', h.esc(P.period), { fontSize: '34px', paddingBottom: '14px', whiteSpace: 'nowrap' });
      const pill = h.el(tag, 'div', 'mg-pill', h.esc((pct > 0 ? '+' : '') + pct + '%'), { fontSize: '40px', background: 'var(--accent)', color: 'var(--on-accent)', padding: '8px 28px' });
      const note = h.el(tag, 'div', 'mg-muted', h.esc(P.note), { fontSize: (V ? 34 : 30) + 'px', textAlign: 'center', maxWidth: '90%' });
      const TS = 1.6, TN = 2.5;
      return t => {
        const f = h.p(t, 0, 0.6, 'back');
        const s = t - TN - 0.35;
        const rot = s > 0 ? 8 * Math.exp(-2.6 * s) * Math.sin(11 * s) : 0;
        swing.style.opacity = h.clamp(f * 2);
        swing.style.transform = `translateY(${(1 - f) * -60}px) rotate(${rot}deg)`;
        strike.style.transform = `scaleX(${h.p(t, TS, 0.35, 'inOut')}) rotate(-4deg)`;
        oldTxt.style.opacity = 1 - 0.45 * h.p(t, TS + 0.4, 0.3);
        const k = h.p(t, TN, 0.55, 'back'), e = h.p(t, TN, 0.3, 'lin');
        newBox.style.opacity = e; newBox.style.transform = `translateY(${(1 - k) * -170}px)`;
        const pk = h.p(t, TN + 0.9, 0.4, 'back'); pill.style.opacity = h.clamp(pk * 2); pill.style.transform = `scale(${0.6 + 0.4 * pk})`;
        h.rise(note, h.p(t, TN + 1.4, 0.4), 14);
      };
    },
  });

  /* ---------- h05: profit / loss waterfall ---------- */
  MG.add({
    id: 'h05-pnl-waterfall', cat: 'Data', title: 'Profit and loss waterfall', dur: 6.6,
    desc: 'A waterfall: the revenue bar rises, each cost bar hangs down from where the last one ended, and the final net bar rises in the accent colour with its percentage of revenue.',
    props: {
      title: 'Where the margin goes', subtitle: 'One month, revenue to net', currency: '€', netLabel: 'Net', marginLabel: 'margin',
      items: [{ label: 'Revenue', value: 20000 }, { label: 'Ads', value: -6500 }, { label: 'Software', value: -2100 }, { label: 'Refunds', value: -1800 }, { label: 'Contractors', value: -4200 }],
    },
    build(root, h, P) {
      const V = h.vertical(), c = String(P.currency ?? '');
      const hd = h.head(root, h.esc(P.title), h.esc(P.subtitle));
      const its = (P.items || []).slice(0, 7).map(i => ({ label: String(i.label ?? ''), value: Number(i.value) || 0 }));
      // bars: first is a start total, the rest are deltas, then the net total
      let run = 0; const bars = [];
      its.forEach((it, i) => { const s = i === 0 ? 0 : run, e = i === 0 ? it.value : run + it.value; bars.push({ label: it.label, s, e, kind: i === 0 ? 'start' : 'delta', text: i === 0 ? fm(it.value, c) : fm(it.value, c) }); run = e; });
      const net = run, first = its[0] ? its[0].value : 0;
      bars.push({ label: String(P.netLabel || 'Net'), s: 0, e: net, kind: 'net', text: fm(net, c) });
      const n = bars.length;
      const all = bars.flatMap(b => [b.s, b.e]).concat([0]);
      const vmin = Math.min(...all), vmax = Math.max(...all), span = Math.max(1, vmax - vmin);
      const pc = v => (v - vmin) / span * 100;
      const chart = h.el(root, 'div', 'mg-fill');
      const plot = h.el(chart, 'div', '', '', { position: 'absolute', left: 0, right: 0, top: (V ? 70 : 64) + 'px', bottom: (V ? 72 : 60) + 'px', borderBottom: pc(0) <= 0.01 ? '3px solid var(--ink)' : 'none' });
      if (pc(0) > 0.01) h.el(plot, 'div', '', '', { position: 'absolute', left: 0, right: 0, bottom: pc(0) + '%', height: '3px', background: 'var(--ink)' });
      const cw = 100 / n;
      const els = bars.map((b, i) => {
        const bar = h.el(plot, 'div', '', '', { position: 'absolute', left: (i * cw + cw * 0.14) + '%', width: (cw * 0.72) + '%', borderRadius: '8px 8px 0 0', background: b.kind === 'net' ? 'var(--accent)' : b.kind === 'start' ? mix(82) : mix(38) });
        const lab = h.el(plot, 'div', '', '', { position: 'absolute', left: (i * cw) + '%', width: cw + '%', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap' });
        const v = h.el(lab, 'div', 'mg-mono', h.esc(b.text), { fontSize: (V ? 26 : 34) + 'px', fontWeight: 700, color: b.kind === 'net' ? 'var(--accent)' : 'var(--ink)' });
        let sub = null;
        if (b.kind === 'net' && first > 0) sub = h.el(lab, 'div', 'mg-mono mg-muted', h.esc(Math.round(net / first * 100) + '% ' + (P.marginLabel || '')), { fontSize: (V ? 22 : 26) + 'px' });
        h.el(chart, 'div', '', h.esc(b.label), { position: 'absolute', bottom: 0, height: (V ? 60 : 50) + 'px', left: (i * cw) + '%', width: cw + '%', textAlign: 'center', fontSize: (V ? 24 : 30) + 'px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', boxSizing: 'border-box', padding: '0 4px' });
        const conn = i < n - 1 ? h.el(plot, 'div', '', '', { position: 'absolute', left: (i * cw + cw * 0.86) + '%', width: (cw * 0.28) + '%', bottom: pc(b.e) + '%', borderTop: '3px dashed ' + mix(40), height: 0 }) : null;
        return { bar, lab, v, conn, b };
      });
      const T0 = 0.8, STEP = 0.62;
      return t => {
        hd(t);
        els.forEach((o, i) => {
          const b = o.b, T = T0 + i * STEP, k = h.p(t, T, 0.5, 'out');
          const m = h.lerp(b.s, b.e, k), lo = Math.min(b.s, m), hi = Math.max(b.s, m);
          o.bar.style.bottom = pc(lo) + '%'; o.bar.style.height = Math.max(0, pc(hi) - pc(lo)) + '%';
          o.bar.style.opacity = h.clamp(k * 4);
          // value label rides above the bar's top edge
          o.lab.style.bottom = `calc(${pc(hi)}% + 10px)`; o.lab.style.opacity = h.p(t, T + 0.15, 0.3);
          if (b.kind === 'net') o.v.textContent = fm(Math.round(b.e * k), c);
          if (o.conn) o.conn.style.opacity = h.p(t, T + 0.45, 0.2);
        });
      };
    },
  });

  /* ---------- h06: contract clause, camera pushes in ---------- */
  MG.add({
    id: 'h06-clause-zoom', cat: 'Camera', title: 'Contract clause zoom', dur: 6.4,
    desc: 'A whole contract page sits in frame; the camera pushes into one clause, the other clauses dim, a marker stroke draws under the key phrase and a callout tag says what it means.',
    props: {
      docTitle: 'Service Agreement', parties: 'Studio Nord and the Client',
      clauses: ['Services begin on the signature date and run for twelve months.', 'Invoices are payable within 7 days of issue, in full, without set-off.', 'Fees are non-refundable once work has started, whatever the outcome.', 'Either party may end this agreement with 90 days written notice.', 'Changes to scope are billed at the standard hourly rate.'],
      focus: 3, highlight: 'non-refundable', callout: 'You still pay if you walk away',
    },
    build(root, h, P) {
      bare(root);
      const V = h.vertical();
      const cl = (P.clauses || []).slice(0, 6).map(String), n = cl.length;
      const fi = Math.min(n - 1, Math.max(0, (Number(P.focus) || 1) - 1));
      const DW = V ? 840 : 1000, BH = 212, PITCH = 248, HEADH = 210, DH = HEADH + n * PITCH + 70, MX = 120, MY = 100;
      const { view, world } = h.world(root, DW + 2 * MX, DH + 2 * MY);
      const doc = h.el(world, 'div', '', '', { left: MX + 'px', top: MY + 'px', width: DW + 'px', height: DH + 'px', background: 'var(--card)', border: '3px solid var(--line)', borderRadius: '10px', boxShadow: '0 50px 90px -50px var(--shadow), 0 12px 24px -14px var(--shadow)' });
      const hd = h.el(doc, 'div', '', '', { position: 'absolute', left: '50px', top: '46px', right: '50px' });
      h.el(hd, 'div', '', h.esc(P.docTitle), { font: '600 56px/1.05 var(--font-head)' });
      h.el(hd, 'div', 'mg-mono mg-muted', h.esc(P.parties), { fontSize: '26px', marginTop: '12px', letterSpacing: '.06em' });
      h.el(hd, 'div', '', '', { height: '3px', background: 'var(--ink)', marginTop: '22px' });
      const hl = h.esc(P.highlight || '');
      let mk = null;
      const blocks = cl.map((txt, i) => {
        const b = h.el(doc, 'div', '', '', { left: '50px', top: HEADH + i * PITCH + 'px', width: DW - 100 + 'px', height: BH + 'px', boxSizing: 'border-box', padding: '12px 22px 12px 86px', display: 'flex', alignItems: 'center', borderRadius: '14px', position: 'absolute' });
        h.el(b, 'div', 'mg-mono mg-muted', (i + 1) + '.', { position: 'absolute', left: '22px', top: '50%', transform: 'translateY(-50%)', fontSize: '34px', fontWeight: 600 });
        let html = h.esc(txt); const ix = hl ? html.toLowerCase().indexOf(hl.toLowerCase()) : -1;
        const mark = i === fi && ix >= 0;
        if (mark) html = html.slice(0, ix) + '<span data-mk>' + html.slice(ix, ix + hl.length) + '</span>' + html.slice(ix + hl.length);
        h.el(b, 'div', '', html, { font: '500 34px/1.35 var(--font-body)', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden', position: 'relative' });
        if (mark) mk = h.marker(b.querySelector('[data-mk]'), 3);
        return b;
      });
      const fy = MY + HEADH + fi * PITCH + BH / 2, fx = MX + DW / 2;
      const call = h.el(doc, 'div', '', h.esc(P.callout), { right: '36px', top: HEADH + fi * PITCH + BH - 6 + 'px', position: 'absolute', maxWidth: DW - 160 + 'px', padding: '14px 28px', borderRadius: '16px', background: 'var(--accent)', color: 'var(--on-accent)', font: '600 36px/1.15 var(--font-head)', boxShadow: '0 14px 30px -16px var(--shadow)', zIndex: 3, transformOrigin: '100% 0' });
      const span = V ? 800 : 560;
      const cam = h.camera(view, world, [[0, MX + DW / 2, MY + DH / 2, 'fit'], [0.8, MX + DW / 2, MY + DH / 2, 'fit'], [2.0, fx, fy + 30, span], [6.4, fx, fy + 30, span]]);
      return t => {
        cam(t);
        root.parentElement.style.opacity = h.p(t, 0, 0.3);
        const dim = h.p(t, 1.0, 0.8);
        blocks.forEach((b, i) => {
          b.style.opacity = i === fi ? 1 : 1 - 0.65 * dim;
          b.style.background = i === fi ? `color-mix(in srgb, var(--accent) ${Math.round(8 * dim)}%, var(--card))` : 'transparent';
        });
        if (mk) mk(h.p(t, 2.3, 0.75, 'inOut'));
        const k = h.p(t, 3.5, 0.45, 'back');
        call.style.opacity = h.clamp(k * 2); call.style.transform = `rotate(-2deg) scale(${0.7 + 0.3 * k})`;
      };
    },
  });

  /* ---------- h07: payment notifications pile up ---------- */
  MG.add({
    id: 'h07-payment-toasts', cat: 'UI', title: 'Payments pile up', dur: 6.2,
    desc: 'Payment-received toasts arrive one after another, each pushing the earlier ones down, while the running total beside (or above) the stack counts up with every arrival.',
    props: {
      title: 'Cash in', subtitle: 'Payments landing this week', toastTitle: 'Payment received', sumLabel: 'Collected', paymentsLabel: 'payments', currency: '€',
      items: [{ from: 'Northgate Dental', amount: 450 }, { from: 'Hart & Co Legal', amount: 1200 }, { from: 'Elm Street Clinic', amount: 450 }, { from: 'Mara Coaching', amount: 900 }, { from: 'Kite Agency', amount: 1800 }],
    },
    build(root, h, P) {
      const V = h.vertical(), c = String(P.currency ?? '');
      const hd = h.head(root, h.esc(P.title), h.esc(P.subtitle));
      const MAXV = V ? 7 : 5, TH = V ? 132 : 100, GAP = 14, PITCH = TH + GAP;
      const items = (P.items || []).slice(0, MAXV).map(i => ({ from: String(i.from ?? ''), amount: Number(i.amount) || 0 }));
      const n = items.length, total = items.reduce((s, i) => s + i.amount, 0);
      const fill = h.el(root, 'div', 'mg-fill');
      const wrap = h.el(fill, 'div', '', '', { position: 'absolute', inset: 0, display: 'flex', flexDirection: V ? 'column' : 'row', gap: V ? '24px' : '60px' });
      const ctr = h.el(wrap, 'div', '', '', { flex: V ? 'none' : '1', height: V ? '240px' : 'auto', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: V ? 'center' : 'flex-start', gap: '10px' });
      cap(ctr, P.sumLabel, V ? 30 : 28);
      const sum = h.el(ctr, 'div', '', '', { font: `700 ${fit(fm(total, c), V ? 780 : 640, V ? 170 : 170)}px/1 var(--font-head)`, letterSpacing: '-0.03em', color: 'var(--accent)', whiteSpace: 'nowrap' });
      const cnt = h.el(ctr, 'div', 'mg-mono mg-muted', '', { fontSize: (V ? 32 : 30) + 'px' });
      const stack = h.el(wrap, 'div', '', '', { flex: V ? '1' : '1.2', position: 'relative', overflow: 'hidden', minHeight: 0 });
      const T0 = 0.6, STEP = Math.min(0.85, 4.4 / Math.max(n, 1));
      const toasts = items.map(it => {
        const el = h.el(stack, 'div', '', '', { position: 'absolute', left: 0, right: 0, top: 0, height: TH + 'px', boxSizing: 'border-box', padding: '0 28px', background: 'var(--card)', border: '3px solid var(--line)', borderLeft: '10px solid var(--accent)', borderRadius: '22px', display: 'flex', alignItems: 'center', gap: '22px' });
        h.el(el, 'div', '', '✓', { width: V ? '62px' : '54px', height: V ? '62px' : '54px', flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--accent)', color: 'var(--on-accent)', font: '700 34px var(--font-body)' });
        const tx = h.el(el, 'div', '', '', { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' });
        h.el(tx, 'div', '', h.esc(P.toastTitle), { font: `600 ${V ? 38 : 34}px/1.1 var(--font-head)` });
        h.el(tx, 'div', 'mg-muted', h.esc(it.from), { fontSize: (V ? 30 : 26) + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
        h.el(el, 'div', 'mg-mono', '+' + fm(it.amount, c), { flex: 'none', fontSize: (V ? 44 : 38) + 'px', fontWeight: 700 });
        return el;
      });
      return t => {
        hd(t);
        const ps = items.map((_, i) => h.p(t, T0 + i * STEP, 0.5));
        let s = 0, arrived = 0;
        toasts.forEach((el, i) => {
          let slot = ps[i] - 1; for (let j = i + 1; j < n; j++) slot += ps[j];
          el.style.transform = `translateY(${slot * PITCH}px)`;
          el.style.opacity = h.clamp(ps[i] * 1.6) * h.clamp(MAXV - slot);
          s += items[i].amount * ps[i]; if (ps[i] > 0.4) arrived++;
        });
        sum.textContent = fm(Math.round(s), c);
        cnt.textContent = arrived + ' ' + String(P.paymentsLabel || '');
        const last = T0 + (n - 1) * STEP + 0.5, pulse = Math.sin(h.clamp((t - last) / 0.4) * Math.PI);
        sum.style.transform = `scale(${1 + 0.05 * pulse})`; sum.style.transformOrigin = V ? '50% 50%' : '0 50%';
      };
    },
  });

  /* ---------- h08: hidden costs stack past the budget ---------- */
  MG.add({
    id: 'h08-cost-tower', cat: 'Explain', title: 'Hidden cost tower', dur: 7,
    desc: 'Cost blocks drop one by one onto a tower beside a dashed budget line; the running total climbs, blocks that cross the line turn accent, and the tower sways and the over-budget blocks topple off.',
    props: {
      title: 'The costs nobody counted', subtitle: 'Stacked against the plan', budgetLabel: 'Budget', budget: 5000, overLabel: 'over budget', totalLabel: 'Real cost', currency: '€',
      blocks: [{ label: 'Software', value: 1200 }, { label: 'Contractors', value: 1500 }, { label: 'Ad spend', value: 1400 }, { label: 'Refunds', value: 800 }, { label: 'Fees', value: 600 }, { label: 'Rework', value: 1200 }],
    },
    build(root, h, P) {
      const V = h.vertical(), c = String(P.currency ?? '');
      const hd = h.head(root, h.esc(P.title), h.esc(P.subtitle));
      const bl = (P.blocks || []).slice(0, 8).map(b => ({ label: String(b.label ?? ''), value: Math.max(1, Number(b.value) || 0) }));
      const n = bl.length, budget = Number(P.budget) || 0;
      let cum = 0; bl.forEach(b => { b.lo = cum; cum += b.value; b.hi = cum; });
      const total = cum, yMax = Math.max(budget, total) * 1.1, over = Math.max(0, total - budget);
      const first = bl.findIndex(b => b.hi > budget);
      const pc = v => v / yMax * 100;
      const fill = h.el(root, 'div', 'mg-fill');
      const wrap = h.el(fill, 'div', '', '', { position: 'absolute', inset: 0, display: 'flex', flexDirection: V ? 'column' : 'row', gap: V ? '20px' : '40px' });
      const side = h.el(wrap, 'div', '', '', { flex: 'none', width: V ? 'auto' : '540px', height: V ? '250px' : 'auto', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: V ? 'center' : 'flex-start', gap: '10px', textAlign: V ? 'center' : 'left' });
      cap(side, P.totalLabel, V ? 30 : 28);
      const sum = h.el(side, 'div', '', '', { font: `700 ${fit(fm(total, c), V ? 780 : 520, V ? 150 : 140)}px/1 var(--font-head)`, letterSpacing: '-0.03em', whiteSpace: 'nowrap' });
      h.el(side, 'div', 'mg-mono mg-muted', h.esc(P.budgetLabel + ' ' + fm(budget, c)), { fontSize: (V ? 32 : 30) + 'px' });
      const overEl = h.el(side, 'div', 'mg-pill', h.esc('+' + fm(over, c) + ' ' + (P.overLabel || '')), { fontSize: (V ? 36 : 32) + 'px', background: 'var(--accent)', color: 'var(--on-accent)', marginTop: '10px' });
      const plot = h.el(wrap, 'div', '', '', { flex: 1, position: 'relative', overflow: 'hidden', minHeight: 0, borderBottom: '4px solid var(--ink)' });
      const TW = V ? 440 : 480;
      const tower = h.el(plot, 'div', '', '', { position: 'absolute', top: 0, bottom: 0, left: `calc(50% - ${TW / 2}px)`, width: TW + 'px', transformOrigin: '50% 100%' });
      const T0 = 0.6, STEP = Math.min(0.55, 3.2 / Math.max(n, 1)), FALL = 0.45;
      const els = bl.map((b, i) => {
        const el = h.el(tower, 'div', '', '', { position: 'absolute', left: 0, right: 0, boxSizing: 'border-box', padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', border: '3px solid ' + mix(35), background: 'var(--card-2)', borderRadius: '8px', fontSize: (V ? 24 : 26) + 'px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', height: pc(b.value) + '%', transformOrigin: '50% 50%' });
        h.el(el, 'span', '', h.esc(b.label), { overflow: 'hidden', textOverflow: 'ellipsis' });
        h.el(el, 'span', 'mg-mono', fm(b.value, c), { flex: 'none' });
        return el;
      });
      const bline = h.el(plot, 'div', '', '', { position: 'absolute', left: 0, right: 0, bottom: pc(budget) + '%', height: 0, borderTop: '5px dashed var(--accent)', zIndex: 5 });
      h.el(bline, 'div', 'mg-mono', h.esc(P.budgetLabel) + '<br>' + h.esc(fm(budget, c)), { position: 'absolute', right: 0, bottom: '8px', textAlign: 'right', fontSize: (V ? 24 : 26) + 'px', fontWeight: 700, color: 'var(--accent)', lineHeight: 1.15 });
      const lastLand = T0 + (n - 1) * STEP + FALL, TT = lastLand + 0.5;
      return t => {
        hd(t);
        let s = 0;
        els.forEach((el, i) => {
          const b = bl[i], T = T0 + i * STEP, k = h.p(t, T, FALL, 'in');
          const landed = t >= T + FALL, isOver = i >= first && first >= 0;
          el.style.bottom = h.lerp(125, pc(b.lo), k) + '%';
          s += b.value * h.p(t, T + FALL - 0.05, 0.2);
          el.style.background = landed && isOver ? 'var(--accent)' : 'var(--card-2)';
          el.style.color = landed && isOver ? 'var(--on-accent)' : 'var(--ink)';
          el.style.borderColor = landed && isOver ? 'var(--accent)' : mix(35);
          let tr = '';
          if (isOver) {
            const q = h.clamp((t - TT - (i - first) * 0.09) / 1.3), q2 = q * q;
            tr = `translate(${420 * q2 * (1 + 0.25 * (i - first))}px, ${650 * q2}px) rotate(${60 * q2 * (1 + 0.2 * (i - first))}deg)`;
          }
          el.style.transform = tr;
        });
        // the tower sways before it goes
        const w = h.clamp((t - (TT - 0.45)) / 0.45), env = w * (1 - h.clamp((t - TT - 0.4) / 0.5));
        tower.style.transform = `rotate(${Math.sin(t * 34) * 2.2 * env + 3 * w * h.clamp(1 - (t - TT) / 0.8)}deg)`;
        sum.textContent = fm(Math.round(s), c);
        const hot = s > budget;
        sum.style.color = hot ? 'var(--accent)' : 'var(--ink)';
        const pk = h.p(t, TT + 0.3, 0.45, 'back');
        overEl.style.opacity = h.clamp(pk * 2); overEl.style.transform = `scale(${0.6 + 0.4 * pk})`;
        bline.style.opacity = 0.6 + 0.4 * h.p(t, 0, 0.5);
      };
    },
  });

  /* ---------- h09: ROI break-even chart ---------- */
  MG.add({
    id: 'h09-break-even', cat: 'Data', title: 'Break-even chart', dur: 6,
    desc: 'A cost line starting high and a revenue line starting at zero draw across the months; the gap before they cross is shaded as loss, the crossing gets a ring and a callout with the month, and the gap after is shaded as profit.',
    props: {
      title: 'When does it pay back?', subtitle: 'Cost against revenue, month by month', costLabel: 'Cost', revenueLabel: 'Revenue', breakLabel: 'Break-even', unit: 'Month', months: 12,
      upfront: 6000, monthlyCost: 500, monthlyRevenue: 1500, currency: '€',
    },
    build(root, h, P) {
      const V = h.vertical(), c = String(P.currency ?? '');
      const hd = h.head(root, h.esc(P.title), h.esc(P.subtitle));
      const M = Math.max(2, Number(P.months) || 12), up = Number(P.upfront) || 0, mc = Number(P.monthlyCost) || 0, mr = Number(P.monthlyRevenue) || 0;
      const cost = m => up + mc * m, rev = m => mr * m;
      const cross = mr > mc ? up / (mr - mc) : null, hasX = cross !== null && cross > 0 && cross <= M;
      const vmax = Math.max(cost(M), rev(M)) * 1.08 || 1;
      const X0 = 60, X1 = 940, Y0 = 880, Y1 = 90;
      const xs = m => X0 + (X1 - X0) * m / M, ys = v => Y0 - (Y0 - Y1) * v / vmax;
      const chart = h.el(root, 'div', 'mg-fill');
      const svg = h.svg(chart, 'svg', { viewBox: '0 0 1000 1000', preserveAspectRatio: 'none' });
      Object.assign(svg.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible' });
      const loss = h.svg(svg, 'path', { d: '', fill: mix(10), stroke: 'none' });
      const prof = h.svg(svg, 'path', { d: '', fill: 'var(--accent-soft)', stroke: 'none' });
      h.svg(svg, 'line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: 'var(--ink)', 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke' });
      const costL = h.svg(svg, 'path', { d: '', fill: 'none', stroke: 'var(--ink)', 'stroke-width': 6, 'stroke-dasharray': '16 12', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' });
      const revL = h.svg(svg, 'path', { d: '', fill: 'none', stroke: 'var(--accent)', 'stroke-width': 8, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' });
      const lblStyle = { position: 'absolute', transform: 'translate(-100%, -130%)', whiteSpace: 'nowrap', fontSize: (V ? 30 : 32) + 'px', fontWeight: 700 };
      const costT = h.el(chart, 'div', '', h.esc(P.costLabel), Object.assign({ left: xs(M) / 10 + '%', top: ys(cost(M)) / 10 + '%' }, lblStyle));
      const revT = h.el(chart, 'div', '', h.esc(P.revenueLabel), Object.assign({ left: xs(M) / 10 + '%', top: ys(rev(M)) / 10 + '%', color: 'var(--accent)' }, lblStyle));
      for (let i = 0; i <= 4; i++) h.el(chart, 'div', 'mg-mono mg-muted', h.esc(P.unit + ' ' + Math.round(M * i / 4)), { position: 'absolute', left: xs(M * i / 4) / 10 + '%', top: '92.5%', transform: 'translateX(-50%)', fontSize: (V ? 24 : 26) + 'px', whiteSpace: 'nowrap' });
      let ring = null, call = null;
      if (hasX) {
        const cx = xs(cross) / 10, cy = ys(cost(cross)) / 10;
        ring = h.el(chart, 'div', '', '', { position: 'absolute', left: cx + '%', top: cy + '%', width: '46px', height: '46px', marginLeft: '-23px', marginTop: '-23px', borderRadius: '50%', border: '7px solid var(--accent)', background: 'var(--card)', boxSizing: 'border-box' });
        call = h.el(chart, 'div', '', '', { position: 'absolute', left: cx + '%', top: Math.min(cy + 5, 72) + '%', transform: 'translateX(-50%)', textAlign: 'center', background: 'var(--card)', border: '4px solid var(--accent)', borderRadius: '22px', padding: V ? '16px 26px' : '14px 30px', boxShadow: '0 20px 40px -24px var(--shadow)', whiteSpace: 'nowrap', transformOrigin: '50% 0' });
        h.el(call, 'div', 'mg-mono mg-muted', h.esc(P.breakLabel), { fontSize: (V ? 24 : 26) + 'px', letterSpacing: '.1em', textTransform: 'uppercase' });
        h.el(call, 'div', '', h.esc(P.unit + ' ' + (+cross.toFixed(1))), { font: `700 ${V ? 54 : 56}px/1.05 var(--font-head)`, color: 'var(--accent)' });
        h.el(call, 'div', 'mg-mono', h.esc(fm(Math.round(cost(cross)), c)), { fontSize: (V ? 28 : 30) + 'px' });
      }
      const T0 = 0.6, RUN = 3.2, tc = hasX ? T0 + RUN * cross / M : T0 + RUN;
      const poly = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z';
      return t => {
        hd(t);
        const k = h.p(t, T0, RUN, 'lin'), m = k * M;
        costL.setAttribute('d', `M${xs(0)} ${ys(cost(0))} L${xs(m).toFixed(1)} ${ys(cost(m)).toFixed(1)}`);
        revL.setAttribute('d', `M${xs(0)} ${ys(0)} L${xs(m).toFixed(1)} ${ys(rev(m)).toFixed(1)}`);
        const lm = hasX ? Math.min(m, cross) : m;
        loss.setAttribute('d', poly([[xs(0), ys(cost(0))], [xs(lm), ys(cost(lm))], [xs(lm), ys(rev(lm))], [xs(0), ys(0)]]));
        if (hasX && m > cross) prof.setAttribute('d', poly([[xs(cross), ys(cost(cross))], [xs(m), ys(rev(m))], [xs(m), ys(cost(m))]]));
        else prof.setAttribute('d', '');
        costT.style.opacity = h.p(t, T0 + RUN - 0.4, 0.4); revT.style.opacity = h.p(t, T0 + RUN - 0.4, 0.4);
        if (ring) {
          const rk = h.p(t, tc, 0.4, 'back'); ring.style.opacity = h.clamp(rk * 3); ring.style.transform = `scale(${rk + 0.25 * Math.sin(h.clamp((t - tc) / 0.8) * Math.PI)})`;
          const ck = h.p(t, tc + 0.2, 0.45, 'back'); call.style.opacity = h.clamp(ck * 2); call.style.transform = `translateX(-50%) scale(${0.7 + 0.3 * ck})`;
        }
      };
    },
  });

  /* ---------- h10: a discount eats the profit ---------- */
  MG.add({
    id: 'h10-discount-math', cat: 'Compare', title: 'Discount eats profit', dur: 6.4,
    desc: 'One bar is the price, split into cost and profit. A discount slice is cut from the right end, the profit segment shrinks while its value ticks down, and the percentage of profit lost lands next to the small price cut.',
    props: {
      title: 'The discount maths', subtitle: 'What a small price cut does to profit', price: 100, cost: 70, discount: 20, currency: '€',
      costLabel: 'Cost', profitLabel: 'Profit', priceStat: 'Price', profitStat: 'Profit', banner: 'Sell {x}x more just to earn the same',
    },
    build(root, h, P) {
      const V = h.vertical(), c = String(P.currency ?? '');
      const hd = h.head(root, h.esc(P.title), h.esc(P.subtitle));
      const price = Math.max(1, Number(P.price) || 100), cost = Math.min(price, Math.max(0, Number(P.cost) || 0)), disc = Math.min(99, Math.max(0, Number(P.discount) || 0));
      const np = price * (1 - disc / 100), p0 = price - cost, p1 = Math.max(0, np - cost);
      const lossPct = p0 > 0 ? Math.round((p0 - p1) / p0 * 100) : 0;
      const mult = p1 > 0 ? +(p0 / p1).toFixed(1) : null;
      const bannerTxt = String(P.banner || '').replace('{x}', mult === null ? '∞' : String(mult));
      const w = v => v / price * 100;
      const fill = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: 'column', gap: V ? '34px' : '26px' });
      const BH = V ? 190 : 160;
      const track = h.el(fill, 'div', '', '', { position: 'relative', height: BH + 'px', flex: 'none', borderRadius: '20px' });
      const costSeg = h.el(track, 'div', '', '', { position: 'absolute', left: 0, top: 0, height: '100%', width: '0%', boxSizing: 'border-box', background: mix(14), border: '3px solid ' + mix(40), borderRadius: '20px 0 0 20px', display: 'flex', alignItems: 'center', paddingLeft: '28px', fontSize: (V ? 32 : 34) + 'px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden' });
      costSeg.textContent = String(P.costLabel);
      const ghost = h.el(track, 'div', '', '', { position: 'absolute', left: w(cost) + '%', top: 0, height: '100%', width: w(p0) + '%', boxSizing: 'border-box', border: '3px dashed ' + mix(45), borderRadius: '0 20px 20px 0', opacity: 0 });
      const profSeg = h.el(track, 'div', '', '', { position: 'absolute', left: w(cost) + '%', top: 0, height: '100%', width: '0%', boxSizing: 'border-box', background: 'var(--accent)', borderRadius: '0 20px 20px 0' });
      const cut = h.el(track, 'div', '', '', { position: 'absolute', left: w(np) + '%', top: '-14px', height: BH + 28 + 'px', width: w(price - np) + '%', boxSizing: 'border-box', background: `repeating-linear-gradient(135deg, ${mix(0, 'var(--ink)')}, ${mix(0, 'var(--ink)')} 12px, ${mix(14)} 12px, ${mix(14)} 24px)`, border: '4px solid var(--ink)', borderRadius: '12px', display: 'grid', placeItems: 'center', overflow: 'visible', zIndex: 3 });
      const cutLab = h.el(cut, 'div', '', h.esc('−' + disc + '%'), { font: `700 ${V ? 40 : 44}px var(--font-head)`, background: 'var(--card)', border: '3px solid var(--ink)', borderRadius: '12px', padding: '4px 12px', whiteSpace: 'nowrap' });
      const labs = h.el(fill, 'div', '', '', { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '20px', flex: 'none' });
      h.el(labs, 'div', 'mg-muted', h.esc(P.costLabel + ' ' + fm(cost, c)), { fontSize: (V ? 36 : 34) + 'px', fontWeight: 600 });
      const pv = h.el(labs, 'div', '', '', { font: `700 ${V ? 52 : 50}px var(--font-head)`, color: 'var(--accent)' });
      const stats = h.el(fill, 'div', '', '', { display: 'flex', flexDirection: V ? 'column' : 'row', gap: '24px', flex: V ? 'none' : 1, minHeight: 0 });
      const st = (label, hot) => {
        const box = h.el(stats, 'div', '', '', { flex: 1, minWidth: 0, boxSizing: 'border-box', padding: '0 34px', background: hot ? 'var(--accent-soft)' : 'var(--card-2)', border: '3px solid ' + (hot ? 'var(--accent)' : 'var(--line)'), borderRadius: '26px', display: 'flex', flexDirection: V ? 'row' : 'column', justifyContent: V ? 'space-between' : 'center', alignItems: V ? 'center' : 'flex-start', gap: '8px', minHeight: V ? '170px' : 'auto' });
        cap(box, label, V ? 30 : 28);
        const v = h.el(box, 'div', '', '', { font: `700 ${V ? 110 : 112}px/1 var(--font-head)`, letterSpacing: '-0.03em', color: hot ? 'var(--accent)' : 'var(--ink)', whiteSpace: 'nowrap' });
        return { box, v };
      };
      const S1 = st(P.priceStat, false), S2 = st(P.profitStat, true);
      const ban = h.el(fill, 'div', '', h.esc(bannerTxt), { flex: 'none', padding: V ? '28px 34px' : '18px 34px', background: 'var(--accent)', color: 'var(--on-accent)', borderRadius: '22px', font: `600 ${V ? 46 : 42}px/1.15 var(--font-head)`, textAlign: 'center' });
      return t => {
        hd(t);
        const g = h.p(t, 0.7, 0.8, 'inOut');
        costSeg.style.opacity = h.p(t, 0.6, 0.3); profSeg.style.opacity = h.p(t, 0.6, 0.3);
        costSeg.style.width = w(cost) * g + '%';
        const ke = h.p(t, 2.7, 0.9, 'inOut');
        const profW = h.lerp(p0, p1, ke);
        profSeg.style.left = w(cost) + '%'; profSeg.style.width = w(profW) * g + '%';
        ghost.style.opacity = h.p(t, 2.7, 0.3);
        pv.textContent = String(P.profitLabel) + ' ' + fm(Math.round(h.lerp(p0, p1, ke)), c);
        const ck = h.p(t, 2.0, 0.4, 'back');
        cut.style.opacity = h.clamp(ck * 2) * (1 - h.p(t, 3.7, 0.4)); cut.style.transform = `translateY(${(1 - ck) * -30 + h.p(t, 3.7, 0.4) * 50}px)`;
        h.rise(S1.box, h.p(t, 2.2, 0.4), 20); S1.v.textContent = '−' + Math.round(disc * h.p(t, 2.3, 0.5)) + '%';
        const k2 = h.p(t, 3.6, 0.45, 'back');
        S2.box.style.opacity = h.clamp(k2 * 2); S2.box.style.transform = `scale(${0.85 + 0.15 * k2})`;
        S2.v.textContent = '−' + Math.round(lossPct * h.p(t, 3.7, 0.7)) + '%';
        h.rise(ban, h.p(t, 4.7, 0.45), 20);
      };
    },
  });
})();
