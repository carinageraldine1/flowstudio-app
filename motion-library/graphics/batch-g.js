/* Batch G: more camera worlds, terminal inserts and a quote card.
 * Same rules as batch F (ideas from github.com/Liamrjohnston/remotion-motion-graphics-skill, MIT): every motion
 * is cause -> effect, one primary action per beat, the camera moves TO the next action (hold -> travel -> hold),
 * no glow, clips end on a still hold of >= 1 s. */
(function () {
  const h = MG.h;
  // a card whose own background is cleared, so a world / paper sits straight on the stage background
  const bare = root => { const c = root.parentElement; if (c) Object.assign(c.style, { background: 'transparent', boxShadow: 'none', border: 'none', overflow: 'visible' }); };
  const parseTime = s => { const p = String(s || '0:00:00').split(':').map(Number).reverse(); return (p[0] || 0) + (p[1] || 0) * 60 + (p[2] || 0) * 3600; };
  const fmtTime = s => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

  /* ---------- shared terminal pieces: always dark, whatever the theme (mixed from the theme background) ---------- */
  const termVars = el => {
    const s = el.style;
    s.setProperty('--t-bg', 'color-mix(in srgb, black 84%, var(--bg))');
    s.setProperty('--t-fg', 'color-mix(in srgb, white 92%, var(--bg))');
    s.setProperty('--t-dim', 'color-mix(in srgb, var(--t-fg) 50%, var(--t-bg))');
    s.setProperty('--t-line', 'color-mix(in srgb, var(--t-fg) 16%, var(--t-bg))');
  };
  function mkTerm(parent, title, style) {
    const win = h.el(parent, 'div', '', '', Object.assign({ boxSizing: 'border-box', background: 'var(--t-bg)', color: 'var(--t-fg)', border: '3px solid var(--t-line)', borderRadius: '26px', overflow: 'hidden', display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-mono)', boxShadow: '0 40px 80px -40px var(--shadow)' }, style));
    termVars(win);
    const bar = h.el(win, 'div', '', '', { height: '74px', flex: 'none', display: 'flex', alignItems: 'center', gap: '14px', padding: '0 28px', borderBottom: '2px solid var(--t-line)' });
    for (let i = 0; i < 3; i++) h.el(bar, 'span', '', '', { width: '20px', height: '20px', borderRadius: '50%', background: 'var(--t-line)' });
    h.el(bar, 'span', '', h.esc(title), { marginLeft: '12px', fontSize: '26px', color: 'var(--t-dim)' });
    const body = h.el(win, 'div', '', '', { flex: 1, padding: '30px 40px', font: '500 34px/1.5 var(--font-mono)', overflow: 'hidden', wordBreak: 'break-all' });
    return { win, body };
  }
  // `~ $ command` line whose text is laid out in full from the start (untyped part transparent) so nothing reflows
  function cmdLine(parent, cmd) {
    const line = h.el(parent, 'div', '', '', { whiteSpace: 'pre-wrap' });
    h.el(line, 'span', '', '~ <b style="color:var(--accent);font-weight:700">$</b> ', { color: 'var(--t-dim)' });
    const typed = h.el(line, 'span');
    const cw = h.el(line, 'span', '', '<i style="position:absolute;left:0;top:-.1em;width:.6em;height:1.25em;background:var(--accent)"></i>', { position: 'relative', display: 'inline-block', width: '0', height: '1em' });
    const rest = h.el(line, 'span', '', '', { color: 'transparent' });
    return {
      line, caret: cw.firstChild,
      set(k, caretOn) { const n = Math.round(cmd.length * h.clamp(k)); typed.textContent = cmd.slice(0, n); rest.textContent = cmd.slice(n); cw.firstChild.style.opacity = caretOn ? 1 : 0; },
    };
  }

  /* ---------- w02: the same job by hand, then with one click ---------- */
  MG.add({
    id: 'w02-manual-vs-auto', cat: 'Camera', title: 'Manual vs one click',
    desc: 'Opens tight on a form being filled in by hand while a timer ticks, pulls back to the pile still waiting, then travels to one click that flips every item to Done in a wave with a fast timer.',
    props: {
      manualLabel: 'By hand', autoLabel: 'Automated', manualTime: '0:04:12', autoTime: '0:00:09',
      fields: [{ label: 'Client', value: 'Northgate Dental' }, { label: 'Service', value: 'Monthly bookkeeping' }, { label: 'Amount', value: '€450.00' }],
      items: ['Northgate Dental', 'Hart & Co Legal', 'Elm Street Clinic', 'Mara Coaching', 'Kite Agency', 'Brook Accounts'],
    },
    dur: 7,
    build(root, h, P) {
      bare(root);
      const V = h.vertical();
      const fields = (P.fields || []).slice(0, 4).map(f => Array.isArray(f) ? { label: f[0], value: f[1] } : { label: f.label, value: f.value });
      const items = (P.items || []).slice(0, 8).map(String);
      const n = items.length;
      // geometry (world px)
      const cols = V ? 1 : 2, CW = V ? 840 : 540, CH = V ? 118 : 130, GP = 22;
      const rows = Math.max(1, Math.ceil(n / cols));
      const PW = cols * CW + (cols - 1) * GP + 80, PH = 280 + rows * (CH + GP) + 24;
      const FW = V ? PW : 820, FH = Math.max(420, 50 + 110 + fields.length * 150 + 40) + (V ? 0 : 0);
      const FX = V ? 40 : 100, PX = V ? 40 : FX + FW + 180;
      const tall = Math.max(FH, PH);
      const W = V ? PW + 80 : PX + PW + 100, HH = V ? 100 + FH + 200 + PH + 100 : tall + 200;
      const FY = V ? 100 : 100 + (tall - FH) / 2, PY = V ? FY + FH + 200 : 100 + (tall - PH) / 2;
      const { view, world } = h.world(root, W, HH);
      const fc = [FX + FW / 2, FY + FH / 2], pc = [PX + PW / 2, PY + PH / 2];

      // --- the form being filled by hand
      const form = h.el(world, 'div', '', '', { left: FX + 'px', top: FY + 'px', width: FW + 'px', height: FH + 'px', boxSizing: 'border-box', padding: '40px', background: 'var(--card)', border: '4px solid var(--line)', borderRadius: '30px', boxShadow: '0 24px 50px -28px var(--shadow)', display: 'flex', flexDirection: 'column', gap: '24px' });
      const fh = h.el(form, 'div', '', '', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', height: '86px', flex: 'none' });
      h.el(fh, 'div', '', h.esc(P.manualLabel), { font: '600 48px/1.05 var(--font-head)' });
      const mTimer = h.el(fh, 'div', 'mg-mono', '0:00:00', { fontSize: '46px', fontWeight: 600, padding: '8px 20px', borderRadius: '14px', background: 'var(--card-2)', border: '3px solid var(--line)' });
      const fEls = fields.map(f => {
        const box = h.el(form, 'div', '', '', { display: 'flex', flexDirection: 'column', gap: '10px' });
        h.el(box, 'div', 'mg-mono mg-muted', h.esc(f.label), { fontSize: '26px', letterSpacing: '.12em', textTransform: 'uppercase' });
        const inp = h.el(box, 'div', '', '', { height: '84px', boxSizing: 'border-box', border: '3px solid var(--line)', borderRadius: '14px', padding: '0 22px', display: 'flex', alignItems: 'center', fontSize: '38px', whiteSpace: 'nowrap', overflow: 'hidden', background: 'var(--card-2)' });
        const txt = h.el(inp, 'span');
        const caret = h.el(inp, 'span', '', '', { width: '4px', height: '44px', background: 'var(--ink)', marginLeft: '3px', flex: 'none' });
        return { inp, txt, caret, val: String(f.value ?? '') };
      });
      const totalChars = fEls.reduce((s, f) => s + f.val.length, 0) || 1;

      // --- the pile: auto panel with one button and N items
      const panel = h.el(world, 'div', '', '', { left: PX + 'px', top: PY + 'px', width: PW + 'px', height: PH + 'px', boxSizing: 'border-box', background: 'var(--card-2)', border: '4px solid var(--line)', borderRadius: '30px' });
      h.el(panel, 'div', '', h.esc(P.autoLabel), { position: 'absolute', left: '40px', top: '44px', font: '600 48px/1.05 var(--font-head)' });
      const aTimer = h.el(panel, 'div', 'mg-mono', '0:00:00', { position: 'absolute', right: '40px', top: '34px', fontSize: '46px', fontWeight: 600, padding: '8px 20px', borderRadius: '14px', background: 'var(--card)', border: '3px solid var(--line)', color: 'var(--muted)' });
      const BX = 40, BY = 138, BH = 110;
      const btn = h.el(panel, 'div', '', '', { position: 'absolute', left: BX + 'px', top: BY + 'px', height: BH + 'px', padding: '0 48px', display: 'flex', alignItems: 'center', borderRadius: '22px', background: 'var(--accent)', color: 'var(--on-accent)', font: '600 42px var(--font-body)', whiteSpace: 'nowrap' });
      const cards = items.map((txt, i) => {
        const c = h.el(panel, 'div', '', '', { position: 'absolute', left: 40 + (i % cols) * (CW + GP) + 'px', top: 280 + Math.floor(i / cols) * (CH + GP) + 'px', width: CW + 'px', height: CH + 'px', boxSizing: 'border-box', background: 'var(--card)', border: '3px solid var(--line)', borderRadius: '22px', padding: '0 28px', display: 'flex', alignItems: 'center' });
        h.el(c, 'div', '', h.esc(txt), { fontSize: '38px', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: V ? '60%' : '56%' });
        const todo = h.el(c, 'div', 'mg-mono mg-muted', 'To do', { position: 'absolute', right: '28px', fontSize: '30px' });
        const done = h.el(c, 'div', '', 'Done ✓', { position: 'absolute', right: '28px', fontSize: '38px', fontWeight: 700, color: 'var(--accent)', opacity: 0 });
        return { c, todo, done };
      });
      const cur = h.cursor(world, 72);
      const bcx = PX + BX + 140, bcy = PY + BY + BH / 2; // button: cursor lands inside it

      // --- timing
      const TYPE0 = 0.3, TYPE1 = 2.3, PB0 = 2.6, PB1 = 3.4, TR0 = 3.9, TR1 = 4.5, CUR0 = 4.25, CUR1 = 4.85, CK = 4.9, W0 = CK + 0.15;
      const step = Math.min(0.1, 0.6 / Math.max(n, 1)), AUTO = parseTime(P.autoTime), MAN = parseTime(P.manualTime);
      const close = V ? 1040 : Math.max(FH + 180, 820), fin = V ? Math.max(1040, PH / 1.55) : PH + 200;
      const pullFocus = V ? [W / 2, (FY + FH + PY) / 2] : [W / 2, HH / 2];
      const cam = h.camera(view, world, [
        [0, ...fc, close], [PB0, ...fc, close], [PB1, ...pullFocus, V ? 1500 : 'fit'], [TR0, ...pullFocus, V ? 1500 : 'fit'],
        [TR1, ...pc, fin], [7, ...pc, fin],
      ]);
      return t => {
        cam(t);
        root.parentElement.style.opacity = h.p(t, 0, 0.3);
        // typing by hand, characters spread over the fields in order
        const k = h.p(t, TYPE0, TYPE1 - TYPE0, 'lin');
        let left = Math.round(totalChars * k), active = fEls.length - 1, found = false;
        fEls.forEach((f, i) => {
          const c = h.clamp(left, 0, f.val.length); left -= f.val.length;
          f.txt.textContent = f.val.slice(0, c);
          if (!found && c < f.val.length) { active = i; found = true; }
        });
        const blink = t < TYPE1 || Math.floor(t * 2.5) % 2 === 0;
        fEls.forEach((f, i) => { f.caret.style.opacity = i === active && blink && t < PB1 ? 1 : 0; f.inp.style.borderColor = i === active && t < PB1 ? 'var(--ink)' : 'var(--line)'; });
        mTimer.textContent = fmtTime(MAN * k);
        // the pile appears while the camera pulls back
        panel.style.opacity = h.p(t, PB0 - 0.1, 0.5);
        const fl = items.map((_, i) => h.clamp((t - (W0 + i * step)) / 0.28));
        cards.forEach((c, i) => {
          const rv = h.p(t, PB0 + 0.1 + i * 0.05, 0.4), f = fl[i], d = f > 0.5;
          c.c.style.opacity = rv;
          c.c.style.transform = `translateY(${(1 - rv) * 18}px) scaleY(${Math.max(0.02, Math.abs(Math.cos(f * Math.PI)))})`;
          c.c.style.borderColor = d ? 'var(--accent)' : 'var(--line)'; c.c.style.background = d ? 'var(--accent-soft)' : 'var(--card)';
          c.todo.style.opacity = d ? 0 : 1; c.done.style.opacity = d ? 1 : 0;
        });
        // cursor travels to the button, one click starts the wave
        cur.style.opacity = h.p(t, CUR0, 0.2);
        const m = h.p(t, CUR0, CUR1 - CUR0, 'inOut');
        cur.style.left = h.lerp(bcx + 380, bcx, m) - 7 + 'px'; cur.style.top = h.lerp(bcy + 340, bcy, m) - 4 + 'px';
        const ck = (t - CK) / 0.25;
        h.click(cur, ck);
        btn.style.transform = `scale(${1 - 0.05 * Math.sin(h.clamp(ck) * Math.PI)})`;
        const allDone = W0 + (n - 1) * step + 0.28;
        btn.textContent = t < W0 ? `Run all ${n}` : t < allDone ? 'Running…' : 'All done ✓';
        const ak = h.p(t, W0, 0.75, 'lin');
        aTimer.textContent = fmtTime(AUTO * ak);
        aTimer.style.color = t < W0 ? 'var(--muted)' : 'var(--accent)';
        aTimer.style.borderColor = t < W0 ? 'var(--line)' : 'var(--accent)';
      };
    },
  });

  /* ---------- w03: one click, a whole wall of results ---------- */
  MG.add({
    id: 'w03-one-click-wall', cat: 'Camera', title: 'One click, whole wall',
    desc: 'Opens tight on a single card with a button; the cursor clicks, the card changes state, and the camera pulls back to reveal a wall of results that pop in as consequences, each with a check.',
    props: {
      button: 'Generate the week', card: { title: 'Founder story reel', meta: '1 idea · 45 s' },
      results: ['Reel: 3 tested hooks', 'Reel: client result', 'Carousel: 5 mistakes', 'Story: Q&A box', 'Caption + hashtags', 'Newsletter blurb'],
    },
    dur: 5.8,
    build(root, h, P) {
      bare(root);
      const V = h.vertical();
      const res = (P.results || []).slice(0, 9).map(String);
      const n = res.length, card = P.card || {};
      const cols = V ? 2 : (n <= 4 ? 2 : 3), RW = V ? 420 : 440, RH = V ? 180 : 190, G = 28;
      const rows = Math.max(1, Math.ceil(n / cols));
      const wallW = cols * RW + (cols - 1) * G, wallH = rows * (RH + G) - G;
      const CWd = V ? 840 : 720, CHd = V ? 520 : 560;
      const W = V ? 1000 : 100 + CWd + 200 + wallW + 100;
      const HH = V ? 120 + CHd + 180 + wallH + 120 : Math.max(wallH, CHd) + 320;
      const cx = V ? (W - CWd) / 2 : 100, cy = V ? 120 : (HH - CHd) / 2;
      const wx = V ? (W - wallW) / 2 : cx + CWd + 200, wy = V ? cy + CHd + 180 : (HH - wallH) / 2;
      const { view, world } = h.world(root, W, HH);
      // source card
      const box = h.el(world, 'div', '', '', { left: cx + 'px', top: cy + 'px', width: CWd + 'px', height: CHd + 'px', boxSizing: 'border-box', padding: '44px', background: 'var(--card)', border: '4px solid var(--line)', borderRadius: '30px', boxShadow: '0 24px 50px -28px var(--shadow)', display: 'flex', flexDirection: 'column', gap: '18px', zIndex: 2 });
      h.el(box, 'div', 'mg-mono mg-muted', h.esc(card.meta), { fontSize: '28px', letterSpacing: '.1em', textTransform: 'uppercase' });
      h.el(box, 'div', '', h.esc(card.title), { font: '600 64px/1.05 var(--font-head)', flex: 1 });
      const btn = h.el(box, 'div', '', '', { height: '120px', flex: 'none', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: '600 46px var(--font-body)' });
      // result wall
      const tiles = res.map((txt, i) => {
        const r = h.el(world, 'div', '', '', { left: wx + (i % cols) * (RW + G) + 'px', top: wy + Math.floor(i / cols) * (RH + G) + 'px', width: RW + 'px', height: RH + 'px', boxSizing: 'border-box', padding: '0 26px', background: 'var(--card)', border: '4px solid var(--line)', borderRadius: '26px', boxShadow: '0 18px 40px -26px var(--shadow)', display: 'flex', alignItems: 'center', gap: '20px' });
        const ck = h.el(r, 'div', '', '✓', { width: '58px', height: '58px', flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--accent)', color: 'var(--on-accent)', font: '700 34px var(--font-body)' });
        h.el(r, 'div', '', h.esc(txt), { font: '600 36px/1.15 var(--font-head)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' });
        return { r, ck };
      });
      const cur = h.cursor(world, 72);
      const tx = cx + CWd / 2 + 60, ty = cy + CHd - 44 - 60;
      const CUR0 = 0.4, CUR1 = 1.15, CK = 1.25, SW = CK + 0.15, RS = 1.9, step = Math.min(0.2, 1.5 / Math.max(n, 1));
      const closeS = V ? 1040 : CHd + 280;
      const wc = [wx + wallW / 2, wy + wallH / 2];
      const finFocus = V ? [W / 2, (cy + wy + wallH) / 2] : wc;
      const finSpan = V ? { w: W, h: wy + wallH - cy + 160 } : { w: wallW + 140, h: wallH + 160 };
      const cam = h.camera(view, world, [[0, cx + CWd / 2, cy + CHd / 2, closeS], [1.6, cx + CWd / 2, cy + CHd / 2, closeS], [2.7, ...finFocus, finSpan], [5.8, ...finFocus, finSpan]]);
      return t => {
        cam(t);
        root.parentElement.style.opacity = h.p(t, 0, 0.3);
        cur.style.opacity = h.p(t, CUR0, 0.2);
        const m = h.p(t, CUR0, CUR1 - CUR0, 'inOut');
        cur.style.left = h.lerp(tx + 300, tx, m) - 7 + 'px'; cur.style.top = h.lerp(ty + 260, ty, m) - 4 + 'px';
        const ck = (t - CK) / 0.25;
        h.click(cur, ck);
        const s = h.p(t, SW, 0.25), done = s > 0.5;
        btn.textContent = done ? 'Done ✓' : String(P.button || 'Run');
        btn.style.background = done ? 'var(--accent-soft)' : 'var(--accent)';
        btn.style.color = done ? 'var(--accent)' : 'var(--on-accent)';
        btn.style.transform = `scale(${1 - 0.04 * Math.sin(h.clamp(ck) * Math.PI)})`;
        box.style.borderColor = done ? 'var(--accent)' : 'var(--line)';
        tiles.forEach((o, i) => {
          const k = h.p(t, RS + i * step, 0.4, 'back');
          o.r.style.opacity = h.clamp(k * 2); o.r.style.transform = `scale(${0.6 + 0.4 * k})`;
          const c = h.p(t, RS + i * step + 0.2, 0.3, 'back');
          o.ck.style.transform = `scale(${c})`;
        });
      };
    },
  });

  /* ---------- w04: scattered tools snap into one system ---------- */
  MG.add({
    id: 'w04-chaos-to-system', cat: 'Camera', title: 'Chaos to one system',
    desc: 'Tool chips drift at odd angles across a wide world while the camera sits tight on the mess; then they fly in and snap into an ordered column feeding one centre node, which pushes out the results.',
    props: {
      tools: ['Notes', 'Sheets', 'Inbox', 'Chat', 'Calendar', 'Tasks'],
      center: 'Your workflow', centerSub: 'one place',
      outputs: ['Reel scripts', 'Booked calls', 'Weekly report'],
    },
    dur: 5.8,
    build(root, h, P) {
      bare(root);
      const V = h.vertical();
      const tools = (P.tools || []).slice(0, 8).map(String), outs = (P.outputs || []).slice(0, 5).map(String);
      const n = tools.length, m = outs.length;
      const chH = 96, G = 28, NW = V ? 540 : 440, NH = V ? 260 : 300, OW = V ? 840 : 520, OH = V ? 120 : 128;
      const cols1 = V ? 2 : (n > 4 ? 2 : 1), chW = V ? 420 : (cols1 === 2 ? 330 : 400);
      const rowsC = Math.max(1, Math.ceil(n / cols1)), colH = rowsC * (chH + G) - G, blockW = cols1 * chW + (cols1 - 1) * 24;
      const outH = m * (OH + G) - G;
      let W, HH, node, chipPos, outPos;
      if (V) {
        W = 1000; const y0 = 140, ny = y0 + colH + 190, oy = ny + NH + 190;
        HH = oy + outH + 140;
        node = [(W - NW) / 2, ny];
        chipPos = i => [(W - blockW) / 2 + (i % 2) * (chW + 24), y0 + Math.floor(i / 2) * (chH + G)];
        outPos = j => [(W - OW) / 2, oy + j * (OH + G)];
      } else {
        const x0 = 100, nx = x0 + blockW + 150, ox = nx + NW + 150;
        W = ox + OW + 100; HH = Math.max(colH, outH, NH) + 320;
        node = [nx, (HH - NH) / 2];
        chipPos = i => [x0 + (i % cols1) * (chW + 24), (HH - colH) / 2 + Math.floor(i / cols1) * (chH + G)];
        outPos = j => [ox, (HH - outH) / 2 + j * (OH + G)];
      }
      const { view, world } = h.world(root, W, HH);
      // links under everything
      const svg = h.svg(null, 'svg', { viewBox: `0 0 ${W} ${HH}` });
      Object.assign(svg.style, { left: 0, top: 0, width: W + 'px', height: HH + 'px', overflow: 'visible' }); world.appendChild(svg);
      const mkLine = (x1, y1, x2, y2) => { const p = h.svg(svg, 'path', { d: `M${x1} ${y1} L${x2} ${y2}`, fill: 'none', stroke: 'var(--muted)', 'stroke-width': 4, 'stroke-linecap': 'round' }); h.prepDraw(p); return p; };
      const nIn = V ? [node[0] + NW / 2, node[1]] : [node[0], node[1] + NH / 2], nOut = V ? [node[0] + NW / 2, node[1] + NH] : [node[0] + NW, node[1] + NH / 2];
      const inLines = tools.map((_, i) => { const [x, y] = chipPos(i); return V ? mkLine(x + chW / 2, y + chH, ...nIn) : mkLine(x + chW, y + chH / 2, ...nIn); });
      const outLines = outs.map((_, j) => { const [x, y] = outPos(j); return V ? mkLine(...nOut, x + OW / 2, y) : mkLine(...nOut, x, y + OH / 2); });
      // centre node
      const nd = h.el(world, 'div', '', '', { left: node[0] + 'px', top: node[1] + 'px', width: NW + 'px', height: NH + 'px', boxSizing: 'border-box', padding: '0 40px', background: 'var(--accent-soft)', border: '5px solid var(--accent)', borderRadius: '34px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: '12px', zIndex: 2 });
      h.el(nd, 'div', '', h.esc(P.center), { font: '600 60px/1.05 var(--font-head)' });
      if (P.centerSub) h.el(nd, 'div', 'mg-mono mg-muted', h.esc(P.centerSub), { fontSize: '28px', letterSpacing: '.1em', textTransform: 'uppercase' });
      // chips: scattered start (golden-angle spiral, odd angles) -> ordered column
      const C = [W / 2, HH / 2], rx = V ? 360 : Math.min(W * 0.34, 620), ry = V ? Math.min(HH * 0.28, 560) : Math.min(HH * 0.32, 360);
      const T0 = 1.0, fs = Math.min(0.1, 0.7 / Math.max(n, 1)), FLY = 0.8;
      const chips = tools.map((txt, i) => {
        const el = h.el(world, 'div', '', '', { width: chW + 'px', height: chH + 'px', boxSizing: 'border-box', padding: '0 20px', background: 'var(--card)', border: '3px solid var(--line)', borderRadius: '24px', boxShadow: '0 14px 30px -20px var(--shadow)', display: 'flex', alignItems: 'center', gap: '16px', zIndex: 3 });
        const badge = h.el(el, 'div', '', h.esc(txt.trim().charAt(0).toUpperCase()), { width: '58px', height: '58px', flex: 'none', borderRadius: '16px', display: 'grid', placeItems: 'center', font: '700 34px var(--font-body)' });
        h.el(el, 'div', '', h.esc(txt), { fontSize: '34px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
        const a = i * 2.4 + 0.4, r = Math.sqrt((i + 0.5) / n);
        const sx = C[0] + Math.cos(a) * r * rx - chW / 2, sy = C[1] + Math.sin(a) * r * ry - chH / 2;
        return { el, badge, sx, sy, rot: ((i * 47) % 41) - 20, fx: chipPos(i)[0], fy: chipPos(i)[1], s: T0 + i * fs };
      });
      const outEls = outs.map((txt, j) => {
        const el = h.el(world, 'div', '', '', { left: outPos(j)[0] + 'px', top: outPos(j)[1] + 'px', width: OW + 'px', height: OH + 'px', boxSizing: 'border-box', padding: '0 34px', background: 'var(--card)', border: '4px solid var(--accent)', borderRadius: '26px', boxShadow: '0 18px 40px -26px var(--shadow)', display: 'flex', alignItems: 'center', gap: '22px', zIndex: 2 });
        h.el(el, 'div', '', '✓', { width: '54px', height: '54px', flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--accent)', color: 'var(--on-accent)', font: '700 32px var(--font-body)' });
        h.el(el, 'div', '', h.esc(txt), { font: '600 40px/1.1 var(--font-head)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
        return el;
      });
      const lastLand = T0 + Math.max(0, n - 1) * fs + FLY, O0 = Math.max(2.7, lastLand + 0.2), os = 0.25;
      // end on the payoff: centre node + outputs fill the frame (the tools sit at the edge, already absorbed)
      const bx0 = V ? 0 : node[0] - 60, bx1 = V ? W : outPos(0)[0] + OW + 60;
      const by0 = V ? node[1] - 60 : Math.min(node[1], outPos(0)[1]) - 60, by1 = V ? outPos(outs.length - 1)[1] + OH + 60 : Math.max(node[1] + NH, outPos(outs.length - 1)[1] + OH) + 60;
      const endBox = { w: bx1 - bx0, h: by1 - by0 }, endC = [(bx0 + bx1) / 2, (by0 + by1) / 2];
      const cam = h.camera(view, world, [[0, ...C, V ? 1100 : 1050], [T0, ...C, V ? 1100 : 1050], [lastLand + 0.2, W / 2, HH / 2, 'fit'], [lastLand + 0.9, W / 2, HH / 2, 'fit'], [O0 + 0.6, ...endC, endBox], [5.8, ...endC, endBox]]);
      return t => {
        cam(t);
        root.parentElement.style.opacity = h.p(t, 0, 0.3);
        chips.forEach((c, i) => {
          const f = h.p(t, c.s, FLY, 'inOut'), calm = 1 - f;
          const x = h.lerp(c.sx, c.fx, f) + Math.sin(t * 1.6 + i * 1.7) * 14 * calm, y = h.lerp(c.sy, c.fy, f) + Math.cos(t * 1.3 + i * 2.1) * 12 * calm;
          c.el.style.left = x + 'px'; c.el.style.top = y + 'px';
          c.el.style.transform = `rotate(${c.rot * calm}deg)`;
          const landed = t >= c.s + FLY;
          c.badge.style.background = landed ? 'var(--accent)' : 'var(--line)';
          c.badge.style.color = landed ? 'var(--on-accent)' : 'var(--ink)';
          c.el.style.borderColor = landed ? 'var(--accent)' : 'var(--line)';
          h.draw(inLines[i], h.p(t, c.s + FLY, 0.3, 'inOut'));
        });
        const nk = h.p(t, T0 + FLY * 0.7, 0.45, 'back');
        nd.style.opacity = h.clamp(nk * 2); nd.style.transform = `scale(${0.7 + 0.3 * nk})`;
        outEls.forEach((el, j) => {
          const s = O0 + j * os, k = h.p(t, s, 0.4);
          el.style.opacity = k; el.style.transform = `translate(${(1 - k) * (V ? 0 : -50)}px, ${(1 - k) * (V ? -40 : 0)}px)`;
          h.draw(outLines[j], h.p(t, s - 0.15, 0.3, 'inOut'));
        });
      };
    },
  });

  /* ---------- t01: one command running in a terminal ---------- */
  MG.add({
    id: 't01-terminal-run', cat: 'Terminal', title: 'Terminal run',
    desc: 'A dark terminal window settles in with a 3D tilt, a command types out, progress rows turn from an open diamond into a check one by one, and a final line confirms the result.',
    props: { title: 'zsh', command: 'flow edit reel-042.mp4', steps: ['Transcribe audio', 'Cut pauses and retakes', 'Add captions', 'Render 1080x1920'], done: 'Done in 41 s: reel-042-final.mp4' },
    dur: 5.4,
    build(root, h, P) {
      bare(root);
      const V = h.vertical();
      const steps = (P.steps || []).slice(0, 6).map(String), cmd = String(P.command || '');
      const stage = h.el(root, 'div', 'mg-fill', '', { display: 'grid', placeItems: 'center', perspective: '1800px' });
      const { win, body } = mkTerm(stage, P.title || 'zsh', { width: V ? '100%' : '88%', transformStyle: 'preserve-3d' });
      const cl = cmdLine(body, cmd);
      const sp = h.el(body, 'div', '', '', { height: '14px' });
      const rows = steps.map(s => {
        const r = h.el(body, 'div', '', '', { display: 'flex', gap: '20px', alignItems: 'baseline' });
        const ic = h.el(r, 'span', '', '◇', { flex: 'none', width: '1.1em', color: 'var(--t-dim)' });
        h.el(r, 'span', '', h.esc(s), { wordBreak: 'normal' });
        return { r, ic };
      });
      const done = h.el(body, 'div', '', h.esc(P.done), { marginTop: '14px', fontWeight: 700, wordBreak: 'normal' });
      const prompt = cmdLine(body, '');
      prompt.line.style.marginTop = '8px';
      const TY0 = 0.9, TY1 = 2.0, S0 = 2.3, iv = Math.min(0.55, 2.0 / Math.max(steps.length, 1)), D0 = S0 + steps.length * iv + 0.1;
      return t => {
        const e = h.p(t, 0, 1.0, 'out');
        win.style.opacity = h.clamp(e * 2.2);
        win.style.transform = `rotateX(${(1 - e) * 20}deg) rotateY(${(1 - e) * -18}deg) scale(${(0.94 + 0.06 * e) * (1 + 0.03 * h.p(t, 0, 5.4, 'inOut'))})`;
        const blink = Math.floor(t * 2) % 2 === 0;
        cl.set(h.p(t, TY0, TY1 - TY0, 'lin'), t >= TY0 && (t < TY1 || blink) && t < S0);
        rows.forEach((o, i) => {
          const s = S0 + i * iv, k = h.p(t, s, 0.2), ok = t >= s + iv * 0.85;
          o.r.style.opacity = k; o.r.style.transform = `translateX(${(1 - k) * -16}px)`;
          o.ic.textContent = ok ? '✓' : '◇'; o.ic.style.color = ok ? 'var(--accent)' : 'var(--t-dim)'; o.ic.style.fontWeight = ok ? 700 : 400;
        });
        done.style.opacity = h.p(t, D0, 0.25);
        prompt.line.style.opacity = h.p(t, D0 + 0.2, 0.2);
        prompt.set(0, t >= D0 + 0.2 && blink);
      };
    },
  });

  /* ---------- t02: several terminals working in parallel ---------- */
  MG.add({
    id: 't02-parallel-terminals', cat: 'Terminal', title: 'Parallel terminals',
    desc: 'Two to four terminals in one world; the camera visits each while it types and finishes, then pulls back to show every one of them done.',
    props: {
      sessions: [
        { title: 'client-a', command: 'flow edit intro.mp4', result: 'Reel exported, 38 s' },
        { title: 'client-b', command: 'flow captions talk.mp4', result: '214 words captioned' },
        { title: 'client-c', command: 'flow render promo.mp4', result: '1080x1920 ready' },
      ],
    },
    dur: 7,
    build(root, h, P) {
      bare(root);
      const V = h.vertical();
      const ss = (P.sessions || []).slice(0, 4).map(s => ({ title: String(s.title ?? ''), command: String(s.command ?? ''), result: String(s.result ?? '') }));
      const n = ss.length;
      const TW = 900, TH = 440, GAP = 50, MX = 40, MY = 40;
      const cols = V || n <= 1 ? 1 : 2, rows = Math.max(1, Math.ceil(n / cols));
      const W = cols * TW + (cols - 1) * GAP + 2 * MX, HH = rows * TH + (rows - 1) * GAP + 2 * MY;
      const pos = i => {
        const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), c = i % cols;
        const x0 = (W - (inRow * TW + (inRow - 1) * GAP)) / 2;
        return [x0 + c * (TW + GAP), MY + r * (TH + GAP)];
      };
      const { view, world } = h.world(root, W, HH);
      const terms = ss.map((s, i) => {
        const [x, y] = pos(i);
        const { win, body } = mkTerm(world, s.title, { left: x + 'px', top: y + 'px', width: TW + 'px', height: TH + 'px' });
        const cl = cmdLine(body, s.command);
        const res = h.el(body, 'div', '', '', { display: 'flex', gap: '20px', alignItems: 'baseline', marginTop: '16px', wordBreak: 'normal' });
        const ic = h.el(res, 'span', '', '◇', { flex: 'none', width: '1.1em', color: 'var(--t-dim)' });
        const tx = h.el(res, 'span', '', h.esc(s.result));
        return { win, cl, res, ic, tx, c: [x + TW / 2, y + TH / 2] };
      });
      const v = Math.min(1.5, (7 - 2.2) / Math.max(n, 1)), B = i => 0.2 + i * v, S = V ? 1000 : 820;
      const keys = [];
      terms.forEach((o, i) => { keys.push([i === 0 ? 0 : B(i), ...o.c, S]); keys.push([B(i) + v - 0.5 + (i === n - 1 ? 0.5 : 0), ...o.c, S]); });
      const tEnd = B(n - 1) + v + 0.9;
      keys.push([tEnd, W / 2, HH / 2, 'fit'], [7, W / 2, HH / 2, 'fit']);
      const cam = h.camera(view, world, keys);
      return t => {
        cam(t);
        root.parentElement.style.opacity = h.p(t, 0, 0.3);
        const blink = Math.floor(t * 2) % 2 === 0;
        terms.forEach((o, i) => {
          const b = B(i), ty0 = b + 0.05, ty1 = b + v * 0.45, rs = b + v * 0.7;
          const seen = i === 0 ? 1 : h.p(t, b - 0.5, 0.4);
          o.win.style.opacity = 0.5 + 0.5 * seen;
          const done = t >= rs;
          o.win.style.borderColor = done ? 'var(--accent)' : 'var(--t-line)';
          o.cl.set(h.p(t, ty0, ty1 - ty0, 'lin'), t >= ty0 && t < rs && (t < ty1 || blink));
          o.res.style.opacity = h.p(t, ty1, 0.2);
          o.ic.textContent = done ? '✓' : '◇'; o.ic.style.color = done ? 'var(--accent)' : 'var(--t-dim)'; o.ic.style.fontWeight = done ? 700 : 400;
          o.tx.style.opacity = done ? 1 : 0.35;
        });
      };
    },
  });

  /* ---------- a02: pull-quote card ---------- */
  MG.add({
    id: 'a02-quote-card', cat: 'Editorial', title: 'Quote card', dur: 5.2,
    desc: 'A pull-quote from a real source in editorial style: big quote mark, the quote coming into focus on a slow push, a marker stroke drawn behind the key phrase, then name, role and source.',
    props: { quote: 'The video took us from silence to six booked calls in the first week.', highlight: 'six booked calls', name: 'Maria Ionescu', role: 'Owner, Elm Street Clinic', source: 'Client interview, April 2026' },
    build(root, h, P) {
      bare(root);
      const V = h.vertical();
      const q = String(P.quote || '');
      const stage = h.el(root, 'div', 'mg-fill', '', { display: 'grid', placeItems: 'center', perspective: '1800px' });
      const paper = h.el(stage, 'div', '', '', { width: V ? '100%' : '86%', boxSizing: 'border-box', padding: V ? '60px 64px' : '56px 84px', background: 'var(--card)', borderRadius: '10px', border: '2px solid var(--line)', boxShadow: '0 40px 80px -40px var(--shadow), 0 10px 20px -12px var(--shadow)', display: 'flex', flexDirection: 'column', gap: '24px', transformStyle: 'preserve-3d' });
      h.el(paper, 'div', '', '“', { font: '700 240px/0.7 var(--font-head)', color: 'var(--accent)', height: '110px' });
      let html = h.esc(q), hasMark = false;
      const hl = h.esc(P.highlight || ''), i = hl ? html.toLowerCase().indexOf(hl.toLowerCase()) : -1;
      if (i >= 0) { html = html.slice(0, i) + '<span data-mk>' + html.slice(i, i + hl.length) + '</span>' + html.slice(i + hl.length); hasMark = true; }
      const len = q.length, fs = V ? (len < 90 ? 76 : len < 150 ? 64 : 54) : (len < 90 ? 70 : len < 150 ? 58 : 50);
      h.el(paper, 'div', '', html, { font: `500 ${fs}px/1.2 var(--font-head)`, letterSpacing: '-0.01em' });
      h.el(paper, 'div', '', '', { height: '2px', background: 'var(--line)', marginTop: '6px' });
      const who = h.el(paper, 'div', '', '', { display: 'flex', alignItems: 'center', gap: '28px' });
      h.el(who, 'div', '', h.esc(String(P.name || '?').trim().charAt(0).toUpperCase()), { width: '96px', height: '96px', flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--accent-soft)', color: 'var(--accent)', font: '600 48px var(--font-head)' });
      const wt = h.el(who, 'div', '', '', { display: 'flex', flexDirection: 'column', gap: '4px' });
      h.el(wt, 'div', '', h.esc(P.name), { fontSize: '38px', fontWeight: 600 });
      if (P.role) h.el(wt, 'div', 'mg-muted', h.esc(P.role), { fontSize: '30px' });
      if (P.source) h.el(paper, 'div', 'mg-mono mg-muted', h.esc(P.source), { fontSize: '24px', letterSpacing: '.12em', textTransform: 'uppercase' });
      const mk = hasMark ? h.marker(paper.querySelector('[data-mk]'), 5) : null;
      return t => {
        const f = h.p(t, 0, 0.7);
        paper.style.filter = `blur(${(1 - f) * 14}px)`;
        paper.style.opacity = h.clamp(f * 1.6);
        const push = h.p(t, 0, 5.2, 'inOut');
        paper.style.transform = `rotateX(${6 - 4 * push}deg) rotateY(${5 - 3 * push}deg) scale(${1.04 - 0.04 * f + 0.05 * push})`;
        if (mk) mk(h.p(t, 1.3, 0.7, 'inOut'));
      };
    },
  });
})();
