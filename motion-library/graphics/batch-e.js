/* batch E: emphasis, explain, structure and transition templates */
(function () {
  const arr = (v, d) => (Array.isArray(v) && v.length ? v : d);
  const str = (v, d = '') => (v == null ? d : String(v));
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  /* ---------- EMPHASIS ---------- */
  MG.add({
    id: 'e09-chapter-title', cat: 'Emphasis', title: 'Chapter title card', dur: 4.5,
    desc: 'A huge outlined chapter number slides in, an accent rule draws under it and the chapter title and description rise.',
    props: { num: '02', title: 'Fix the foundation', desc: 'Why most consultants stall before their first video goes live.' },
    build(root, h, P) {
      const wrap = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: '28px' });
      const num = h.el(wrap, 'div', '', h.esc(str(P.num, '01')), {
        font: '700 min(44cqw, 38cqh)/0.82 var(--font-head)', letterSpacing: '-0.04em', color: 'transparent',
        WebkitTextStroke: '5px var(--ink)',
      });
      const rule = h.el(wrap, 'div', '', '', { height: '8px', width: '0%', background: 'var(--accent)', borderRadius: '4px' });
      const title = h.el(wrap, 'div', '', h.esc(P.title), { font: '600 calc(86px * var(--head-scale))/1.05 var(--font-head)' });
      const desc = P.desc ? h.el(wrap, 'div', 'mg-muted', h.esc(P.desc), { fontSize: '34px', maxWidth: '90%' }) : null;
      return t => {
        const k = h.p(t, 0.1, 0.8, 'out');
        num.style.opacity = cl(k * 2);
        num.style.transform = `translateX(${(1 - k) * -18}%)`;
        rule.style.width = h.p(t, 0.8, 0.7, 'inOut') * 100 + '%';
        h.rise(title, h.p(t, 1.3, 0.55), 40);
        if (desc) h.rise(desc, h.p(t, 1.6, 0.55), 30);
      };
    },
  });

  MG.add({
    id: 'e10-top-three', cat: 'Emphasis', title: 'Top 3 countdown', dur: 5,
    desc: 'A ranked list is revealed from the bottom up, each row with a big numeral. Number one lands last in the accent with a punch.',
    props: { title: 'Top 3 mistakes', sub: 'Why your videos get ignored', items: ['Starting with your name', 'No clear audience', 'Hiding the offer'] },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const V = h.vertical();
      const items = arr(P.items, ['One', 'Two', 'Three']).slice(0, 5).map(String);
      const n = items.length;
      const list = h.el(root, 'div', 'mg-fill mg-col', '', { gap: '20px', justifyContent: 'center' });
      const rows = items.map((txt, i) => {
        const first = i === 0;
        const row = h.el(list, 'div', 'mg-tile', '', {
          flex: 1, maxHeight: '190px', display: 'flex', alignItems: 'center', gap: V ? '24px' : '40px', padding: '0 36px',
          background: first ? 'var(--accent)' : '', color: first ? 'var(--on-accent)' : '', borderColor: first ? 'var(--accent)' : '',
        });
        h.el(row, 'div', '', String(i + 1), { font: `700 ${V ? 84 : 110}px/1 var(--font-head)`, minWidth: '1.1em', color: first ? 'var(--on-accent)' : 'var(--accent)' });
        h.el(row, 'div', '', h.esc(txt), { fontSize: V ? '34px' : '42px', fontWeight: 600, lineHeight: 1.15 });
        const at = 0.6 + (n - 1 - i) * 0.55 + (first ? 0.35 : 0);
        return { row, at, first };
      });
      return t => {
        head(t);
        for (const r of rows) {
          const k = h.p(t, r.at, 0.5, 'back');
          r.row.style.opacity = cl(k * 2);
          const punch = r.first ? 1 + 0.07 * Math.sin(Math.PI * h.p(t, r.at + 0.1, 0.5)) : 1;
          r.row.style.transform = `translateX(${(1 - k) * 60}px) scale(${punch})`;
        }
      };
    },
  });

  MG.add({
    id: 'e11-stacked-words', cat: 'Emphasis', title: 'Stacked words', dur: 4,
    desc: 'Three or four short words stacked huge, one per line, each slamming in. The last word lands in the accent.',
    props: { words: ['Film.', 'Post.', 'Repeat.'] },
    build(root, h, P) {
      const words = arr(P.words, ['One.', 'Two.']).slice(0, 5).map(String);
      const n = words.length, maxLen = Math.max(...words.map(w => w.length), 3);
      const fs = `min(${(86 / (maxLen * 0.6)).toFixed(1)}cqw, ${(74 / n).toFixed(1)}cqh)`;
      const wrap = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', alignItems: 'flex-start', gap: '0' });
      const els = words.map((w, i) => h.el(wrap, 'div', '', h.esc(w), {
        font: `700 ${fs}/0.98 var(--font-head)`, letterSpacing: '-0.03em', color: i === n - 1 ? 'var(--accent)' : 'var(--ink)', transformOrigin: '0 50%',
      }));
      return t => {
        els.forEach((e, i) => {
          const k = h.p(t, 0.3 + i * 0.5, 0.35, 'out');
          e.style.opacity = cl(k * 1.6);
          e.style.transform = `scale(${1.3 - 0.3 * k})`;
        });
      };
    },
  });

  MG.add({
    id: 'e12-question-hook', cat: 'Emphasis', title: 'Question hook', dur: 5,
    desc: 'A big question reveals word by word over a giant faint question mark that rotates slowly in the background.',
    props: { question: 'Why do 80% of consultants quit video?', hot: '80%' },
    build(root, h, P) {
      const wrap = h.el(root, 'div', 'mg-fill', '', { overflow: 'hidden' });
      const q = h.el(wrap, 'div', '', '?', {
        position: 'absolute', right: '-4%', top: '50%', font: '700 min(95cqw, 90cqh)/1 var(--font-head)', color: 'var(--accent)', opacity: 0.1, pointerEvents: 'none',
      });
      const text = h.el(wrap, 'div', '', '', {
        position: 'absolute', inset: 0, display: 'flex', flexWrap: 'wrap', alignContent: 'center', columnGap: '0.28em', rowGap: '0.08em',
        font: '700 min(10.5cqw, 11cqh)/1.05 var(--font-head)', letterSpacing: '-0.02em',
      });
      const hot = str(P.hot);
      const ws = str(P.question, 'Why?').split(/\s+/).filter(Boolean).map(w => {
        const isHot = hot && w.replace(/[^\w%]/g, '') === hot.replace(/[^\w%]/g, '');
        return h.el(text, 'span', '', h.esc(w), { color: isHot ? 'var(--accent)' : 'var(--ink)', display: 'inline-block' });
      });
      return t => {
        q.style.opacity = 0.1 * h.p(t, 0, 0.8);
        q.style.transform = `translateY(-50%) rotate(${-8 + t * 3}deg) scale(${0.95 + t * 0.012})`;
        const step = Math.min(0.32, 2.4 / ws.length);
        ws.forEach((w, i) => h.rise(w, h.p(t, 0.4 + i * step, 0.35), 24));
      };
    },
  });

  MG.add({
    id: 'e13-stamp', cat: 'Emphasis', title: 'Stamp slam', dur: 4.5,
    desc: 'A document card fills with lines, then a rotated stamp slams down with an overshoot and a short shake, inked in the accent.',
    props: { doc: 'Service agreement', lines: ['Minimum term: 12 months', 'Cancellation fee: 2 months', 'Auto-renewal: yes', 'Setup fee: 450'], stamp: 'NO CONTRACT' },
    build(root, h, P) {
      const V = h.vertical();
      const wrap = h.el(root, 'div', 'mg-fill mg-center');
      const card = h.el(wrap, 'div', 'mg-tile', '', { width: '100%', maxWidth: '980px', display: 'flex', flexDirection: 'column', gap: '18px', padding: V ? '34px' : '44px 52px', background: 'var(--card)' });
      h.el(card, 'div', 'mg-mono', h.esc(str(P.doc, 'Document').toUpperCase()), { fontSize: '26px', letterSpacing: '.12em', color: 'var(--muted)', borderBottom: '3px solid var(--ink)', paddingBottom: '14px' });
      const lines = arr(P.lines, ['Terms apply']).slice(0, 6).map(l => h.el(card, 'div', '', h.esc(l), { fontSize: V ? '32px' : '38px', padding: '10px 0', borderBottom: '2px solid var(--line)' }));
      const stamp = h.el(wrap, 'div', '', h.esc(P.stamp), {
        position: 'absolute', left: '50%', top: '58%', whiteSpace: 'nowrap', padding: '10px 34px', border: '10px solid var(--accent)', borderRadius: '16px', color: 'var(--accent)',
        outline: '3px solid var(--accent)', outlineOffset: '6px',
        font: '800 min(9cqw, 11cqh)/1.1 var(--font-head)', letterSpacing: '.06em', opacity: 0,
      });
      const land = 1.9;
      return t => {
        lines.forEach((l, i) => h.rise(l, h.p(t, 0.2 + i * 0.25, 0.4), 18));
        const k = h.p(t, land - 0.35, 0.35, 'back');
        const s = 2 - k;
        const d = Math.max(0, t - land);
        const amp = t >= land ? Math.exp(-d * 9) * 12 : 0;
        const sx = Math.sin(d * 75) * amp, sy = Math.cos(d * 91) * amp * 0.7;
        stamp.style.opacity = cl(k * 4);
        stamp.style.transform = `translate(-50%,-50%) translate(${sx}px,${sy}px) rotate(-12deg) scale(${s})`;
        card.style.transform = `translate(${sx * 0.25}px,${sy * 0.25}px)`;
      };
    },
  });

  /* ---------- EXPLAIN ---------- */
  MG.add({
    id: 'x05-venn', cat: 'Explain', title: 'Three-circle Venn', dur: 5,
    desc: 'Three circles slide together into a Venn diagram, each labelled, and the overlap pops in the accent.',
    props: { title: 'What makes clients find you', sub: 'Three things, one overlap', labels: ['Expertise', 'Consistency', 'Clarity'], center: 'Clients find you' },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const box = h.el(root, 'div', 'mg-fill');
      const svg = h.svg(box, 'svg', { viewBox: '0 0 800 640', style: 'position:absolute;inset:0;width:100%;height:100%' });
      const labs = arr(P.labels, ['A', 'B', 'C']).concat(['', '', '']).slice(0, 3).map(String);
      const C = [400, 370];
      const pos = [[400, 230], [270, 440], [530, 440]];
      const lp = [[400, 160], [195, 505], [605, 505]];
      const circles = pos.map(() => h.svg(svg, 'circle', { r: 190, fill: 'var(--card-2)', stroke: 'var(--ink)', 'stroke-width': 4, 'fill-opacity': 0.85 }));
      const texts = lp.map((p, i) => {
        const tx = h.svg(svg, 'text', { x: p[0], y: p[1], 'text-anchor': 'middle', 'font-size': 32, 'font-weight': 700, fill: 'var(--ink)', style: 'font-family:var(--font-head)' });
        tx.textContent = labs[i];
        return tx;
      });
      const cg = h.svg(svg, 'g', {});
      const rect = h.svg(cg, 'rect', { x: C[0] - 125, y: C[1] - 36, width: 250, height: 72, rx: 36, fill: 'var(--accent)' });
      const ct = h.svg(cg, 'text', { x: C[0], y: C[1] + 9, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: 'var(--on-accent)', style: 'font-family:var(--font-head)' });
      ct.textContent = str(P.center);
      cg.style.transformOrigin = `${C[0]}px ${C[1]}px`;
      cg.style.transformBox = 'view-box';
      return t => {
        head(t);
        const k = h.p(t, 0.6, 1.4, 'inOut');
        const s = 2.1 - 1.1 * k;
        circles.forEach((c, i) => {
          const o = pos[i];
          c.setAttribute('cx', C[0] + (o[0] - C[0]) * s);
          c.setAttribute('cy', C[1] + (o[1] - C[1]) * s);
          c.setAttribute('opacity', cl(h.p(t, 0.5 + i * 0.1, 0.4) * 1.5));
        });
        texts.forEach((tx, i) => {
          const o = lp[i], a = h.p(t, 1.7 + i * 0.2, 0.4);
          tx.setAttribute('x', C[0] + (o[0] - C[0]) * (s));
          tx.setAttribute('y', C[1] + (o[1] - C[1]) * (s));
          tx.setAttribute('opacity', a);
        });
        const pk = h.p(t, 2.9, 0.6, 'back');
        cg.setAttribute('opacity', cl(pk * 2));
        cg.style.transform = `scale(${0.4 + 0.6 * pk})`;
      };
    },
  });

  MG.add({
    id: 'x06-equation', cat: 'Explain', title: 'Equation tiles', dur: 5,
    desc: 'Terms pop in one by one as tiles with operators between them; the result tile lands in the accent with a small burst. Wraps to a column when narrow.',
    props: { title: 'The simple maths', sub: 'What a booked calendar is made of', terms: ['Trust', 'Visibility'], ops: ['+'], result: 'Clients' },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const V = h.vertical();
      const wrap = h.el(root, 'div', 'mg-fill', '', {
        display: 'flex', flexDirection: V ? 'column' : 'row', flexWrap: V ? 'nowrap' : 'wrap', alignItems: 'center', justifyContent: 'center',
        gap: V ? '22px' : '24px 28px', fontSize: 'clamp(44px, 7cqw, 88px)',
      });
      const terms = arr(P.terms, ['A', 'B']).slice(0, 4).map(String);
      const ops = arr(P.ops, ['+']);
      const seq = [];
      terms.forEach((tm, i) => {
        if (i) seq.push({ el: h.el(wrap, 'div', '', h.esc(ops[(i - 1) % ops.length]), { font: '600 1em/1 var(--font-head)', color: 'var(--muted)' }), op: true });
        seq.push({ el: h.el(wrap, 'div', 'mg-tile', h.esc(tm), { font: '600 1em/1 var(--font-head)', padding: '0.3em 0.5em', textAlign: 'center' }) });
      });
      seq.push({ el: h.el(wrap, 'div', '', '=', { font: '600 1em/1 var(--font-head)', color: 'var(--muted)' }), op: true });
      const resBox = h.el(wrap, 'div', '', '', { position: 'relative' });
      const res = h.el(resBox, 'div', 'mg-tile', h.esc(P.result), {
        font: '700 1em/1 var(--font-head)', padding: '0.3em 0.5em', textAlign: 'center', background: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)',
      });
      const bars = [];
      for (let i = 0; i < 12; i++) bars.push(h.el(resBox, 'div', '', '', { position: 'absolute', left: '50%', top: '50%', width: '7px', height: '28px', marginLeft: '-3px', marginTop: '-14px', borderRadius: '4px', background: 'var(--accent)', opacity: 0 }));
      const start = i => 0.6 + i * 0.4;
      const resAt = start(seq.length);
      return t => {
        head(t);
        seq.forEach((s, i) => {
          const k = h.p(t, start(i), 0.4, s.op ? 'out' : 'back');
          s.el.style.opacity = cl(k * 2);
          s.el.style.transform = `scale(${0.5 + 0.5 * k})`;
        });
        const rk = h.p(t, resAt, 0.5, 'back');
        res.style.opacity = cl(rk * 2);
        res.style.transform = `scale(${0.5 + 0.5 * rk})`;
        const bk = h.p(t, resAt + 0.2, 0.6);
        bars.forEach((b, i) => {
          const a = (i / bars.length) * 360;
          const r = 110 + 110 * bk;
          b.style.opacity = bk > 0 ? Math.sin(Math.PI * bk) : 0;
          b.style.transform = `rotate(${a}deg) translateY(${-r}px)`;
        });
      };
    },
  });

  MG.add({
    id: 'x07-iceberg', cat: 'Explain', title: 'Iceberg', dur: 5,
    desc: 'A waterline draws, a small tip is labelled above it and the large hidden part below fades in with its labels.',
    props: { title: 'What the audience sees', sub: 'Versus the work behind it', tip: 'The 45-second video', hidden: ['Script', 'Research', 'Editing', 'Approval'] },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const box = h.el(root, 'div', 'mg-fill');
      const svg = h.svg(box, 'svg', { viewBox: '0 0 800 700', style: 'position:absolute;inset:0;width:100%;height:100%' });
      const water = h.svg(svg, 'rect', { x: 0, y: 250, width: 800, height: 450, fill: 'var(--accent-soft)', opacity: 0 });
      const big = h.svg(svg, 'polygon', { points: '250,250 420,250 600,330 640,450 560,580 400,660 230,600 130,460 170,330', fill: 'var(--accent-mid)', stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-linejoin': 'round', opacity: 0 });
      const tipP = h.svg(svg, 'polygon', { points: '250,250 300,165 335,120 385,175 420,250', fill: 'var(--card)', stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-linejoin': 'round', opacity: 0 });
      const line = h.svg(svg, 'path', { d: 'M0,250 L800,250', stroke: 'var(--ink)', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' });
      h.prepDraw(line);
      const tipT = h.svg(svg, 'text', { x: 445, y: 185, 'font-size': 28, 'font-weight': 700, fill: 'var(--ink)', style: 'font-family:var(--font-head)', opacity: 0 });
      tipT.textContent = str(P.tip);
      const hid = arr(P.hidden, ['Work']).slice(0, 6).map(String);
      const hn = hid.length;
      const hl = hid.map((s, i) => {
        const y = hn === 1 ? 460 : 345 + i * (275 / (hn - 1));
        const tx = h.svg(svg, 'text', { x: 385, y, 'text-anchor': 'middle', 'font-size': 32, 'font-weight': 700, fill: 'var(--ink)', style: 'font-family:var(--font-head)', opacity: 0 });
        tx.textContent = s;
        return tx;
      });
      return t => {
        head(t);
        h.draw(line, h.p(t, 0.5, 0.8, 'inOut'));
        water.setAttribute('opacity', h.p(t, 1.0, 0.6));
        tipP.setAttribute('opacity', cl(h.p(t, 1.0, 0.5) * 2));
        tipP.style.transform = `translateY(${(1 - h.p(t, 1.0, 0.6)) * 30}px)`;
        tipT.setAttribute('opacity', h.p(t, 1.5, 0.5));
        big.setAttribute('opacity', h.p(t, 2.0, 0.8));
        hl.forEach((l, i) => l.setAttribute('opacity', h.p(t, 2.5 + i * 0.35, 0.45)));
      };
    },
  });

  /* ---------- STRUCTURE ---------- */
  MG.add({
    id: 's03-service-grid', cat: 'Structure', title: 'Service grid', dur: 5,
    desc: 'A grid of service tiles with simple geometric icons pops in staggered; one tile ends up highlighted in the accent.',
    props: {
      title: 'What we do for you', sub: 'Everything between idea and posted',
      items: [['Strategy', 'Offer and angle'], ['Scripting', 'Hooks that hold'], ['Filming', 'One session a month'], ['Editing', 'Captions, cuts, sound'], ['Posting', 'Scheduled for you'], ['Reporting', 'Calls booked, not likes']],
      highlight: 3,
    },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const V = h.vertical();
      const items = arr(P.items, [['Service', '']]).slice(0, 8).map(s => (Array.isArray(s) ? s : [s, '']));
      const n = items.length;
      const cols = V ? 2 : (n <= 4 ? 2 : 3);
      const grid = h.el(root, 'div', 'mg-fill', '', { display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gridAutoRows: '1fr', gap: '22px' });
      const hi = P.highlight == null ? -1 : Number(P.highlight);
      const icon = (parent, kind, col) => {
        const s = h.svg(parent, 'svg', { viewBox: '0 0 64 64', style: 'width:64px;height:64px;flex:none' });
        const f = { fill: 'none', stroke: col, 'stroke-width': 5, 'stroke-linejoin': 'round' }, d = { fill: col };
        if (kind === 0) { h.svg(s, 'circle', { cx: 32, cy: 32, r: 24, ...f }); h.svg(s, 'circle', { cx: 32, cy: 32, r: 9, ...d }); }
        else if (kind === 1) { h.svg(s, 'path', { d: 'M32 8 L58 54 L6 54 Z', ...f }); }
        else if (kind === 2) { [[8, 8], [36, 8], [8, 36], [36, 36]].forEach(p => h.svg(s, 'rect', { x: p[0], y: p[1], width: 20, height: 20, rx: 4, ...d })); }
        else if (kind === 3) { [[10, 34, 10], [27, 18, 26], [44, 8, 36]].forEach(p => h.svg(s, 'rect', { x: p[0], y: p[1], width: 12, height: p[2] + (p[2] < 20 ? 14 : 0), rx: 3, ...d })); }
        else if (kind === 4) { h.svg(s, 'path', { d: 'M32 6 L58 32 L32 58 L6 32 Z', ...f }); }
        else { h.svg(s, 'circle', { cx: 32, cy: 32, r: 26, ...f }); h.svg(s, 'circle', { cx: 32, cy: 32, r: 14, ...f }); }
        return s;
      };
      const tiles = items.map(([a, b], i) => {
        const on = i === hi;
        const tl = h.el(grid, 'div', 'mg-tile', '', { display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '12px', padding: V ? '20px 22px' : '24px 30px', minWidth: 0 });
        const ic = icon(tl, i % 6, 'var(--accent)');
        h.el(tl, 'div', '', h.esc(a), { fontSize: V ? '34px' : '38px', fontWeight: 700, lineHeight: 1.1 });
        if (b) h.el(tl, 'div', 'mg-muted', h.esc(b), { fontSize: V ? '24px' : '27px', lineHeight: 1.2 });
        return { tl, ic, i, on, sub: tl.lastChild };
      });
      return t => {
        head(t);
        tiles.forEach(o => {
          const k = h.p(t, 0.5 + o.i * 0.22, 0.45, 'back');
          const g = o.on ? h.p(t, 0.5 + n * 0.22 + 0.5, 0.5) : 0;
          o.tl.style.opacity = cl(k * 2);
          o.tl.style.transform = `scale(${(0.6 + 0.4 * k) * (1 + 0.04 * Math.sin(Math.PI * g))})`;
          o.tl.style.background = g > 0.5 ? 'var(--accent)' : '';
          o.tl.style.borderColor = g > 0.5 ? 'var(--accent)' : '';
          o.tl.style.color = g > 0.5 ? 'var(--on-accent)' : '';
          o.ic.style.setProperty('--ic', g > 0.5 ? 'var(--on-accent)' : 'var(--accent)');
          o.ic.style.color = g > 0.5 ? 'var(--on-accent)' : 'var(--accent)';
          o.ic.querySelectorAll('[stroke]').forEach(e => e.setAttribute('stroke', g > 0.5 ? 'var(--on-accent)' : 'var(--accent)'));
          o.ic.querySelectorAll('[fill]:not([fill="none"])').forEach(e => e.setAttribute('fill', g > 0.5 ? 'var(--on-accent)' : 'var(--accent)'));
          if (o.sub && o.sub.classList.contains('mg-muted')) o.sub.style.color = g > 0.5 ? 'var(--on-accent)' : '';
        });
      };
    },
  });

  MG.add({
    id: 's04-layer-stack', cat: 'Structure', title: 'Layer stack', dur: 5,
    desc: 'Isometric-style layers drop onto each other from the top, bottom first, each labelled on the side. The top layer is the accent.',
    props: { title: 'How a reel is built', sub: 'Each layer sits on the one below', layers: ['Idea', 'Script', 'Film', 'Edit'] },
    build(root, h, P) {
      const head = h.head(root, h.esc(P.title), h.esc(P.sub));
      const box = h.el(root, 'div', 'mg-fill');
      const svg = h.svg(box, 'svg', { viewBox: '0 0 800 640', style: 'position:absolute;inset:0;width:100%;height:100%' });
      const names = arr(P.layers, ['Layer']).slice(0, 6).map(String);
      const n = names.length;
      const sp = n > 1 ? Math.min(100, 340 / (n - 1)) : 0;
      const cx = 330, baseY = 440;
      const layers = names.map((nm, i) => {
        const y = baseY - i * sp, top = i === n - 1;
        const g = h.svg(svg, 'g', {});
        h.svg(g, 'polygon', { points: `${cx - 220},${y} ${cx},${y + 70} ${cx},${y + 106} ${cx - 220},${y + 36}`, fill: 'var(--line)', stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linejoin': 'round' });
        h.svg(g, 'polygon', { points: `${cx},${y + 70} ${cx + 220},${y} ${cx + 220},${y + 36} ${cx},${y + 106}`, fill: 'var(--muted)', 'fill-opacity': 0.45, stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linejoin': 'round' });
        h.svg(g, 'polygon', { points: `${cx},${y - 70} ${cx + 220},${y} ${cx},${y + 70} ${cx - 220},${y}`, fill: top ? 'var(--accent)' : 'var(--card-2)', stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linejoin': 'round' });
        h.svg(g, 'path', { d: `M${cx + 230},${y + 8} L${cx + 262},${y + 8}`, stroke: top ? 'var(--accent)' : 'var(--muted)', 'stroke-width': 3 });
        const tx = h.svg(g, 'text', { x: cx + 274, y: y + 19, 'font-size': 32, 'font-weight': 700, fill: top ? 'var(--accent)' : 'var(--ink)', style: 'font-family:var(--font-head)' });
        tx.textContent = nm;
        return { g, i };
      });
      return t => {
        head(t);
        layers.forEach(l => {
          const at = 0.6 + l.i * 0.7;
          const k = h.p(t, at, 0.55, 'in');
          const bounce = t > at + 0.55 ? Math.exp(-(t - at - 0.55) * 8) * Math.sin((t - at - 0.55) * 30) * 6 : 0;
          const dy = -(1 - k) * 520 + bounce;
          l.g.setAttribute('opacity', cl(h.p(t, at, 0.2) * 1.2));
          l.g.setAttribute('transform', `translate(0 ${dy})`);
        });
      };
    },
  });

  /* ---------- TRANSITION ---------- */
  MG.add({
    id: 't01-accent-wipe', cat: 'Transition', title: 'Accent band wipe', dur: 4.5,
    desc: 'Three diagonal bands sweep across the box, covering the old title and revealing a new one underneath.',
    props: { from: 'Part one: the problem', to: 'Part two: the fix', sub: 'Same footage, better structure' },
    build(root, h, P) {
      const stage = h.el(root, 'div', '', '', { position: 'absolute', inset: 0, overflow: 'hidden' });
      const mk = (txt, extra) => h.el(stage, 'div', '', '', Object.assign({ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '72px 80px', gap: '24px' }, extra));
      const A = mk(), B = mk();
      h.el(A, 'div', '', h.esc(P.from), { font: '700 min(10cqw, 11cqh)/1.02 var(--font-head)', letterSpacing: '-0.02em' });
      h.el(B, 'div', '', h.esc(P.to), { font: '700 min(10cqw, 11cqh)/1.02 var(--font-head)', letterSpacing: '-0.02em', color: 'var(--accent)' });
      const subEl = P.sub ? h.el(B, 'div', 'mg-muted', h.esc(P.sub), { fontSize: '36px' }) : null;
      const cols = ['var(--accent)', 'var(--ink)', 'var(--accent)'];
      const bands = cols.map((c, i) => h.el(stage, 'div', '', '', { position: 'absolute', top: '-10%', bottom: '-10%', width: '150%', background: c, transform: 'skewX(-18deg)' }));
      const start = 1.0, d = 0.8;
      const swap = start + d * 0.5 + 0.02;
      return t => {
        bands.forEach((b, i) => {
          const k = h.p(t, start + i * 0.17, d, 'inOut');
          b.style.left = h.lerp(-160, 115, k) + '%';
          b.style.visibility = k <= 0 || k >= 1 ? 'hidden' : 'visible';
        });
        const after = t >= swap;
        A.style.opacity = after ? 0 : h.p(t, 0, 0.4);
        A.style.transform = `translateY(${(1 - h.p(t, 0, 0.4)) * 24}px)`;
        const k2 = after ? h.p(t, swap, 0.6) : 0;
        B.style.opacity = after ? 1 : 0;
        B.style.transform = `translateX(${(1 - k2) * 40}px)`;
      };
    },
  });

  MG.add({
    id: 't02-iris-reveal', cat: 'Transition', title: 'Iris reveal', dur: 5,
    desc: 'A circular iris grows from the centre to reveal an accent panel with a title, then grows again to reveal a second state. A swipe-up variant tag rises at the end.',
    props: { base: 'Before', titleA: 'The fix starts here', titleB: 'Three steps, one hour a week', variant: 'Variant: swipe up' },
    build(root, h, P) {
      const stage = h.el(root, 'div', '', '', { position: 'absolute', inset: 0, overflow: 'hidden' });
      const layer = (bg, fg, txt, size) => {
        const l = h.el(stage, 'div', '', '', { position: 'absolute', inset: 0, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '72px 80px' });
        const tx = h.el(l, 'div', '', h.esc(txt), { font: `700 ${size}/1.05 var(--font-head)`, letterSpacing: '-0.02em' });
        return { l, tx };
      };
      const base = layer('var(--card-2)', 'var(--muted)', P.base, 'min(12cqw, 13cqh)');
      const a = layer('var(--accent)', 'var(--on-accent)', P.titleA, 'min(9.5cqw, 11cqh)');
      const b = layer('var(--ink)', 'var(--card)', P.titleB, 'min(8.5cqw, 10cqh)');
      const tag = h.el(stage, 'div', 'mg-pill', h.esc(P.variant), { position: 'absolute', left: '50%', bottom: '9%', marginLeft: '0', whiteSpace: 'nowrap', background: 'var(--accent)', color: 'var(--on-accent)', fontSize: '28px' });
      return t => {
        h.rise(base.tx, h.p(t, 0, 0.5), 24);
        const r1 = h.p(t, 0.9, 0.9, 'inOut') * 75;
        const r2 = h.p(t, 2.4, 0.9, 'inOut') * 75;
        a.l.style.clipPath = `circle(${r1}% at 50% 50%)`;
        b.l.style.clipPath = `circle(${r2}% at 50% 50%)`;
        a.l.style.visibility = r1 > 0 ? 'visible' : 'hidden';
        b.l.style.visibility = r2 > 0 ? 'visible' : 'hidden';
        h.rise(a.tx, h.p(t, 1.6, 0.5), 20);
        h.rise(b.tx, h.p(t, 3.2, 0.5), 20);
        const k = h.p(t, 3.8, 0.5, 'back');
        tag.style.opacity = cl(k * 2);
        tag.style.transform = `translate(-50%, ${(1 - k) * 80}px)`;
      };
    },
  });
})();
