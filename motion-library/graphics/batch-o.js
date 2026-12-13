/* Batch O: full-screen word cards. One phrase, huge, centred, poster-like (voice continues over it).
 * Vertical 9:16 first. Text is fitted to the width (shrinks, never overflows); sizes start at 140-260px
 * for display words and never go below 44px for secondary text. Motion: rise, slam, wipe, strike, colour flip.
 * Fully readable by ~0.8 s, still hold until the end. */
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const HEAD = (px, w = 900) => ({ fontFamily: 'var(--font-head)', fontWeight: String(w), fontSize: px + 'px', lineHeight: '1.02', letterSpacing: '-0.02em', whiteSpace: 'nowrap', display: 'inline-block', color: 'var(--ink)' });
  const words = (s, sep) => String(s ?? '').split(sep).map(x => x.trim()).filter(Boolean);

  // centred full-frame column + a fitting registry (fit runs at build and again once fonts have loaded)
  function stage(root, h, gap = 0) {
    const s = h.el(root, 'div', '', '', { position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 44px', boxSizing: 'border-box', gap: gap + 'px', overflow: 'hidden' });
    const jobs = [];
    const avail = () => (s.clientWidth || 960) - 88;
    s.fitW = (el, max, min = 56, extra = 0) => { jobs.push(() => { let f = max; el.style.fontSize = f + 'px'; while (el.offsetWidth + extra * f > avail() && f > min) { f = Math.floor(f * 0.94); el.style.fontSize = f + 'px'; } }); };
    s.fitBlock = (el, max, min, maxH) => { jobs.push(() => { let f = max; el.style.fontSize = f + 'px'; const H = maxH(); while ((el.scrollHeight > H || el.scrollWidth > el.clientWidth + 1) && f > min) { f = Math.floor(f * 0.94); el.style.fontSize = f + 'px'; } }); };
    s.fit = () => jobs.forEach(j => j());
    s.fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => s.fit());
    s.H = () => s.clientHeight || 1000;
    return s;
  }

  /* o01: 1-3 words, one per line, each slams in; last word in accent */
  MG.add({
    id: 'o01-slam-word', cat: 'Text', title: 'Slam words', dur: 3.5,
    desc: 'One to three huge words, one per line, each slams in from oversize. Last word in the accent colour.',
    props: { text: 'Hooks|decide|everything' },
    build(root, h, P) {
      const S = stage(root, h);
      const ws = words(P.text, '|').slice(0, 3);
      const els = ws.map((w, i) => { const e = h.el(S, 'div', '', h.esc(w), HEAD(260)); if (i === ws.length - 1) e.style.color = 'var(--accent)'; S.fitW(e, 260); return e; });
      S.fit();
      return t => els.forEach((e, i) => {
        const k = h.p(t, 0.05 + i * 0.22, 0.3, 'out');
        e.style.opacity = clamp(k * 3); e.style.transform = `scale(${1 + 0.2 * (1 - k)})`;
      });
    },
  });

  /* o02: small setup line over one huge line */
  MG.add({
    id: 'o02-small-big', cat: 'Text', title: 'Small line, huge line', dur: 3.5,
    desc: 'A small setup line rises in, then the huge payoff line slams up under it in the accent colour with a short underline.',
    props: { small: 'Stop chasing views.', big: 'Chase buyers' },
    build(root, h, P) {
      const S = stage(root, h, 28);
      const a = h.el(S, 'div', '', h.esc(P.small), Object.assign(HEAD(60, 700), { color: 'var(--muted)' }));
      const b = h.el(S, 'div', '', h.esc(P.big), Object.assign(HEAD(240), { color: 'var(--accent)' }));
      const u = h.el(S, 'div', '', '', { height: '14px', width: '70%', background: 'var(--ink)', borderRadius: '7px', transformOrigin: 'left', marginTop: '8px' });
      S.fitW(a, 60, 44); S.fitW(b, 240); S.fit();
      return t => {
        h.rise(a, h.p(t, 0.05, 0.35), 30);
        const k = h.p(t, 0.3, 0.35, 'out');
        b.style.opacity = clamp(k * 3); b.style.transform = `translateY(${(1 - k) * 80}px) scale(${1 + 0.25 * (1 - k)})`;
        u.style.transform = `scaleX(${h.p(t, 0.6, 0.3, 'inOut')})`;
      };
    },
  });

  /* o03: key phrase sits in a solid accent block */
  MG.add({
    id: 'o03-accent-block', cat: 'Text', title: 'Key phrase in accent block', dur: 3.8,
    desc: 'Three lines; the middle phrase sits in a solid accent block that wipes in left to right with its text.',
    props: { before: 'Stop posting', key: 'for likes', after: 'Post for clients' },
    build(root, h, P) {
      const S = stage(root, h, 18);
      const a = h.el(S, 'div', '', h.esc(P.before), HEAD(150, 800));
      const wrap = h.el(S, 'div', '', '', { display: 'inline-block' });
      const b = h.el(wrap, 'div', '', h.esc(P.key), Object.assign(HEAD(200), { background: 'var(--accent)', color: 'var(--on-accent)', padding: '0.06em 0.22em 0.1em' }));
      const c = P.after ? h.el(S, 'div', '', h.esc(P.after), HEAD(150, 800)) : null;
      S.fitW(a, 150); S.fitW(b, 200, 56, 0.44); if (c) S.fitW(c, 150); S.fit();
      return t => {
        h.rise(a, h.p(t, 0.05, 0.35), 30);
        wrap.style.clipPath = `inset(0 ${(1 - h.p(t, 0.3, 0.4, 'inOut')) * 100}% 0 0)`;
        if (c) h.rise(c, h.p(t, 0.6, 0.35), 30);
      };
    },
  });

  /* o04: letter-spaced word revealed by a mask wipe */
  MG.add({
    id: 'o04-wipe-caps', cat: 'Text', title: 'Letter-spaced word wipe', dur: 3.5,
    desc: 'One wide-tracked uppercase word revealed by a left to right mask wipe, an accent rule drawn out from the centre and a small line below.',
    props: { word: 'FOCUS', sub: 'One idea per Reel' },
    build(root, h, P) {
      const S = stage(root, h, 36);
      const w = h.el(S, 'div', '', h.esc(String(P.word).toUpperCase()), Object.assign(HEAD(230), { letterSpacing: '0.12em', paddingLeft: '0.12em' }));
      const r = h.el(S, 'div', '', '', { height: '12px', width: '56%', background: 'var(--accent)', borderRadius: '6px', transformOrigin: 'center' });
      const s = P.sub ? h.el(S, 'div', '', h.esc(P.sub), Object.assign(HEAD(56, 700), { color: 'var(--muted)', letterSpacing: '0' })) : null;
      S.fitW(w, 230); if (s) S.fitW(s, 56, 44); S.fit();
      return t => {
        w.style.clipPath = `inset(0 ${(1 - h.p(t, 0.05, 0.5, 'inOut')) * 100}% 0 0)`;
        r.style.transform = `scaleX(${h.p(t, 0.45, 0.35, 'out')})`;
        if (s) h.rise(s, h.p(t, 0.55, 0.3), 24);
      };
    },
  });

  /* o05: X > Y comparison */
  MG.add({
    id: 'o05-versus', cat: 'Text', title: 'X beats Y', dur: 3.8,
    desc: 'Two huge words with a big accent sign between them. The winner is ink-coloured, the loser muted.',
    props: { a: 'Clients', sign: '>', b: 'Likes' },
    build(root, h, P) {
      const S = stage(root, h, 6);
      const a = h.el(S, 'div', '', h.esc(P.a), HEAD(220));
      const g = h.el(S, 'div', '', h.esc(P.sign || '>'), Object.assign(HEAD(220), { color: 'var(--accent)' }));
      const b = h.el(S, 'div', '', h.esc(P.b), Object.assign(HEAD(220), { color: 'var(--muted)' }));
      S.fitW(a, 220); S.fitW(b, 220); S.fit();
      return t => {
        const k = h.p(t, 0.05, 0.3, 'out'); a.style.opacity = clamp(k * 3); a.style.transform = `scale(${1 + 0.4 * (1 - k)})`;
        const m = h.p(t, 0.3, 0.3, 'back'); g.style.opacity = clamp(m * 2); g.style.transform = `scale(${0.4 + 0.6 * m})`;
        h.rise(b, h.p(t, 0.5, 0.3), 40);
      };
    },
  });

  /* o06: stacked words of growing size */
  MG.add({
    id: 'o06-stack-grow', cat: 'Text', title: 'Stacked, growing words', dur: 3.8,
    desc: 'Up to four words stacked, each line bigger than the one before; the last and biggest is accent. They rise in one by one.',
    props: { text: 'Good|Better|Best|Proven' },
    build(root, h, P) {
      const S = stage(root, h, 0);
      const ws = words(P.text, '|').slice(0, 4);
      const els = ws.map((w, i) => { const mx = Math.round(120 + (140 * i) / Math.max(1, ws.length - 1)); const e = h.el(S, 'div', '', h.esc(w), HEAD(mx)); if (i === ws.length - 1) e.style.color = 'var(--accent)'; S.fitW(e, mx, 64); return e; });
      S.fit();
      return t => els.forEach((e, i) => h.rise(e, h.p(t, 0.05 + i * 0.16, 0.3), 50));
    },
  });

  /* o07: bold sans + italic accent word */
  MG.add({
    id: 'o07-italic-accent', cat: 'Text', title: 'Bold line + italic accent word', dur: 3.8,
    desc: 'A bold line, then one huge italic accent word that wipes in, then an optional closing line.',
    props: { top: 'Make it', key: 'unmissable', bottom: 'in two seconds' },
    build(root, h, P) {
      const S = stage(root, h, 8);
      const a = h.el(S, 'div', '', h.esc(P.top), HEAD(130, 900));
      const k = h.el(S, 'div', '', h.esc(P.key), Object.assign(HEAD(240, 700), { fontStyle: 'italic', color: 'var(--accent)', paddingRight: '0.08em' }));
      const c = P.bottom ? h.el(S, 'div', '', h.esc(P.bottom), HEAD(110, 900)) : null;
      S.fitW(a, 130); S.fitW(k, 240); if (c) S.fitW(c, 110); S.fit();
      return t => {
        h.rise(a, h.p(t, 0.05, 0.35), 30);
        const m = h.p(t, 0.25, 0.4, 'inOut'); k.style.clipPath = `inset(-10% ${(1 - m) * 100}% -10% 0)`; k.style.transform = `translateX(${(1 - m) * -40}px)`;
        if (c) h.rise(c, h.p(t, 0.6, 0.3), 30);
      };
    },
  });

  /* o08: a word is struck out and replaced */
  MG.add({
    id: 'o08-word-swap', cat: 'Text', title: 'Strike and replace word', dur: 4,
    desc: 'A small lead-in, then the wrong word. A strike line crosses it out, it slides away and the right word in accent takes its place.',
    props: { lead: 'Not a rest day. A', old: 'rest', fresh: 'load day' },
    build(root, h, P) {
      const S = stage(root, h, 24);
      const a = h.el(S, 'div', '', h.esc(P.lead), Object.assign(HEAD(60, 700), { color: 'var(--muted)' }));
      const box = h.el(S, 'div', '', '', { position: 'relative', width: '100%', height: '240px' });
      const mk = (txt, col) => { const w = h.el(box, 'div', '', '', { position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center' }); const s = h.el(w, 'span', '', h.esc(txt), Object.assign(HEAD(220), { color: col, position: 'relative' })); return { w, s }; };
      const o = mk(P.old, 'var(--ink)'), n = mk(P.fresh, 'var(--accent)');
      const line = h.el(o.s, 'div', '', '', { position: 'absolute', left: '-3%', right: '-3%', top: '54%', height: '0.1em', background: 'var(--accent)', borderRadius: '0.05em', transformOrigin: 'left' });
      S.fitW(a, 60, 44);
      // both words share one font size so the swap does not jump
      const job = () => { let f = 220; const sz = () => { o.s.style.fontSize = n.s.style.fontSize = f + 'px'; }; sz(); const W = (S.clientWidth || 960) - 88; while ((o.s.offsetWidth > W || n.s.offsetWidth > W) && f > 56) { f = Math.floor(f * 0.94); sz(); } box.style.height = Math.round(f * 1.1) + 'px'; };
      job(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(job);
      return t => {
        h.rise(a, h.p(t, 0.05, 0.3), 24);
        const k0 = h.p(t, 0.1, 0.3), ks = h.p(t, 0.55, 0.3, 'inOut'), sw = h.p(t, 1.1, 0.5, 'inOut');
        o.w.style.opacity = k0 * (1 - clamp(sw * 1.6));
        o.w.style.transform = `translateY(${(1 - k0) * 30 - sw * 90}px)`;
        line.style.transform = `scaleX(${ks})`;
        n.w.style.opacity = clamp(sw * 1.6 - 0.2);
        n.w.style.transform = `translateY(${(1 - sw) * 90}px)`;
      };
    },
  });

  /* o09: big quote with thin accent rules */
  MG.add({
    id: 'o09-quote-rule', cat: 'Text', title: 'Big quote with accent rule', dur: 4.2,
    desc: 'A big centred quote between a thin accent rule drawn out from the centre and a small attribution line.',
    props: { quote: 'The best Reel is the one your client can repeat.', by: 'Rule one' },
    build(root, h, P) {
      const S = stage(root, h, 44);
      const r = h.el(S, 'div', '', '', { height: '10px', width: '220px', background: 'var(--accent)', borderRadius: '5px' });
      const q = h.el(S, 'div', '', h.esc(P.quote), Object.assign(HEAD(124, 800), { whiteSpace: 'normal', display: 'block', width: '100%', lineHeight: '1.08' }));
      const by = P.by ? h.el(S, 'div', '', h.esc(P.by), Object.assign(HEAD(48, 700), { color: 'var(--muted)', letterSpacing: '0.02em' })) : null;
      S.fitBlock(q, 124, 60, () => S.H() * 0.6); if (by) S.fitW(by, 48, 44); S.fit();
      return t => {
        r.style.transform = `scaleX(${h.p(t, 0.05, 0.35, 'out')})`;
        h.rise(q, h.p(t, 0.2, 0.4), 36);
        if (by) h.rise(by, h.p(t, 0.5, 0.3), 20);
      };
    },
  });

  /* o10: word-by-word build, only the key word coloured */
  MG.add({
    id: 'o10-word-build', cat: 'Text', title: 'Word-by-word build', dur: 4,
    desc: 'The sentence builds one word at a time, centred and wrapped. Only the key word is accent coloured, with a short underline.',
    props: { text: 'Your first three seconds decide everything', key: 'decide' },
    build(root, h, P) {
      const S = stage(root, h);
      const box = h.el(S, 'div', '', '', Object.assign(HEAD(150, 900), { whiteSpace: 'normal', display: 'block', width: '100%', lineHeight: '1.08' }));
      const all = String(P.text).split(/\s+/).filter(Boolean);
      const kw = String(P.key || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
      const els = all.map(w => {
        const isKey = kw && w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '') === kw;
        const e = h.el(box, 'span', '', h.esc(w), { display: 'inline-block', margin: '0 0.12em', position: 'relative', color: isKey ? 'var(--accent)' : 'var(--ink)' });
        if (isKey) e._u = h.el(e, 'span', '', '', { position: 'absolute', left: 0, right: 0, bottom: '0.02em', height: '0.08em', background: 'var(--accent)', transformOrigin: 'left', transform: 'scaleX(0)' });
        return e;
      });
      S.fitBlock(box, 150, 60, () => S.H() * 0.75); S.fit();
      const step = Math.min(0.12, 0.5 / Math.max(1, all.length));
      return t => els.forEach((e, i) => {
        const k = h.p(t, 0.05 + i * step, 0.3);
        e.style.opacity = clamp(k * 1.5); e.style.transform = `translateY(${(1 - k) * 40}px)`;
        if (e._u) e._u.style.transform = `scaleX(${h.p(t, 0.05 + all.length * step + 0.1, 0.3, 'out')})`;
      });
    },
  });
})();
