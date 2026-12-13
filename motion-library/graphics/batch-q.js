/* Batch Q: numbers and short facts for the top card (face below).
 * Big centred number or fact + a short label. Number 220-320px, label 44px+, nothing under 40px.
 * Same rules as the other batches: build() creates the DOM once and returns a pure update(t); text comes
 * from props (escaped with h.esc); colours come from theme variables only; everything is readable by 0.8 s
 * and holds still to the end. Long props shrink to fit the card width instead of overflowing. */
(function () {
  const N = (v, d) => { const x = parseFloat(v); return Number.isFinite(x) ? x : d; };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const HEAD = px => `800 ${px}px/1 var(--font-head)`;

  // centred column that fills the body
  function wrapBox(root, h, gap = 28) {
    return h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: gap + 'px' });
  }
  const noShrink = w => { new MutationObserver(()=>{}); return w; };
  const maxWidth = root => Math.max(300, (root.clientWidth || 960) - 160);
  // run now and again once fonts are loaded (measurements depend on the real font)
  function later(fn) { fn(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fn); }
  // shrink a size until `meas` fits maxW. set(s) applies the size.
  function fitSize(meas, set, base, min, maxW) {
    let s = base; set(s);
    for (let i = 0; i < 10; i++) {
      const w = meas.offsetWidth;
      if (w <= maxW || s <= min) break;
      s = Math.max(min, Math.floor(s * maxW / w)); set(s);
    }
    return s;
  }
  // wrapped text: shrink only if one word is wider than the box
  function fitWrap(el, base, min) {
    let s = base; el.style.fontSize = s + 'px';
    for (let i = 0; i < 10 && el.scrollWidth > el.clientWidth + 1 && s > min; i++) { s = Math.max(min, s - 8); el.style.fontSize = s + 'px'; }
  }
  const slam = (el, k) => { el.style.opacity = clamp(k * 3); el.style.transform = `scale(${1 + 0.45 * (1 - k)})`; };
  const label = (parent, text, px = 56, extra = {}) => h0.el(parent, 'div', '', h0.esc(text), Object.assign({ font: `700 ${px}px/1.1 var(--font-head)`, letterSpacing: '-0.01em', maxWidth: '100%', textWrap: 'balance' }, extra));
  let h0 = null; // set in each build (same object everywhere)

  // number that counts up; a hidden ghost of the final text holds its width so it never jitters
  function counter(h, parent, o) {
    const box = h.el(parent, 'div', '', '', { position: 'relative', whiteSpace: 'nowrap', font: HEAD(o.size), letterSpacing: '-0.02em', color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' });
    const fmt = v => `${h.esc(o.prefix)}${h.num(v, o.dec)}<span style="color:var(--accent)">${h.esc(o.suffix)}</span>`;
    const ghost = h.el(box, 'span', '', fmt(o.value), { visibility: 'hidden' });
    const cur = h.el(box, 'span', '', '', { position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center' });
    return { box, set(k) { cur.innerHTML = fmt(o.value * k); }, final() { ghost.innerHTML = fmt(o.value); } };
  }

  /* q01: number counts up, accent suffix, label rises */
  MG.add({
    id: 'q01-count-up', cat: 'Text', title: 'Count-up number', dur: 3.5,
    desc: 'A huge number counts up to its value with an accent unit, then the label rises under it.',
    props: { value: 47, prefix: '', suffix: '%', dec: 0, label: 'fewer injuries' },
    build(root, h, P) {
      h0 = h;
      const w = wrapBox(root, h, 30);
      const c = counter(h, w, { value: N(P.value, 0), prefix: P.prefix || '', suffix: P.suffix || '', dec: N(P.dec, 0), size: 300 });
      const lab = label(w, P.label, 64);
      later(() => { fitSize(c.box, s => { c.box.style.fontSize = s + 'px'; }, 300, 150, maxWidth(root)); fitWrap(lab, 64, 44); });
      return t => {
        const k = h.p(t, 0.1, 0.6, 'out');
        c.set(k);
        c.box.style.opacity = clamp(h.p(t, 0, 0.2, 'lin') * 1.5);
        c.box.style.transform = `scale(${0.92 + 0.08 * k})`;
        h.rise(lab, h.p(t, 0.45, 0.35), 24);
      };
    },
  });

  /* q02: "2x / week", unit in accent */
  MG.add({
    id: 'q02-times-per', cat: 'Text', title: 'Times per period', dur: 3.5,
    desc: 'A big "2x" slams in, then the unit ("/ week") wipes in below it in the accent colour.',
    props: { num: '2', mult: 'x', unit: 'week', label: 'is all it takes' },
    build(root, h, P) {
      h0 = h;
      const w = wrapBox(root, h, 12);
      const big = h.el(w, 'div', '', `${h.esc(P.num)}<span style="color:var(--accent)">${h.esc(P.mult)}</span>`, { font: HEAD(260), letterSpacing: '-0.03em', whiteSpace: 'nowrap', flex: 'none' });
      const unitWrap = h.el(w, 'div', '', '', { overflow: 'hidden', padding: '0 12px', flex: 'none' });
      const unit = h.el(unitWrap, 'div', '', `/ ${h.esc(P.unit)}`, { font: HEAD(120), letterSpacing: '-0.02em', color: 'var(--accent)', whiteSpace: 'nowrap' });
      const lab = P.label ? label(w, P.label, 56, { marginTop: '18px' }) : null;
      later(() => {
        const mw = maxWidth(root);
        fitSize(big, s => { big.style.fontSize = s + 'px'; }, 260, 160, mw);
        fitSize(unit, s => { unit.style.fontSize = s + 'px'; }, 120, 96, mw);
        if (lab) fitWrap(lab, 56, 44);
      });
      return t => {
        slam(big, h.p(t, 0.05, 0.45, 'back'));
        const k = h.p(t, 0.4, 0.4, 'out');
        unit.style.transform = `translateY(${(1 - k) * 110}%)`;
        if (lab) h.rise(lab, h.p(t, 0.65, 0.3), 20);
      };
    },
  });

  /* q03: huge digit, sentence below, key word coloured and underlined */
  MG.add({
    id: 'q03-one-big-digit', cat: 'Text', title: 'One big digit', dur: 4,
    desc: 'A giant digit in the accent colour, the rest of the fact word by word, key word coloured and underlined.',
    props: { big: '1', text: 'change per week', key: 'week' },
    build(root, h, P) {
      h0 = h;
      const w = wrapBox(root, h, 8);
      const big = h.el(w, 'div', '', h.esc(P.big), { font: HEAD(320), letterSpacing: '-0.03em', color: 'var(--accent)', whiteSpace: 'nowrap' });
      const line = h.el(w, 'div', '', '', { font: HEAD(112), letterSpacing: '-0.02em', width: '100%', textWrap: 'balance' });
      const key = String(P.key || '').toLowerCase();
      const words = String(P.text).split(/\s+/).filter(Boolean).map(wd => {
        const isKey = key && wd.toLowerCase().replace(/[.,!?]/g, '') === key;
        const s = h.el(line, 'span', '', h.esc(wd), { display: 'inline-block', position: 'relative', margin: '0 0.12em', color: isKey ? 'var(--accent)' : 'var(--ink)' });
        if (isKey) s._u = h.el(s, 'span', '', '', { position: 'absolute', left: 0, right: 0, bottom: '-0.04em', height: '0.1em', background: 'var(--accent)', borderRadius: '99px', transformOrigin: 'left', transform: 'scaleX(0)' });
        return s;
      });
      later(() => { fitSize(big, s => { big.style.fontSize = s + 'px'; }, 320, 160, maxWidth(root)); fitWrap(line, 112, 96); });
      return t => {
        slam(big, h.p(t, 0.05, 0.4, 'back'));
        words.forEach((s, i) => {
          const k = h.p(t, 0.4 + i * 0.12, 0.3, 'out');
          h.rise(s, k, 40);
          if (s._u) s._u.style.transform = `scaleX(${h.p(t, 0.4 + words.length * 0.12 + 0.05, 0.3, 'inOut')})`;
        });
      };
    },
  });

  /* q04: fraction 1/7 */
  MG.add({
    id: 'q04-fraction', cat: 'Text', title: 'Fraction', dur: 3.5,
    desc: 'A fraction like 1/7 on one line, numerator and denominator land in turn, the slash in accent.',
    props: { num: '1', den: '7', label: 'days a long run' },
    build(root, h, P) {
      h0 = h;
      const w = wrapBox(root, h, 30);
      const row = h.el(w, 'div', '', '', { display: 'flex', alignItems: 'center', justifyContent: 'center', font: HEAD(320), letterSpacing: '-0.02em', whiteSpace: 'nowrap' });
      const a = h.el(row, 'span', '', h.esc(P.num), { display: 'inline-block' });
      const sl = h.el(row, 'span', '', '/', { display: 'inline-block', color: 'var(--accent)', margin: '0 0.04em', transformOrigin: '50% 100%' });
      const b = h.el(row, 'span', '', h.esc(P.den), { display: 'inline-block' });
      const lab = label(w, P.label, 64);
      later(() => { fitSize(row, s => { row.style.fontSize = s + 'px'; }, 320, 160, maxWidth(root)); fitWrap(lab, 64, 44); });
      return t => {
        slam(a, h.p(t, 0.05, 0.4, 'back'));
        const k = h.p(t, 0.25, 0.3, 'out');
        sl.style.opacity = clamp(k * 2); sl.style.transform = `scaleY(${0.3 + 0.7 * k})`;
        slam(b, h.p(t, 0.4, 0.4, 'back'));
        h.rise(lab, h.p(t, 0.65, 0.3), 22);
      };
    },
  });

  /* q05: number + label row */
  MG.add({
    id: 'q05-number-label-row', cat: 'Text', title: 'Number and label row', dur: 3.5,
    desc: 'A big accent number on the left, its noun and a small line on the right, side by side.',
    props: { num: '6', label: 'marathons', sub: 'run by our clients' },
    build(root, h, P) {
      h0 = h;
      const w = wrapBox(root, h, 0);
      const row = h.el(w, 'div', '', '', { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '36px', whiteSpace: 'nowrap' });
      const num = h.el(row, 'div', '', h.esc(P.num), { font: HEAD(320), letterSpacing: '-0.03em', color: 'var(--accent)' });
      const col = h.el(row, 'div', '', '', { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '12px', textAlign: 'left' });
      const lab = h.el(col, 'div', '', h.esc(P.label), { font: HEAD(104), letterSpacing: '-0.02em' });
      const sub = P.sub ? h.el(col, 'div', '', h.esc(P.sub), { font: '700 48px/1.1 var(--font-head)', color: 'var(--ink)' }) : null;
      later(() => {
        row.style.flexDirection = 'row'; col.style.alignItems = 'flex-start'; col.style.textAlign = 'left'; row.style.gap = '36px';
        const mw = maxWidth(root);
        const s = fitSize(row, s => { num.style.fontSize = s + 'px'; lab.style.fontSize = Math.max(96, Math.round(s * 0.33)) + 'px'; }, 320, 160, mw);
        if (row.offsetWidth > mw) { row.style.flexDirection = 'column'; row.style.gap = '4px'; col.style.alignItems = 'center'; col.style.textAlign = 'center'; fitSize(lab, z => { lab.style.fontSize = z + 'px'; }, 104, 96, mw); }
        if (sub) sub.style.whiteSpace = 'normal';
      });
      return t => {
        slam(num, h.p(t, 0.05, 0.45, 'back'));
        h.rise(lab, h.p(t, 0.3, 0.35), 0, -50);
        if (sub) h.rise(sub, h.p(t, 0.5, 0.3), 0, -40);
      };
    },
  });

  /* q06: before -> after */
  MG.add({
    id: 'q06-before-after', cat: 'Text', title: 'Before to after number', dur: 4,
    desc: 'Old value in muted ink gets struck through, an arrow draws, the new value slams in in the accent colour.',
    props: { from: '12', to: '8', label: 'weeks to heal' },
    build(root, h, P) {
      h0 = h;
      const w = wrapBox(root, h, 36);
      const row = h.el(w, 'div', '', '', { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '28px', whiteSpace: 'nowrap' });
      const aBox = h.el(row, 'div', '', '', { position: 'relative', font: HEAD(240), letterSpacing: '-0.03em' });
      const a = h.el(aBox, 'span', '', h.esc(P.from), { display: 'inline-block', color: 'var(--ink)' });
      const strike = h.el(aBox, 'span', '', '', { position: 'absolute', left: '-4%', right: '-4%', top: '50%', height: '0.07em', marginTop: '-0.035em', background: 'var(--accent)', borderRadius: '99px', transformOrigin: 'left', transform: 'scaleX(0)' });
      const sv = h.svg(null, 'svg', { viewBox: '0 0 120 70' }); row.appendChild(sv);
      Object.assign(sv.style, { width: '132px', height: '77px', flex: 'none', overflow: 'visible' });
      const arrow = h.svg(sv, 'path', { d: 'M8 35 H108 M74 8 L108 35 L74 62', fill: 'none', stroke: 'var(--accent)', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      h.prepDraw(arrow);
      const b = h.el(row, 'div', '', h.esc(P.to), { font: HEAD(240), letterSpacing: '-0.03em', color: 'var(--accent)' });
      const lab = label(w, P.label, 64);
      later(() => { fitSize(row, s => { aBox.style.fontSize = s + 'px'; b.style.fontSize = s + 'px'; }, 240, 130, maxWidth(root)); fitWrap(lab, 64, 44); });
      return t => {
        h.rise(aBox, h.p(t, 0.05, 0.3), 30);
        h.draw(arrow, h.p(t, 0.3, 0.3, 'inOut'));
        sv.style.opacity = clamp(h.p(t, 0.3, 0.1, 'lin') * 3);
        slam(b, h.p(t, 0.5, 0.35, 'back'));
        strike.style.transform = `scaleX(${h.p(t, 0.65, 0.2, 'inOut')})`;
        aBox.style.opacity = h.p(t, 0.05, 0.3) * (1 - 0.55 * h.p(t, 0.65, 0.2, 'lin'));
        h.rise(lab, h.p(t, 0.75, 0.3), 20);
      };
    },
  });

  /* q07: percentage with a bar under the number */
  MG.add({
    id: 'q07-percent-bar', cat: 'Text', title: 'Percentage bar', dur: 4,
    desc: 'The percentage counts up while a thick bar under it fills to the same value, label below.',
    props: { value: 73, suffix: '%', label: 'of runners improve' },
    build(root, h, P) {
      h0 = h;
      const v = clamp(N(P.value, 50), 0, 100);
      const w = wrapBox(root, h, 28);
      const c = counter(h, w, { value: v, prefix: '', suffix: P.suffix || '%', dec: 0, size: 300 });
      const track = h.el(w, 'div', '', '', { width: '100%', maxWidth: '800px', height: '48px', borderRadius: '24px', background: 'var(--accent-soft)', overflow: 'hidden' });
      const fill = h.el(track, 'div', '', '', { height: '100%', width: v + '%', background: 'var(--accent)', borderRadius: '24px', transformOrigin: 'left', transform: 'scaleX(0)' });
      const lab = label(w, P.label, 60, { marginTop: '6px' });
      later(() => { fitSize(c.box, s => { c.box.style.fontSize = s + 'px'; }, 300, 150, maxWidth(root)); fitWrap(lab, 60, 44); });
      return t => {
        const k = h.p(t, 0.1, 0.7, 'out');
        c.set(k);
        c.box.style.opacity = clamp(h.p(t, 0, 0.2, 'lin') * 1.5);
        fill.style.transform = `scaleX(${k})`;
        h.rise(track, h.p(t, 0.05, 0.25), 16);
        h.rise(lab, h.p(t, 0.5, 0.3), 20);
      };
    },
  });

  /* q08: two signed values side by side */
  MG.add({
    id: 'q08-two-signed', cat: 'Text', title: 'Two signed values', dur: 4,
    desc: 'Two changes side by side (+12 / -30): signs in accent, a short label under each, a divider between.',
    props: { a: '+12', aLabel: 'km a week', b: '-30', bLabel: 'sec per km' },
    build(root, h, P) {
      h0 = h;
      const w = wrapBox(root, h, 0);
      const row = h.el(w, 'div', '', '', { display: 'flex', alignItems: 'stretch', justifyContent: 'center', width: '100%' });
      const mk = (val, lab) => {
        const col = h.el(row, 'div', '', '', { flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px', textAlign: 'center', padding: '0 22px' });
        const s = String(val), sign = /^[+\-−]/.test(s) ? s[0] : '';
        const v = h.el(col, 'div', '', `<span style="color:var(--accent)">${h.esc(sign)}</span>${h.esc(s.slice(sign.length))}`, { font: HEAD(200), letterSpacing: '-0.03em', whiteSpace: 'nowrap' });
        const l = h.el(col, 'div', '', h.esc(lab), { font: '700 52px/1.1 var(--font-head)', maxWidth: '100%', textWrap: 'balance' });
        return { v, l };
      };
      const A = mk(P.a, P.aLabel);
      const div = h.el(row, 'div', '', '', { width: '6px', flex: 'none', background: 'var(--accent)', borderRadius: '3px', margin: '10px 0', transformOrigin: 'top', transform: 'scaleY(0)' });
      const B = mk(P.b, P.bLabel);
      later(() => {
        const colW = Math.floor(maxWidth(root) / 2) - 50;
        let s = 200; const set = z => { A.v.style.fontSize = z + 'px'; B.v.style.fontSize = z + 'px'; };
        set(s);
        for (let i = 0; i < 10 && s > 120 && Math.max(A.v.offsetWidth, B.v.offsetWidth) > colW; i++) { s = Math.max(120, Math.floor(s * colW / Math.max(A.v.offsetWidth, B.v.offsetWidth))); set(s); }
        fitWrap(A.l, 52, 44); fitWrap(B.l, 52, 44);
      });
      return t => {
        slam(A.v, h.p(t, 0.05, 0.4, 'back'));
        h.rise(A.l, h.p(t, 0.3, 0.3), 20);
        div.style.transform = `scaleY(${h.p(t, 0.25, 0.3, 'inOut')})`;
        slam(B.v, h.p(t, 0.3, 0.4, 'back'));
        h.rise(B.l, h.p(t, 0.55, 0.3), 20);
      };
    },
  });

  /* q09: stamp "WEEK 1" */
  MG.add({
    id: 'q09-week-stamp', cat: 'Text', title: 'Week stamp', dur: 3.5,
    desc: 'An accent pill with WEEK wipes in, the number slams in huge below it, one line of label under.',
    props: { kicker: 'WEEK', num: '1', label: 'just walk' },
    build(root, h, P) {
      h0 = h;
      const w = wrapBox(root, h, 16);
      const pill = h.el(w, 'div', '', h.esc(String(P.kicker).toUpperCase()), { font: HEAD(100), letterSpacing: '0.04em', background: 'var(--accent)', color: 'var(--on-accent)', padding: '16px 48px', borderRadius: '28px', whiteSpace: 'nowrap' });
      const num = h.el(w, 'div', '', h.esc(P.num), { font: HEAD(250), letterSpacing: '-0.03em', whiteSpace: 'nowrap' });
      const lab = P.label ? label(w, P.label, 64) : null;
      later(() => {
        const mw = maxWidth(root);
        fitSize(pill, s => { pill.style.fontSize = s + 'px'; }, 100, 96, mw);
        fitSize(num, s => { num.style.fontSize = s + 'px'; }, 250, 160, mw);
        if (lab) fitWrap(lab, 64, 44);
      });
      return t => {
        const k = h.p(t, 0.05, 0.35, 'out');
        pill.style.clipPath = `inset(0 ${(1 - k) * 100}% 0 0)`;
        pill.style.opacity = clamp(k * 4);
        slam(num, h.p(t, 0.3, 0.4, 'back'));
        if (lab) h.rise(lab, h.p(t, 0.6, 0.3), 20);
      };
    },
  });

  /* q10: tally dots that fill */
  MG.add({
    id: 'q10-dot-tally', cat: 'Text', title: 'Dot tally', dur: 4,
    desc: 'A number and a row of dots; the dots fill one by one in the accent colour up to the number.',
    props: { value: 5, total: 7, label: 'runs this week' },
    build(root, h, P) {
      h0 = h;
      const total = clamp(Math.round(N(P.total, 7)), 1, 14), value = clamp(Math.round(N(P.value, 5)), 0, total);
      const w = wrapBox(root, h, 36);
      const numBox = h.el(w, 'div', '', '', { font: HEAD(240), letterSpacing: '-0.03em', color: 'var(--accent)', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' });
      const ghost = h.el(numBox, 'span', '', String(value), { visibility: 'hidden' });
      const cur = h.el(numBox, 'span', '', '', { position: 'absolute', left: 0, right: 0, top: 0 });
      numBox.style.position = 'relative';
      const grid = h.el(w, 'div', '', '', { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '22px', maxWidth: '800px' });
      const dots = [];
      for (let i = 0; i < total; i++) {
        const d = h.el(grid, 'div', '', '', { width: '68px', height: '68px', borderRadius: '50%', boxSizing: 'border-box', border: '6px solid var(--muted)', position: 'relative' });
        dots.push(h.el(d, 'div', '', '', { position: 'absolute', inset: '-6px', borderRadius: '50%', background: 'var(--accent)', transform: 'scale(0)' }));
      }
      const lab = label(w, P.label, 64);
      later(() => fitWrap(lab, 64, 44));
      return t => {
        const f = h.p(t, 0.2, 0.55, 'lin') * value;
        dots.forEach((d, i) => { d.style.transform = `scale(${clamp(f - i)})`; });
        cur.textContent = String(Math.floor(f + 1e-6));
        h.rise(numBox, h.p(t, 0, 0.25), 20);
        h.rise(grid, h.p(t, 0.05, 0.25), 16);
        h.rise(lab, h.p(t, 0.5, 0.3), 20);
      };
    },
  });
})();
