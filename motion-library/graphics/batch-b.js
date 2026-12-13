/* Batch B: UI, Emphasis, Explain and Structure templates. */
(function () {
  const STAR = 'M12 2l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 18l-6.4 3.6 1.4-7.1-5.3-5 7.2-.9z';
  const bounce = k => {
    const n = 7.5625, d = 2.75;
    if (k < 1 / d) return n * k * k;
    if (k < 2 / d) { k -= 1.5 / d; return n * k * k + 0.75; }
    if (k < 2.5 / d) { k -= 2.25 / d; return n * k * k + 0.9375; }
    k -= 2.625 / d; return n * k * k + 0.984375;
  };
  const cursorSvg = (h, parent, size) => {
    const s = h.svg(parent, 'svg', { viewBox: '0 0 24 24', style: `position:absolute;width:${size}px;height:${size}px;overflow:visible;transform-origin:3px 2px;pointer-events:none;z-index:20;filter:drop-shadow(0 4px 6px var(--shadow))` });
    h.svg(s, 'path', { d: 'M3,2 L3,19 L7.6,14.8 L10.8,22 L14,20.6 L10.8,13.6 L17.5,13.3 Z', fill: 'var(--ink)', stroke: 'var(--card)', 'stroke-width': 1.6, 'stroke-linejoin': 'round' });
    return s;
  };

  /* ---------- UI ---------- */
  MG.add({
    id: 'u02-review-card', cat: 'UI', title: 'Review card', dur: 5,
    desc: 'A Google-style review card: five stars fill one by one, then the review text types in.',
    build(root, h) {
      const head = h.head(root, 'What clients say', 'Social proof that does the selling');
      const area = h.el(root, 'div', 'mg-fill mg-center');
      const card = h.el(area, 'div', 'mg-tile', '', { width: 'min(860px, 100%)', background: 'var(--card)', padding: '36px 40px', boxShadow: '0 18px 40px -18px var(--shadow)', display: 'flex', flexDirection: 'column', gap: '22px' });
      const top = h.el(card, 'div', 'mg-row', '', { alignItems: 'center', gap: '24px' });
      h.el(top, 'div', 'mg-center', 'DK', { width: '96px', height: '96px', flex: 'none', borderRadius: '50%', background: 'var(--accent-soft)', border: '3px solid var(--line)', font: '700 38px var(--font-head)' });
      const who = h.el(top, 'div', '', '<div style="font-weight:700;font-size:38px">Dana Kovacs</div><div class="mg-muted" style="font-size:26px">Local Guide · 2 weeks ago</div>', { flex: 1, minWidth: 0 });
      h.el(top, 'div', 'mg-mono mg-muted', 'REVIEW', { fontSize: '22px', letterSpacing: '.12em' });
      const starRow = h.el(card, 'div', 'mg-row', '', { gap: '8px' });
      const stars = [0, 1, 2, 3, 4].map(i => {
        const w = h.el(starRow, 'div', '', '', { position: 'relative', width: '68px', height: '68px' });
        const mk = (fill, pos) => { const s = h.svg(w, 'svg', { viewBox: '0 0 24 24', style: `width:100%;height:100%;${pos ? 'position:absolute;inset:0;' : ''}` }); h.svg(s, 'path', { d: STAR, fill, 'stroke-linejoin': 'round' }); return s; };
        mk('var(--line)', false);
        return { w, top: mk('var(--accent)', true), i };
      });
      const body = h.el(card, 'div', '', '', { fontSize: '34px', lineHeight: 1.35 });
      const typed = h.el(body, 'span');
      const rest = h.el(body, 'span', '', '', { visibility: 'hidden' });
      const text = 'Booked a free consultation after watching their video. Clear advice, zero jargon, and our books were sorted within a week.';
      return t => {
        head(t);
        h.rise(card, h.p(t, 0.3, 0.5), 30);
        for (const s of stars) {
          const k = h.p(t, 0.9 + s.i * 0.25, 0.3);
          s.top.style.clipPath = `inset(0 ${(1 - k) * 100}% 0 0)`;
          s.w.style.transform = `scale(${1 + 0.22 * Math.sin(Math.PI * k)})`;
        }
        const n = Math.round(text.length * h.p(t, 2.3, 1.9, 'lin'));
        typed.textContent = text.slice(0, n);
        rest.textContent = text.slice(n);
      };
    },
  });

  MG.add({
    id: 'u03-map-pin', cat: 'UI', title: 'Map pin', dur: 4.5,
    desc: 'A flat street map: a pin drops and bounces, a ripple expands and the business card slides up.',
    build(root, h) {
      const head = h.head(root, 'Found on the map', 'What nearby clients see');
      const box = h.el(root, 'div', 'mg-fill', '', { borderRadius: '22px', overflow: 'hidden', border: '2px solid var(--line)', background: 'var(--card)' });
      const svg = h.svg(box, 'svg', { viewBox: '0 0 800 600', preserveAspectRatio: 'xMidYMid slice', style: 'position:absolute;inset:0;width:100%;height:100%' });
      h.svg(svg, 'rect', { width: 800, height: 600, fill: 'var(--card)' });
      for (let gx = 0; gx < 5; gx++) for (let gy = 0; gy < 4; gy++) {
        h.svg(svg, 'rect', { x: 20 + gx * 155, y: 20 + gy * 150, width: 135, height: 130, rx: 12, fill: 'var(--card-2)', stroke: 'var(--line)', 'stroke-width': 2 });
      }
      h.svg(svg, 'path', { d: 'M-20,560 L820,60', stroke: 'var(--card)', 'stroke-width': 26, fill: 'none' });
      h.svg(svg, 'path', { d: 'M-20,560 L820,60', stroke: 'var(--line)', 'stroke-width': 3, 'stroke-dasharray': '14 12', fill: 'none' });
      const PX = 320, PY = 310;
      const rings = [0, 1].map(() => h.svg(svg, 'circle', { cx: PX, cy: PY, r: 10, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 5, opacity: 0 }));
      const shadow = h.svg(svg, 'ellipse', { cx: PX, cy: PY, rx: 22, ry: 7, fill: 'var(--ink)', opacity: 0 });
      const pin = h.svg(svg, 'g');
      h.svg(pin, 'path', { d: 'M0,0 C-10,-20 -34,-40 -34,-66 a34,34 0 1 1 68,0 C34,-40 10,-20 0,0Z', fill: 'var(--accent)' });
      h.svg(pin, 'circle', { cx: 0, cy: -66, r: 13, fill: 'var(--on-accent)' });
      const info = h.el(box, 'div', 'mg-tile', `<div style="font-weight:700;font-size:38px">Ionescu Tax Advisory</div>
        <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center;margin-top:8px;font-size:30px"><span><b class="mg-accent">★ 4.9</b> <span class="mg-muted">(128)</span></span><span class="mg-muted">Accountant</span></div>
        <div style="margin-top:10px;font-size:30px"><span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:var(--accent);margin-right:12px"></span>Open until 18:00</div>`,
        { position: 'absolute', left: '50%', bottom: '5%', width: 'min(640px, 90%)', background: 'var(--card)', boxShadow: '0 16px 36px -14px var(--shadow)' });
      return t => {
        head(t);
        const k = h.p(t, 0.5, 0.9, 'lin');
        const y = -420 * (1 - bounce(k));
        pin.setAttribute('transform', `translate(${PX},${PY + y})`);
        pin.setAttribute('opacity', h.clamp(k * 6));
        shadow.setAttribute('opacity', 0.18 * k);
        shadow.setAttribute('rx', 8 + 16 * k);
        rings.forEach((r, i) => {
          const q = h.p(t, 1.4 + i * 0.35, 1.2, 'out');
          r.setAttribute('r', 10 + 130 * q);
          r.setAttribute('opacity', q > 0 ? 0.8 * (1 - q) : 0);
        });
        const c = h.p(t, 1.9, 0.6, 'back');
        info.style.opacity = h.clamp(c * 2);
        info.style.transform = `translate(-50%, ${(1 - c) * 130}%)`;
      };
    },
  });

  MG.add({
    id: 'u04-chat-dm', cat: 'UI', title: 'Chat DM', dur: 5,
    desc: 'A DM thread: incoming message, typing dots, your reply and a "Call booked" status pill.',
    build(root, h) {
      const head = h.head(root, 'From reel to booked call', 'One DM is all it takes');
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: '26px' });
      const bub = (parent, html, mine) => h.el(parent, 'div', '', html, {
        padding: '22px 30px', fontSize: '34px', maxWidth: '78%', width: 'fit-content', lineHeight: 1.3,
        borderRadius: mine ? '30px 30px 8px 30px' : '30px 30px 30px 8px',
        background: mine ? 'var(--ink)' : 'var(--card-2)', color: mine ? 'var(--card)' : 'var(--ink)',
        border: mine ? '2px solid var(--ink)' : '2px solid var(--line)',
      });
      const m1 = bub(area, 'Hi! Saw your reel on cash flow. Do you take on new clients?', false);
      const slot = h.el(area, 'div', '', '', { display: 'grid', justifyItems: 'end' });
      const dots = bub(slot, '<span style="display:inline-flex;gap:12px;height:30px;align-items:center"></span>', true);
      dots.style.gridArea = '1 / 1';
      const dd = [0, 1, 2].map(() => h.el(dots.firstChild, 'span', '', '', { width: '16px', height: '16px', borderRadius: '50%', background: 'var(--card)', display: 'block' }));
      const m2 = bub(slot, 'Yes! Grab a free 15 min slot here and we will map it out.', true);
      m2.style.gridArea = '1 / 1';
      const sys = h.el(area, 'div', 'mg-pill', '✓ Call booked · Thu 10:30', { alignSelf: 'center', background: 'var(--accent)', color: 'var(--on-accent)', fontSize: '30px', padding: '12px 28px' });
      return t => {
        head(t);
        const a = h.p(t, 0.5, 0.45, 'back');
        m1.style.opacity = h.clamp(a * 2);
        m1.style.transform = `translateY(${(1 - a) * 30}px) scale(${0.85 + 0.15 * a})`;
        m1.style.transformOrigin = 'left bottom';
        const showDots = t >= 1.3 && t < 2.6;
        const dk = showDots ? h.p(t, 1.3, 0.25) : 0;
        dots.style.opacity = dk;
        dots.style.transform = `scale(${0.8 + 0.2 * dk})`;
        dots.style.transformOrigin = 'right bottom';
        dd.forEach((d, i) => { d.style.transform = `translateY(${-12 * Math.max(0, Math.sin(t * 9 - i * 0.9))}px)`; });
        const b = h.p(t, 2.6, 0.45, 'back');
        m2.style.opacity = h.clamp(b * 2);
        m2.style.transform = `translateY(${(1 - b) * 30}px) scale(${0.85 + 0.15 * b})`;
        m2.style.transformOrigin = 'right bottom';
        h.pop(sys, h.p(t, 3.5, 0.5, 'back'));
      };
    },
  });

  MG.add({
    id: 'u05-booking-slot', cat: 'UI', title: 'Booking slot', dur: 5,
    desc: 'A week grid of time slots: a cursor moves in, clicks one, the slot fills and a confirmation tile appears.',
    build(root, h) {
      const head = h.head(root, 'Pick a time that suits you', 'Free strategy call · 30 min');
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { gap: '22px' });
      const wrap = h.el(area, 'div', '', '', { flex: 1, minHeight: 0, position: 'relative' });
      const grid = h.el(wrap, 'div', '', '', { position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gridTemplateRows: '14% repeat(4, 1fr)', gap: '12px' });
      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach(d => h.el(grid, 'div', 'mg-center mg-muted mg-mono', d, { fontSize: '28px', fontWeight: 600 }));
      const times = ['09:00', '11:00', '14:00', '16:00'];
      const taken = new Set(['0,1', '1,2', '3,0', '4,3', '2,0']);
      let target = null;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
        const isT = r === 2 && c === 2;
        const s = h.el(grid, 'div', 'mg-center', '', { position: 'relative', borderRadius: '16px', border: '2px solid var(--line)', background: 'var(--card-2)', fontSize: '30px', fontWeight: 600, overflow: 'hidden', opacity: taken.has(`${c},${r}`) ? 0.4 : 1 });
        const fill = h.el(s, 'div', '', '', { position: 'absolute', inset: 0, background: 'var(--accent)', opacity: 0 });
        const lab = h.el(s, 'span', 'mg-mono', times[r], { position: 'relative' });
        if (isT) target = { s, fill, lab };
      }
      const cur = cursorSvg(h, wrap, 54);
      const conf = h.el(area, 'div', 'mg-tile', '<span style="font-weight:700">✓ Confirmed</span> <span class="mg-muted">Wed 14:00 · Free strategy call</span>', { fontSize: '32px', borderColor: 'var(--accent)', background: 'var(--accent-soft)', textAlign: 'center' });
      const tx = (2 + 0.5) / 5 * 100 + 1, ty = 14 + 86 / 4 * 2.5;
      return t => {
        head(t);
        const k = h.p(t, 0.6, 1.5, 'inOut');
        cur.style.left = h.lerp(105, tx, k) + '%';
        cur.style.top = h.lerp(108, ty, k) + '%';
        const dip = h.p(t, 2.15, 0.25, 'lin');
        const press = Math.sin(Math.PI * dip);
        cur.style.transform = `scale(${1 - 0.25 * press})`;
        const f = h.p(t, 2.3, 0.35);
        target.fill.style.opacity = f;
        target.lab.style.color = f > 0.5 ? 'var(--on-accent)' : 'var(--ink)';
        target.s.style.transform = `scale(${1 - 0.06 * press + 0.04 * Math.sin(Math.PI * h.p(t, 2.35, 0.4))})`;
        target.s.style.borderColor = f > 0.5 ? 'var(--accent)' : 'var(--line)';
        h.rise(conf, h.p(t, 2.7, 0.5, 'back'), 24);
        cur.style.opacity = 1 - h.p(t, 3.6, 0.5);
      };
    },
  });

  /* ---------- EMPHASIS ---------- */
  MG.add({
    id: 'e03-big-number', cat: 'Emphasis', title: 'Big number burst', dur: 4,
    desc: 'A huge number punches in with overshoot while radial burst lines shoot outward, caption underneath.',
    props: { value: '3×', caption: 'more enquiries', sub: 'after 8 weeks of posting 3 reels a week' },
    build(root, h, P) {
      const area = h.el(root, 'div', 'mg-fill mg-col mg-center', '', { justifyContent: 'center', gap: '30px' });
      const stage = h.el(area, 'div', 'mg-center', '', { position: 'relative', padding: '90px 120px' });
      const svg = h.svg(stage, 'svg', { viewBox: '-300 -300 600 600', style: 'position:absolute;left:50%;top:50%;height:150%;aspect-ratio:1;transform:translate(-50%,-50%);overflow:visible;pointer-events:none' });
      const N = 18;
      const lines = Array.from({ length: N }, (_, i) => {
        const a = (i / N) * Math.PI * 2 + 0.1;
        return { a, el: h.svg(svg, 'line', { stroke: i % 3 === 0 ? 'var(--accent)' : 'var(--muted)', 'stroke-width': i % 3 === 0 ? 7 : 4, 'stroke-linecap': 'round' }), off: (i % 2) * 18 };
      });
      const big = h.el(stage, 'div', 'mg-big', h.esc(P.value), { fontSize: String(P.value).length > 4 ? '180px' : '260px', color: 'var(--accent)', position: 'relative' });
      const cap = h.el(area, 'div', '', h.esc(P.caption), { textAlign: 'center', font: '600 64px var(--font-head)' });
      const sub = h.el(area, 'div', 'mg-muted mg-mono', h.esc(P.sub), { fontSize: '28px', textAlign: 'center' });
      return t => {
        const k = h.p(t, 0.4, 0.8, 'back');
        big.style.opacity = h.clamp(k * 3);
        big.style.transform = `scale(${0.2 + 0.8 * k})`;
        const b = h.p(t, 0.55, 1.0, 'out');
        for (const l of lines) {
          const head = 90 + 150 * b + l.off, tail = 90 + 150 * h.clamp(b * 2 - 1) + l.off;
          const c = Math.cos(l.a), s = Math.sin(l.a);
          l.el.setAttribute('x1', c * tail); l.el.setAttribute('y1', s * tail);
          l.el.setAttribute('x2', c * head); l.el.setAttribute('y2', s * head);
          l.el.setAttribute('opacity', b > 0 && b < 1 ? 1 : 0);
        }
        h.rise(cap, h.p(t, 1.3, 0.5), 30);
        h.rise(sub, h.p(t, 1.6, 0.5), 20);
      };
    },
  });

  MG.add({
    id: 'e04-highlight-phrase', cat: 'Emphasis', title: 'Highlight phrase', dur: 4.5,
    desc: 'A short paragraph where one phrase gets a hand-drawn squiggle underline and one word gets circled.',
    build(root, h) {
      const box = h.el(root, 'div', 'mg-fill mg-center', '', { alignItems: 'center' });
      const p = h.el(box, 'p', '', '', { margin: 0, font: '600 68px/1.4 var(--font-head)', letterSpacing: '-0.01em' });
      const mkSvg = (parent, style, vb, d, stroke, sw) => {
        const s = h.svg(parent, 'svg', { viewBox: vb, preserveAspectRatio: 'none', style: `position:absolute;overflow:visible;pointer-events:none;${style}` });
        const path = h.svg(s, 'path', { d, fill: 'none', stroke, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        h.prepDraw(path);
        return path;
      };
      p.appendChild(document.createTextNode('Most consultants post to get likes. The ones who grow post to get '));
      const s1 = h.el(p, 'span', '', 'booked calls', { position: 'relative', display: 'inline-block', whiteSpace: 'nowrap' });
      p.appendChild(document.createTextNode(', and they show up every single '));
      const s2 = h.el(p, 'span', '', 'week', { position: 'relative', display: 'inline-block', whiteSpace: 'nowrap' });
      p.appendChild(document.createTextNode('.'));
      const sq = mkSvg(s1, 'left:-1%;bottom:-0.26em;width:102%;height:0.34em', '0 0 240 20', 'M3,12 Q15,1 27,12 T51,12 T75,12 T99,12 T123,12 T147,12 T171,12 T195,12 T219,12 T237,10', 'var(--accent)', 4);
      const ci = mkSvg(s2, 'left:-22%;top:-26%;width:144%;height:152%', '0 0 200 100', 'M150,12 C100,0 30,8 14,40 C0,74 50,94 108,92 C172,90 198,60 184,30 C176,12 140,4 90,8', 'var(--ink)', 4);
      return t => {
        h.rise(p, h.p(t, 0.1, 0.6), 30);
        const a = h.p(t, 1.2, 0.9, 'inOut'), b = h.p(t, 2.4, 0.8, 'inOut');
        h.draw(sq, a); sq.style.opacity = a > 0 ? 1 : 0;
        h.draw(ci, b); ci.style.opacity = b > 0 ? 1 : 0;
      };
    },
  });

  MG.add({
    id: 'e05-karaoke-captions', cat: 'Emphasis', title: 'Karaoke captions', dur: 5,
    desc: 'TikTok-style captions: words advance across two lines, the active word sits on an accent pill.',
    build(root, h) {
      root.style.justifyContent = 'flex-end';
      h.el(root, 'div', 'mg-fill mg-center mg-muted mg-mono', 'speaker footage', { border: '2px dashed var(--line)', borderRadius: '22px', fontSize: '26px', letterSpacing: '.1em', textTransform: 'uppercase' });
      const cap = h.el(root, 'div', 'mg-tile', '', { textAlign: 'center', padding: '30px 28px', display: 'flex', flexDirection: 'column', gap: '10px', background: 'var(--card)' });
      const lines = ['Your next client is already watching', 'so give them one clear step'];
      const words = [];
      lines.forEach(l => {
        const row = h.el(cap, 'div', '', '', { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 4px' });
        l.split(' ').forEach(w => words.push(h.el(row, 'span', '', w, { display: 'inline-block', padding: '4px 16px', borderRadius: '14px', font: '700 56px/1.2 var(--font-head)' })));
      });
      const T0 = 0.6, STEP = 0.3;
      return t => {
        cap.style.opacity = h.p(t, 0.1, 0.4);
        words.forEach((w, i) => {
          const s = T0 + i * STEP;
          const active = t >= s && t < s + STEP;
          const spoken = t >= s;
          w.style.background = active ? 'var(--accent)' : 'transparent';
          w.style.color = active ? 'var(--on-accent)' : 'var(--ink)';
          w.style.opacity = spoken ? 1 : 0.4;
          w.style.transform = `scale(${active ? 1 + 0.08 * h.p(t, s, 0.12, 'back') : 1})`;
        });
      };
    },
  });

  MG.add({
    id: 'e06-cta-button', cat: 'Emphasis', title: 'CTA button click', dur: 5,
    desc: 'A call-to-action button pulses, a cursor travels to it and clicks, and it morphs into a confirmed state.',
    props: { question: 'Ready to stop chasing leads?', button: 'Book a free call', done: '✓ Booked', note: 'Free 20 min · no obligation', doneNote: 'Confirmed for Thu 10:30' },
    build(root, h, P) {
      const area = h.el(root, 'div', 'mg-fill mg-col mg-center', '', { justifyContent: 'center', gap: '36px' });
      const top = h.el(area, 'div', '', h.esc(P.question), { font: '600 62px/1.1 var(--font-head)', textAlign: 'center' });
      const wrap = h.el(area, 'div', '', '', { position: 'relative', display: 'inline-flex' });
      const btn = h.el(wrap, 'div', '', '', { position: 'relative', display: 'grid', borderRadius: '999px', overflow: 'hidden', background: 'var(--ink)', color: 'var(--card)', font: '700 52px var(--font-head)', padding: '34px 70px', placeItems: 'center' });
      const l1 = h.el(btn, 'div', '', h.esc(P.button), { gridArea: '1/1', position: 'relative', whiteSpace: 'nowrap' });
      const fill = h.el(btn, 'div', '', '', { gridArea: '1/1', background: 'var(--accent)', opacity: 0, alignSelf: 'stretch', justifySelf: 'stretch', margin: '-34px -70px' });
      const l2 = h.el(btn, 'div', '', h.esc(P.done), { gridArea: '1/1', position: 'relative', whiteSpace: 'nowrap', color: 'var(--on-accent)', opacity: 0 });
      const ring = h.el(wrap, 'div', '', '', { position: 'absolute', inset: 0, borderRadius: '999px', border: '4px solid var(--ink)', opacity: 0, pointerEvents: 'none' });
      const cur = cursorSvg(h, wrap, 60);
      const note = h.el(area, 'div', 'mg-muted', h.esc(P.note), { fontSize: '30px' });
      return t => {
        h.rise(top, h.p(t, 0.1, 0.5), 24);
        const pulse = t < 2.4 ? (t * 1.1) % 1 : 0;
        ring.style.opacity = t > 0.4 && t < 2.4 ? 0.5 * (1 - pulse) : 0;
        ring.style.transform = `scale(${1 + 0.18 * pulse}, ${1 + 0.45 * pulse})`;
        const k = h.p(t, 0.9, 1.3, 'inOut');
        cur.style.left = h.lerp(115, 66, k) + '%';
        cur.style.top = h.lerp(260, 60, k) + '%';
        cur.style.opacity = h.p(t, 0.8, 0.2) * (1 - h.p(t, 3.8, 0.5));
        const dip = Math.sin(Math.PI * h.p(t, 2.3, 0.25, 'lin'));
        cur.style.transform = `scale(${1 - 0.25 * dip})`;
        btn.style.transform = `scale(${1 - 0.06 * dip + 0.05 * Math.sin(Math.PI * h.p(t, 2.5, 0.5))})`;
        const m = h.p(t, 2.5, 0.35);
        fill.style.opacity = m;
        l1.style.opacity = 1 - m;
        l2.style.opacity = m;
        note.textContent = m > 0.5 ? P.doneNote : P.note;
      };
    },
  });

  /* ---------- EXPLAIN ---------- */
  MG.add({
    id: 'x01-callouts', cat: 'Explain', title: 'Callout lines', dur: 5,
    desc: 'A phone outline showing a reel with three labelled callout lines drawing out to annotations.',
    build(root, h) {
      const head = h.head(root, 'Anatomy of a reel that converts', 'Three things to get right');
      const box = h.el(root, 'div', 'mg-fill mg-center');
      const svg = h.svg(box, 'svg', { viewBox: '0 0 1000 760', style: 'width:100%;height:100%;overflow:visible' });
      const phone = h.svg(svg, 'g');
      h.svg(phone, 'rect', { x: 380, y: 100, width: 240, height: 560, rx: 40, fill: 'var(--card-2)', stroke: 'var(--ink)', 'stroke-width': 6 });
      h.svg(phone, 'rect', { x: 394, y: 114, width: 212, height: 532, rx: 28, fill: 'var(--card)' });
      h.svg(phone, 'rect', { x: 412, y: 170, width: 176, height: 26, rx: 8, fill: 'var(--ink)' });
      h.svg(phone, 'rect', { x: 412, y: 206, width: 118, height: 26, rx: 8, fill: 'var(--ink)' });
      h.svg(phone, 'circle', { cx: 500, cy: 340, r: 64, fill: 'var(--line)' });
      h.svg(phone, 'rect', { x: 440, y: 396, width: 120, height: 14, rx: 7, fill: 'var(--line)' });
      h.svg(phone, 'rect', { x: 424, y: 440, width: 152, height: 36, rx: 12, fill: 'var(--accent-soft)', stroke: 'var(--ink)', 'stroke-width': 3 });
      h.svg(phone, 'rect', { x: 436, y: 570, width: 128, height: 44, rx: 22, fill: 'var(--accent)' });
      h.svg(phone, 'rect', { x: 500 - 28, y: 124, width: 56, height: 8, rx: 4, fill: 'var(--line)' });
      const defs = [
        { y: 183, x0: 412, x1: 300, side: 'l', a: 'Hook in 2s', b: 'stop the scroll' },
        { y: 458, x0: 576, x1: 700, side: 'r', a: 'Captions', b: 'sound-off ready' },
        { y: 592, x0: 436, x1: 300, side: 'l', a: 'Clear CTA', b: 'one next step' },
      ];
      const items = defs.map(d => {
        const g = h.svg(svg, 'g');
        const line = h.svg(g, 'path', { d: `M${d.x0},${d.y} L${d.x1},${d.y}`, stroke: 'var(--ink)', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' });
        h.prepDraw(line);
        const dot = h.svg(g, 'circle', { cx: d.x0, cy: d.y, r: 11, fill: 'var(--accent)', stroke: 'var(--card)', 'stroke-width': 4 });
        const lx = d.side === 'l' ? d.x1 - 16 : d.x1 + 16, an = d.side === 'l' ? 'end' : 'start';
        const lab = h.svg(g, 'text', { x: lx, y: d.y + 4, 'text-anchor': an, fill: 'var(--ink)', style: 'font:700 46px var(--font-head)' });
        lab.textContent = d.a;
        const sub = h.svg(g, 'text', { x: lx, y: d.y + 42, 'text-anchor': an, fill: 'var(--muted)', style: 'font:500 26px var(--font-mono)' });
        sub.textContent = d.b;
        return { line, dot, lab, sub };
      });
      return t => {
        head(t);
        const pk = h.p(t, 0.3, 0.6, 'back');
        phone.setAttribute('opacity', h.clamp(pk * 2));
        phone.setAttribute('transform', `translate(0 ${(1 - pk) * 40})`);
        items.forEach((it, i) => {
          const at = 1.0 + i * 0.9;
          h.draw(it.line, h.p(t, at + 0.15, 0.5, 'inOut'));
          const d = h.p(t, at, 0.3, 'back');
          it.dot.setAttribute('r', 11 * d);
          const l = h.p(t, at + 0.5, 0.4);
          for (const e of [it.lab, it.sub]) { e.setAttribute('opacity', l); e.setAttribute('transform', `translate(${(1 - l) * (e === it.lab || true ? (defs[i].side === 'l' ? -20 : 20) : 0)} 0)`); }
        });
      };
    },
  });

  MG.add({
    id: 'x02-funnel', cat: 'Explain', title: 'Views to clients funnel', dur: 5,
    desc: 'Four funnel layers stack in with counting numbers and conversion rates between them; the last layer is accent.',
    build(root, h) {
      const head = h.head(root, 'From views to clients', 'One month of short-form video');
      const area = h.el(root, 'div', 'mg-fill mg-col', '', { justifyContent: 'center', gap: '10px' });
      const data = [[10000, 'views', 100], [600, 'profile visits', 80], [48, 'calls', 62], [9, 'clients', 46]];
      const rates = ['6%', '8%', '19%'];
      const layers = [], rateEls = [];
      data.forEach(([v, lab, w], i) => {
        const last = i === data.length - 1;
        const bar = h.el(area, 'div', 'mg-center', '', {
          alignSelf: 'center', width: w + '%', minHeight: '96px', flex: '0 1 120px', borderRadius: '18px', gap: '14px', whiteSpace: 'nowrap',
          background: last ? 'var(--accent)' : 'var(--card-2)', color: last ? 'var(--on-accent)' : 'var(--ink)', border: `2px solid ${last ? 'var(--accent)' : 'var(--line)'}`,
        });
        const num = h.el(bar, 'span', '', '0', { font: '700 52px var(--font-head)' });
        h.el(bar, 'span', '', lab, { fontSize: '34px', opacity: last ? 1 : 0.7 });
        layers.push({ bar, num, v });
        if (!last) rateEls.push(h.el(area, 'div', 'mg-mono mg-muted', `▼ ${rates[i]}`, { alignSelf: 'center', fontSize: '26px', fontWeight: 600 }));
      });
      const pill = h.el(area, 'div', 'mg-pill', '0.09% of views become clients', { alignSelf: 'center', marginTop: '14px', fontSize: '30px' });
      return t => {
        head(t);
        layers.forEach((l, i) => {
          const at = 0.5 + i * 0.7;
          const k = h.p(t, at, 0.5, 'back');
          l.bar.style.opacity = h.clamp(k * 2);
          l.bar.style.transform = `scaleX(${0.3 + 0.7 * k}) scaleY(${0.7 + 0.3 * k})`;
          l.num.textContent = h.num(l.v * h.p(t, at + 0.1, 0.8));
          if (rateEls[i]) h.rise(rateEls[i], h.p(t, at + 0.55, 0.35), 8);
        });
        h.pop(pill, h.p(t, 3.5, 0.5, 'back'));
      };
    },
  });

  /* ---------- STRUCTURE ---------- */
  MG.add({
    id: 's02-hub-spoke', cat: 'Structure', title: 'Hub and spokes', dur: 4.5,
    desc: 'A central "Your expertise" hub with six spokes drawing out to topic chips that pop in around it.',
    build(root, h) {
      const head = h.head(root, 'One expertise, six kinds of content', 'Never run out of ideas');
      const outer = h.el(root, 'div', 'mg-fill', '', { containerType: 'size' });
      const sq = h.el(outer, 'div', '', '', { position: 'absolute', left: '50%', top: '50%', width: '100cqmin', height: '100cqmin', aspectRatio: '1', maxHeight: '100%', transform: 'translate(-50%,-50%)' });
      const svg = h.svg(sq, 'svg', { viewBox: '0 0 100 100', style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible' });
      const hub = h.el(sq, 'div', 'mg-center', 'Your expertise', { position: 'absolute', left: '50%', top: '50%', width: '28%', aspectRatio: '1', borderRadius: '50%', background: 'var(--accent)', color: 'var(--on-accent)', font: '700 38px/1.1 var(--font-head)', textAlign: 'center', padding: '2%', boxSizing: 'border-box' });
      const topics = ['FAQ', 'Myths', 'Case study', 'Behind the scenes', 'Tips', 'Opinion'];
      const R = 37;
      const nodes = topics.map((name, i) => {
        const a = (-90 + i * 60) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
        const x = 50 + R * c, y = 50 + R * s;
        const line = h.svg(svg, 'line', { stroke: 'var(--muted)', 'stroke-width': 0.6, 'stroke-linecap': 'round' });
        const chip = h.el(sq, 'div', 'mg-pill', name, { position: 'absolute', left: x + '%', top: y + '%', width: 'max-content', maxWidth: '34%', textAlign: 'center', justifyContent: 'center', background: 'var(--card)', border: '2px solid var(--ink)', fontSize: '30px', boxSizing: 'border-box' });
        return { line, chip, c, s, x, y, i };
      });
      return t => {
        head(t);
        const hk = h.p(t, 0.4, 0.6, 'back');
        hub.style.opacity = h.clamp(hk * 2);
        hub.style.transform = `translate(-50%,-50%) scale(${0.5 + 0.5 * hk})`;
        for (const n of nodes) {
          const at = 1.1 + n.i * 0.3;
          const k = h.p(t, at, 0.5, 'out');
          const x1 = 50 + 15 * n.c, y1 = 50 + 15 * n.s;
          n.line.setAttribute('x1', x1); n.line.setAttribute('y1', y1);
          n.line.setAttribute('x2', h.lerp(x1, n.x - 5 * n.c, k)); n.line.setAttribute('y2', h.lerp(y1, n.y - 5 * n.s, k));
          n.line.setAttribute('opacity', k > 0 ? 1 : 0);
          const c = h.p(t, at + 0.3, 0.45, 'back');
          n.chip.style.opacity = h.clamp(c * 2);
          n.chip.style.transform = `translate(-50%,-50%) scale(${0.6 + 0.4 * c})`;
        }
      };
    },
  });
})();
