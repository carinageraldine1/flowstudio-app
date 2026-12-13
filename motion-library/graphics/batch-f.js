/* Batch F: camera worlds, editorial and terminal inserts.
 * Ideas taken from github.com/Liamrjohnston/remotion-motion-graphics-skill (MIT): one world larger than the
 * frame with a keyframed camera (open tight on the action, hold while it completes, travel, pull back to the
 * whole system, end on a still hold), marker highlights drawn behind article text, authentic terminal inserts.
 * Rules kept from it: motion shows cause -> effect, no glow, every clip ends on a clean hold. */
(function () {
  // a card whose own background is cleared, so a world / paper sits straight on the stage background
  const bare = root => { const c = root.parentElement; if (c) Object.assign(c.style, { background: 'transparent', boxShadow: 'none', border: 'none', overflow: 'visible' }); };

  /* ---------- w01: pipeline the camera travels along ---------- */
  MG.add({
    id: 'w01-pipeline', cat: 'Camera', title: 'Pipeline walk-through',
    desc: 'One connected pipeline larger than the frame: the camera opens tight on the input, follows a token through each step (each step ticks off as it is reached), then pulls back to show the whole system.',
    props: { input: 'Raw recording', inputSub: '24 s, 3 retakes', steps: [{ label: 'Cut', detail: 'Pauses and retakes removed' }, { label: 'Graphics', detail: 'Built from your script' }, { label: 'Captions', detail: 'On the words that matter' }], output: 'Reel ready to post', outputSub: '1080 × 1920, -14 LUFS' },
    dur: 6.6,
    build(root, h, P) {
      bare(root);
      const steps = (P.steps || []).slice(0, 6);
      const V = h.vertical();
      const NW = V ? 760 : 560, NH = V ? 300 : 320, GAP = V ? 220 : 240;
      const nodes = [{ label: P.input, detail: P.inputSub, kind: 'io' }, ...steps.map(s => ({ label: s.label, detail: s.detail, kind: 'step' })), { label: P.output, detail: P.outputSub, kind: 'io' }];
      const n = nodes.length, L = n * (V ? NH : NW) + (n - 1) * GAP + 240;
      const W = V ? NW + 240 : L, H = V ? L : NH + 240;
      const { view, world } = h.world(root, W, H);
      const pos = i => V ? [W / 2, 120 + NH / 2 + i * (NH + GAP)] : [120 + NW / 2 + i * (NW + GAP), H / 2];
      // connectors first (under the nodes)
      const links = [];
      for (let i = 0; i < n - 1; i++) {
        const [x1, y1] = pos(i), [x2, y2] = pos(i + 1);
        const base = h.el(world, 'div', '', '', V ? { left: x1 - 3 + 'px', top: y1 + NH / 2 + 'px', width: '6px', height: (y2 - y1 - NH) + 'px', background: 'var(--line)', borderRadius: '3px' }
          : { left: x1 + NW / 2 + 'px', top: y1 - 3 + 'px', width: (x2 - x1 - NW) + 'px', height: '6px', background: 'var(--line)', borderRadius: '3px' });
        const fill = h.el(base, 'div', '', '', { position: 'absolute', left: 0, top: 0, width: V ? '100%' : '0%', height: V ? '0%' : '100%', background: 'var(--accent)', borderRadius: '3px' });
        links.push(fill);
      }
      const els = nodes.map((nd, i) => {
        const [x, y] = pos(i);
        const io = nd.kind === 'io';
        const box = h.el(world, 'div', '', '', { left: x - NW / 2 + 'px', top: y - NH / 2 + 'px', width: NW + 'px', height: NH + 'px', boxSizing: 'border-box', borderRadius: '30px', padding: '40px 44px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px', background: io ? 'var(--card-2)' : 'var(--card)', border: '4px solid var(--line)', zIndex: 2, boxShadow: '0 24px 50px -28px var(--shadow)' });
        const tag = h.el(box, 'div', 'mg-mono mg-muted', io ? (i === 0 ? 'IN' : 'OUT') : 'STEP ' + i, { fontSize: '24px', letterSpacing: '.16em' });
        const lab = h.el(box, 'div', '', h.esc(nd.label), { font: '600 60px/1.05 var(--font-head)' });
        if (nd.detail) h.el(box, 'div', 'mg-muted', h.esc(nd.detail), { fontSize: '30px' });
        const tick = h.el(box, 'div', '', '✓', { position: 'absolute', right: '30px', top: '28px', width: '56px', height: '56px', borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--accent)', color: 'var(--on-accent)', font: '700 32px var(--font-body)', opacity: 0 });
        return { box, tick, lab, tag };
      });
      const token = h.el(world, 'div', '', '', { width: '34px', height: '34px', borderRadius: '50%', background: 'var(--accent)', marginLeft: '-17px', marginTop: '-17px', border: '6px solid var(--card)', zIndex: 1 });
      // timing fits any step count into the clip: hold on the input, per hop travel + hold, then pull back and hold
      const T0 = 0.7, per = Math.min(1.1, (6.6 - T0 - 1.9) / (n - 1)), HOP = per * 0.48, HOLD = per * 0.52, CLOSE = V ? 820 : 640;
      const arrive = i => T0 + i * (HOP + HOLD);         // camera + token reach node i (i >= 1)
      const tEnd = arrive(n - 1) + HOLD;
      const keys = [[0, ...pos(0), CLOSE * 0.85], [T0, ...pos(0), CLOSE]];
      for (let i = 1; i < n; i++) { keys.push([arrive(i), ...pos(i), CLOSE]); keys.push([arrive(i) + HOLD, ...pos(i), CLOSE]); }
      // pull back to the system around the payoff (the last three nodes), never so far that labels stop reading
      const k0 = Math.max(0, n - 3), [px0, py0] = pos(k0), [px1, py1] = pos(n - 1);
      keys.push([tEnd + 0.9, (px0 + px1) / 2, (py0 + py1) / 2, CLOSE * (n >= 3 ? 2.3 : 1.6)]);
      const cam = h.camera(view, world, keys);
      return t => {
        cam(t);
        // token position along the chain
        let tp = 0;
        for (let i = 1; i < n; i++) tp += h.p(t, arrive(i) - HOP, HOP, 'inOut');
        const a = Math.min(n - 1, Math.floor(tp)), f = tp - a, b = Math.min(n - 1, a + 1);
        const [ax, ay] = pos(a), [bx, by] = pos(b);
        token.style.left = h.lerp(ax, bx, f) + 'px'; token.style.top = h.lerp(ay, by, f) + 'px';
        token.style.opacity = 1 - h.p(t, tEnd, 0.4);
        links.forEach((ln, i) => { const k = h.p(t, arrive(i + 1) - HOP, HOP, 'inOut') * 100; if (V) ln.style.height = k + '%'; else ln.style.width = k + '%'; });
        els.forEach((e, i) => {
          const on = i === 0 ? 1 : h.p(t, arrive(i) - 0.05, 0.25);
          e.box.style.borderColor = on > 0.5 ? 'var(--accent)' : 'var(--line)';
          e.box.style.opacity = 0.45 + 0.55 * Math.max(on, i === 0 ? 1 : 0);
          const done = i === 0 ? h.p(t, T0 - 0.2, 0.3, 'back') : h.p(t, arrive(i) + 0.15, 0.35, 'back');
          e.tick.style.opacity = h.clamp(done * 2); e.tick.style.transform = `scale(${0.5 + 0.5 * done})`;
        });
        root.parentElement.style.opacity = h.p(t, 0, 0.3);
      };
    },
  });

  /* ---------- a01: article excerpt with marker highlights ---------- */
  MG.add({
    id: 'a01-article-highlight', cat: 'Editorial', title: 'Article highlight', dur: 5.2,
    desc: 'An article excerpt comes into focus on a slow push; marker strokes draw behind the key phrases one after another, like a real highlighter. For proof from a real source.',
    props: { section: 'Research', source: 'B2B Buyer Report', date: 'March 2026', headline: 'Buyers trust founders who show their face on video', body: 'Two thirds of buyers said a short clip from the founder made them more likely to book a first call.', highlights: ['show their face', 'more likely to book'] },
    build(root, h, P) {
      bare(root);
      const V = h.vertical();
      const stage = h.el(root, 'div', 'mg-fill', '', { display: 'grid', placeItems: 'center', perspective: '1800px' });
      const paper = h.el(stage, 'div', '', '', { width: V ? '100%' : '86%', boxSizing: 'border-box', padding: V ? '70px 64px' : '70px 84px', background: 'var(--card)', borderRadius: '10px', border: '2px solid var(--line)', boxShadow: '0 40px 80px -40px var(--shadow), 0 10px 20px -12px var(--shadow)', display: 'flex', flexDirection: 'column', gap: '26px', transformStyle: 'preserve-3d' });
      h.el(paper, 'div', 'mg-mono', h.esc(P.section), { fontSize: '24px', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--accent)' });
      // wrap each highlight phrase (first match, case-insensitive) in a span
      const marks = [];
      const withMarks = text => {
        let html = h.esc(text);
        (P.highlights || []).forEach(ph => {
          const e = h.esc(ph); const i = html.toLowerCase().indexOf(e.toLowerCase());
          if (ph && i >= 0) html = html.slice(0, i) + `<span data-mk="${marks.push(ph) - 1}">` + html.slice(i, i + e.length) + '</span>' + html.slice(i + e.length);
        });
        return html;
      };
      h.el(paper, 'h1', '', withMarks(P.headline), { margin: 0, font: `600 ${V ? 78 : 74}px/1.08 var(--font-head)`, letterSpacing: '-0.015em' });
      h.el(paper, 'div', 'mg-muted', `${h.esc(P.source)}${P.date ? ' · ' + h.esc(P.date) : ''}`, { fontSize: '26px' });
      h.el(paper, 'div', '', '', { height: '2px', background: 'var(--line)' });
      if (P.body) h.el(paper, 'p', '', withMarks(P.body), { margin: 0, fontSize: V ? '40px' : '36px', lineHeight: 1.4 });
      const draws = [...paper.querySelectorAll('[data-mk]')].sort((a, b) => a.dataset.mk - b.dataset.mk).map((sp, i) => h.marker(sp, i + 3));
      return t => {
        const f = h.p(t, 0, 0.7);
        paper.style.filter = `blur(${(1 - f) * 14}px)`;
        paper.style.opacity = h.clamp(f * 1.6);
        const push = h.p(t, 0, 5.2, 'inOut');
        paper.style.transform = `rotateX(${8 - 5 * push}deg) rotateY(${-7 + 4 * push}deg) scale(${1.04 - 0.04 * f + 0.05 * push})`;
        draws.forEach((d, i) => d(h.p(t, 1.0 + i * 0.75, 0.6, 'inOut')));
      };
    },
  });
})();
