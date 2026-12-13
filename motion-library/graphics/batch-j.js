/* Batch J: kinetic text for Reels.
 * Ten short text moves where the motion carries the meaning: a word rolls to a better word, a claim is struck and
 * corrected, a line is typed wrong then fixed, a phrase is marked, punch lines slam, a number lands, a question is
 * cut to its answer, reasons tick in, a line splits to hold a second line, a myth is stamped and the fact lands.
 * Every text is a prop (English default); sizes are fitted to the text length and the frame (16:9 / 9:16) so
 * nothing overflows. Theme variables only. */
(function () {
  const h = MG.h;
  // usable text area inside .mg-body (card minus 72/80 padding)
  const area = () => (h.vertical() ? { W: 800, H: 1596 } : { W: 1520, H: 756 });
  // font size that keeps `text` within `lines` lines of width W (cw = average glyph width in em)
  const fit = (text, base, W, lines = 1, cw = 0.56) => Math.max(28, Math.round(Math.min(base, (W * lines * 0.82) / (Math.max(1, String(text ?? '').length) * cw))));
  const col = (root, style) => h.el(root, 'div', 'mg-fill', '', Object.assign({ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'stretch' }, style));
  // text whose untyped remainder is already laid out (transparent) so nothing reflows while typing
  function typed(parent, style) {
    const wrap = h.el(parent, 'span', '', '', Object.assign({ whiteSpace: 'pre-wrap' }, style));
    const a = h.el(wrap, 'span'), caret = h.el(wrap, 'span', '', '', { display: 'inline-block', width: '0.07em', height: '0.95em', marginLeft: '0.04em', verticalAlign: '-0.1em', background: 'var(--accent)' });
    const b = h.el(wrap, 'span', '', '', { color: 'transparent' });
    return { caret, set(text, n) { a.textContent = text.slice(0, n); b.textContent = text.slice(n); } };
  }
  // words as inline-blocks (so each can animate), returns the word elements
  function words(parent, str, style) {
    const out = [];
    String(str).split(/\s+/).filter(Boolean).forEach((w, i, arr) => {
      out.push(h.el(parent, 'span', '', '', Object.assign({ display: 'inline-block' }, style)));
      out[out.length - 1].textContent = w;
      if (i < arr.length - 1) parent.appendChild(document.createTextNode(' '));
    });
    return out;
  }
  const pill = (parent, text, style) => h.el(parent, 'div', 'mg-mono', h.esc(text), Object.assign({ alignSelf: 'flex-start', padding: '8px 22px', borderRadius: '999px', fontSize: '30px', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase' }, style));

  /* ---------- j01: one word rolls to another inside a sentence ---------- */
  MG.add({
    id: 'j01-word-swap', cat: 'Emphasis', title: 'Word swap', dur: 3.8,
    desc: 'A sentence settles in, then one word rolls up and out like a slot-machine reel while its replacement rolls in below it in the accent. Shows a better word beating the obvious one.',
    props: { before: 'People pay for', from: 'cheap', to: 'clear', after: 'offers.' },
    build(root, h, P) {
      const V = h.vertical(), { W } = area();
      const from = String(P.from ?? ''), to = String(P.to ?? '');
      const fs = fit(`${P.before} ${from.length > to.length ? from : to} ${P.after}`, V ? 132 : 156, W, V ? 3 : 2);
      const box = col(root, { alignItems: 'flex-start' });
      const line = h.el(box, 'div', '', '', { font: `700 ${fs}px/1.14 var(--font-head)`, letterSpacing: '-0.02em', textAlign: 'left' });
      h.el(line, 'span', '', h.esc(P.before));
      line.appendChild(document.createTextNode(' '));
      const slot = h.el(line, 'span', '', '', { display: 'inline-grid', clipPath: 'inset(0 -0.2em)' });
      const wOld = h.el(slot, 'span', '', h.esc(from), { gridArea: '1 / 1', whiteSpace: 'nowrap' });
      const wNew = h.el(slot, 'span', '', h.esc(to), { gridArea: '1 / 1', whiteSpace: 'nowrap', color: 'var(--accent)', transform: 'translateY(100%)' });
      line.appendChild(document.createTextNode(' '));
      h.el(line, 'span', '', h.esc(P.after));
      const S0 = 1.4;
      return t => {
        h.rise(line, h.p(t, 0, 0.55), 40);
        const o = h.p(t, S0, 0.5, 'inOut'), n = h.p(t, S0 + 0.1, 0.6, 'back');
        wOld.style.transform = `translateY(${-110 * o}%)`;
        wOld.style.opacity = 1 - 0.7 * o;
        wNew.style.transform = `translateY(${100 * (1 - n)}%)`;
        slot.style.transform = `scale(${1 + 0.07 * Math.sin(h.p(t, S0 + 0.35, 0.5, 'lin') * Math.PI)})`;
      };
    },
  });

  /* ---------- j02: a claim is struck out and the correction writes in ---------- */
  MG.add({
    id: 'j02-strike-replace', cat: 'Emphasis', title: 'Strike and replace', dur: 4.6,
    desc: 'A wrong phrase sits in the frame, a hard accent line strikes through it and it dims, then the corrected phrase writes in underneath in the accent. Reads as an edit made live.',
    props: { wrongLabel: 'Not', wrong: 'We are the cheapest.', rightLabel: 'Say', right: 'We are the clearest.' },
    build(root, h, P) {
      const V = h.vertical(), { W } = area();
      const wrong = String(P.wrong ?? ''), right = String(P.right ?? '');
      const fs = fit(wrong.length > right.length ? wrong : right, V ? 120 : 132, W, V ? 3 : 2);
      const box = col(root, { gap: V ? '70px' : '54px' });
      const a = h.el(box, 'div', '', '', { display: 'flex', flexDirection: 'column', gap: '14px' });
      const la = pill(a, P.wrongLabel || 'Not', { background: 'var(--card-2)', color: 'var(--muted)', border: '3px solid var(--line)' });
      const wt = h.el(a, 'div', '', '', { font: `600 ${fs}px/1.14 var(--font-head)`, letterSpacing: '-0.015em' });
      const ws = h.el(wt, 'span', '', h.esc(wrong), { backgroundImage: 'linear-gradient(var(--accent), var(--accent))', backgroundRepeat: 'no-repeat', backgroundPosition: '0 58%', backgroundSize: '0% 0.1em' });
      const b = h.el(box, 'div', '', '', { display: 'flex', flexDirection: 'column', gap: '14px' });
      const lb = pill(b, P.rightLabel || 'Say', { background: 'var(--accent)', color: 'var(--on-accent)' });
      const rt = h.el(b, 'div', '', '', { font: `700 ${fs}px/1.14 var(--font-head)`, letterSpacing: '-0.015em', color: 'var(--accent)' });
      const ty = typed(rt, {});
      const K0 = 1.0, T0 = 1.9, T1 = 3.2;
      return t => {
        h.rise(a, h.p(t, 0, 0.5), 30);
        const k = h.p(t, K0, 0.45, 'inOut');
        ws.style.backgroundSize = `${k * 100}% 0.1em`;
        wt.style.opacity = 1 - 0.55 * k;
        la.style.opacity = 1;
        const rk = h.p(t, T0 - 0.2, 0.3);
        b.style.opacity = rk; b.style.transform = `translateY(${(1 - rk) * 16}px)`;
        const n = Math.round(right.length * h.p(t, T0, T1 - T0, 'lin'));
        ty.set(right, n);
        ty.caret.style.opacity = t >= T0 && (t < T1 + 0.2 || Math.floor(t * 2.5) % 2 === 0) ? 1 : 0;
        lb.style.transform = `scale(${1 + 0.0 * rk})`;
      };
    },
  });

  /* ---------- j03: typed wrong, backspaced, typed right ---------- */
  MG.add({
    id: 'j03-type-delete', cat: 'Emphasis', title: 'Typewriter with delete', dur: 5.2,
    desc: 'A line types out with a blinking caret, pauses, then backspaces the part that was wrong (in the accent) and types the correct ending. The label flips from Draft to Final.',
    props: { wrong: 'Post more content every day.', right: 'Post better content every week.', draftLabel: 'Draft', finalLabel: 'Final' },
    build(root, h, P) {
      const V = h.vertical(), { W } = area();
      const s = String(P.wrong ?? ''), r = String(P.right ?? '');
      let cp = 0; while (cp < s.length && cp < r.length && s[cp] === r[cp]) cp++;
      const fs = fit(s.length > r.length ? s : r, V ? 112 : 124, W, V ? 3 : 2, 0.62);
      const box = col(root, { justifyContent: 'flex-start', gap: '34px', paddingTop: V ? '16cqh' : '12cqh' });
      const lab = pill(box, P.draftLabel || 'Draft', { background: 'var(--card-2)', color: 'var(--muted)', border: '3px solid var(--line)' });
      const line = h.el(box, 'div', '', '', { font: `700 ${fs}px/1.16 var(--font-mono)`, letterSpacing: '-0.03em' });
      const ty = typed(line, {});
      const A = 0.35, t1 = A + 1.2, t2 = t1 + 0.6, t3 = t2 + 0.55, t4 = t3 + 0.3, t5 = t4 + 1.3;
      return t => {
        let n, src = s, moving = true, deleting = false;
        if (t < A) { n = 0; moving = false; }
        else if (t < t1) n = Math.round(s.length * h.p(t, A, t1 - A, 'lin'));
        else if (t < t2) { n = s.length; moving = false; }
        else if (t < t3) { n = Math.round(h.lerp(s.length, cp, h.p(t, t2, t3 - t2, 'lin'))); deleting = true; }
        else if (t < t4) { n = cp; src = r; moving = false; }
        else { src = r; n = Math.round(h.lerp(cp, r.length, h.p(t, t4, t5 - t4, 'lin'))); moving = t < t5; }
        ty.set(src, n);
        line.style.color = deleting || (t >= t2 && t < t3 + 0.01) ? 'var(--accent)' : 'var(--ink)';
        ty.caret.style.opacity = t < 0.2 ? 0 : (moving || Math.floor(t * 2.5) % 2 === 0 ? 1 : 0);
        const fin = t >= t5;
        lab.textContent = fin ? String(P.finalLabel || 'Final') + ' ✓' : String(P.draftLabel || 'Draft');
        lab.style.background = fin ? 'var(--accent)' : 'var(--card-2)';
        lab.style.color = fin ? 'var(--on-accent)' : 'var(--muted)';
        lab.style.borderColor = fin ? 'var(--accent)' : 'var(--line)';
        h.rise(box, h.p(t, 0, 0.3), 14);
      };
    },
  });

  /* ---------- j04: a sentence, one phrase gets the marker ---------- */
  MG.add({
    id: 'j04-keyword-marker', cat: 'Emphasis', title: 'Keyword marker sweep', dur: 4.4,
    desc: 'A sentence lands word by word, then a hand-drawn marker sweeps across the one key phrase while the rest of the sentence steps back. The viewer is told where to look.',
    props: { text: 'Most reels lose people in the first three seconds, not the last.', highlight: 'first three seconds' },
    build(root, h, P) {
      const V = h.vertical(), { W } = area();
      const text = String(P.text ?? ''), hl = String(P.highlight ?? '');
      const i = hl ? text.toLowerCase().indexOf(hl.toLowerCase()) : -1;
      const parts = i >= 0 ? [text.slice(0, i), text.slice(i, i + hl.length), text.slice(i + hl.length)] : [text, '', ''];
      const fs = fit(text, V ? 124 : 136, W, V ? 5 : 3);
      const box = col(root, { alignItems: 'flex-start' });
      const line = h.el(box, 'div', '', '', { font: `500 ${fs}px/1.3 var(--font-head)`, letterSpacing: '-0.015em' });
      const plain = [], hot = [];
      const mkWords = (str, target, bold) => { if (str.trim()) words(line, str.trim(), { fontWeight: bold ? 700 : 500 }).forEach(w => target.push(w)); };
      const gap = () => line.appendChild(document.createTextNode(' '));
      mkWords(parts[0], plain, false); if (parts[0].trim()) gap();
      let mk = null;
      if (parts[1]) {
        const span = h.el(line, 'span', '', '', { fontWeight: 700 });
        words(span, parts[1].trim(), { fontWeight: 700 }).forEach(w => hot.push(w));
        mk = h.marker(span, 4, 'var(--accent-mid)');
        if (parts[2].trim()) gap();
      }
      mkWords(parts[2], plain, false);
      const all = [...plain, ...hot].sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1));
      const M0 = 1.8;
      return t => {
        const dim = h.p(t, M0, 0.5);
        all.forEach((w, j) => {
          const k = h.p(t, 0.1 + j * 0.07, 0.35);
          const isHot = hot.includes(w);
          w.style.opacity = k * (isHot ? 1 : 1 - 0.5 * dim);
          w.style.transform = `translateY(${(1 - k) * 26}px)`;
        });
        if (mk) mk(h.p(t, M0, 0.8, 'inOut'));
      };
    },
  });

  /* ---------- j05: three punch lines, three weights ---------- */
  MG.add({
    id: 'j05-punch-lines', cat: 'Emphasis', title: 'Stacked punch lines', dur: 3.8,
    desc: 'Three short lines slam in one after another, each at a different size and weight: a huge heavy opener, a small light turn, and a big accent closer. A short shake follows every hit.',
    props: { lines: ['Stop.', 'Guessing what to post.', 'Start testing.'] },
    build(root, h, P) {
      const V = h.vertical(), { W } = area();
      const ls = (P.lines || []).slice(0, 3).map(String);
      const spec = [{ base: V ? 210 : 200, w: 700, up: true }, { base: V ? 84 : 78, w: 300, up: false }, { base: V ? 150 : 150, w: 700, up: false, acc: true }];
      const box = col(root, { gap: V ? '26px' : '14px', alignItems: 'flex-start' });
      const els = ls.map((txt, i) => {
        const sp = spec[Math.min(i, 2)], up = sp.up;
        const fs = fit(txt, sp.base, W, i === 1 ? 2 : 1, up ? 0.66 : 0.56);
        return h.el(box, 'div', '', h.esc(up ? txt.toUpperCase() : txt), { font: `${sp.w} ${fs}px/1.02 var(--font-head)`, letterSpacing: up ? '0.01em' : '-0.02em', color: sp.acc ? 'var(--accent)' : 'var(--ink)', transformOrigin: '0 60%', opacity: 0, textAlign: 'left' });
      });
      const T = [0.2, 0.95, 1.6], D = 0.26;
      return t => {
        els.forEach((el, i) => {
          const s = T[Math.min(i, 2)], k = h.p(t, s, D, 'out'), after = t - s - D;
          const shake = i === 1 ? 0 : Math.sin(after * 80) * 9 * Math.max(0, 1 - after / 0.28) * (after > 0 ? 1 : 0);
          el.style.opacity = h.clamp(k * 3);
          el.style.transform = `translate(${shake}px, 0) scale(${1 + 0.55 * (1 - k)})`;
        });
      };
    },
  });

  /* ---------- j06: one huge number lands and counts ---------- */
  MG.add({
    id: 'j06-number-punch', cat: 'Emphasis', title: 'Big number punch', dur: 3.8,
    desc: 'A huge number slams in with a scale overshoot while it counts up from zero into its unit, an accent bar draws under it, and a small label rises beneath.',
    props: { value: 87, prefix: '', suffix: '%', decimals: 0, label: 'of viewers decide in the first 3 seconds' },
    build(root, h, P) {
      const V = h.vertical(), { W } = area();
      const val = Number(P.value) || 0, dec = Number(P.decimals) || 0, pre = String(P.prefix ?? ''), suf = String(P.suffix ?? '');
      const fin = pre + h.num(val, dec);
      const fs = fit(fin + suf, V ? 440 : 440, W, 1, 0.6);
      const box = col(root, { alignItems: 'center', textAlign: 'center', gap: V ? '34px' : '22px' });
      const numWrap = h.el(box, 'div', '', '', { display: 'inline-grid', font: `700 ${fs}px/0.95 var(--font-head)`, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', transformOrigin: '50% 60%' });
      h.el(numWrap, 'div', '', `<span style="color:transparent">${h.esc(fin)}</span><span style="color:var(--accent)">${h.esc(suf)}</span>`, { gridArea: '1 / 1', whiteSpace: 'nowrap' });
      const live = h.el(numWrap, 'div', '', '', { gridArea: '1 / 1', justifySelf: 'start', whiteSpace: 'nowrap' });
      const bar = h.el(box, 'div', '', '', { width: '34%', height: V ? '16px' : '14px', borderRadius: '8px', background: 'var(--accent)', transformOrigin: '0 50%', transform: 'scaleX(0)' });
      const lab = h.el(box, 'div', '', h.esc(P.label), { font: `500 ${V ? 64 : 62}px/1.15 var(--font-head)`, maxWidth: V ? '100%' : '80%', color: 'var(--ink)' });
      return t => {
        const k = h.p(t, 0.15, 0.75, 'back');
        numWrap.style.opacity = h.clamp(k * 4);
        numWrap.style.transform = `scale(${0.35 + 0.65 * k})`;
        const c = h.p(t, 0.2, 1.1, 'out');
        live.textContent = pre + h.num(val * c, dec);
        bar.style.transform = `scaleX(${h.p(t, 1.0, 0.45, 'inOut')})`;
        h.rise(lab, h.p(t, 1.25, 0.45), 22);
      };
    },
  });

  /* ---------- j07: question, then a hard cut to the answer ---------- */
  MG.add({
    id: 'j07-question-answer', cat: 'Explain', title: 'Question, cut to answer', dur: 4,
    desc: 'A question fades up on the card and holds; then a hard cut swaps the whole frame to an accent field with the answer, which lands with a small scale punch. No transition: the cut is the beat.',
    props: { questionLabel: 'Question', question: 'Why do reels with no face still get saved?', answerLabel: 'Answer', answer: 'Because they teach something in 10 seconds.' },
    build(root, h, P) {
      const V = h.vertical(), { W } = area();
      const layer = (style) => h.el(root, 'div', '', '', Object.assign({ position: 'absolute', inset: 0, boxSizing: 'border-box', padding: '72px 80px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '24px' }, style));
      const q = layer({});
      pill(q, P.questionLabel || 'Question', { background: 'var(--card-2)', color: 'var(--muted)', border: '3px solid var(--line)' });
      const qt = h.el(q, 'div', '', h.esc(P.question), { font: `600 ${fit(P.question, V ? 128 : 140, W, V ? 5 : 3)}px/1.12 var(--font-head)`, letterSpacing: '-0.02em' });
      const a = layer({ background: 'var(--accent)', color: 'var(--on-accent)', opacity: 0 });
      pill(a, P.answerLabel || 'Answer', { background: 'var(--on-accent)', color: 'var(--accent)' });
      const at = h.el(a, 'div', '', h.esc(P.answer), { font: `700 ${fit(P.answer, V ? 150 : 170, W, V ? 5 : 3)}px/1.06 var(--font-head)`, letterSpacing: '-0.025em', transformOrigin: '0 50%' });
      const CUT = 2.1;
      return t => {
        const k = h.p(t, 0.1, 0.6);
        qt.style.opacity = k; qt.style.transform = `translateY(${(1 - k) * 34}px)`;
        const slow = h.p(t, 0.7, CUT - 0.7, 'lin');
        qt.style.transform = `translateY(${(1 - k) * 34}px) scale(${1 + 0.02 * slow})`;
        qt.style.transformOrigin = '0 50%';
        const cut = t >= CUT;
        q.style.opacity = cut ? 0 : 1;
        a.style.opacity = cut ? 1 : 0;
        at.style.transform = `scale(${1 + 0.08 * (1 - h.p(t, CUT, 0.3, 'out'))})`;
      };
    },
  });

  /* ---------- j08: "3 reasons" counts up, the reasons tick in ---------- */
  MG.add({
    id: 'j08-numbered-reasons', cat: 'Process', title: 'Numbered reasons', dur: 5.4,
    desc: 'A huge counter ticks up to the number of reasons with its label beside it, then each reason slides in and ticks itself off with an accent check, one beat at a time.',
    props: { label: 'reasons to post weekly', items: ['People forget you fast', 'Reach compounds over time', 'You find your best hooks'] },
    build(root, h, P) {
      const V = h.vertical(), { W } = area();
      const items = (P.items || []).slice(0, 5).map(String), n = Math.max(1, items.length);
      const box = col(root, { flexDirection: V ? 'column' : 'row', alignItems: V ? 'stretch' : 'center', gap: V ? '56px' : '70px' });
      const head = h.el(box, 'div', '', '', { flex: V ? 'none' : '0 0 36%', display: 'flex', flexDirection: 'column', gap: '6px' });
      const numFs = V ? 330 : 400;
      const num = h.el(head, 'div', '', '0', { font: `700 ${numFs}px/0.9 var(--font-head)`, color: 'var(--accent)', letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums' });
      const lab = h.el(head, 'div', '', h.esc(P.label), { font: `600 ${V ? 64 : 58}px/1.1 var(--font-head)` });
      const list = h.el(box, 'div', '', '', { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: n >= 5 ? '14px' : '20px' });
      const fs = n >= 5 ? 42 : n === 4 ? 46 : 52;
      const step = Math.min(0.6, 2.4 / n), R0 = 1.1;
      const rows = items.map((txt, i) => {
        const r = h.el(list, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '24px', padding: n >= 5 ? '14px 24px' : '20px 28px', background: 'var(--card-2)', border: '3px solid var(--line)', borderRadius: '22px' });
        const b = h.el(r, 'div', '', String(i + 1), { width: '72px', height: '72px', flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', font: '700 40px var(--font-head)', border: '4px solid var(--line)', color: 'var(--muted)' });
        h.el(r, 'div', '', h.esc(txt), { font: `600 ${fs}px/1.12 var(--font-head)`, minWidth: 0 });
        return { r, b, s: R0 + i * step };
      });
      return t => {
        const c = h.p(t, 0.15, 0.7, 'out');
        num.textContent = String(Math.round(n * c));
        const k = h.p(t, 0, 0.4);
        head.style.opacity = k; head.style.transform = `translateY(${(1 - k) * 24}px)`;
        rows.forEach(o => {
          const k2 = h.p(t, o.s, 0.35), tk = h.p(t, o.s + 0.25, 0.3, 'back');
          o.r.style.opacity = k2;
          o.r.style.transform = `translate(${V ? 0 : (1 - k2) * 60}px, ${V ? (1 - k2) * 30 : 0}px)`;
          const done = tk > 0.05;
          o.b.textContent = done ? '✓' : o.b.textContent.replace('✓', '') || '';
          if (!done) o.b.textContent = String(rows.indexOf(o) + 1);
          o.b.style.background = done ? 'var(--accent)' : 'transparent';
          o.b.style.borderColor = done ? 'var(--accent)' : 'var(--line)';
          o.b.style.color = done ? 'var(--on-accent)' : 'var(--muted)';
          o.b.style.transform = `scale(${done ? 0.6 + 0.4 * tk : 1})`;
          o.r.style.borderColor = done ? 'var(--accent)' : 'var(--line)';
        });
      };
    },
  });

  /* ---------- j09: a line splits open to hold a second line ---------- */
  MG.add({
    id: 'j09-split-reveal', cat: 'Emphasis', title: 'Split reveal', dur: 4.2,
    desc: 'A big line sits whole, then is cut across its middle: the top half slides up, the bottom half slides down, and an accent band opens between them with a second line inside it.',
    props: { top: 'It looks simple.', inside: 'It took 40 hours.' },
    build(root, h, P) {
      const V = h.vertical(), { W } = area();
      const top = String(P.top ?? ''), ins = String(P.inside ?? '');
      const fs = fit(top, V ? 170 : 210, W, V ? 3 : 2), ifs = fit(ins, V ? 88 : 100, W - 120, V ? 3 : 2);
      const iLines = Math.max(1, Math.ceil(ins.length * 0.56 * ifs / (W - 120)));
      const Bh = Math.round(ifs * 1.25 * iLines + 56);
      const box = col(root, { justifyContent: 'center' });
      const wrap = h.el(box, 'div', '', '', { position: 'relative', textAlign: 'center' });
      const txt = { font: `700 ${fs}px/1.05 var(--font-head)`, letterSpacing: '-0.03em', textAlign: 'center' };
      const ghost = h.el(wrap, 'div', '', h.esc(top), Object.assign({ visibility: 'hidden' }, txt));
      const up = h.el(wrap, 'div', '', h.esc(top), Object.assign({ position: 'absolute', inset: 0, clipPath: 'inset(0 0 50% 0)' }, txt));
      const dn = h.el(wrap, 'div', '', h.esc(top), Object.assign({ position: 'absolute', inset: 0, clipPath: 'inset(50% 0 0 0)' }, txt));
      const band = h.el(wrap, 'div', '', '', { position: 'absolute', left: '-2%', right: '-2%', top: '50%', height: '0px', transform: 'translateY(-50%)', overflow: 'hidden', background: 'var(--accent)', color: 'var(--on-accent)' });
      const inner = h.el(band, 'div', '', h.esc(ins), { position: 'absolute', left: 0, right: 0, top: '50%', height: Bh + 'px', marginTop: -Bh / 2 + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 60px', boxSizing: 'border-box', font: `700 ${ifs}px/1.1 var(--font-head)`, letterSpacing: '-0.02em', textAlign: 'center' });
      const S0 = 1.3;
      return t => {
        const k0 = h.p(t, 0, 0.55);
        wrap.style.opacity = k0; wrap.style.transform = `translateY(${(1 - k0) * 30}px)`;
        const k = h.p(t, S0, 0.7, 'inOut');
        up.style.transform = `translateY(${-k * Bh / 2}px)`;
        dn.style.transform = `translateY(${k * Bh / 2}px)`;
        band.style.height = Bh * k + 'px';
        inner.style.opacity = h.clamp((k - 0.35) * 2.2);
      };
    },
  });

  /* ---------- j10: myth gets stamped out, fact lands ---------- */
  MG.add({
    id: 'j10-myth-stamp', cat: 'Compare', title: 'Myth stamped, fact lands', dur: 4.6,
    desc: 'A MYTH line sits on a card; a heavy rotated stamp slams onto it with a shake, a line strikes through the text and the card dims. Then the FACT card drops in solid accent underneath.',
    props: { mythLabel: 'Myth', myth: 'You need a big following to get clients.', stamp: 'Wrong', factLabel: 'Fact', fact: '300 right viewers beat 30,000 random ones.' },
    build(root, h, P) {
      const V = h.vertical(), { W } = area();
      const myth = String(P.myth ?? ''), fact = String(P.fact ?? '');
      const box = col(root, { gap: V ? '70px' : '56px' });
      const mc = h.el(box, 'div', '', '', { position: 'relative', boxSizing: 'border-box', padding: V ? '40px 40px 64px' : '36px 48px 56px', background: 'var(--card-2)', border: '3px solid var(--line)', borderRadius: '26px', display: 'flex', flexDirection: 'column', gap: '16px' });
      pill(mc, P.mythLabel || 'Myth', { background: 'var(--card)', color: 'var(--muted)', border: '3px solid var(--line)' });
      const mt = h.el(mc, 'div', '', '', { font: `600 ${fit(myth, V ? 92 : 96, W - 100, V ? 4 : 2)}px/1.14 var(--font-head)`, letterSpacing: '-0.015em' });
      const ms = h.el(mt, 'span', '', h.esc(myth), { backgroundImage: 'linear-gradient(var(--accent), var(--accent))', backgroundRepeat: 'no-repeat', backgroundPosition: '0 58%', backgroundSize: '0% 0.1em' });
      const stText = String(P.stamp || 'Wrong').toUpperCase();
      const sfs = fit(stText, V ? 92 : 100, W * 0.5, 1, 0.7);
      const stamp = h.el(mc, 'div', '', h.esc(stText), { position: 'absolute', right: V ? '24px' : '40px', bottom: V ? '-46px' : '-40px', padding: '4px 28px', border: '9px solid var(--accent)', borderRadius: '14px', color: 'var(--accent)', background: 'var(--card)', font: `700 ${sfs}px/1.15 var(--font-head)`, letterSpacing: '0.06em', whiteSpace: 'nowrap', transform: 'rotate(-8deg)', opacity: 0, zIndex: 3 });
      const fc = h.el(box, 'div', '', '', { boxSizing: 'border-box', padding: V ? '40px' : '36px 48px', background: 'var(--accent)', color: 'var(--on-accent)', borderRadius: '26px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 30px 60px -34px var(--shadow)' });
      pill(fc, P.factLabel || 'Fact', { background: 'var(--on-accent)', color: 'var(--accent)' });
      h.el(fc, 'div', '', h.esc(fact), { font: `700 ${fit(fact, V ? 108 : 116, W - 100, V ? 4 : 2)}px/1.1 var(--font-head)`, letterSpacing: '-0.02em' });
      const ST = 1.3, SK = ST + 0.22, FT = 2.4;
      return t => {
        const k0 = h.p(t, 0, 0.5);
        mc.style.opacity = k0 * (1 - 0.35 * h.p(t, SK, 0.4)); mc.style.transform = `translateY(${(1 - k0) * 28}px)`;
        const k = h.p(t, ST, 0.2, 'in'), after = t - ST - 0.2;
        const shake = after > 0 ? Math.sin(after * 90) * 7 * Math.max(0, 1 - after / 0.3) : 0;
        stamp.style.opacity = h.clamp(k * 4);
        stamp.style.transform = `translate(${shake}px, ${shake * 0.5}px) rotate(-8deg) scale(${1 + 1.1 * (1 - k)})`;
        ms.style.backgroundSize = `${h.p(t, SK, 0.35, 'inOut') * 100}% 0.1em`;
        const f = h.p(t, FT, 0.5, 'back');
        fc.style.opacity = h.clamp(f * 3);
        fc.style.transform = `translateY(${(1 - f) * 70}px) scale(${0.92 + 0.08 * f})`;
      };
    },
  });
})();
