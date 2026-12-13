/* Batch V: big, centred, phone-readable text templates for CTAs, questions and labels.
 * Rules: main text >= 96px, secondary >= 44px, centred, shrinks to fit, readable by 0.8 s, still hold at the end.
 * Colours from theme variables only. build() creates DOM once; update(t) is pure. */
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const HEAD = '800 1px/1.05 var(--font-head)';
  // centred column that fills the root
  function stage(root, h, gap = 40) {
    return h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: gap + 'px', padding: '0 40px', boxSizing: 'border-box' });
  }
  const dims = root => ({ W: (root.clientWidth || 960) - 100, H: root.clientHeight || 1500 });
  // shrink font until the (wrapping) block fits maxW x maxH
  function fit(el, maxW, maxH, max, min) {
    el.style.width = maxW + 'px'; el.style.maxWidth = '100%';
    if (maxH < 420) min = Math.min(min, 64);
    let s = max; el.style.fontSize = s + 'px';
    while (s > min && (el.scrollWidth > maxW + 1 || el.offsetHeight > maxH)) { s -= 4; el.style.fontSize = s + 'px'; }
  }
  const head = (parent, h, txt, st = {}) => h.el(parent, 'div', '', h.esc(txt), Object.assign({ fontFamily: 'var(--font-head)', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.05, textAlign: 'center', color: 'var(--ink)' }, st));
  const sub = (parent, h, txt, st = {}) => h.el(parent, 'div', '', h.esc(txt), Object.assign({ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: '48px', lineHeight: 1.15, color: 'var(--muted)', textAlign: 'center', maxWidth: '100%' }, st));
  // split text into inline-block word spans
  function words(parent, h, txt, st = {}) {
    return String(txt).split(/\s+/).filter(Boolean).map(w => h.el(parent, 'span', '', h.esc(w), Object.assign({ display: 'inline-block', marginRight: '0.22em' }, st)));
  }

  /* v01: big text + pill button that presses */
  MG.add({
    id: 'v01-cta-button', cat: 'Text', title: 'CTA with pressing button', dur: 4,
    desc: 'Big centred line rises in, then a solid pill button pops in and gets pressed once.',
    props: { text: 'Want this for your business?', button: 'Book a free call' },
    build(root, h, P) {
      const { W, H } = dims(root); const s = stage(root, h, 70);
      const t1 = head(s, h, P.text); fit(t1, W, H * 0.4, 170, 96);
      const btn = h.el(s, 'div', '', h.esc(P.button), { background: 'var(--accent)', color: 'var(--on-accent)', fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '68px', letterSpacing: '-0.02em', padding: '36px 72px', borderRadius: '999px', maxWidth: W + 'px', boxSizing: 'border-box', whiteSpace: 'nowrap' });
      let bs = 68; while (bs > 44 && btn.scrollWidth > W) { bs -= 2; btn.style.fontSize = bs + 'px'; }
      return t => {
        h.rise(t1, h.p(t, 0.05, 0.45), 50);
        const k = h.p(t, 0.45, 0.4, 'back');
        const press = Math.sin(clamp((t - 1.5) / 0.35) * Math.PI);
        btn.style.opacity = clamp(k * 2);
        btn.style.transform = `scale(${(0.7 + 0.3 * k) * (1 - 0.07 * press)})`;
      };
    },
  });

  /* v02: comment keyword */
  MG.add({
    id: 'v02-comment-word', cat: 'Text', title: 'Comment keyword', dur: 4,
    desc: 'Comment, then the keyword slams in as a big accent sticker, then a line saying what they get.',
    props: { lead: 'Comment', word: 'GUIDE', after: 'and I will send it to you' },
    build(root, h, P) {
      const { W, H } = dims(root); const s = stage(root, h, 50);
      const a = head(s, h, P.lead, { fontSize: '110px' });
      const box = h.el(s, 'div', '', '', { background: 'var(--accent)', borderRadius: '36px', padding: '30px 64px', maxWidth: W + 'px', boxSizing: 'border-box' });
      const w = head(box, h, String(P.word).toUpperCase(), { color: 'var(--on-accent)', whiteSpace: 'nowrap', width: 'auto' });
      let fs = 230; w.style.fontSize = fs + 'px'; while (fs > 96 && w.scrollWidth + 128 > W) { fs -= 4; w.style.fontSize = fs + 'px'; }
      const b = sub(s, h, P.after, { color: 'var(--ink)', fontSize: '56px' });
      return t => {
        h.rise(a, h.p(t, 0.05, 0.4), 40);
        const k = h.p(t, 0.35, 0.45, 'back');
        box.style.opacity = clamp(k * 2); box.style.transform = `scale(${1.5 - 0.5 * k}) rotate(${-3 * k}deg)`;
        h.rise(b, h.p(t, 0.8, 0.45), 30);
      };
    },
  });

  /* v03: big question mark + question */
  MG.add({
    id: 'v03-big-question', cat: 'Text', title: 'Question with big ?', dur: 4,
    desc: 'A giant accent question mark pops in above the question, which rises in line by line.',
    props: { question: 'Do you actually know what your clients are paying for?' },
    build(root, h, P) {
      const { W, H } = dims(root); const s = stage(root, h, 20);
      const q = head(s, h, '?', { color: 'var(--accent)', fontSize: Math.min(460, H * 0.26) + 'px', lineHeight: 0.85 });
      const t1 = head(s, h, P.question); fit(t1, W, H * 0.5, 140, 96);
      return t => {
        const k = h.p(t, 0.05, 0.5, 'back');
        q.style.opacity = clamp(k * 2); q.style.transform = `scale(${0.4 + 0.6 * k}) rotate(${(1 - k) * -14}deg)`;
        h.rise(t1, h.p(t, 0.4, 0.45), 50);
      };
    },
  });

  /* v04: label chip + headline slam */
  MG.add({
    id: 'v04-label-headline', cat: 'Text', title: 'Label chip + headline', dur: 4,
    desc: 'An accent label chip drops in, then the headline lands word by word; last word turns accent.',
    props: { label: 'Mistake 1', headline: 'You price by the hour' },
    build(root, h, P) {
      const { W, H } = dims(root); const s = stage(root, h, 56);
      const chip = h.el(s, 'div', '', h.esc(String(P.label).toUpperCase()), { background: 'var(--accent)', color: 'var(--on-accent)', fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '56px', letterSpacing: '0.02em', padding: '16px 40px', borderRadius: '999px', maxWidth: W + 'px', boxSizing: 'border-box' });
      const t1 = head(s, h, ''); const ws = words(t1, h, P.headline);
      if (ws.length > 1) ws[ws.length - 1].style.color = 'var(--accent)';
      fit(t1, W, H * 0.5, 190, 96);
      return t => {
        h.pop(chip, h.p(t, 0.05, 0.35, 'back'));
        ws.forEach((w, i) => { const k = h.p(t, 0.35 + i * 0.14, 0.3, 'back'); w.style.opacity = clamp(k * 2); w.style.transform = `translateY(${(1 - k) * 60}px)`; });
      };
    },
  });

  /* v05: quote + attribution */
  MG.add({
    id: 'v05-quote-attrib', cat: 'Text', title: 'Quote with attribution', dur: 4.5,
    desc: 'Big accent quote mark, the quote rises in, then an accent bar draws and the attribution slides up.',
    props: { quote: 'Clarity beats clever, every time.', who: 'Maria, founder' },
    build(root, h, P) {
      const { W, H } = dims(root); const s = stage(root, h, 34);
      const m = head(s, h, '“', { color: 'var(--accent)', fontSize: '300px', lineHeight: 0.7, height: '170px' });
      const q = head(s, h, P.quote); fit(q, W, H * 0.4, 150, 96);
      const bar = h.el(s, 'div', '', '', { width: '160px', height: '10px', background: 'var(--accent)', borderRadius: '5px', transformOrigin: 'center' });
      const who = sub(s, h, P.who, { color: 'var(--ink)', fontSize: '56px', fontWeight: 700 });
      return t => {
        h.pop(m, h.p(t, 0, 0.35, 'back'));
        h.rise(q, h.p(t, 0.25, 0.5), 50);
        bar.style.transform = `scaleX(${h.p(t, 0.8, 0.35)})`;
        h.rise(who, h.p(t, 0.95, 0.4), 30);
      };
    },
  });

  /* v06: save this */
  MG.add({
    id: 'v06-save-this', cat: 'Text', title: 'Save this reminder', dur: 3.5,
    desc: 'A bookmark icon pops in and fills with accent, SAVE THIS slams in under it with a short reason line.',
    props: { text: 'Save this', reason: 'you will need it later' },
    build(root, h, P) {
      const { W, H } = dims(root); const s = stage(root, h, 44);
      const ic = h.svg(null, 'svg', { viewBox: '0 0 100 130', width: Math.min(260, H * 0.15), height: Math.min(338, H * 0.195) }); s.appendChild(ic);
      const bm = h.svg(ic, 'path', { d: 'M18 10 H82 V118 L50 92 L18 118 Z', fill: 'var(--accent)', 'fill-opacity': 0, stroke: 'var(--accent)', 'stroke-width': 9, 'stroke-linejoin': 'round' });
      const t1 = head(s, h, String(P.text).toUpperCase()); fit(t1, W, H * 0.25, 200, 96);
      const r = sub(s, h, P.reason);
      return t => {
        const k = h.p(t, 0.05, 0.45, 'back');
        ic.style.opacity = clamp(k * 2); ic.style.transform = `scale(${0.4 + 0.6 * k})`;
        bm.setAttribute('fill-opacity', h.p(t, 0.5, 0.3));
        const k2 = h.p(t, 0.3, 0.35, 'back'); t1.style.opacity = clamp(k2 * 2); t1.style.transform = `scale(${1.3 - 0.3 * k2})`;
        h.rise(r, h.p(t, 0.65, 0.4), 30);
      };
    },
  });

  /* v07: part 2 teaser */
  MG.add({
    id: 'v07-part-two', cat: 'Text', title: 'Part 2 teaser', dur: 3.5,
    desc: 'A small lead line, then PART 2 ? slams in huge with the question mark in accent, and a comment prompt.',
    props: { lead: 'Want the', big: 'Part 2', ask: 'Comment YES' },
    build(root, h, P) {
      const { W, H } = dims(root); const s = stage(root, h, 24);
      const a = sub(s, h, P.lead, { color: 'var(--ink)', fontSize: '84px', fontWeight: 800, fontFamily: 'var(--font-head)' });
      const row = h.el(s, 'div', '', '', { display: 'flex', alignItems: 'baseline', justifyContent: 'center', whiteSpace: 'nowrap', fontFamily: 'var(--font-head)', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1 });
      const big = h.el(row, 'span', '', h.esc(String(P.big).toUpperCase())); const qm = h.el(row, 'span', '', '?', { color: 'var(--accent)' });
      let fs = 300; row.style.fontSize = fs + 'px'; while (fs > 120 && row.scrollWidth > W) { fs -= 6; row.style.fontSize = fs + 'px'; }
      const b = h.el(s, 'div', '', h.esc(P.ask), { background: 'var(--accent)', color: 'var(--on-accent)', fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '60px', padding: '22px 52px', borderRadius: '999px', marginTop: '30px', maxWidth: W + 'px', boxSizing: 'border-box' });
      return t => {
        h.rise(a, h.p(t, 0.05, 0.35), 30);
        const k = h.p(t, 0.3, 0.4, 'back'); big.style.opacity = clamp(k * 2); big.style.display = 'inline-block'; big.style.transform = `scale(${1.4 - 0.4 * k})`;
        const k2 = h.p(t, 0.6, 0.35, 'back'); qm.style.opacity = clamp(k2 * 2); qm.style.display = 'inline-block'; qm.style.transform = `scale(${0.3 + 0.7 * k2}) rotate(${(1 - k2) * 20}deg)`;
        h.pop(b, h.p(t, 0.95, 0.35, 'back'));
      };
    },
  });

  /* v08: tilted sticker */
  MG.add({
    id: 'v08-tilted-sticker', cat: 'Text', title: 'Tilted sticker', dur: 3.5,
    desc: 'An accent sticker tilted -4 degrees slaps onto the frame with the key phrase; a small line sits under it.',
    props: { phrase: 'No more guessing', note: 'here is the system' },
    build(root, h, P) {
      const { W, H } = dims(root); const s = stage(root, h, 60);
      const st = h.el(s, 'div', '', '', { background: 'var(--accent)', borderRadius: '30px', padding: '56px 52px', width: W + 'px', maxWidth: '100%', boxSizing: 'border-box', border: '8px solid var(--ink)' });
      const t1 = head(st, h, P.phrase, { color: 'var(--on-accent)', margin: '0 auto' }); fit(t1, W - 104 - 16 - 120, H * 0.45, 150, 72);
      const n = sub(s, h, P.note, { color: 'var(--ink)', fontSize: '56px' });
      return t => {
        const k = h.p(t, 0.05, 0.45, 'back');
        st.style.opacity = clamp(k * 2); st.style.transform = `rotate(${-4 * k - (1 - k) * 8}deg) scale(${1.5 - 0.5 * k})`;
        h.rise(n, h.p(t, 0.7, 0.4), 30);
      };
    },
  });

  /* v09: headline + sub slide up */
  MG.add({
    id: 'v09-headline-sub', cat: 'Text', title: 'Headline + sub', dur: 4,
    desc: 'Headline wipes up out of a mask, an accent underline draws, then the sub line slides up beneath.',
    props: { headline: 'Your offer is the problem', sub: 'Not your ads. Not your price.' },
    build(root, h, P) {
      const { W, H } = dims(root); const s = stage(root, h, 44);
      const mask = h.el(s, 'div', '', '', { overflow: 'hidden', padding: '0 0 14px', width: W + 'px', maxWidth: '100%' });
      const t1 = head(mask, h, P.headline); fit(t1, W, H * 0.5, 190, 96);
      const ul = h.el(s, 'div', '', '', { width: '55%', height: '14px', background: 'var(--accent)', borderRadius: '7px', transformOrigin: 'left', marginTop: '-10px' });
      const b = sub(s, h, P.sub, { color: 'var(--ink)', fontSize: '52px', width: W + 'px' });
      return t => {
        const k = h.p(t, 0.05, 0.5); t1.style.transform = `translateY(${(1 - k) * 115}%)`;
        ul.style.transform = `scaleX(${h.p(t, 0.6, 0.4, 'inOut')})`;
        h.rise(b, h.p(t, 0.9, 0.45), 50);
      };
    },
  });

  /* v10: ? flips to ! */
  MG.add({
    id: 'v10-question-answer', cat: 'Text', title: 'Question to answer flip', dur: 4.5,
    desc: 'A question with a big accent ? ; then the ? flips to a ! and the question swaps to the answer.',
    props: { question: 'Why do leads go cold?', answer: 'You replied too late' },
    build(root, h, P) {
      const { W, H } = dims(root); const s = stage(root, h, 24);
      const mk = head(s, h, '?', { color: 'var(--accent)', fontSize: Math.min(420, H * 0.24) + 'px', lineHeight: 0.9 });
      const box = h.el(s, 'div', '', '', { position: 'relative', width: W + 'px', maxWidth: '100%', height: H * 0.34 + 'px' });
      const mid = { position: 'absolute', left: 0, right: 0, top: '50%' };
      const q = head(box, h, P.question, Object.assign({ width: W + 'px' }, mid)); fit(q, W, H * 0.32, 130, 96);
      const a = head(box, h, P.answer, Object.assign({ width: W + 'px' }, mid)); fit(a, W, H * 0.32, 150, 96);
      return t => {
        const k = h.p(t, 0.05, 0.45, 'back'); const f = h.p(t, 1.9, 0.5, 'inOut');
        q.style.opacity = clamp(k * 2) * (1 - clamp(f * 2.5)); q.style.transform = `translateY(calc(-50% + ${(1 - k) * 50 - f * 40}px))`;
        a.style.opacity = clamp((f - 0.4) * 2.5); a.style.transform = `translateY(calc(-50% + ${(1 - clamp((f - 0.3) / 0.7)) * 50}px))`;
        // flip the mark: ? shrinks horizontally, becomes ! , grows back
        const fl = h.p(t, 1.8, 0.5, 'inOut');
        mk.textContent = fl > 0.5 ? '!' : '?';
        mk.style.opacity = clamp(k * 2);
        mk.style.transform = `scale(${(0.4 + 0.6 * k)}) scaleX(${Math.abs(1 - 2 * fl) * (1 - 0.0) || 0.02})`;
      };
    },
  });
})();
