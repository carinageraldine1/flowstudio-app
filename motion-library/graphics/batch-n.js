/* Batch N: text straight on the face video (no card, no background box).
 * Big, centred, high-contrast words in the upper third of a 9:16 frame (stage y ~280-700), readable on any
 * footage via an outer outline (paint-order stroke) plus a short hard shadow. Colours: theme variables only.
 * build() creates the DOM once; update(t) is a pure function of t. Everything is readable by ~0.8 s and holds. */
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  // block that holds the text: upper third in 9:16, centred otherwise
  function block(root, h, gap = 0) {
    const v = h.vertical();
    return h.el(root, 'div', '', '', {
      position: 'absolute', left: '0', right: '0', top: v ? '190px' : '0', height: v ? '440px' : '100%',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: gap + 'px',
    });
  }
  // display text with outline + hard shadow so it reads on any video. size in px, colour is a CSS colour/var
  function txt(parent, h, text, size, colour = 'var(--ink)', extra = {}) {
    const n = h.el(parent, 'div', '', h.esc(text), Object.assign({
      display: 'inline-block', whiteSpace: 'nowrap', font: `900 ${size}px/1.02 var(--font-head)`, letterSpacing: '-0.02em',
      color: colour, WebkitTextStroke: '0.13em var(--bg)', paintOrder: 'stroke fill', strokeLinejoin: 'round',
      textShadow: '0 0.04em 0.06em color-mix(in srgb, var(--bg) 85%, transparent)',
    }, extra));
    n._base = size; return n;
  }
  // shrink each element's font until it fits W (called after build and again when fonts arrive)
  function fitAll(els, W) {
    els.forEach(e => {
      e.style.fontSize = e._base + 'px';
      const w = e.scrollWidth;
      if (w > W) e.style.fontSize = Math.max(40, Math.floor(e._base * W / w)) + 'px';
    });
  }
  function autofit(root, els) {
    const run = () => fitAll(els, Math.max(300, root.clientWidth - 60));
    run();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  }

  /* n01: one huge word slams in */
  MG.add({
    id: 'n01-slam-word', cat: 'Text', title: 'Slam word', dur: 3.5,
    desc: 'One huge word slams in from big to size with a hard stop; optional small line rises under it.',
    props: { word: 'STOP', sub: 'doing this' },
    build(root, h, P) {
      const b = block(root, h, 6);
      const w = txt(b, h, P.word, 280); const s = P.sub ? txt(b, h, P.sub, 84, 'var(--accent)') : null;
      autofit(root, s ? [w, s] : [w]);
      return t => {
        const k = h.p(t, 0.05, 0.3, 'back');
        w.style.opacity = clamp(h.p(t, 0.05, 0.12, 'lin') * 1.5);
        w.style.transform = `scale(${1 + 0.9 * (1 - k)})`;
        if (s) h.rise(s, h.p(t, 0.4, 0.35), 24);
      };
    },
  });

  /* n02: two stacked lines, key word in accent */
  MG.add({
    id: 'n02-stack-key', cat: 'Text', title: 'Stack with key word', dur: 3.5,
    desc: 'Small lead-in line rises, then the key word lands big underneath in the accent colour.',
    props: { lead: 'You are losing', key: 'CLIENTS' },
    build(root, h, P) {
      const b = block(root, h, 4);
      const a = txt(b, h, P.lead, 120); const k = txt(b, h, P.key, 260, 'var(--accent)');
      autofit(root, [a, k]);
      return t => {
        h.rise(a, h.p(t, 0.05, 0.3), 36);
        const q = h.p(t, 0.25, 0.3, 'back');
        k.style.opacity = clamp(h.p(t, 0.25, 0.1, 'lin') * 1.5);
        k.style.transform = `scale(${1 + 0.5 * (1 - q)})`;
      };
    },
  });

  /* n03: phrase word by word, last word accent */
  MG.add({
    id: 'n03-word-by-word', cat: 'Text', title: 'Word by word', dur: 4,
    desc: 'A short phrase appears one word at a time (centred, wraps to 2-3 lines); the last word is accent.',
    props: { text: 'Nobody tells you this' },
    build(root, h, P) {
      const b = block(root, h);
      const words = String(P.text).split(/\s+/).filter(Boolean);
      const wrap = h.el(b, 'div', '', '', { width: Math.max(300, root.clientWidth - 60) + 'px', textAlign: 'center', font: '900 150px/1.04 var(--font-head)', letterSpacing: '-0.02em' });
      const sp = words.map((w, i) => {
        const e = txt(wrap, h, w, 150, i === words.length - 1 ? 'var(--accent)' : 'var(--ink)', { margin: '0 0.1em', whiteSpace: 'nowrap' });
        e.style.font = 'inherit'; e.style.letterSpacing = '-0.02em'; return e;
      });
      const run = () => {
        let s = 150; wrap.style.fontSize = s + 'px';
        while (s > 96 && wrap.scrollHeight > 420) { s -= 6; wrap.style.fontSize = s + 'px'; }
        let m = 0; sp.forEach(e => { m = Math.max(m, e.scrollWidth); });
        if (m > wrap.clientWidth) wrap.style.fontSize = Math.floor(s * wrap.clientWidth / m) + 'px';
      };
      run(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
      const step = Math.min(0.16, 0.5 / sp.length);
      return t => sp.forEach((e, i) => {
        const k = h.p(t, 0.05 + i * step, 0.25, 'back');
        e.style.opacity = clamp(k * 2); e.style.transform = `translateY(${(1 - k) * 40}px)`;
      });
    },
  });

  /* n04: highlighter block wipes behind a word */
  MG.add({
    id: 'n04-highlight-word', cat: 'Text', title: 'Highlighted word', dur: 3.5,
    desc: 'Lead-in line, then the key word wipes in on an accent highlighter bar with on-accent text.',
    props: { lead: 'The only thing that is', key: 'FREE' },
    build(root, h, P) {
      const b = block(root, h, 14);
      const a = txt(b, h, P.lead, 100);
      const wrap = h.el(b, 'div', '', '', { display: 'inline-block', position: 'relative', padding: '0.02em 0.28em 0.08em', background: 'var(--accent)', borderRadius: '0.08em' });
      const k = h.el(wrap, 'div', '', h.esc(P.key), { display: 'inline-block', whiteSpace: 'nowrap', font: '900 220px/1.02 var(--font-head)', letterSpacing: '-0.02em', color: 'var(--on-accent)' });
      k._base = 220;
      wrap.style.fontSize = '220px';
      const fit = () => { k.style.fontSize = '220px'; const w = k.scrollWidth + 0.56 * 220, W = Math.max(300, root.clientWidth - 60); if (w > W) { const f = Math.floor(220 * W / w); k.style.fontSize = f + 'px'; wrap.style.fontSize = f + 'px'; } };
      const a2 = [a]; autofit(root, a2);
      fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      return t => {
        h.rise(a, h.p(t, 0.05, 0.3), 30);
        const k2 = h.p(t, 0.25, 0.4, 'inOut');
        wrap.style.clipPath = `inset(-10% ${(1 - k2) * 100}% -10% 0)`;
      };
    },
  });

  /* n05: underline draws under the phrase */
  MG.add({
    id: 'n05-underline-draw', cat: 'Text', title: 'Underline draw', dur: 3.5,
    desc: 'A phrase rises in and a thick accent underline draws left to right beneath it.',
    props: { text: 'Free first call' },
    build(root, h, P) {
      const b = block(root, h);
      const wrap = h.el(b, 'div', '', '', { display: 'inline-block', position: 'relative', paddingBottom: '0.12em' });
      const w = txt(wrap, h, P.text, 210);
      const u = h.el(wrap, 'div', '', '', { position: 'absolute', left: '0', right: '0', bottom: '0', height: '0.1em', background: 'var(--accent)', transformOrigin: 'left center', borderRadius: '0.05em', boxShadow: '0 0 0 0.035em var(--bg)' });
      const run = () => { wrap.style.fontSize = '210px'; fitAll([w], Math.max(300, root.clientWidth - 60)); wrap.style.fontSize = w.style.fontSize; };
      run(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
      return t => { h.rise(w, h.p(t, 0.05, 0.3), 40); u.style.transform = `scaleX(${h.p(t, 0.3, 0.45, 'inOut')})`; };
    },
  });

  /* n06: outlined word fills with accent */
  MG.add({
    id: 'n06-outline-fill', cat: 'Text', title: 'Outline fill', dur: 3.5,
    desc: 'The word appears as an outline, then fills with the accent colour left to right.',
    props: { word: 'GROW', sub: 'your business' },
    build(root, h, P) {
      const b = block(root, h, 8);
      const cell = h.el(b, 'div', '', '', { display: 'inline-grid', position: 'relative' });
      const base = { gridArea: '1/1', display: 'inline-block', whiteSpace: 'nowrap', font: '900 280px/1.02 var(--font-head)', letterSpacing: '-0.02em' };
      const o = h.el(cell, 'div', '', h.esc(P.word), Object.assign({ color: 'transparent', WebkitTextStroke: '0.045em var(--ink)', filter: 'drop-shadow(0 0.035em 0 var(--bg))' }, base));
      const f = h.el(cell, 'div', '', h.esc(P.word), Object.assign({ color: 'var(--accent)', WebkitTextStroke: '0.13em var(--bg)', paintOrder: 'stroke fill', strokeLinejoin: 'round' }, base));
      o._base = f._base = 280;
      const s = P.sub ? txt(b, h, P.sub, 80) : null;
      const run = () => { cell.style.fontSize = '280px'; o.style.fontSize = f.style.fontSize = '280px'; const w = o.scrollWidth, W = Math.max(300, root.clientWidth - 60); if (w > W) o.style.fontSize = f.style.fontSize = Math.floor(280 * W / w) + 'px'; };
      run(); if (s) autofit(root, [s]); if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
      return t => {
        o.style.opacity = f.style.opacity = clamp(h.p(t, 0.05, 0.2, 'lin') * 1.5);
        o.style.transform = f.style.transform = `scale(${1 + 0.3 * (1 - h.p(t, 0.05, 0.3))})`;
        f.style.clipPath = `inset(-0.2em ${(1 - h.p(t, 0.3, 0.45, 'inOut')) * 100}% -0.2em -0.2em)`;
        if (s) h.rise(s, h.p(t, 0.45, 0.3), 24);
      };
    },
  });

  /* n07: old word struck through, replacement lands */
  MG.add({
    id: 'n07-strike-replace', cat: 'Text', title: 'Strike and replace', dur: 4,
    desc: 'The wrong word gets struck through and dims; the right word slams in beneath it in accent.',
    props: { old: 'CHEAP', now: 'VALUE' },
    build(root, h, P) {
      const b = block(root, h, 28);
      const wrap = h.el(b, 'div', '', '', { display: 'inline-block', position: 'relative' });
      const o = txt(wrap, h, P.old, 150);
      const line = h.el(wrap, 'div', '', '', { position: 'absolute', left: '-3%', width: '106%', top: '52%', height: '0.1em', background: 'var(--accent)', transformOrigin: 'left center', boxShadow: '0 0 0 0.035em var(--bg)', fontSize: '150px' });
      const n = txt(b, h, P.now, 220, 'var(--accent)');
      const run = () => { fitAll([o, n], Math.max(300, root.clientWidth - 60)); wrap.style.fontSize = o.style.fontSize; line.style.fontSize = o.style.fontSize; };
      run(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
      return t => {
        h.rise(o, h.p(t, 0.05, 0.25), 30);
        line.style.transform = `scaleX(${h.p(t, 0.3, 0.25, 'out')})`;
        o.style.opacity = Math.min(h.p(t, 0.05, 0.25, 'lin') * 1.5, 1) * (1 - 0.15 * h.p(t, 0.5, 0.2, 'lin'));
        const q = h.p(t, 0.5, 0.3, 'back');
        n.style.opacity = clamp(h.p(t, 0.5, 0.1, 'lin') * 1.5);
        n.style.transform = `scale(${1 + 0.5 * (1 - q)})`;
      };
    },
  });

  /* n08: three words pop one under the other */
  MG.add({
    id: 'n08-three-pop', cat: 'Text', title: 'Three-word pop', dur: 3.5,
    desc: 'Three short words pop in one after another, stacked; the middle one is accent.',
    props: { a: 'Fast.', b: 'Clean.', c: 'Done.' },
    build(root, h, P) {
      const b = block(root, h, 0);
      const ws = [txt(b, h, P.a, 128), txt(b, h, P.b, 128, 'var(--accent)'), txt(b, h, P.c, 128)];
      autofit(root, ws);
      return t => ws.forEach((e, i) => {
        const k = h.p(t, 0.05 + i * 0.18, 0.3, 'back');
        e.style.opacity = clamp(h.p(t, 0.05 + i * 0.18, 0.1, 'lin') * 1.5);
        e.style.transform = `scale(${0.5 + 0.5 * k})`;
      });
    },
  });

  /* n09: question text + huge question mark punch */
  MG.add({
    id: 'n09-question-punch', cat: 'Text', title: 'Question punch', dur: 3.5,
    desc: 'A short question line rises, then a huge accent question mark punches in beneath it.',
    props: { text: 'Sound familiar', mark: '?' },
    build(root, h, P) {
      const b = block(root, h, 0);
      const a = txt(b, h, P.text, 124); const q = txt(b, h, P.mark || '?', 240, 'var(--accent)', { lineHeight: '0.9' });
      autofit(root, [a, q]);
      return t => {
        h.rise(a, h.p(t, 0.05, 0.3), 36);
        const k = h.p(t, 0.3, 0.3, 'back');
        q.style.opacity = clamp(h.p(t, 0.3, 0.1, 'lin') * 1.5);
        q.style.transform = `scale(${1 + 0.9 * (1 - k)}) rotate(${(1 - k) * -12}deg)`;
      };
    },
  });

  /* n10: NOT + crossed-out word */
  MG.add({
    id: 'n10-not-crossed', cat: 'Text', title: 'NOT crossed word', dur: 4,
    desc: 'NOT in accent, then the wrong word with a diagonal slash drawn through it; optional line below.',
    props: { not: 'NOT', word: 'AGENCY', sub: 'a system that runs itself' },
    build(root, h, P) {
      const b = block(root, h, 4);
      const nt = txt(b, h, P.not, 120, 'var(--accent)');
      const wrap = h.el(b, 'div', '', '', { display: 'inline-block', position: 'relative' });
      const w = txt(wrap, h, P.word, 230);
      const slash = h.el(wrap, 'div', '', '', { position: 'absolute', left: '-4%', width: '108%', top: '50%', height: '0.09em', background: 'var(--accent)', transformOrigin: 'left center', boxShadow: '0 0 0 0.035em var(--bg)', fontSize: '230px' });
      const s = P.sub ? txt(b, h, P.sub, 60) : null;
      const els = [nt, w]; if (s) els.push(s);
      const run = () => { fitAll(els, Math.max(300, root.clientWidth - 90)); wrap.style.fontSize = slash.style.fontSize = w.style.fontSize; };
      run(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
      return t => {
        h.rise(nt, h.p(t, 0.05, 0.25), 24);
        h.rise(w, h.p(t, 0.2, 0.25), 30);
        slash.style.transform = `rotate(-7deg) scaleX(${h.p(t, 0.5, 0.3, 'out')})`;
        if (s) h.rise(s, h.p(t, 0.8, 0.3), 20);
      };
    },
  });
})();
