/* Batch L: explain, emphasis and UI inserts (map pins, progress, alert, scoreboard, phone flow, search,
 * spotlight, magnifier, countdown, comparison rings).
 * Same rules as the other batches: build() creates the DOM once and returns a pure update(t); text comes from
 * props; colours come from theme variables only; every clip ends on a still hold.
 * Layout: each graphic draws into a fixed "design" box (different for 16:9 and 9:16) that is scaled to fit the
 * space under the header, so the same coordinates work at any stage size. */
(function () {
  const N = (v, d) => { const x = parseFloat(v); return Number.isFinite(x) ? x : d; };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  // absolutely positioned div
  const abs = (h, parent, style, html = '', cls = '') => h.el(parent, 'div', cls, html, Object.assign({ position: 'absolute' }, style));
  // a design-size box centred in the free space and scaled to fit (call .apply() every frame)
  function fit(root, h, DW, DH) {
    const box = h.el(root, 'div', 'mg-fill');
    const inner = h.el(box, 'div', '', '', { position: 'absolute', left: '50%', top: '50%', width: DW + 'px', height: DH + 'px', marginLeft: -DW / 2 + 'px', marginTop: -DH / 2 + 'px', transformOrigin: '50% 50%' });
    inner.apply = () => { const s = Math.min(box.clientWidth / DW, box.clientHeight / DH) || 1; inner.style.transform = `scale(${s})`; };
    return inner;
  }
  // piecewise eased path through [t, x, y] points
  function track(pts, t, h) {
    if (t <= pts[0][0]) return [pts[0][1], pts[0][2]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if (t <= b[0]) { const k = h.ease.inOut(clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]))); return [h.lerp(a[1], b[1], k), h.lerp(a[2], b[2], k)]; }
    }
    const l = pts[pts.length - 1]; return [l[1], l[2]];
  }

  /* ---------- l01: client pins drop onto a map ---------- */
  MG.add({
    id: 'l01-map-pins', cat: 'Explain', title: 'Map pins drop in', dur: 5.4,
    desc: 'An abstract street map: client pins drop in one by one across cities with a bounce and ripple, a city label under each, while a counter in the corner ticks up.',
    props: {
      title: 'Clients across the country', sub: 'Every pin is a business we work with', unit: 'clients',
      cities: [{ name: 'Cluj', x: 0.3, y: 0.4 }, { name: 'Oradea', x: 0.14, y: 0.52 }, { name: 'Iasi', x: 0.74, y: 0.28 }, { name: 'Brasov', x: 0.58, y: 0.55 }, { name: 'Sibiu', x: 0.4, y: 0.64 }, { name: 'Bucharest', x: 0.64, y: 0.82 }, { name: 'Timisoara', x: 0.18, y: 0.78 }],
    },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const V = h.vertical(), W = V ? 800 : 1500, H = V ? 1180 : 640;
      const cities = (P.cities || []).slice(0, 10).map(c => ({ name: String(c.name ?? ''), x: clamp(N(c.x, 0.5), 0.05, 0.95), y: clamp(N(c.y, 0.5), 0.2, 0.9) }));
      const n = cities.length;
      const box = fit(root, h, W, H);
      const map = abs(h, box, { left: 0, top: 0, width: W + 'px', height: H + 'px', boxSizing: 'border-box', borderRadius: '26px', overflow: 'hidden', background: 'var(--card-2)', border: '3px solid var(--line)' });
      const svg = h.svg(null, 'svg', { viewBox: `0 0 ${W} ${H}` });
      Object.assign(svg.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px' });
      map.appendChild(svg);
      let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
      for (let gx = 0; gx < Math.ceil(W / 112); gx++) for (let gy = 0; gy < Math.ceil(H / 112); gy++) {
        if (rnd() < 0.16) continue;
        h.svg(svg, 'rect', { x: gx * 112 + 12 + rnd() * 8, y: gy * 112 + 12 + rnd() * 8, width: 72 + rnd() * 26, height: 72 + rnd() * 26, rx: 10, fill: 'var(--card)', stroke: 'var(--line)', 'stroke-width': 2 });
      }
      [`M-20 ${H * 0.7} C ${W * 0.3} ${H * 0.45}, ${W * 0.6} ${H * 0.95}, ${W + 20} ${H * 0.5}`, `M ${W * 0.45} -20 C ${W * 0.55} ${H * 0.4}, ${W * 0.3} ${H * 0.7}, ${W * 0.5} ${H + 20}`].forEach(d => {
        h.svg(svg, 'path', { d, fill: 'none', stroke: 'var(--card-2)', 'stroke-width': 46, 'stroke-linecap': 'round' });
        h.svg(svg, 'path', { d, fill: 'none', stroke: 'var(--line)', 'stroke-width': 3, 'stroke-dasharray': '16 14' });
      });
      // pins
      const T0 = 0.7, gap = Math.min(0.5, 3.6 / Math.max(n, 1));
      const pins = cities.map((c, i) => {
        const x = c.x * W, y = c.y * H;
        const rip = abs(h, map, { left: x - 34 + 'px', top: y - 11 + 'px', width: '68px', height: '22px', borderRadius: '50%', border: '4px solid var(--accent)', boxSizing: 'border-box', opacity: 0 });
        const lab = abs(h, map, { left: x - 100 + 'px', top: y + 12 + 'px', width: '200px', display: 'flex', justifyContent: 'center', opacity: 0 });
        h.el(lab, 'span', '', h.esc(c.name), { padding: '4px 16px', borderRadius: '999px', background: 'var(--card)', border: '2px solid var(--line)', font: '600 28px var(--font-body)', whiteSpace: 'nowrap' });
        const pin = abs(h, map, { left: x - 32 + 'px', top: y - 80 + 'px', width: '64px', height: '80px', transformOrigin: '50% 100%', opacity: 0, zIndex: 2 });
        pin.innerHTML = '<svg viewBox="0 0 56 70" width="64" height="80"><path d="M28 69 C28 69 4 42 4 26 A24 24 0 0 1 52 26 C52 42 28 69 28 69 Z" fill="var(--accent)"/><circle cx="28" cy="26" r="9" fill="var(--on-accent)"/></svg>';
        return { pin, rip, lab, s: T0 + i * gap };
      });
      // counter card
      const cc = abs(h, map, { left: '28px', top: '28px', width: '340px', height: '170px', boxSizing: 'border-box', padding: '16px 30px', borderRadius: '22px', background: 'var(--card)', border: '3px solid var(--line)', boxShadow: '0 18px 36px -24px var(--shadow)', zIndex: 5, display: 'flex', flexDirection: 'column', justifyContent: 'center' });
      const num = h.el(cc, 'div', '', '0', { font: '600 96px/1 var(--font-head)', transformOrigin: '0 50%' });
      h.el(cc, 'div', 'mg-mono mg-muted', h.esc(P.unit), { fontSize: '26px', letterSpacing: '.12em', textTransform: 'uppercase' });
      return t => {
        head(t); box.apply();
        let cnt = 0, last = -9;
        pins.forEach(o => {
          const u = t - o.s;
          let y = 0, sq = 1;
          if (u < 0) y = -400; else if (u < 0.32) y = -380 * (1 - (u / 0.32) * (u / 0.32)); else if (u < 0.52) y = -20 * Math.sin(Math.PI * (u - 0.32) / 0.2);
          if (u >= 0.32) { sq = 1 - 0.14 * Math.sin(Math.PI * clamp((u - 0.32) / 0.16)); cnt++; last = Math.max(last, o.s + 0.32); }
          o.pin.style.opacity = u < 0 ? 0 : 1;
          o.pin.style.transform = `translateY(${y}px) scale(${1 + (1 - sq) * 0.5}, ${sq})`;
          const rk = clamp((u - 0.32) / 0.75);
          o.rip.style.opacity = u > 0.32 ? (1 - rk) * 0.9 : 0; o.rip.style.transform = `scale(${0.3 + rk * 2.6})`;
          o.lab.style.opacity = h.p(t, o.s + 0.34, 0.25); o.lab.style.transform = `translateY(${(1 - h.p(t, o.s + 0.34, 0.25)) * 8}px)`;
        });
        num.textContent = cnt;
        num.style.transform = `scale(${1 + 0.14 * Math.max(0, 1 - (t - last) / 0.25)})`;
        cc.style.opacity = h.p(t, 0.2, 0.4);
      };
    },
  });

  /* ---------- l02: progress bar stuck at 99% ---------- */
  MG.add({
    id: 'l02-stuck-progress', cat: 'UI', title: 'Stuck at 99%', dur: 5.4,
    desc: 'A labelled progress bar races to 99%, then crawls and stalls with a spinner and a "still working" line, then finally snaps to 100% with a check.',
    props: { title: 'Rendering your reel', sub: 'The part nobody warns you about', stages: ['Upload', 'Process', 'Render', 'Export'], stuck: 'Still working on it…', done: 'Complete' },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const V = h.vertical(), W = V ? 800 : 1400, H = V ? 700 : 520;
      const stages = (P.stages || []).slice(0, 5).map(String), ns = Math.max(1, stages.length);
      const box = fit(root, h, W, H);
      const col = abs(h, box, { left: 0, top: 0, width: W + 'px', height: H + 'px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '34px' });
      const top = h.el(col, 'div', '', '', { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '20px', flexDirection: V ? 'column' : 'row', alignItems: V ? 'flex-start' : 'flex-end' });
      const status = h.el(top, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '20px', font: '600 46px/1.1 var(--font-head)', minHeight: '60px' });
      const spin = h.el(status, 'div', '', '', { width: '40px', height: '40px', flex: 'none', borderRadius: '50%', border: '6px solid var(--line)', borderTopColor: 'var(--accent)', boxSizing: 'border-box' });
      const stTxt = h.el(status, 'span');
      const pctEl = h.el(top, 'div', '', '0%', { font: '600 190px/0.9 var(--font-head)', letterSpacing: '-0.03em' });
      const track = h.el(col, 'div', '', '', { position: 'relative', height: '70px', borderRadius: '35px', background: 'var(--card-2)', border: '4px solid var(--line)', boxSizing: 'border-box', overflow: 'hidden' });
      const fill = abs(h, track, { left: 0, top: 0, bottom: 0, width: '0%', background: 'var(--accent)', borderRadius: '35px' });
      const stripe = abs(h, fill, { inset: 0, opacity: 0.22, backgroundImage: 'repeating-linear-gradient(115deg, var(--on-accent) 0 18px, transparent 18px 44px)' });
      const row = h.el(col, 'div', '', '', { display: 'flex', justifyContent: 'space-between', gap: '12px' });
      const chips = stages.map((s, i) => {
        const c = h.el(row, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '12px', font: '600 30px var(--font-body)', color: 'var(--muted)' });
        const dot = h.el(c, 'span', '', '', { width: '24px', height: '24px', borderRadius: '50%', background: 'var(--line)', flex: 'none' });
        h.el(c, 'span', '', h.esc(s));
        return { c, dot };
      });
      const A0 = 0.5, A1 = 2.5, S1 = 4.0;
      return t => {
        head(t); box.apply();
        col.style.opacity = h.p(t, 0, 0.4);
        let pct;
        if (t < S1) pct = t < A1 ? 99 * h.p(t, A0, A1 - A0, 'out') : 99 + 0.4 * h.p(t, A1, S1 - A1, 'out');
        else pct = 99.4 + 0.6 * h.p(t, S1, 0.25, 'out');
        const finished = t >= S1 + 0.2, stalled = t >= A1 + 0.1 && !finished;
        fill.style.width = pct + '%';
        stripe.style.backgroundPosition = `${(t * 120) % 62}px 0`;
        const shown = finished ? 100 : Math.min(99, Math.floor(pct));
        pctEl.textContent = shown + '%';
        pctEl.style.color = finished ? 'var(--accent)' : 'var(--ink)';
        pctEl.style.transform = stalled ? `translateX(${Math.sin(t * 40) * 2.5 * h.p(t, A1 + 0.3, 0.5)}px)` : `scale(${1 + 0.06 * Math.sin(Math.PI * clamp((t - S1) / 0.4))})`;
        const idx = Math.min(ns - 1, Math.floor(pct / 100 * ns));
        stTxt.textContent = finished ? String(P.done) : stalled ? String(P.stuck) : (stages[idx] || '') + '…';
        spin.style.display = finished ? 'none' : 'block';
        spin.style.transform = `rotate(${t * 480}deg)`;
        chips.forEach((o, i) => {
          const on = finished || i < idx || (i === idx && !finished);
          o.dot.style.background = on ? 'var(--accent)' : 'var(--line)';
          o.c.style.color = on ? 'var(--ink)' : 'var(--muted)';
        });
      };
    },
  });

  /* ---------- l03: system alert shakes in ---------- */
  MG.add({
    id: 'l03-warning-alert', cat: 'Emphasis', title: 'Warning alert', dur: 4.4,
    desc: 'A dimmed app screen, then a system alert box drops in and shakes, a red badge pops on its corner and pulses, with a primary and a secondary button.',
    props: { title: 'System alert', message: 'Payment failed for 3 invoices', detail: 'Retry before 18:00 to avoid late fees', badge: '!', primary: 'Fix now', secondary: 'Dismiss' },
    build(root, h, P) {
      const V = h.vertical(), W = V ? 800 : 1500, H = V ? 1000 : 700;
      const box = fit(root, h, W, H);
      // ghost app behind the alert
      const bg = abs(h, box, { left: 0, top: 0, width: W + 'px', height: H + 'px', boxSizing: 'border-box', borderRadius: '26px', border: '3px solid var(--line)', background: 'var(--card-2)', overflow: 'hidden' });
      abs(h, bg, { left: 0, top: 0, right: 0, height: '74px', background: 'var(--card)', borderBottom: '3px solid var(--line)' });
      for (let i = 0; i < 3; i++) abs(h, bg, { left: 30 + i * 150 + 'px', top: '26px', width: '110px', height: '22px', borderRadius: '11px', background: 'var(--line)' });
      for (let i = 0; i < 4; i++) abs(h, bg, { left: '40px', right: '40px', top: 120 + i * 130 + 'px', height: '100px', borderRadius: '18px', background: 'var(--card)', border: '3px solid var(--line)' });
      const dim = abs(h, bg, { inset: 0, background: 'rgba(0,0,0,.5)' });
      const AW = V ? 700 : 780, AH = V ? 500 : 440;
      const al = abs(h, box, { left: (W - AW) / 2 + 'px', top: (H - AH) / 2 + 'px', width: AW + 'px', height: AH + 'px', boxSizing: 'border-box', padding: '70px 48px 40px', borderRadius: '28px', background: 'var(--card)', border: '5px solid var(--accent)', boxShadow: '0 40px 80px -30px var(--shadow)', display: 'flex', flexDirection: 'column', gap: '14px', zIndex: 3 });
      h.el(al, 'div', 'mg-mono mg-muted', h.esc(P.title), { fontSize: '26px', letterSpacing: '.16em', textTransform: 'uppercase' });
      h.el(al, 'div', '', h.esc(P.message), { font: '600 52px/1.08 var(--font-head)' });
      h.el(al, 'div', 'mg-muted', h.esc(P.detail), { fontSize: '30px', flex: 1 });
      const btns = h.el(al, 'div', '', '', { display: 'flex', gap: '20px', justifyContent: 'flex-end' });
      h.el(btns, 'div', '', h.esc(P.secondary), { padding: '16px 34px', borderRadius: '16px', border: '3px solid var(--line)', font: '600 32px var(--font-body)', color: 'var(--muted)' });
      const pri = h.el(btns, 'div', '', h.esc(P.primary), { padding: '16px 40px', borderRadius: '16px', background: 'var(--accent)', color: 'var(--on-accent)', font: '600 32px var(--font-body)' });
      const ring = abs(h, al, { left: '-34px', top: '-34px', width: '110px', height: '110px', borderRadius: '50%', border: '5px solid var(--accent)', boxSizing: 'border-box', opacity: 0, zIndex: 4 });
      const badge = abs(h, al, { left: '-34px', top: '-34px', width: '110px', height: '110px', borderRadius: '50%', background: 'var(--accent)', color: 'var(--on-accent)', display: 'grid', placeItems: 'center', font: '700 68px var(--font-head)', border: '6px solid var(--card)', boxSizing: 'border-box', zIndex: 5 }, h.esc(P.badge));
      const shake = u => (u > 0 && u < 0.9 ? Math.sin(u * 46) * 22 * Math.exp(-u * 4.5) : 0);
      return t => {
        box.apply();
        const e = h.p(t, 0.15, 0.45, 'back');
        dim.style.opacity = h.p(t, 0, 0.4);
        al.style.opacity = clamp(e * 2);
        al.style.transform = `translate(${shake(t - 0.5) + shake(t - 2.7)}px, ${(1 - e) * -90}px) scale(${0.8 + 0.2 * e})`;
        const b = h.p(t, 0.7, 0.4, 'back');
        badge.style.transform = `scale(${b})`;
        const pk = ((t - 1.2) % 1.1) / 1.1;
        ring.style.opacity = t > 1.2 ? 0.8 * (1 - pk) : 0; ring.style.transform = `scale(${1 + pk * 0.7})`;
        pri.style.transform = `scale(${1 + 0.04 * Math.sin(t * 5) * h.p(t, 1.4, 0.3)})`;
      };
    },
  });

  /* ---------- l04: two sides, points tick, one wins ---------- */
  MG.add({
    id: 'l04-versus-scoreboard', cat: 'Compare', title: 'Versus scoreboard', dur: 5,
    desc: 'Two panels face off around a VS badge, the points tick up at different speeds, then the higher side takes the accent colour with a WINNER tag while the other dims.',
    props: { title: 'Head to head', sub: 'Same week, same budget', unit: 'points', winner: 'Winner', a: { name: 'By hand', score: 42 }, b: { name: 'Automated', score: 87 } },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const V = h.vertical(), W = V ? 800 : 1500, H = V ? 1180 : 620;
      const sides = [P.a || {}, P.b || {}].map(s => ({ name: String(s.name ?? ''), score: Math.max(0, N(s.score, 0)) }));
      const mx = Math.max(1, sides[0].score, sides[1].score);
      const win = sides[0].score === sides[1].score ? -1 : sides[0].score > sides[1].score ? 0 : 1;
      const box = fit(root, h, W, H);
      const row = abs(h, box, { left: 0, top: 0, width: W + 'px', height: H + 'px', display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: V ? '28px' : '36px' });
      const PW = V ? 720 : 620, PH = V ? 440 : 480;
      const panels = sides.map((s, i) => {
        if (i === 1) h.el(row, 'div', '', 'VS', { width: '120px', height: '120px', flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--ink)', color: 'var(--card)', font: '700 44px var(--font-head)', zIndex: 2 });
        const p = h.el(row, 'div', '', '', { position: 'relative', width: PW + 'px', height: PH + 'px', flex: 'none', boxSizing: 'border-box', padding: '30px 40px', borderRadius: '28px', background: 'var(--card)', border: '4px solid var(--line)', boxShadow: '0 24px 50px -30px var(--shadow)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px' });
        h.el(p, 'div', '', h.esc(s.name), { font: '600 46px/1.1 var(--font-head)', textAlign: 'center' });
        const sc = h.el(p, 'div', '', '0', { font: '600 190px/1 var(--font-head)', letterSpacing: '-0.03em' });
        h.el(p, 'div', 'mg-mono mg-muted', h.esc(P.unit), { fontSize: '26px', letterSpacing: '.14em', textTransform: 'uppercase' });
        const tr = h.el(p, 'div', '', '', { width: '80%', height: '18px', borderRadius: '9px', background: 'var(--card-2)', border: '2px solid var(--line)', marginTop: '16px', overflow: 'hidden', boxSizing: 'border-box' });
        const fl = h.el(tr, 'div', '', '', { width: '0%', height: '100%', background: 'var(--muted)' });
        const tag = abs(h, p, { left: '50%', top: '-30px', padding: '8px 30px', borderRadius: '999px', background: 'var(--accent)', color: 'var(--on-accent)', font: '700 30px var(--font-body)', letterSpacing: '.12em', textTransform: 'uppercase', opacity: 0, whiteSpace: 'nowrap' }, h.esc(P.winner));
        return { p, sc, fl, tag, s };
      });
      const TK = [['inOut', 2.5], ['out', 2.2]];
      return t => {
        head(t); box.apply();
        panels.forEach((o, i) => {
          const rise = h.p(t, 0.15 + i * 0.1, 0.5);
          const k = h.p(t, 0.8, TK[i][1], TK[i][0]);
          const v = Math.round(o.s.score * k);
          o.sc.textContent = h.num(v); o.fl.style.width = (o.s.score * k / mx * 100) + '%';
          const wk = h.p(t, 3.6, 0.4, 'back'), isW = win === i, isL = win >= 0 && !isW;
          o.p.style.opacity = rise * (isL ? 1 - 0.45 * h.p(t, 3.6, 0.4) : 1);
          o.p.style.transform = `translateY(${(1 - rise) * 30}px) scale(${isW ? 1 + 0.04 * wk : 1})`;
          o.p.style.borderColor = isW && t >= 3.6 ? 'var(--accent)' : 'var(--line)';
          o.p.style.background = isW ? `color-mix(in srgb, var(--accent-soft) ${Math.round(wk * 100)}%, var(--card))` : 'var(--card)';
          o.fl.style.background = isW && t >= 3.6 ? 'var(--accent)' : 'var(--muted)';
          o.sc.style.color = isW && t >= 3.6 ? 'var(--accent)' : 'var(--ink)';
          o.tag.style.opacity = isW ? clamp(wk * 2) : 0; o.tag.style.transform = `translateX(-50%) scale(${0.6 + 0.4 * wk})`;
        });
      };
    },
  });

  /* ---------- l05: phone app flow with a cursor tapping through 2 screens ---------- */
  MG.add({
    id: 'l05-phone-app-flow', cat: 'UI', title: 'Phone app, two taps', dur: 5.8,
    desc: 'A phone frame shows an app screen; a cursor taps the main button, the next screen slides in with a confirmation, and a second tap changes the button to done. A caption beside it follows the step.',
    props: {
      title: 'Booked in two taps', sub: 'No calls, no forms', app: 'Northgate', greeting: 'Pick a service',
      services: [{ label: 'Check-up', meta: '20 min' }, { label: 'Whitening', meta: '45 min' }, { label: 'Consultation', meta: '30 min' }],
      button: 'Book a call', confirm: 'You are booked', confirmMeta: 'Tue 10:30 · 20 min', button2: 'Add to calendar', done2: 'Added ✓',
      steps: ['Tap Book a call', 'Tap Add to calendar'],
    },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const V = h.vertical(), W = V ? 800 : 1500, H = V ? 1180 : 660, PS = V ? 1.62 : 0.98;
      const box = fit(root, h, W, H);
      const services = (P.services || []).slice(0, 3).map(s => ({ label: String(s.label ?? ''), meta: String(s.meta ?? '') }));
      const steps = (P.steps || []).slice(0, 2).map(String);
      // captions
      const cap = (i, txt) => {
        const c = abs(h, box, V ? { left: 0, top: '10px', width: W + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px' } : { left: '60px', top: H / 2 - 70 + 'px', width: '700px', display: 'flex', alignItems: 'center', gap: '28px' });
        h.el(c, 'div', '', String(i + 1), { width: '84px', height: '84px', flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--accent)', color: 'var(--on-accent)', font: '700 48px var(--font-head)' });
        h.el(c, 'div', '', h.esc(txt), { font: '600 58px/1.05 var(--font-head)' });
        return c;
      };
      const caps = steps.map((s, i) => cap(i, s));
      const pw = 340 * PS, ph = 660 * PS;
      const wrap = abs(h, box, { left: (V ? (W - pw) / 2 : 960) + 'px', top: (V ? 150 : (H - ph) / 2) + 'px', width: pw + 'px', height: ph + 'px' });
      const phone = abs(h, wrap, { left: 0, top: 0, width: '340px', height: '660px', transformOrigin: '0 0', transform: `scale(${PS})`, borderRadius: '56px', background: 'var(--ink)', boxShadow: '0 40px 70px -30px var(--shadow)' });
      const scr = abs(h, phone, { left: '10px', top: '10px', width: '320px', height: '640px', borderRadius: '46px', overflow: 'hidden', background: 'var(--card)' });
      abs(h, scr, { left: '105px', top: '12px', width: '110px', height: '28px', borderRadius: '14px', background: 'var(--ink)', zIndex: 6 });
      // screen 1
      const s1 = abs(h, scr, { inset: 0 });
      abs(h, s1, { left: '28px', top: '66px', font: '700 30px var(--font-head)' }, h.esc(P.app));
      abs(h, s1, { left: '28px', top: '106px', fontSize: '20px', color: 'var(--muted)' }, h.esc(P.greeting));
      services.forEach((s, i) => {
        const r = abs(h, s1, { left: '20px', right: '20px', top: 156 + i * 88 + 'px', height: '76px', boxSizing: 'border-box', padding: '0 20px', borderRadius: '18px', background: i === 0 ? 'var(--accent-soft)' : 'var(--card-2)', border: `2px solid ${i === 0 ? 'var(--accent)' : 'var(--line)'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' });
        h.el(r, 'span', '', h.esc(s.label), { fontSize: '24px', fontWeight: 600 });
        h.el(r, 'span', 'mg-mono mg-muted', h.esc(s.meta), { fontSize: '17px' });
      });
      const b1 = abs(h, s1, { left: '24px', width: '272px', top: '536px', height: '64px', borderRadius: '20px', background: 'var(--accent)', color: 'var(--on-accent)', display: 'grid', placeItems: 'center', font: '600 24px var(--font-body)' }, h.esc(P.button));
      // screen 2
      const s2 = abs(h, scr, { inset: 0, background: 'var(--card)' });
      abs(h, s2, { left: '105px', top: '110px', width: '110px', height: '110px', borderRadius: '50%', background: 'var(--accent-soft)', border: '4px solid var(--accent)', boxSizing: 'border-box', display: 'grid', placeItems: 'center', color: 'var(--accent)', font: '700 58px var(--font-body)' }, '✓');
      abs(h, s2, { left: 0, right: 0, top: '246px', textAlign: 'center', font: '700 30px var(--font-head)' }, h.esc(P.confirm));
      const tile = abs(h, s2, { left: '24px', right: '24px', top: '312px', height: '90px', boxSizing: 'border-box', borderRadius: '18px', background: 'var(--card-2)', border: '2px solid var(--line)', display: 'grid', placeItems: 'center', fontSize: '22px' }, h.esc(P.confirmMeta));
      tile.style.fontFamily = 'var(--font-mono)';
      const b2 = abs(h, s2, { left: '24px', width: '272px', top: '466px', height: '64px', borderRadius: '20px', background: 'var(--accent)', color: 'var(--on-accent)', display: 'grid', placeItems: 'center', font: '600 24px var(--font-body)' }, h.esc(P.button2));
      const cur = h.cursor(phone, 46); cur.style.zIndex = 30;
      const path = [[0.6, 280, 620], [1.5, 176, 566], [2.55, 176, 566], [3.3, 176, 496], [6, 176, 496]];
      return t => {
        head(t); box.apply();
        wrap.style.opacity = h.p(t, 0, 0.5); wrap.style.transform = `translateY(${(1 - h.p(t, 0, 0.6)) * 40}px)`;
        const sw = h.p(t, 1.75, 0.5, 'inOut');
        s1.style.transform = `translateX(${-sw * 120}px)`; s1.style.opacity = 1 - sw;
        s2.style.transform = `translateX(${(1 - sw) * 320}px)`;
        const c1 = (t - 1.6) / 0.25, c2 = (t - 3.5) / 0.25;
        const [x, y] = track(path, t, h);
        cur.style.left = x + 10 - 7 + 'px'; cur.style.top = y + 10 - 4 + 'px'; cur.style.opacity = h.p(t, 0.6, 0.2);
        h.click(cur, t < 2.5 ? c1 : c2);
        b1.style.transform = `scale(${1 - 0.05 * Math.sin(clamp(c1) * Math.PI)})`;
        const d2 = t >= 3.6;
        b2.style.transform = `scale(${1 - 0.05 * Math.sin(clamp(c2) * Math.PI)})`;
        b2.textContent = d2 ? String(P.done2) : String(P.button2);
        b2.style.background = d2 ? 'var(--accent-soft)' : 'var(--accent)'; b2.style.color = d2 ? 'var(--accent)' : 'var(--on-accent)';
        b2.style.border = d2 ? '3px solid var(--accent)' : '0 solid transparent'; b2.style.boxSizing = 'border-box';
        caps.forEach((c, i) => { const a = i === 0 ? h.p(t, 0.3, 0.4) * (1 - h.p(t, 2.2, 0.35)) : h.p(t, 2.5, 0.4); c.style.opacity = a; c.style.transform = `translateY(${(1 - a) * 18}px)`; });
      };
    },
  });

  /* ---------- l06: a search box types a query, results appear, one is picked ---------- */
  MG.add({
    id: 'l06-search-results', cat: 'UI', title: 'Search, results, pick one', dur: 5.4,
    desc: 'A search box types a query with a blinking caret, a list of results stagger in underneath, then one result takes the accent border and a tag while the others dim.',
    props: {
      query: 'best dentist near me', pick: 1, tag: 'Top pick',
      results: [{ title: 'Smile Studio, 4.9 stars', url: 'smilestudio.example/book' }, { title: 'Northgate Dental, 5.0 stars', url: 'northgate.example/reviews' }, { title: 'City Dental Group', url: 'citydental.example' }, { title: 'Dr. Hart, family dentist', url: 'drhart.example/about' }],
    },
    build(root, h, P) {
      const V = h.vertical(), W = V ? 800 : 1200, H = V ? 1000 : 680, RH = V ? 140 : 112;
      const res = (P.results || []).slice(0, 5).map(r => ({ title: String(r.title ?? ''), url: String(r.url ?? '') }));
      const pick = clamp(Math.round(N(P.pick, 1)), 0, Math.max(0, res.length - 1));
      const q = String(P.query || '');
      const box = fit(root, h, W, H);
      const col = abs(h, box, { left: 0, top: 0, width: W + 'px', height: H + 'px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '16px' });
      const sb = h.el(col, 'div', '', '', { height: '120px', flex: 'none', boxSizing: 'border-box', borderRadius: '60px', background: 'var(--card)', border: '4px solid var(--ink)', padding: '0 44px', display: 'flex', alignItems: 'center', gap: '24px', boxShadow: '0 24px 50px -30px var(--shadow)', marginBottom: '14px' });
      sb.innerHTML = '<svg viewBox="0 0 24 24" width="52" height="52" style="flex:none"><circle cx="10" cy="10" r="6.5" fill="none" stroke="var(--muted)" stroke-width="2.4"/><path d="M15 15 L21 21" stroke="var(--muted)" stroke-width="2.4" stroke-linecap="round"/></svg>';
      const txt = h.el(sb, 'span', '', '', { font: '500 50px var(--font-body)', whiteSpace: 'nowrap', overflow: 'hidden' });
      const caret = h.el(sb, 'span', '', '', { width: '4px', height: '58px', background: 'var(--ink)', marginLeft: '-20px', flex: 'none' });
      const rows = res.map((r, i) => {
        const e = h.el(col, 'div', '', '', { height: RH + 'px', flex: 'none', boxSizing: 'border-box', borderRadius: '22px', background: 'var(--card)', border: '3px solid var(--line)', padding: '0 34px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', position: 'relative' });
        const l = h.el(e, 'div', '', '', { minWidth: 0 });
        h.el(l, 'div', '', h.esc(r.title), { font: '600 38px/1.15 var(--font-head)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
        h.el(l, 'div', 'mg-mono mg-muted', h.esc(r.url), { fontSize: '24px', marginTop: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
        const tag = h.el(e, 'div', '', h.esc(P.tag), { flex: 'none', padding: '6px 22px', borderRadius: '999px', background: 'var(--accent)', color: 'var(--on-accent)', font: '700 26px var(--font-body)', opacity: 0, whiteSpace: 'nowrap' });
        return { e, tag };
      });
      const TY0 = 0.4, TY1 = 2.0, R0 = 2.3, HL = 3.7;
      return t => {
        box.apply();
        sb.style.opacity = h.p(t, 0, 0.4); sb.style.transform = `translateY(${(1 - h.p(t, 0, 0.5)) * -24}px)`;
        txt.textContent = h.type(q, h.p(t, TY0, TY1 - TY0, 'lin'));
        caret.style.opacity = (t < R0 + 0.4 && Math.floor(t * 2.5) % 2 === 0) || (t >= TY0 && t < TY1) ? 1 : 0;
        const hk = h.p(t, HL, 0.4, 'back');
        rows.forEach((o, i) => {
          const k = h.p(t, R0 + i * 0.18, 0.4), isP = i === pick;
          o.e.style.opacity = k * (isP ? 1 : 1 - 0.55 * h.p(t, HL, 0.4));
          o.e.style.transform = `translateY(${(1 - k) * 28}px) scale(${isP ? 1 + 0.025 * hk : 1})`;
          o.e.style.borderColor = isP && t >= HL ? 'var(--accent)' : 'var(--line)';
          o.e.style.background = isP ? `color-mix(in srgb, var(--accent-soft) ${Math.round(clamp(hk) * 100)}%, var(--card))` : 'var(--card)';
          o.tag.style.opacity = isP ? clamp(hk * 2) : 0; o.tag.style.transform = `scale(${0.6 + 0.4 * hk})`;
        });
      };
    },
  });

  /* ---------- l07: spotlight lands on one element, everything else dims ---------- */
  MG.add({
    id: 'l07-spotlight-focus', cat: 'Emphasis', title: 'Spotlight focus', dur: 4.6,
    desc: 'A grid of metric tiles, all equally lit; a dim falls over the screen while a rounded spotlight shrinks onto one tile, which gets an accent border and a call-out tag.',
    props: {
      title: 'Where the leak is', sub: 'Six numbers, one that matters', focus: 4, caption: 'Look here',
      items: [{ label: 'Visitors', value: '12.4k' }, { label: 'Signups', value: '842' }, { label: 'Calls booked', value: '37' }, { label: 'Replies', value: '212' }, { label: 'Cost per lead', value: '€4.20' }, { label: 'Revenue', value: '€9.6k' }],
    },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const V = h.vertical(), W = V ? 800 : 1500, H = V ? 1180 : 660;
      const items = (P.items || []).slice(0, 6).map(i => ({ label: String(i.label ?? ''), value: String(i.value ?? '') }));
      const n = Math.max(1, items.length), f = clamp(Math.round(N(P.focus, 0)), 0, n - 1);
      const cols = V ? 2 : 3, rows = Math.ceil(n / cols), g = 30, tw = V ? 370 : 460, th = V ? 340 : 300;
      const GW = cols * tw + (cols - 1) * g, GH = rows * th + (rows - 1) * g;
      const box = fit(root, h, W, H);
      const grid = abs(h, box, { left: (W - GW) / 2 + 'px', top: (H - GH) / 2 + 'px', width: GW + 'px', height: GH + 'px', overflow: 'hidden', borderRadius: '30px' });
      const tiles = items.map((it, i) => {
        const e = abs(h, grid, { left: (i % cols) * (tw + g) + 'px', top: Math.floor(i / cols) * (th + g) + 'px', width: tw + 'px', height: th + 'px', boxSizing: 'border-box', padding: '34px 38px', borderRadius: '26px', background: 'var(--card)', border: '3px solid var(--line)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' });
        h.el(e, 'div', 'mg-mono mg-muted', h.esc(it.label), { fontSize: '28px', letterSpacing: '.1em', textTransform: 'uppercase' });
        const v = h.el(e, 'div', '', h.esc(it.value), { font: '600 92px/1 var(--font-head)', letterSpacing: '-0.02em' });
        return { e, v };
      });
      const fx = (f % cols) * (tw + g), fy = Math.floor(f / cols) * (th + g), PAD = 14;
      const hole = abs(h, grid, { zIndex: 5, boxSizing: 'border-box', border: '5px solid var(--accent)', pointerEvents: 'none' });
      const tag = abs(h, grid, { left: fx + tw - 300 - 24 + 'px', top: fy + 26 + 'px', width: '300px', textAlign: 'right', zIndex: 7 });
      const pill = h.el(tag, 'span', '', h.esc(P.caption), { display: 'inline-block', padding: '6px 22px', borderRadius: '999px', background: 'var(--accent)', color: 'var(--on-accent)', font: '700 28px var(--font-body)', whiteSpace: 'nowrap' });
      const S0 = 0.8, S1 = 2.0;
      return t => {
        head(t); box.apply();
        tiles.forEach((o, i) => { const k = h.p(t, 0.1 + i * 0.07, 0.4); o.e.style.opacity = k; o.e.style.transform = `translateY(${(1 - k) * 22}px)`; });
        const k = h.p(t, S0, S1 - S0, 'back'), a = h.p(t, S0, 0.6);
        const L = h.lerp(-12, fx - PAD, k), T = h.lerp(-12, fy - PAD, k), Wd = h.lerp(GW + 24, tw + 2 * PAD, k), Ht = h.lerp(GH + 24, th + 2 * PAD, k);
        Object.assign(hole.style, { left: L + 'px', top: T + 'px', width: Wd + 'px', height: Ht + 'px', borderRadius: h.lerp(34, 36, k) + 'px', boxShadow: `0 0 0 2600px rgba(0,0,0,${0.66 * a})`, opacity: a });
        const pk = h.p(t, S1 - 0.1, 0.4, 'back');
        pill.style.opacity = clamp(pk * 2); pill.style.transform = `scale(${0.6 + 0.4 * pk})`;
        tiles[f].v.style.color = pk > 0.5 ? 'var(--accent)' : 'var(--ink)';
        tiles[f].e.style.borderColor = pk > 0.5 ? 'var(--accent)' : 'var(--line)';
        tiles[f].e.style.zIndex = 6;
      };
    },
  });

  /* ---------- l08: a magnifying glass enlarges one detail in a list ---------- */
  MG.add({
    id: 'l08-magnifier-detail', cat: 'Explain', title: 'Magnifier on a detail', dur: 5.4,
    desc: 'A small-print invoice list; a magnifying glass slides in, scans across the rows and settles on one tiny note, which appears enlarged and highlighted inside the lens.',
    props: {
      title: 'Read the small print', sub: 'One line changes the total', focus: 4, note: 'Late fee €45',
      rows: [{ label: 'Consulting', value: '€900' }, { label: 'Design', value: '€1,200' }, { label: 'Hosting', value: '€120' }, { label: 'Copywriting', value: '€340' }, { label: 'Video edit', value: '€1,240' }, { label: 'Travel', value: '€85' }, { label: 'Misc', value: '€60' }],
    },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const V = h.vertical(), W = V ? 800 : 1500, H = V ? 1180 : 660;
      const rows = (P.rows || []).slice(0, 8).map(r => ({ label: String(r.label ?? ''), value: String(r.value ?? '') }));
      const n = Math.max(1, rows.length), f = clamp(Math.round(N(P.focus, 0)), 0, n - 1);
      const LW = V ? 740 : 1200, RHt = V ? 92 : 72, LH = n * RHt;
      const D = V ? 400 : 380, Z = 2.4;
      const box = fit(root, h, W, H);
      const lx = (W - LW) / 2, ly = Math.max(10, (H - LH) / 2 - (V ? 40 : 10));
      const listWrap = abs(h, box, { left: lx + 'px', top: ly + 'px', width: LW + 'px', height: LH + 'px' });
      const build = (parent, mag) => {
        const c = abs(h, parent, { left: 0, top: 0, width: LW + 'px', height: LH + 'px', background: 'var(--card)', borderRadius: '20px', overflow: 'hidden', border: '3px solid var(--line)', boxSizing: 'border-box' });
        rows.forEach((r, i) => {
          const isF = i === f;
          const e = abs(h, c, { left: 0, right: 0, top: i * RHt + 'px', height: RHt + 'px', boxSizing: 'border-box', padding: '0 34px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: i ? '2px solid var(--line)' : '0', background: mag && isF ? 'var(--accent-soft)' : 'transparent' });
          h.el(e, 'span', '', h.esc(r.label), { fontSize: '30px', fontWeight: 500 });
          h.el(e, 'span', 'mg-mono', h.esc(r.value), { fontSize: '30px', fontWeight: 600 });
          if (isF) abs(h, e, { left: Math.round(LW * 0.46) + 'px', top: '50%', marginTop: '-14px', fontSize: '20px', lineHeight: '28px', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap', color: mag ? 'var(--accent)' : 'var(--muted)', fontWeight: mag ? 700 : 400 }, h.esc(P.note));
        });
        return c;
      };
      build(listWrap, false);
      const noteCx = LW * 0.46 + (String(P.note || '').length * 12) / 2, noteCy = f * RHt + RHt / 2;
      const lens = abs(h, listWrap, { left: 0, top: 0, width: D + 'px', height: D + 'px', zIndex: 10, opacity: 0 });
      const hw = abs(h, lens, { left: 0, top: 0, width: D + 'px', height: D + 'px', transform: 'rotate(-45deg)' });
      abs(h, hw, { left: D / 2 - 17 + 'px', top: D - 8 + 'px', width: '34px', height: '170px', borderRadius: '17px', background: 'var(--ink)' });
      const clip = abs(h, lens, { left: 0, top: 0, width: D + 'px', height: D + 'px', borderRadius: '50%', overflow: 'hidden', background: 'var(--card)', boxShadow: '0 26px 50px -24px var(--shadow)' });
      const inner = build(clip, true);
      inner.style.transformOrigin = '0 0'; inner.style.borderRadius = '0'; inner.style.border = '0';
      abs(h, lens, { left: 0, top: 0, width: D + 'px', height: D + 'px', borderRadius: '50%', border: '14px solid var(--ink)', boxSizing: 'border-box' });
      const rowY = i => i * RHt + RHt / 2;
      const a = Math.max(0, f - 3), b = Math.min(n - 1, f - 1);
      const path = [[0.2, LW + 140, LH + 150], [0.9, LW * 0.72, rowY(a)], [1.7, LW * 0.3, rowY(Math.min(n - 1, a + 1))], [2.4, LW * 0.52, rowY(Math.max(0, b))], [3.2, noteCx, noteCy], [6, noteCx, noteCy]];
      return t => {
        head(t); box.apply();
        listWrap.style.opacity = h.p(t, 0, 0.4);
        const [cx0, cy0] = track(path, t, h);
        const cx = cx0 + (t > 3.2 ? Math.sin(t * 2) * 3 : 0), cy = cy0 + (t > 3.2 ? Math.cos(t * 1.7) * 3 : 0);
        lens.style.opacity = h.p(t, 0.2, 0.25);
        lens.style.left = cx - D / 2 + 'px'; lens.style.top = cy - D / 2 + 'px';
        inner.style.transform = `translate(${D / 2 - cx * Z}px, ${D / 2 - cy * Z}px) scale(${Z})`;
      };
    },
  });

  /* ---------- l09: deadline countdown with urgency ---------- */
  MG.add({
    id: 'l09-deadline-countdown', cat: 'Emphasis', title: 'Deadline countdown', dur: 6.8,
    desc: 'A big mm:ss clock ticks down second by second with a bump on every tick and a draining bar; in the last three seconds the digits and bar turn accent and pulse, and at zero the clock shakes and reads time is up.',
    props: { title: 'Offer ends in', from: 5, status: 'Spots are filling up', urgent: 'Last seconds', over: 'Time is up', min: 'min', sec: 'sec' },
    build(root, h, P) {
      const V = h.vertical(), W = V ? 800 : 1500, H = V ? 1000 : 680;
      const from = clamp(Math.round(N(P.from, 5)), 1, 3599);
      const box = fit(root, h, W, H);
      const col = abs(h, box, { left: 0, top: 0, width: W + 'px', height: H + 'px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '30px' });
      h.el(col, 'div', '', h.esc(P.title), { font: '600 52px var(--font-head)', color: 'var(--muted)' });
      const clock = h.el(col, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '24px' });
      const BW = V ? 310 : 380, BH = V ? 310 : 340;
      const mk = unit => {
        const b = h.el(clock, 'div', '', '', { width: BW + 'px', height: BH + 'px', boxSizing: 'border-box', borderRadius: '30px', background: 'var(--card)', border: '4px solid var(--line)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0px' });
        const d = h.el(b, 'div', 'mg-mono', '00', { font: `700 ${V ? 190 : 220}px/1 var(--font-mono)`, letterSpacing: '-0.04em' });
        h.el(b, 'div', 'mg-mono mg-muted', h.esc(unit), { fontSize: '28px', letterSpacing: '.16em', textTransform: 'uppercase' });
        return { b, d };
      };
      const mm = mk(P.min);
      h.el(clock, 'div', '', ':', { font: '700 160px/1 var(--font-mono)', color: 'var(--muted)', marginTop: '-30px' });
      const ss = mk(P.sec);
      const track = h.el(col, 'div', '', '', { width: BW * 2 + 72 + 'px', height: '26px', borderRadius: '13px', background: 'var(--card-2)', border: '3px solid var(--line)', boxSizing: 'border-box', overflow: 'hidden' });
      const fill = h.el(track, 'div', '', '', { width: '100%', height: '100%', background: 'var(--muted)', transformOrigin: '0 50%' });
      const stat = h.el(col, 'div', '', '', { font: '600 44px var(--font-head)', minHeight: '56px' });
      const T0 = 0.8;
      return t => {
        box.apply();
        col.style.opacity = h.p(t, 0, 0.4);
        const rem = clamp(from - (t - T0), 0, from), disp = Math.ceil(rem - 1e-9), urgent = disp <= 3 && t >= T0, over = rem <= 0;
        const age = rem > 0 && rem < from ? 1 - (rem - Math.floor(rem)) : (t < T0 ? 1 : 0);
        const frac = rem - Math.floor(rem);
        const age2 = rem === 0 || rem === from ? 1 : (frac === 0 ? 0 : 1 - frac);
        const bump = age2 < 0.25 && t >= T0 && !over ? 1 - age2 / 0.25 : 0;
        const pulse = urgent && !over ? clamp(1 - age2 * 1.4) : 0;
        mm.d.textContent = String(Math.floor(disp / 60)).padStart(2, '0');
        ss.d.textContent = String(disp % 60).padStart(2, '0');
        [mm, ss].forEach(o => {
          o.d.style.color = urgent ? 'var(--accent)' : 'var(--ink)';
          o.b.style.borderColor = urgent ? 'var(--accent)' : 'var(--line)';
          o.b.style.background = `color-mix(in srgb, var(--accent) ${Math.round((urgent ? 8 + pulse * 14 : 0))}%, var(--card))`;
        });
        ss.b.style.transform = `scale(${1 + 0.05 * bump})`;
        const u = t - (T0 + from);
        clock.style.transform = `translateX(${over && u < 0.9 ? Math.sin(u * 46) * 18 * Math.exp(-u * 4.5) : 0}px)`;
        fill.style.transform = `scaleX(${rem / from})`;
        fill.style.background = urgent ? 'var(--accent)' : 'var(--muted)';
        stat.textContent = over ? String(P.over) : urgent ? String(P.urgent) : String(P.status);
        stat.style.color = urgent ? 'var(--accent)' : 'var(--ink)';
        void age;
      };
    },
  });

  /* ---------- l10: donut ring fills to a value, a second ring is compared ---------- */
  MG.add({
    id: 'l10-ring-compare', cat: 'Data', title: 'Ring vs ring', dur: 5.2,
    desc: 'A muted donut ring fills to its value with a counting percentage and label, then a second accent ring fills to a higher value, and a delta pill between them states the difference.',
    props: { title: 'Reply rate', sub: 'Before and after the new first line', a: { label: 'Before', value: 38 }, b: { label: 'After', value: 74 }, unit: 'pts' },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const V = h.vertical(), W = V ? 800 : 1500, H = V ? 1180 : 620;
      const vals = [P.a || {}, P.b || {}].map(s => ({ label: String(s.label ?? ''), value: clamp(N(s.value, 0), 0, 100) }));
      const diff = Math.round(vals[1].value - vals[0].value);
      const box = fit(root, h, W, H);
      const row = abs(h, box, { left: 0, top: 0, width: W + 'px', height: H + 'px', display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: V ? '30px' : '70px' });
      const rings = [];
      vals.forEach((v, i) => {
        if (i === 1) {
          const pill = h.el(row, 'div', '', '', { flex: 'none', padding: '14px 34px', borderRadius: '999px', background: 'var(--accent-soft)', border: '3px solid var(--accent)', color: 'var(--accent)', font: '700 52px var(--font-head)', whiteSpace: 'nowrap' });
          pill.textContent = `${V ? '↓' : '→'} ${diff >= 0 ? '+' : ''}${diff} ${P.unit}`;
          rings.pill = pill;
        }
        const cell = h.el(row, 'div', '', '', { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', flex: 'none' });
        const rb = h.el(cell, 'div', '', '', { position: 'relative', width: '400px', height: '400px' });
        const svg = h.svg(rb, 'svg', { viewBox: '0 0 400 400', width: 400, height: 400 });
        h.svg(svg, 'circle', { cx: 200, cy: 200, r: 164, fill: 'none', stroke: 'var(--line)', 'stroke-width': 44 });
        const arc = h.svg(svg, 'circle', { cx: 200, cy: 200, r: 164, fill: 'none', stroke: i === 1 ? 'var(--accent)' : 'var(--muted)', 'stroke-width': 44, 'stroke-linecap': 'round', transform: 'rotate(-90 200 200)' });
        h.prepDraw(arc);
        const num = abs(h, rb, { inset: 0, display: 'grid', placeItems: 'center', font: '600 112px var(--font-head)', letterSpacing: '-0.03em', color: i === 1 ? 'var(--accent)' : 'var(--ink)' }, '0%');
        const lab = h.el(cell, 'div', '', h.esc(v.label), { font: '600 44px var(--font-head)', color: i === 1 ? 'var(--ink)' : 'var(--muted)' });
        rings.push({ arc, num, lab, cell, v, s: i === 0 ? 0.5 : 2.2 });
      });
      return t => {
        head(t); box.apply();
        rings.forEach(o => {
          const k = h.p(t, o.s, 1.5, 'out');
          h.draw(o.arc, k * o.v.value / 100);
          o.num.textContent = Math.round(o.v.value * k) + '%';
          const a = h.p(t, o.s - 0.2, 0.4); o.cell.style.opacity = a; o.cell.style.transform = `translateY(${(1 - a) * 24}px)`;
        });
        const pk = h.p(t, 3.9, 0.45, 'back');
        rings.pill.style.opacity = clamp(pk * 2); rings.pill.style.transform = `scale(${0.6 + 0.4 * pk})`;
      };
    },
  });
})();
