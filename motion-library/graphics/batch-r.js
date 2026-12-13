/* Batch R: short lists, contrasts and rules for the top card (layout card-top, face below).
 * Big centred display text, at most 3 short lines, theme colours only, still hold from ~dur-1s.
 * Every template fits its text to the available width at build time (and again once fonts load). */
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const FONT = { fontFamily: 'var(--font-head)', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.04 };
  const list = (v, d) => {
    const a = Array.isArray(v) ? v : String(v == null ? '' : v).split('|');
    const r = a.map(s => String(s).trim()).filter(Boolean);
    return r.length ? r : d;
  };
  // centred column that fills the card body
  function scaffold(root, h, gap) {
    root.style.padding = '40px 50px';
    return h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: gap + 'px', textAlign: 'center', minWidth: 0 });
  }
  // display text element
  function txt(h, parent, s, size, style) {
    const e = h.el(parent, 'div', '', h.esc(s), Object.assign({ whiteSpace: 'nowrap', fontSize: size + 'px', color: 'var(--ink)' }, FONT, style || {}));
    e._max = size; return e;
  }
  // one-line fit: shrink font until the natural width <= avail()
  function fit1(e, avail, min) {
    e.style.fontSize = e._max + 'px';
    const w = Math.max(e.offsetWidth, e.scrollWidth), a = avail();
    if (w > a && w > 0) e.style.fontSize = Math.max(min || 64, Math.floor(e._max * a / w * 0.97)) + 'px';
  }
  // wrapped fit: shrink until height <= maxH and no horizontal overflow
  function fitWrap(e, maxH, min) {
    let s = e._max; e.style.fontSize = s + 'px';
    for (let i = 0; i < 40 && s > (min || 64); i++) {
      if (e.offsetHeight <= maxH && e.scrollWidth <= e.clientWidth + 1) break;
      s = Math.floor(s * 0.94); e.style.fontSize = s + 'px';
    }
  }
  // run fitting now and again when fonts arrive / on first frame
  function fitter(fn) {
    let done = false;
    try { fn(); } catch (e) {}
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { try { fn(); } catch (e) {} });
    return () => { if (!done) { done = true; try { fn(); } catch (e) {} } };
  }
  const bw = box => () => box.clientWidth - 20;
  const tick = (h, parent, size, stroke) => {
    const s = h.svg(parent, 'svg', { viewBox: '0 0 60 60', width: size, height: size });
    s.style.overflow = 'visible'; s.style.flex = 'none';
    const p = h.svg(s, 'path', { d: 'M8 32 L24 47 L53 13', fill: 'none', stroke: stroke, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    h.prepDraw(p); return { svg: s, path: p };
  };
  const cross = (h, parent, size, stroke) => {
    const s = h.svg(parent, 'svg', { viewBox: '0 0 60 60', width: size, height: size });
    s.style.overflow = 'visible'; s.style.flex = 'none';
    const p = h.svg(s, 'path', { d: 'M12 12 L48 48 M48 12 L12 48', fill: 'none', stroke: stroke, 'stroke-width': 10, 'stroke-linecap': 'round' });
    h.prepDraw(p); return { svg: s, path: p };
  };
  const strikeOf = (h, el, colour) => {
    el.style.position = 'relative';
    return h.el(el, 'span', '', '', { position: 'absolute', left: '-3%', width: '106%', top: '54%', height: '0.09em', background: colour || 'var(--accent)', transformOrigin: 'left', transform: 'scaleX(0)', borderRadius: '99px' });
  };

  MG.add({
    id: 'r01-not-x-y', cat: 'Text', title: 'Not X. Y.', dur: 3.6,
    desc: 'The wrong phrase lands, an accent line strikes it out, the right one slams in below in the accent colour.',
    props: { wrong: 'More posts', right: 'Better hooks' },
    build(root, h, P) {
      const box = scaffold(root, h, 36);
      const a = txt(h, box, P.wrong, 170, { color: 'var(--muted)' });
      const strike = strikeOf(h, a);
      const b = txt(h, box, P.right, 200, { color: 'var(--accent)' });
      const first = fitter(() => { fit1(a, bw(box)); fit1(b, bw(box)); });
      return t => {
        first();
        h.rise(a, h.p(t, 0.05, 0.35), 40);
        const k = h.p(t, 0.3, 0.3, 'back');
        b.style.opacity = clamp(k * 3); b.style.transform = `scale(${1.3 - 0.3 * k})`;
        strike.style.transform = `scaleX(${h.p(t, 0.55, 0.25, 'inOut')})`;
      };
    },
  });

  MG.add({
    id: 'r02-a-vs-b', cat: 'Text', title: 'A vs B', dur: 3.6,
    desc: 'Two big words stacked with a divider and a VS pill between them; the second word is in the accent colour.',
    props: { a: 'Reach', b: 'Revenue', vs: 'VS' },
    build(root, h, P) {
      const box = scaffold(root, h, 22);
      const a = txt(h, box, P.a, 200);
      const row = h.el(box, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '24px', width: '86%' });
      const l1 = h.el(row, 'div', '', '', { flex: 1, height: '8px', background: 'var(--ink)', borderRadius: '99px', transformOrigin: 'right', transform: 'scaleX(0)' });
      const pill = h.el(row, 'div', '', h.esc(P.vs), Object.assign({ fontSize: '56px', padding: '8px 34px', borderRadius: '99px', background: 'var(--accent)', color: 'var(--on-accent)' }, FONT));
      const l2 = h.el(row, 'div', '', '', { flex: 1, height: '8px', background: 'var(--ink)', borderRadius: '99px', transformOrigin: 'left', transform: 'scaleX(0)' });
      const b = txt(h, box, P.b, 200, { color: 'var(--accent)' });
      const first = fitter(() => { fit1(a, bw(box)); fit1(b, bw(box)); });
      return t => {
        first();
        h.rise(a, h.p(t, 0.05, 0.35), 40);
        l1.style.transform = `scaleX(${h.p(t, 0.25, 0.3, 'inOut')})`; l2.style.transform = l1.style.transform.replace('scaleX', 'scaleX');
        h.pop(pill, h.p(t, 0.3, 0.3, 'back'));
        h.rise(b, h.p(t, 0.4, 0.35), -40);
      };
    },
  });

  MG.add({
    id: 'r03-checklist', cat: 'Text', title: 'Checklist', dur: 3.8,
    desc: 'Up to three short items; each ticks off with a drawn accent check mark. Block is centred, items left-aligned.',
    props: { items: ['Hook', 'Proof', 'Ask'] },
    build(root, h, P) {
      const items = list(P.items, ['Hook', 'Proof', 'Ask']).slice(0, 3);
      const box = scaffold(root, h, 0);
      const col = h.el(box, 'div', '', '', { display: 'flex', flexDirection: 'column', gap: '26px', alignItems: 'flex-start' });
      const rows = items.map(s => {
        const r = h.el(col, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '34px' });
        const tk = tick(h, r, 110, 'var(--accent)');
        const e = txt(h, r, s, 140);
        return { r, tk, e };
      });
      const first = fitter(() => rows.forEach(o => fit1(o.e, () => box.clientWidth - 20 - 110 - 34)));
      return t => {
        first();
        rows.forEach((o, i) => {
          h.rise(o.e, h.p(t, 0.05 + i * 0.15, 0.35), 30, -20);
          h.draw(o.tk.path, h.p(t, 0.3 + i * 0.2, 0.3, 'inOut'));
        });
      };
    },
  });

  MG.add({
    id: 'r04-do-dont', cat: 'Text', title: 'Do / Don\'t', dur: 3.8,
    desc: 'Two rows: an accent tick with the good habit, a struck-out cross with the bad one in muted ink.',
    props: { doText: 'Show results', dontText: 'Explain tools', doLabel: 'DO', dontLabel: "DON'T" },
    build(root, h, P) {
      const box = scaffold(root, h, 0);
      const col = h.el(box, 'div', '', '', { display: 'flex', flexDirection: 'column', gap: '56px', alignItems: 'flex-start' });
      const mk = (label, text, good) => {
        const r = h.el(col, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '34px' });
        const ic = h.el(r, 'div', '', '', { width: '120px', height: '120px', flex: 'none', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: good ? 'var(--accent)' : 'transparent', border: good ? 'none' : '8px solid var(--muted)' });
        const g = good ? tick(h, ic, 66, 'var(--on-accent)') : cross(h, ic, 56, 'var(--muted)');
        const c = h.el(r, 'div', '', '', { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left' });
        const l = h.el(c, 'div', '', h.esc(label), Object.assign({ fontSize: '48px', color: good ? 'var(--accent)' : 'var(--muted)', letterSpacing: '0.04em' }, FONT));
        const e = txt(h, c, text, 110, { color: good ? 'var(--ink)' : 'var(--muted)', textAlign: 'left' });
        const s = good ? null : strikeOf(h, e);
        return { r, g, e, s };
      };
      const d = mk(P.doLabel, P.doText, true), n = mk(P.dontLabel, P.dontText, false);
      const first = fitter(() => [d, n].forEach(o => fit1(o.e, () => box.clientWidth - 20 - 120 - 34)));
      return t => {
        first();
        h.rise(d.r, h.p(t, 0.05, 0.35), 30);
        h.rise(n.r, h.p(t, 0.25, 0.35), 30);
        h.draw(d.g.path, h.p(t, 0.3, 0.3, 'inOut'));
        h.draw(n.g.path, h.p(t, 0.5, 0.3, 'inOut'));
        n.s.style.transform = `scaleX(${h.p(t, 0.75, 0.3, 'inOut')})`;
      };
    },
  });

  MG.add({
    id: 'r05-step-arrow', cat: 'Text', title: 'Step 1 to Step 2', dur: 3.8,
    desc: 'Two numbered steps, an accent arrow draws down from the first to the second.',
    props: { first: 'Post daily', second: 'Check stats' },
    build(root, h, P) {
      const box = scaffold(root, h, 0);
      const col = h.el(box, 'div', '', '', { display: 'flex', flexDirection: 'column', alignItems: 'flex-start' });
      const badge = (r, n) => h.el(r, 'div', '', String(n), Object.assign({ width: '110px', height: '110px', flex: 'none', borderRadius: '50%', background: 'var(--accent)', color: 'var(--on-accent)', fontSize: '76px', display: 'flex', alignItems: 'center', justifyContent: 'center' }, FONT));
      const r1 = h.el(col, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '34px' });
      const b1 = badge(r1, 1); const e1 = txt(h, r1, P.first, 150, { textAlign: 'left' });
      const mid = h.el(col, 'div', '', '', { width: '110px', display: 'flex', justifyContent: 'center', height: '120px' });
      const sv = h.svg(h.el(mid, 'div', '', '', { height: '120px' }), 'svg', { viewBox: '0 0 60 120', width: 60, height: 120 });
      sv.style.overflow = 'visible';
      const ar = h.svg(sv, 'path', { d: 'M30 8 L30 112 M10 88 L30 112 L50 88', fill: 'none', stroke: 'var(--accent)', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      h.prepDraw(ar);
      const r2 = h.el(col, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '34px' });
      const b2 = badge(r2, 2); const e2 = txt(h, r2, P.second, 150, { textAlign: 'left' });
      const first = fitter(() => { [e1, e2].forEach(e => fit1(e, () => box.clientWidth - 20 - 110 - 34)); const m = Math.min(parseFloat(e1.style.fontSize), parseFloat(e2.style.fontSize)); e1.style.fontSize = e2.style.fontSize = m + 'px'; });
      return t => {
        first();
        h.rise(r1, h.p(t, 0.05, 0.35), 30);
        h.draw(ar, h.p(t, 0.3, 0.35, 'inOut'));
        h.rise(r2, h.p(t, 0.5, 0.35), 30);
      };
    },
  });

  MG.add({
    id: 'r06-rule-card', cat: 'Text', title: 'Rule card', dur: 4,
    desc: 'A small RULE label, the rule in huge centred type (wraps up to 3 lines), and a ruler underline that draws tick by tick.',
    props: { label: 'THE RULE', rule: 'One change per week' },
    build(root, h, P) {
      const box = scaffold(root, h, 40);
      const lab = h.el(box, 'div', '', h.esc(P.label), Object.assign({ fontSize: '52px', color: 'var(--accent)', letterSpacing: '0.1em' }, FONT));
      const e = txt(h, box, P.rule, 170, { whiteSpace: 'normal', textWrap: 'balance', width: '100%' });
      e.style.textWrap = 'balance';
      const W = 780;
      const sv = h.svg(h.el(box, 'div', '', '', { maxWidth: '100%' }), 'svg', { viewBox: `0 0 ${W} 70`, width: W, height: 70 });
      sv.style.overflow = 'visible'; sv.style.maxWidth = '100%';
      const base = h.svg(sv, 'path', { d: `M4 20 L${W - 4} 20`, stroke: 'var(--accent)', 'stroke-width': 10, 'stroke-linecap': 'round', fill: 'none' });
      h.prepDraw(base);
      const ticks = [];
      for (let i = 0; i <= 13; i++) {
        const x = 4 + i * ((W - 8) / 13), len = i % 13 === 0 || i === 6 || i === 7 ? 52 : (i % 2 ? 26 : 38);
        const p = h.svg(sv, 'path', { d: `M${x} 20 L${x} ${20 + len}`, stroke: 'var(--accent)', 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none' });
        h.prepDraw(p); ticks.push(p);
      }
      const first = fitter(() => fitWrap(e, 340));
      return t => {
        first();
        h.rise(lab, h.p(t, 0.02, 0.3), 20);
        h.rise(e, h.p(t, 0.1, 0.35), 40);
        h.draw(base, h.p(t, 0.4, 0.4, 'inOut'));
        ticks.forEach((p, i) => h.draw(p, h.p(t, 0.5 + i * 0.03, 0.2)));
      };
    },
  });

  MG.add({
    id: 'r07-myth-fact', cat: 'Text', title: 'Myth to fact flip', dur: 4.4,
    desc: 'A struck-out MYTH sentence flips over (vertical rotation) into the FACT in the accent colour, and holds.',
    props: { myth: 'You need to post every day', fact: 'You need one post that works' },
    build(root, h, P) {
      const box = scaffold(root, h, 0);
      box.style.perspective = '1600px';
      const grid = h.el(box, 'div', '', '', { display: 'grid', width: '100%', justifyItems: 'center', alignItems: 'center' });
      const mkLayer = (label, text, myth) => {
        const L = h.el(grid, 'div', '', '', { gridArea: '1 / 1', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '32px', width: '100%', backfaceVisibility: 'hidden' });
        const pill = h.el(L, 'div', '', h.esc(label), Object.assign({ fontSize: '52px', padding: '6px 30px', borderRadius: '99px', letterSpacing: '0.08em', color: myth ? 'var(--muted)' : 'var(--on-accent)', background: myth ? 'transparent' : 'var(--accent)', border: myth ? '5px solid var(--muted)' : '5px solid var(--accent)' }, FONT));
        const e = txt(h, L, text, 140, { whiteSpace: 'normal', width: '100%', color: myth ? 'var(--muted)' : 'var(--ink)' });
        e.style.textWrap = 'balance';
        if (myth) { e.style.textDecoration = 'line-through'; e.style.textDecorationColor = 'var(--accent)'; e.style.textDecorationThickness = '0.07em'; }
        return { L, e };
      };
      const m = mkLayer('MYTH', P.myth, true), f = mkLayer('FACT', P.fact, false);
      const first = fitter(() => [m, f].forEach(o => fitWrap(o.e, 330, 80)));
      return t => {
        first();
        h.rise(m.L, h.p(t, 0.05, 0.4), 30);
        const k = h.p(t, 1.5, 0.35, 'in'), k2 = h.p(t, 1.85, 0.4, 'out');
        if (t < 1.5) { m.L.style.transform = m.L.style.transform || ''; }
        else { m.L.style.opacity = 1 - clamp(k * 1.01); m.L.style.transform = `rotateX(${-90 * k}deg)`; }
        f.L.style.opacity = k2 > 0 ? 1 : 0;
        f.L.style.transform = `rotateX(${90 * (1 - k2)}deg)`;
      };
    },
  });

  MG.add({
    id: 'r08-three-keywords', cat: 'Text', title: 'Three keywords light up', dur: 4,
    desc: 'Three stacked keywords start dimmed; each lights up in turn (accent) and settles to full ink with an accent underline.',
    props: { words: ['Clear', 'Short', 'Useful'] },
    build(root, h, P) {
      const words = list(P.words, ['Clear', 'Short', 'Useful']).slice(0, 3);
      const box = scaffold(root, h, 14);
      const els = words.map(w => {
        const e = txt(h, box, w, 150, { position: 'relative' });
        const bar = h.el(e, 'span', '', '', { position: 'absolute', left: 0, right: 0, bottom: '-0.02em', height: '0.08em', background: 'var(--accent)', borderRadius: '99px', transformOrigin: 'left', transform: 'scaleX(0)' });
        return { e, bar };
      });
      const first = fitter(() => els.forEach(o => fit1(o.e, bw(box))));
      return t => {
        first();
        els.forEach((o, i) => {
          const on = 0.5 + i * 0.45;
          const k = h.p(t, 0.05 + i * 0.1, 0.35);
          const lit = t >= on, cur = lit && (i === els.length - 1 || t < on + 0.45);
          o.e.style.opacity = k * (lit ? 1 : 0.4);
          o.e.style.transform = `translateY(${(1 - k) * 30}px)`;
          o.e.style.color = cur ? 'var(--accent)' : 'var(--ink)';
          o.bar.style.transform = `scaleX(${h.p(t, on, 0.3, 'out')})`;
        });
      };
    },
  });

  MG.add({
    id: 'r09-cause-effect', cat: 'Text', title: 'Cause to effect', dur: 3.8,
    desc: 'The cause in plain ink, a big accent arrow draws down, and the effect pops in on a solid accent block.',
    props: { cause: 'Slow replies', effect: 'Lost clients' },
    build(root, h, P) {
      const box = scaffold(root, h, 20);
      const c = txt(h, box, P.cause, 170);
      const sv = h.svg(h.el(box, 'div', '', '', { height: '140px' }), 'svg', { viewBox: '0 0 80 140', width: 80, height: 140 });
      sv.style.overflow = 'visible';
      const ar = h.svg(sv, 'path', { d: 'M40 6 L40 130 M12 100 L40 130 L68 100', fill: 'none', stroke: 'var(--accent)', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      h.prepDraw(ar);
      const wrap = h.el(box, 'div', '', '', { background: 'var(--accent)', padding: '14px 44px 20px', borderRadius: '26px', maxWidth: '100%' });
      const e = txt(h, wrap, P.effect, 170, { color: 'var(--on-accent)' });
      const first = fitter(() => { fit1(c, bw(box)); fit1(e, () => box.clientWidth - 20 - 88); });
      return t => {
        first();
        h.rise(c, h.p(t, 0.05, 0.35), 30);
        h.draw(ar, h.p(t, 0.3, 0.3, 'inOut'));
        const k = h.p(t, 0.5, 0.3, 'back');
        wrap.style.opacity = clamp(k * 3); wrap.style.transform = `scale(${0.75 + 0.25 * k})`;
      };
    },
  });

  MG.add({
    id: 'r10-before-after', cat: 'Text', title: 'Before / after', dur: 3.8,
    desc: 'BEFORE label and value in muted ink with a strike line, then AFTER value slams in bigger in the accent colour.',
    props: { beforeLabel: 'BEFORE', before: '3 hours', afterLabel: 'AFTER', after: '20 min' },
    build(root, h, P) {
      const box = scaffold(root, h, 0);
      const r1 = h.el(box, 'div', '', '', { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' });
      const l1 = h.el(r1, 'div', '', h.esc(P.beforeLabel), Object.assign({ fontSize: '52px', color: 'var(--muted)', letterSpacing: '0.1em' }, FONT));
      const a = txt(h, r1, P.before, 130, { color: 'var(--muted)' });
      const strike = strikeOf(h, a);
      const r2 = h.el(box, 'div', '', '', { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0px', marginTop: '30px' });
      const l2 = h.el(r2, 'div', '', h.esc(P.afterLabel), Object.assign({ fontSize: '52px', color: 'var(--accent)', letterSpacing: '0.1em' }, FONT));
      const b = txt(h, r2, P.after, 200, { color: 'var(--accent)' });
      const first = fitter(() => { fit1(a, bw(box)); fit1(b, bw(box)); });
      return t => {
        first();
        h.rise(r1, h.p(t, 0.05, 0.35), 30);
        strike.style.transform = `scaleX(${h.p(t, 0.5, 0.25, 'inOut')})`;
        const k = h.p(t, 0.3, 0.3, 'back');
        r2.style.opacity = clamp(k * 3);
        r2.style.transform = `scale(${1.25 - 0.25 * k})`;
      };
    },
  });
})();
