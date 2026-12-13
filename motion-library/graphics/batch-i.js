/* Batch I: sales and social proof.
 * Objection handling, comment replies, DM threads, reviews, testimonial walls, booked calls, email stats,
 * follower milestones, polls and a generic social post. All UI is generic (no real brands); every word on
 * screen comes from props. Same rules as the other batches: deterministic update(t), one primary action per
 * beat, every clip ends on a still hold. */
(function () {
  const h = MG.h;
  // a card whose own background is cleared, so a world sits straight on the stage background
  const bare = root => { const c = root.parentElement; if (c) Object.assign(c.style, { background: 'transparent', boxShadow: 'none', border: 'none', overflow: 'visible' }); };
  const initial = s => h.esc(String(s || '?').replace(/^@/, '').trim().charAt(0).toUpperCase() || '?');
  const avatar = (parent, name, size, solid) => h.el(parent, 'div', '', initial(name), { width: size + 'px', height: size + 'px', flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', background: solid ? 'var(--accent)' : 'var(--accent-soft)', color: solid ? 'var(--on-accent)' : 'var(--accent)', font: `600 ${Math.round(size * 0.46)}px var(--font-head)` });
  // text laid out in full from the start (untyped part transparent) so nothing reflows while typing
  const typedText = (parent, text, style) => {
    const w = h.el(parent, 'div', '', '', style), a = h.el(w, 'span'), b = h.el(w, 'span', '', '', { color: 'transparent' });
    b.textContent = text;
    return { el: w, set(k) { const n = Math.round(text.length * h.clamp(k)); a.textContent = text.slice(0, n); b.textContent = text.slice(n); } };
  };
  let uid = 0;
  const STAR = 'M12 2.4l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.5l-6 3.3 1.3-6.7-5-4.7 6.8-.8z';

  /* ---------- i01: the objection cracks and flips into your answer ---------- */
  MG.add({
    id: 'i01-objection-crack', cat: 'Emphasis', title: 'Objection cracks, answer lands', dur: 5.5,
    desc: 'A client bubble with the objection shakes, cracks spread across it, then it flips over to reveal your answer on the other side.',
    props: { who: 'Client says', objection: 'It\'s too expensive', answerLabel: 'Your answer', answer: 'It costs less than one lost client.' },
    build(root, h, P) {
      const V = h.vertical();
      const stage = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '34px', perspective: '1600px' });
      const BW = V ? 780 : 1180, BH = V ? 560 : 440;
      const lab = h.el(stage, 'div', 'mg-mono', '', { fontSize: '32px', letterSpacing: '.14em', textTransform: 'uppercase' });
      const bub = h.el(stage, 'div', '', '', { position: 'relative', width: BW + 'px', height: BH + 'px', transformStyle: 'preserve-3d' });
      const face = { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 56px', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' };
      const front = h.el(bub, 'div', '', '', Object.assign({ background: 'var(--card-2)', border: '5px solid var(--line)', boxShadow: '0 30px 60px -34px var(--shadow)' }, face));
      h.el(front, 'div', '', h.esc(P.objection), { font: `600 ${V ? 88 : 104}px/1.08 var(--font-head)`, letterSpacing: '-0.01em' });
      const back = h.el(bub, 'div', '', '', Object.assign({ background: 'var(--accent)', color: 'var(--on-accent)', transform: 'rotateY(180deg)', boxShadow: '0 30px 60px -34px var(--shadow)' }, face));
      h.el(back, 'div', '', h.esc(P.answer), { font: `600 ${V ? 62 : 72}px/1.12 var(--font-head)` });
      // cracks spread from the top edge
      const svg = h.svg(front, 'svg', { viewBox: `0 0 ${BW} ${BH}` });
      Object.assign(svg.style, { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' });
      const cx = BW * 0.5, pts = a => 'M' + a.map(p => p.join(' ')).join(' L');
      const paths = [
        [[cx, 0], [cx - 30, BH * .18], [cx + 26, BH * .34], [cx - 20, BH * .52], [cx + 30, BH * .72], [cx - 10, BH * .87], [cx + 12, BH]],
        [[cx - 20, BH * .52], [cx + BW * .12, BH * .47], [cx + BW * .19, BH * .62], [cx + BW * .31, BH * .57], [cx + BW * .38, BH * .74], [cx + BW * .5, BH * .7]],
        [[cx + 26, BH * .34], [cx - BW * .1, BH * .27], [cx - BW * .19, BH * .41], [cx - BW * .3, BH * .35], [cx - BW * .4, BH * .2], [cx - BW * .5, BH * .22]],
      ].map(a => { const p = h.svg(svg, 'path', { d: pts(a), fill: 'none', stroke: 'var(--ink)', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); h.prepDraw(p); return p; });
      return t => {
        const k = h.p(t, 0, 0.55, 'back'), flip = h.p(t, 2.8, 0.65, 'inOut');
        const amp = t > 1.3 && t < 2.8 ? 8 * h.clamp((t - 1.3) / 1.2) * (1 - h.clamp((t - 2.5) / 0.3)) : 0;
        bub.style.opacity = h.clamp(k * 2);
        bub.style.transform = `translateX(${Math.sin(t * 70) * amp}px) rotateY(${180 * flip}deg) scale(${(0.7 + 0.3 * k) * (1 + 0.06 * Math.sin(flip * Math.PI))})`;
        paths.forEach((p, i) => h.draw(p, h.p(t, 1.3 + i * 0.25, 0.55, 'inOut')));
        const flipped = flip > 0.5;
        lab.textContent = flipped ? String(P.answerLabel || '') : String(P.who || '');
        lab.style.color = flipped ? 'var(--accent)' : 'var(--muted)';
        lab.style.opacity = h.p(t, 0.2, 0.4);
      };
    },
  });

  /* ---------- i02: pinned comment, your reply appears under it ---------- */
  MG.add({
    id: 'i02-comment-reply', cat: 'UI', title: 'Pinned comment and reply', dur: 6.2,
    desc: 'A pinned comment card sits at the top; a thread line grows down, a reply card marked "Replying to @user" appears and types out your answer.',
    props: {
      user: '@maria.k', comment: 'Do you have a price list? Nothing on your page about cost.', likes: 128, pinned: 'Pinned',
      replyingTo: 'Replying to', replier: '@northgate', badge: 'Author',
      reply: 'Good question. It starts at 450 a month, no setup fee. I just sent you the full breakdown in your DMs.', replyLikes: 42,
    },
    build(root, h, P) {
      const V = h.vertical();
      const AV = V ? 96 : 100, fs = V ? 40 : 38;
      const stage = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: 'column', justifyContent: 'center' });
      const box = { boxSizing: 'border-box', background: 'var(--card-2)', border: '3px solid var(--line)', borderRadius: '32px', padding: V ? '36px 38px' : '34px 44px', display: 'flex', gap: '28px', alignItems: 'flex-start' };
      // pinned comment
      const c1 = h.el(stage, 'div', '', '', Object.assign({ boxShadow: '0 24px 50px -32px var(--shadow)' }, box));
      avatar(c1, P.user, AV);
      const c1b = h.el(c1, 'div', '', '', { flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 });
      const c1h = h.el(c1b, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' });
      h.el(c1h, 'div', '', h.esc(P.user), { fontSize: fs + 'px', fontWeight: 700 });
      const pin = h.el(c1h, 'div', 'mg-pill', '📌 ' + h.esc(P.pinned), { fontSize: '26px', padding: '6px 18px' });
      h.el(c1b, 'div', '', h.esc(P.comment), { fontSize: fs + 'px', lineHeight: 1.25 });
      const likes1 = h.el(c1, 'div', 'mg-mono mg-muted', '♥ ' + h.num(P.likes), { fontSize: '32px', flex: 'none', paddingTop: '6px' });
      // thread line
      const line = h.el(stage, 'div', '', '', { width: '6px', height: V ? '60px' : '44px', marginLeft: AV / 2 + (V ? 38 : 44) - 3 + 'px', background: 'var(--line)', borderRadius: '3px', transformOrigin: 'top' });
      // reply
      const ind = V ? 56 : 110;
      const c2 = h.el(stage, 'div', '', '', Object.assign({ marginLeft: ind + 'px', borderColor: 'var(--accent)', background: 'var(--card)' }, box));
      avatar(c2, P.replier, AV - 16, true);
      const c2b = h.el(c2, 'div', '', '', { flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 });
      h.el(c2b, 'div', 'mg-mono', h.esc(P.replyingTo) + ' <b style="color:var(--accent)">' + h.esc(P.user) + '</b>', { fontSize: '28px', color: 'var(--muted)' });
      const c2h = h.el(c2b, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' });
      h.el(c2h, 'div', '', h.esc(P.replier), { fontSize: fs + 'px', fontWeight: 700 });
      h.el(c2h, 'div', 'mg-pill', h.esc(P.badge), { fontSize: '24px', padding: '4px 16px', background: 'var(--accent)', color: 'var(--on-accent)' });
      const rt = typedText(c2b, String(P.reply || ''), { fontSize: fs + 'px', lineHeight: 1.25 });
      const likes2 = h.el(c2, 'div', 'mg-mono', '♥ ' + h.num(P.replyLikes), { fontSize: '32px', flex: 'none', paddingTop: '6px', color: 'var(--accent)' });
      return t => {
        h.rise(c1, h.p(t, 0, 0.6), 30);
        pin.style.transform = `scale(${0.5 + 0.5 * h.p(t, 0.6, 0.4, 'back')})`; pin.style.opacity = h.p(t, 0.6, 0.2);
        likes1.style.opacity = h.p(t, 0.5, 0.3);
        line.style.transform = `scaleY(${h.p(t, 1.3, 0.4, 'inOut')})`;
        h.rise(c2, h.p(t, 1.7, 0.5), 30);
        rt.set(h.p(t, 2.4, 2.2, 'lin'));
        likes2.style.opacity = h.p(t, 4.8, 0.3);
        likes2.style.transform = `scale(${0.6 + 0.4 * h.p(t, 4.8, 0.4, 'back')})`;
      };
    },
  });

  /* ---------- i03: a DM thread, the last message is the win ---------- */
  MG.add({
    id: 'i03-dm-thread', cat: 'UI', title: 'DM thread to a win', dur: 7,
    desc: 'A direct-message thread: each message is preceded by typing dots, the sides alternate, and the final message lights up as the win.',
    props: {
      name: 'Dr. Elena Pop', status: 'Active now', winLabel: 'Deal won',
      messages: [
        { from: 'them', text: 'Saw your reel on pricing. Do you work with clinics?' },
        { from: 'me', text: 'Yes, 12 clinics so far. Want a 15 min walkthrough?' },
        { from: 'them', text: 'Sure. Thursday 3pm?' },
        { from: 'me', text: 'Locked in. Invite is on its way.' },
        { from: 'them', text: 'Perfect. Send the contract, we\'re in.' },
      ],
    },
    build(root, h, P) {
      const V = h.vertical();
      const msgs = (P.messages || []).slice(0, 6).map(m => ({ from: m.from === 'me' ? 'me' : 'them', text: String(m.text ?? '') }));
      const n = msgs.length, fs = V ? 38 : 36;
      const panel = h.el(root, 'div', 'mg-fill', '', { width: V ? '100%' : '1100px', maxWidth: '100%', alignSelf: 'center', display: 'flex', flexDirection: 'column', gap: '16px' });
      const hd = h.el(panel, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '22px', paddingBottom: '18px', borderBottom: '3px solid var(--line)', flex: 'none' });
      avatar(hd, P.name, 84);
      const hn = h.el(hd, 'div', '', '', { display: 'flex', flexDirection: 'column' });
      h.el(hn, 'div', '', h.esc(P.name), { fontSize: '40px', fontWeight: 700 });
      h.el(hn, 'div', 'mg-mono', '● ' + h.esc(P.status), { fontSize: '24px', color: 'var(--accent)' });
      const list = h.el(panel, 'div', '', '', { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: V ? '20px' : '14px' });
      const gap = Math.min(1.05, (7 - 2.2) / Math.max(n, 1));
      const rows = msgs.map((m, i) => {
        const me = m.from === 'me', win = i === n - 1;
        const row = h.el(list, 'div', '', '', { position: 'relative', display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', flex: 'none' });
        const bub = h.el(row, 'div', '', '', { boxSizing: 'border-box', maxWidth: V ? '84%' : '66%', padding: '18px 30px', borderRadius: me ? '34px 34px 8px 34px' : '34px 34px 34px 8px', background: win ? 'var(--accent)' : me ? 'var(--accent-soft)' : 'var(--card-2)', color: win ? 'var(--on-accent)' : 'var(--ink)', border: '3px solid ' + (win ? 'var(--accent)' : me ? 'var(--accent-mid)' : 'var(--line)'), fontSize: fs + 'px', lineHeight: 1.25, fontWeight: win ? 600 : 500, transformOrigin: me ? 'right bottom' : 'left bottom' });
        h.el(bub, 'div', '', h.esc(m.text));
        const tag = win && P.winLabel ? h.el(bub, 'div', 'mg-mono', '✓ ' + h.esc(P.winLabel), { fontSize: '26px', marginTop: '8px', letterSpacing: '.08em', textTransform: 'uppercase' }) : null;
        const dots = h.el(row, 'div', '', '', { position: 'absolute', top: 0, [me ? 'right' : 'left']: 0, width: '140px', height: '70px', boxSizing: 'border-box', borderRadius: '35px', background: me ? 'var(--accent-soft)' : 'var(--card-2)', border: '3px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' });
        const ds = [0, 1, 2].map(() => h.el(dots, 'span', '', '', { width: '16px', height: '16px', borderRadius: '50%', background: 'var(--muted)' }));
        return { row, bub, tag, dots, ds, s: 0.5 + i * gap, win };
      });
      return t => {
        rows.forEach((r, i) => {
          const typing = t >= r.s && t < r.s + 0.6, shown = t >= r.s + 0.6;
          r.dots.style.opacity = typing ? h.p(t, r.s, 0.15) : 0;
          r.ds.forEach((d, j) => { d.style.transform = `translateY(${-9 * Math.max(0, Math.sin((t - r.s) * 9 - j * 0.9))}px)`; });
          const k = shown ? h.p(t, r.s + 0.6, 0.35, 'back') : 0;
          r.bub.style.opacity = h.clamp(k * 2);
          r.bub.style.transform = `scale(${0.7 + 0.3 * k})`;
          if (r.tag) r.tag.style.opacity = h.p(t, r.s + 0.9, 0.3);
          if (r.win) r.bub.style.boxShadow = `0 ${20 * h.p(t, r.s + 0.7, 0.5)}px 40px -22px var(--shadow)`;
        });
      };
    },
  });

  /* ---------- i04: stars fill, rating counts up, short review ---------- */
  MG.add({
    id: 'i04-review-stars', cat: 'UI', title: 'Review stars and rating', dur: 5.5,
    desc: 'Five stars fill one after another while a big rating counts up to 4.9, then the review count and a short review with a marker on the key phrase come in.',
    props: {
      rating: 4.9, reviews: 128, reviewsLabel: 'reviews',
      review: 'Clear quote on the first call and delivered a week early. No surprises, just results.', highlight: 'No surprises',
      name: 'Daniel Rusu', role: 'Founder, Brook Accounts',
    },
    build(root, h, P) {
      const V = h.vertical();
      const R = Math.min(5, Math.max(0, Number(P.rating) || 0)), S = V ? 118 : 128;
      const stage = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: V ? '56px' : '90px' });
      const left = h.el(stage, 'div', '', '', { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', flex: 'none' });
      const num = h.el(left, 'div', 'mg-big', '0.0', { fontSize: V ? '260px' : '280px', fontVariantNumeric: 'tabular-nums' });
      const stars = h.el(left, 'div', '', '', { display: 'flex', gap: '8px' });
      const sv = [0, 1, 2, 3, 4].map(i => {
        const id = 'i04s' + (++uid);
        const s = h.svg(h.el(stars, 'div'), 'svg', { viewBox: '0 0 24 24', width: S, height: S }); s.style.overflow = 'visible';
        const defs = h.svg(s, 'defs'), cp = h.svg(defs, 'clipPath', { id }), rect = h.svg(cp, 'rect', { x: 0, y: 0, width: 0, height: 24 });
        h.svg(s, 'path', { d: STAR, fill: 'var(--line)', stroke: 'var(--line)', 'stroke-width': 1, 'stroke-linejoin': 'round' });
        h.svg(s, 'path', { d: STAR, fill: 'var(--accent)', 'clip-path': `url(#${id})`, 'stroke-linejoin': 'round' });
        return { s, rect };
      });
      const cnt = h.el(left, 'div', 'mg-mono mg-muted', '', { fontSize: '34px', letterSpacing: '.06em' });
      const right = h.el(stage, 'div', '', '', { display: 'flex', flexDirection: 'column', gap: '28px', width: V ? '100%' : '700px', boxSizing: 'border-box', background: 'var(--card-2)', border: '3px solid var(--line)', borderRadius: '32px', padding: V ? '44px' : '48px', boxShadow: '0 24px 50px -32px var(--shadow)' });
      h.el(right, 'div', '', '“', { font: '700 150px/0.6 var(--font-head)', color: 'var(--accent)', height: '70px' });
      const q = String(P.review || ''), hl = h.esc(P.highlight || '');
      let html = h.esc(q); const hi = hl ? html.toLowerCase().indexOf(hl.toLowerCase()) : -1;
      if (hi >= 0) html = html.slice(0, hi) + '<span data-mk>' + html.slice(hi, hi + hl.length) + '</span>' + html.slice(hi + hl.length);
      h.el(right, 'div', '', html, { font: `500 ${V ? 46 : 44}px/1.25 var(--font-head)` });
      const who = h.el(right, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '22px' });
      avatar(who, P.name, 76);
      const wt = h.el(who, 'div', '', '', { display: 'flex', flexDirection: 'column' });
      h.el(wt, 'div', '', h.esc(P.name), { fontSize: '34px', fontWeight: 700 });
      if (P.role) h.el(wt, 'div', 'mg-muted', h.esc(P.role), { fontSize: '27px' });
      const mk = hi >= 0 ? h.marker(right.querySelector('[data-mk]'), 7) : null;
      return t => {
        const prog = h.p(t, 0.5, 2.2, 'inOut'), v = R * prog;
        num.textContent = v.toFixed(1);
        num.style.opacity = h.p(t, 0, 0.4);
        sv.forEach((o, i) => {
          const f = h.clamp(v - i);
          o.rect.setAttribute('width', 24 * f);
          o.s.style.transform = `scale(${1 + 0.16 * Math.sin(h.clamp(f) * Math.PI) * (f < 1 ? 1 : 0.0)})`;
        });
        cnt.textContent = h.num(Math.round(P.reviews * h.p(t, 2.3, 1.0))) + ' ' + String(P.reviewsLabel || '');
        cnt.style.opacity = h.p(t, 2.3, 0.4);
        h.rise(right, h.p(t, 3.0, 0.6), 36);
        if (mk) mk(h.p(t, 3.9, 0.6, 'inOut'));
      };
    },
  });

  /* ---------- i05: camera travels a wall of testimonials and settles on one ---------- */
  MG.add({
    id: 'i05-testimonial-wall', cat: 'Camera', title: 'Testimonial wall', dur: 7,
    desc: 'A grid of quote cards seen whole, then the camera travels across a few of them and settles on one while the rest dim.',
    props: {
      focus: 4,
      quotes: [
        { quote: 'We booked six calls in the first week.', name: 'Maria I.', role: 'Elm Street Clinic' },
        { quote: 'Finally a team that sends a clear quote and sticks to it.', name: 'Andrei P.', role: 'Hart & Co Legal' },
        { quote: 'Our enquiries doubled without more ad spend.', name: 'Lena K.', role: 'Mara Coaching' },
        { quote: 'Fast, honest and easy to work with.', name: 'Tom R.', role: 'Kite Agency' },
        { quote: 'Best decision we made this year. Paid back in a month.', name: 'Daniel R.', role: 'Brook Accounts' },
        { quote: 'They explained everything in plain words.', name: 'Ioana M.', role: 'Northgate Dental' },
      ],
    },
    build(root, h, P) {
      bare(root);
      const V = h.vertical();
      const qs = (P.quotes || []).slice(0, 9).map(q => ({ quote: String(q.quote ?? ''), name: String(q.name ?? ''), role: String(q.role ?? '') }));
      const n = Math.max(1, qs.length), focus = Math.min(n - 1, Math.max(0, Math.round(Number(P.focus) || 0)));
      const cols = V ? 2 : 3, CW = V ? 520 : 560, CH = V ? 470 : 370, G = 40, M = 100;
      const rows = Math.ceil(n / cols), W = cols * CW + (cols - 1) * G + 2 * M, HH = rows * CH + (rows - 1) * G + 2 * M;
      const { view, world } = h.world(root, W, HH);
      const ctr = i => [M + (i % cols) * (CW + G) + CW / 2, M + Math.floor(i / cols) * (CH + G) + CH / 2];
      const cards = qs.map((q, i) => {
        const [cx, cy] = ctr(i);
        const c = h.el(world, 'div', '', '', { left: cx - CW / 2 + 'px', top: cy - CH / 2 + 'px', width: CW + 'px', height: CH + 'px', boxSizing: 'border-box', padding: '30px 34px', background: 'var(--card)', border: '4px solid var(--line)', borderRadius: '28px', boxShadow: '0 20px 44px -28px var(--shadow)', display: 'flex', flexDirection: 'column', gap: '14px' });
        h.el(c, 'div', '', '★★★★★', { color: 'var(--accent)', fontSize: '36px', letterSpacing: '.1em', flex: 'none' });
        h.el(c, 'div', '', h.esc(q.quote), { flex: 1, font: `500 ${V ? 36 : 34}px/1.25 var(--font-head)`, display: '-webkit-box', WebkitLineClamp: V ? 6 : 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' });
        const who = h.el(c, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '18px', flex: 'none' });
        avatar(who, q.name, 62);
        const wt = h.el(who, 'div', '', '', { display: 'flex', flexDirection: 'column', minWidth: 0 });
        h.el(wt, 'div', '', h.esc(q.name), { fontSize: '30px', fontWeight: 700, whiteSpace: 'nowrap' });
        h.el(wt, 'div', 'mg-muted', h.esc(q.role), { fontSize: '24px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
        return c;
      });
      const mid = Math.floor(focus / 2), a = 0, close = V ? CW * 1.75 : CH * 2.4, fbox = { w: CW + 170, h: CH + 170 };
      const keys = [[0, W / 2, HH / 2, 'fit'], [0.6, W / 2, HH / 2, 'fit'], [1.7, ...ctr(a), close], [2.4, ...ctr(a), close], [3.7, ...ctr(mid), close], [4.2, ...ctr(mid), close], [5.5, ...ctr(focus), fbox], [7, ...ctr(focus), fbox]];
      const cam = h.camera(view, world, keys);
      return t => {
        cam(t);
        root.parentElement.style.opacity = h.p(t, 0, 0.3);
        const dim = h.p(t, 4.6, 0.9);
        cards.forEach((c, i) => {
          const k = h.p(t, 0.05 + i * 0.07, 0.4, 'back');
          const foc = i === focus;
          c.style.opacity = h.clamp(k * 2) * (foc ? 1 : 1 - 0.65 * dim);
          c.style.transform = `scale(${(0.8 + 0.2 * k) * (foc ? 1 + 0.03 * dim : 1)})`;
          c.style.borderColor = foc && dim > 0.3 ? 'var(--accent)' : 'var(--line)';
          c.style.zIndex = foc ? 3 : 1;
        });
      };
    },
  });

  /* ---------- i06: week view fills up with booked calls ---------- */
  MG.add({
    id: 'i06-calendar-booked', cat: 'UI', title: 'Calendar fills with booked calls', dur: 6,
    desc: 'An empty week view where slots flip to "Call booked" one at a time while a big counter ticks up with each booking.',
    props: {
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], times: ['9:00', '11:00', '14:00', '16:00'],
      slots: [[1, 0], [3, 1], [0, 2], [2, 1], [4, 3], [1, 3]], slotLabel: 'Call booked', counterLabel: 'calls booked this week',
    },
    build(root, h, P) {
      const V = h.vertical();
      const days = (P.days || []).slice(0, 7).map(String), times = (P.times || []).slice(0, 6).map(String);
      const slots = (P.slots || []).filter(s => s[0] < days.length && s[1] < times.length);
      const stage = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: 'column', gap: '28px' });
      const top = h.el(stage, 'div', '', '', { display: 'flex', alignItems: 'baseline', gap: '24px', flex: 'none' });
      const num = h.el(top, 'div', 'mg-big', '0', { fontSize: V ? '150px' : '130px', color: 'var(--accent)', fontVariantNumeric: 'tabular-nums' });
      h.el(top, 'div', '', h.esc(P.counterLabel), { fontSize: V ? '40px' : '40px', fontWeight: 600, lineHeight: 1.1 });
      const nc = V ? times.length : days.length, nr = V ? days.length : times.length;
      const labW = V ? 120 : 130;
      const grid = h.el(stage, 'div', '', '', { flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: `${labW}px repeat(${nc}, minmax(0,1fr))`, gridTemplateRows: `64px repeat(${nr}, minmax(0,1fr))`, gap: '12px' });
      const hdr = (txt, c, r) => h.el(grid, 'div', 'mg-mono mg-muted', h.esc(txt), { gridColumn: c, gridRow: r, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', letterSpacing: '.08em', textTransform: 'uppercase' });
      (V ? times : days).forEach((s, i) => hdr(s, i + 2, 1));
      (V ? days : times).forEach((s, i) => hdr(s, 1, i + 2));
      const cell = (d, ti) => ({ c: (V ? ti : d) + 2, r: (V ? d : ti) + 2 });
      for (let d = 0; d < days.length; d++) for (let ti = 0; ti < times.length; ti++) { const { c, r } = cell(d, ti); h.el(grid, 'div', '', '', { gridColumn: c, gridRow: r, border: '3px dashed var(--line)', borderRadius: '20px' }); }
      const step = Math.min(0.6, 3.8 / Math.max(slots.length, 1));
      const booked = slots.map((s, i) => {
        const { c, r } = cell(s[0], s[1]);
        const el = h.el(grid, 'div', '', '', { gridColumn: c, gridRow: r, boxSizing: 'border-box', background: 'var(--accent)', color: 'var(--on-accent)', borderRadius: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', textAlign: 'center', padding: '0 8px', zIndex: 2, boxShadow: '0 14px 30px -18px var(--shadow)' });
        h.el(el, 'div', '', '✓', { fontSize: V ? '46px' : '44px', fontWeight: 700, lineHeight: 1 });
        h.el(el, 'div', '', h.esc(P.slotLabel), { fontSize: V ? '26px' : '28px', fontWeight: 600, lineHeight: 1.1 });
        return { el, s: 0.7 + i * step };
      });
      return t => {
        h.rise(top, h.p(t, 0, 0.5), 20);
        let c = 0;
        booked.forEach(b => {
          const k = h.p(t, b.s, 0.4, 'back');
          b.el.style.opacity = h.clamp(k * 2.5); b.el.style.transform = `scale(${0.5 + 0.5 * k})`;
          if (t >= b.s + 0.1) c++;
        });
        num.textContent = String(c);
      };
    },
  });

  /* ---------- i07: email funnel sent -> opened -> replied ---------- */
  MG.add({
    id: 'i07-email-stats', cat: 'Data', title: 'Email funnel stats', dur: 5.5,
    desc: 'A centred funnel of bars for sent, opened and replied; each bar grows in turn, its count ticks up and a percentage pill shows the share of emails sent.',
    props: {
      title: 'Cold email results', sub: 'Last 30 days, one campaign',
      stages: [{ label: 'Sent', value: 1200 }, { label: 'Opened', value: 612 }, { label: 'Replied', value: 84 }],
    },
    build(root, h, P) {
      const V = h.vertical();
      const st = (P.stages || []).slice(0, 5).map(s => ({ label: String(s.label ?? ''), value: Math.max(0, Number(s.value) || 0) }));
      const n = st.length, top = st[0] ? st[0].value || 1 : 1, minW = V ? 0.72 : 0.4, BH = V ? 150 : 130;
      const hd = h.head(root, h.esc(P.title), h.esc(P.sub));
      const box = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: V ? '30px' : '22px' });
      const rows = st.map((s, i) => {
        const last = i === n - 1 && n > 1, frac = Math.max(minW, s.value / top);
        const row = h.el(box, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '26px', height: BH + 'px', flex: 'none' });
        const area = h.el(row, 'div', '', '', { flex: 1, display: 'flex', justifyContent: 'center', minWidth: 0 });
        const bar = h.el(area, 'div', '', '', { height: '100%', width: '0%', boxSizing: 'border-box', borderRadius: '26px', padding: '0 34px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', overflow: 'hidden', whiteSpace: 'nowrap', background: last ? 'var(--accent)' : `color-mix(in srgb, var(--accent) ${14 + i * 12}%, var(--card))`, color: last ? 'var(--on-accent)' : 'var(--ink)', border: '3px solid ' + (last ? 'var(--accent)' : 'var(--accent-mid)') });
        const lb = h.el(bar, 'span', '', h.esc(s.label), { fontSize: V ? '40px' : '44px', fontWeight: 600 });
        const nm = h.el(bar, 'span', 'mg-mono', '0', { fontSize: V ? '44px' : '50px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' });
        const pill = h.el(row, 'div', 'mg-mono', '', { width: V ? '150px' : '210px', flex: 'none', textAlign: 'center', fontSize: V ? '40px' : '48px', fontWeight: 700, color: last ? 'var(--accent)' : 'var(--ink)', padding: '10px 0', borderRadius: '18px', background: 'var(--card-2)', border: '3px solid var(--line)' });
        return { bar, lb, nm, pill, s, frac, pct: Math.round(100 * s.value / top) };
      });
      return t => {
        hd(t);
        rows.forEach((r, i) => {
          const s0 = 0.9 + i * 0.7, k = h.p(t, s0, 0.8, 'inOut'), c = h.p(t, s0, 1.0, 'out');
          r.bar.style.width = r.frac * 100 * k + '%';
          r.bar.style.opacity = h.clamp(k * 4);
          r.lb.style.opacity = h.clamp((k - 0.5) * 3);
          r.nm.style.opacity = h.clamp((k - 0.5) * 3);
          r.nm.textContent = h.num(Math.round(r.s.value * c));
          r.pill.textContent = Math.round(r.pct * c) + '%';
          r.pill.style.opacity = h.p(t, s0 + 0.3, 0.4);
        });
      };
    },
  });

  /* ---------- i08: big follower counter with milestone flags ---------- */
  MG.add({
    id: 'i08-follower-counter', cat: 'Data', title: 'Counter with milestone flags', dur: 6,
    desc: 'A huge counter climbs to the goal while a progress track fills; a flag is planted at each milestone the moment the number passes it.',
    props: { label: 'Followers', goal: 10000, gain: '+9,000 in 90 days', milestones: [{ at: 1000, label: '1K' }, { at: 5000, label: '5K' }, { at: 10000, label: '10K' }] },
    build(root, h, P) {
      const V = h.vertical();
      const goal = Math.max(1, Number(P.goal) || 1), T0 = 0.5, D = 3.9;
      const ms = (P.milestones || []).slice(0, 5).map(m => ({ at: Math.min(goal, Number(m.at) || 0), label: String(m.label ?? '') }));
      const stage = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: V ? '26px' : '14px' });
      h.el(stage, 'div', 'mg-mono mg-muted', h.esc(P.label), { fontSize: '38px', letterSpacing: '.16em', textTransform: 'uppercase' });
      const len = h.num(goal).length, availW = V ? 780 : 1500, fsz = Math.min(V ? 240 : 300, Math.floor(availW / (len * 0.6)));
      const num = h.el(stage, 'div', 'mg-big', '0', { fontSize: fsz + 'px', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' });
      const gain = h.el(stage, 'div', 'mg-pill', h.esc(P.gain), { fontSize: '36px', background: 'var(--accent)', color: 'var(--on-accent)', visibility: P.gain ? 'visible' : 'hidden' });
      const trackWrap = h.el(stage, 'div', '', '', { position: 'relative', width: '100%', height: V ? '230px' : '200px', marginTop: V ? '30px' : '18px', flex: 'none' });
      const TY = V ? 150 : 130;
      h.el(trackWrap, 'div', '', '', { position: 'absolute', left: 0, right: 0, top: TY + 'px', height: '24px', borderRadius: '12px', background: 'var(--line)' });
      const fill = h.el(trackWrap, 'div', '', '', { position: 'absolute', left: 0, top: TY + 'px', height: '24px', width: '0%', borderRadius: '12px', background: 'var(--accent)' });
      const cnt = tt => goal * h.p(tt, T0, D, 'inOut');
      const cross = at => { for (let x = 0; x < 8; x += 0.01) if (cnt(x) >= at) return x; return 8; };
      const flags = ms.map(m => {
        const pct = m.at / goal, right = pct <= 0.75, T = cross(m.at);
        const w = h.el(trackWrap, 'div', '', '', { position: 'absolute', left: pct * 100 + '%', top: 0, width: 0, height: TY + 24 + 'px', transformOrigin: '0 100%' });
        h.el(w, 'div', '', '', { position: 'absolute', left: '-2px', bottom: '12px', width: '5px', height: '104px', background: 'var(--ink)', borderRadius: '3px' });
        const pn = h.el(w, 'div', '', h.esc(m.label), { position: 'absolute', bottom: '60px', [right ? 'left' : 'right']: '3px', minWidth: '110px', height: '56px', boxSizing: 'border-box', padding: '0 18px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--accent)', color: 'var(--on-accent)', font: '700 34px var(--font-head)', borderRadius: right ? '4px 14px 14px 4px' : '14px 4px 4px 14px' });
        const val = h.el(trackWrap, 'div', 'mg-mono mg-muted', h.num(m.at), { position: 'absolute', top: TY + 40 + 'px', left: pct * 100 + '%', fontSize: '28px', whiteSpace: 'nowrap', transform: pct >= 0.9 ? 'translateX(-100%)' : 'translateX(-50%)' });
        return { w, val, T };
      });
      return t => {
        const v = cnt(t);
        num.textContent = h.num(Math.round(v));
        num.style.opacity = h.p(t, 0, 0.4);
        fill.style.width = 100 * v / goal + '%';
        flags.forEach(f => {
          const k = h.p(t, f.T, 0.45, 'back');
          f.w.style.opacity = h.clamp(k * 3); f.w.style.transform = `scaleY(${0.3 + 0.7 * k})`;
          f.val.style.opacity = h.p(t, f.T, 0.3);
        });
        gain.style.opacity = h.p(t, T0 + D + 0.1, 0.4);
        gain.style.transform = `scale(${0.7 + 0.3 * h.p(t, T0 + D + 0.1, 0.5, 'back')})`;
      };
    },
  });

  /* ---------- i09: poll with racing bars ---------- */
  MG.add({
    id: 'i09-poll-result', cat: 'Data', title: 'Poll result race', dur: 6,
    desc: 'A question with two options; the bars race and swap the lead before settling, then the winner turns solid with a tag while the loser fades back.',
    props: { question: 'Would you pay upfront for a clear result?', votesLabel: '2,184 votes', winnerLabel: 'Winner', options: [{ label: 'Pay per month', pct: 44 }, { label: 'Pay per result', pct: 56 }] },
    build(root, h, P) {
      const V = h.vertical();
      const ops = (P.options || []).slice(0, 2).map(o => ({ label: String(o.label ?? ''), pct: Math.max(0, Math.min(100, Number(o.pct) || 0)) }));
      const win = ops.length > 1 && ops[1].pct > ops[0].pct ? 1 : 0;
      const box = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: V ? '54px' : '34px' });
      const q = h.el(box, 'div', '', h.esc(P.question), { font: `600 ${V ? 74 : 70}px/1.08 var(--font-head)`, letterSpacing: '-0.01em' });
      const rows = ops.map((o, i) => {
        const r = h.el(box, 'div', '', '', { display: 'flex', flexDirection: 'column', gap: '14px', transformOrigin: 'left center' });
        const hd = h.el(r, 'div', '', '', { display: 'flex', alignItems: 'baseline', gap: '20px' });
        h.el(hd, 'div', '', h.esc(o.label), { fontSize: V ? '50px' : '52px', fontWeight: 600 });
        const tag = h.el(hd, 'div', 'mg-pill', '★ ' + h.esc(P.winnerLabel), { fontSize: '26px', padding: '4px 18px', background: 'var(--accent)', color: 'var(--on-accent)', opacity: 0 });
        const pc = h.el(hd, 'div', 'mg-mono', '0%', { marginLeft: 'auto', fontSize: V ? '66px' : '72px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' });
        const tr = h.el(r, 'div', '', '', { height: V ? '110px' : '100px', borderRadius: '26px', background: 'var(--card-2)', border: '3px solid var(--line)', overflow: 'hidden' });
        const fl = h.el(tr, 'div', '', '', { height: '100%', width: '0%', borderRadius: '22px' });
        return { r, tag, pc, fl, o, i };
      });
      const votes = h.el(box, 'div', 'mg-mono mg-muted', h.esc(P.votesLabel), { fontSize: '32px', letterSpacing: '.08em' });
      return t => {
        h.rise(q, h.p(t, 0, 0.5), 24);
        const rev = h.p(t, 4.0, 0.6, 'inOut');
        rows.forEach(o => {
          const lead = o.i === (win === 0 ? 1 : 0); // the eventual loser sprints first
          const k = lead ? h.p(t, 0.9, 1.6, 'out') : h.p(t, 0.9, 2.7, 'inOut');
          const v = o.o.pct * k;
          o.fl.style.width = v + '%';
          o.pc.textContent = Math.round(v) + '%';
          const w = o.i === win ? rev : 0;
          o.fl.style.background = `color-mix(in srgb, var(--accent) ${45 + 55 * w}%, var(--card))`;
          o.tag.style.opacity = o.i === win ? h.p(t, 4.2, 0.3) : 0;
          o.r.style.opacity = o.i === win ? 1 : 1 - 0.55 * rev;
          o.r.style.transform = `scale(${o.i === win ? 1 + 0.03 * rev : 1})`;
          o.pc.style.color = o.i === win && rev > 0.5 ? 'var(--accent)' : 'var(--ink)';
        });
        votes.style.opacity = h.p(t, 3.2, 0.5);
      };
    },
  });

  /* ---------- i10: generic social post, likes and comments counting up ---------- */
  MG.add({
    id: 'i10-social-post', cat: 'UI', title: 'Social post with top comment', dur: 6.2,
    desc: 'A generic post card with a headline image, like, comment and share counters ticking up; comments arrive below and one is picked out as the top comment while the others fade.',
    props: {
      name: 'Northgate Studio', handle: '@northgate · 2h', media: 'Six booked calls in seven days', mediaTag: 'Social post',
      likes: 4210, comments: 86, shares: 31, topLabel: 'Top comment', highlight: 1,
      list: [
        { user: '@lena.k', text: 'Saving this for our next quarter.' },
        { user: '@andrei.p', text: 'Just booked mine. Worth every cent.' },
        { user: '@tom_r', text: 'Which tool did you use for the edit?' },
      ],
    },
    build(root, h, P) {
      const V = h.vertical();
      const list = (P.list || []).slice(0, 4).map(c => ({ user: String(c.user ?? ''), text: String(c.text ?? '') }));
      const hi = Math.min(list.length - 1, Math.max(0, Math.round(Number(P.highlight) || 0)));
      const stage = h.el(root, 'div', 'mg-fill', '', { display: 'flex', flexDirection: V ? 'column' : 'row', gap: V ? '34px' : '48px', alignItems: 'stretch' });
      const post = h.el(stage, 'div', '', '', { flex: V ? 'none' : '0 0 600px', width: V ? '100%' : '600px', boxSizing: 'border-box', background: 'var(--card-2)', border: '3px solid var(--line)', borderRadius: '30px', padding: '26px', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '0 24px 50px -32px var(--shadow)' });
      const ph = h.el(post, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '18px', flex: 'none' });
      avatar(ph, P.name, 76, true);
      const pn = h.el(ph, 'div', '', '', { display: 'flex', flexDirection: 'column' });
      h.el(pn, 'div', '', h.esc(P.name), { fontSize: '34px', fontWeight: 700 });
      h.el(pn, 'div', 'mg-muted', h.esc(P.handle), { fontSize: '26px' });
      const media = h.el(post, 'div', '', '', { flex: 1, minHeight: V ? '560px' : 0, borderRadius: '20px', background: 'var(--accent-soft)', border: '3px solid var(--accent-mid)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '16px', padding: '0 36px', boxSizing: 'border-box' });
      h.el(media, 'div', 'mg-mono', h.esc(P.mediaTag), { fontSize: '24px', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--accent)' });
      h.el(media, 'div', '', h.esc(P.media), { font: `600 ${V ? 78 : 64}px/1.05 var(--font-head)` });
      const act = h.el(post, 'div', 'mg-mono', '', { display: 'flex', gap: V ? '34px' : '24px', alignItems: 'center', flex: 'none', fontSize: '32px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' });
      const heart = h.el(act, 'span', '', '♥ 0', { color: 'var(--muted)' });
      const cm = h.el(act, 'span', '', '💬 0');
      const sh = h.el(act, 'span', '', '↗ 0');
      const col = h.el(stage, 'div', '', '', { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '18px' });
      const cards = list.map((c, i) => {
        const el = h.el(col, 'div', '', '', { position: 'relative', boxSizing: 'border-box', display: 'flex', gap: '22px', alignItems: 'flex-start', padding: V ? '26px 30px' : '22px 30px', background: 'var(--card)', border: '3px solid var(--line)', borderRadius: '26px', transformOrigin: 'left center' });
        avatar(el, c.user, 68);
        const b = h.el(el, 'div', '', '', { display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 });
        h.el(b, 'div', '', h.esc(c.user), { fontSize: '28px', fontWeight: 700 });
        h.el(b, 'div', '', h.esc(c.text), { fontSize: V ? '36px' : '34px', lineHeight: 1.22 });
        const tag = i === hi ? h.el(el, 'div', 'mg-pill', '★ ' + h.esc(P.topLabel), { position: 'absolute', right: '22px', top: '-18px', fontSize: '24px', padding: '4px 16px', background: 'var(--accent)', color: 'var(--on-accent)', opacity: 0 }) : null;
        return { el, tag, i };
      });
      return t => {
        h.rise(post, h.p(t, 0, 0.6), 30);
        const lk = h.p(t, 0.7, 2.6, 'out'), cmk = h.p(t, 0.9, 2.4, 'out');
        heart.textContent = '♥ ' + h.num(Math.round(P.likes * lk));
        cm.textContent = '💬 ' + h.num(Math.round(P.comments * cmk));
        sh.textContent = '↗ ' + h.num(Math.round(P.shares * h.p(t, 1.1, 2.2, 'out')));
        const hp = h.p(t, 0.7, 0.5, 'back');
        heart.style.color = t >= 0.7 ? 'var(--accent)' : 'var(--muted)';
        heart.style.display = 'inline-block'; heart.style.transform = `scale(${1 + 0.18 * Math.sin(h.clamp(hp) * Math.PI)})`;
        const pick = h.p(t, 3.9, 0.6, 'inOut');
        cards.forEach(c => {
          const k = h.p(t, 1.4 + c.i * 0.5, 0.45, 'back'), top = c.i === hi;
          c.el.style.opacity = h.clamp(k * 2) * (top ? 1 : 1 - 0.55 * pick);
          c.el.style.transform = `translateX(${(1 - k) * 40}px) scale(${top ? 1 + 0.03 * pick : 1})`;
          c.el.style.borderColor = top && pick > 0.3 ? 'var(--accent)' : 'var(--line)';
          c.el.style.background = top && pick > 0.3 ? 'var(--accent-soft)' : 'var(--card)';
          if (c.tag) c.tag.style.opacity = h.p(t, 4.1, 0.3);
        });
      };
    },
  });
})();
