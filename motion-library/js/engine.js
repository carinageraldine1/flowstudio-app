/* Motion graphics engine.
 * Every graphic is deterministic: build() creates DOM once and returns update(t),
 * which draws the frame for time t (seconds). That makes scrubbing, looping and
 * frame-by-frame export (MG.renderAt) trivial.
 *
 * MG.add({
 *   id: 'd01-hero-stat', cat: 'Data', title: 'Hero stat', desc: '…', dur: 4,
 *   props: { title: 'Enquiries', value: 172 },   // optional: the text/data a template shows
 *   build(root, h, P) { …create elements inside root…; return t => { …set styles… } }
 * })
 *
 * `props` holds the demo content. MG.mount(def, host, props) merges the caller's props over
 * it and passes the result to build() as P, so the gallery shows the demo and the video
 * editor (/edit) fills in the script's own words. Text props are plain text: build() escapes
 * them with h.esc() wherever it writes innerHTML.
 */
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = {
    lin: t => t,
    out: t => 1 - Math.pow(1 - t, 3),
    in: t => t * t * t,
    inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    back: t => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    elastic: t => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1),
  };

  const h = {
    clamp, ease,
    /** progress 0..1 of a tween that starts at `start` and lasts `dur`, eased */
    p(t, start, dur, e = 'out') { return ease[e](clamp((t - start) / dur)); },
    lerp: (a, b, k) => a + (b - a) * k,
    /** create an element: h.el(parent, 'div', 'cls', 'inner html', {style}) */
    el(parent, tag = 'div', cls = '', html = '', style = null) {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (html) n.innerHTML = html;
      if (style) Object.assign(n.style, style);
      if (parent) parent.appendChild(n);
      return n;
    },
    /** create an SVG element: h.svg(parent, 'path', {d:'…'}) ; h.svg(null,'svg',{viewBox}) */
    svg(parent, tag, attrs = {}) {
      const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    },
    /** fade + slide in: k is 0..1 progress */
    rise(el, k, dy = 24, dx = 0) {
      el.style.opacity = k;
      el.style.transform = `translate(${(1 - k) * dx}px, ${(1 - k) * dy}px)`;
    },
    pop(el, k) {
      el.style.opacity = clamp(k * 2);
      el.style.transform = `scale(${0.6 + 0.4 * k})`;
    },
    num(n, dec = 0) {
      return Number(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    },
    /** standard header (title + subtitle). Returns update(t) that animates it in during 0..0.6s */
    head(root, title, sub = '') {
      const wrap = h.el(root, 'div', 'mg-head');
      const a = h.el(wrap, 'h1', 'mg-title', title);
      const b = sub ? h.el(wrap, 'p', 'mg-sub', sub) : null;
      return t => {
        h.rise(a, h.p(t, 0, 0.5), 30);
        if (b) h.rise(b, h.p(t, 0.15, 0.5), 20);
      };
    },
    /** stroke-draw an svg path: call once to prepare, then h.draw(path, k) */
    prepDraw(path) {
      // pathLength=1 keeps dash maths in normalised units, independent of viewBox scaling
      path.removeAttribute('vector-effect');
      path.setAttribute('pathLength', 1);
      path.style.strokeDasharray = '1 1'; path.style.strokeDashoffset = 1; path._L = 1;
      return 1;
    },
    draw(path, k) { path.style.strokeDashoffset = (path._L || 1) * (1 - k); },
    /** true when the stage is 9:16 (layout may branch on it; stages rebuild when it changes) */
    vertical: () => document.documentElement.classList.contains('vertical'),
    /** escape plain text for innerHTML */
    esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    /** type text progressively: returns substring for progress k */
    type(text, k) { return text.slice(0, Math.round(text.length * clamp(k))); },

    /* ---------- camera worlds (after the cinematic-camera idea: one scene larger than the
     * frame, a keyframed camera travels through it; holds = repeated keys) ----------
     * const { view, world } = h.world(root, 3000, 1400);   // world in its own px
     * ...place things in `world` with absolute left/top...
     * const cam = h.camera(view, world, [ [0, 400,700, 600], [0.8, 400,700, 600], [1.3, 1500,700, 1400], ... ]);
     * return t => { cam(t); ... }      // key = [time, focusX, focusY, span]
     * span = how many world px fit across the frame's SHORTER side (small span = close-up), or 'fit' for the whole world, or {w, h} to fit a box of world px (best for end holds: same framing in 16:9 and 9:16). Same keys work
     * in 16:9 and 9:16; for 9:16 lay the world out top-to-bottom (h.vertical()) so travel follows the frame. */
    world(root, w, hgt) {
      const view = h.el(root, 'div', 'mg-view');
      const world = h.el(view, 'div', 'mg-world', '', { width: w + 'px', height: hgt + 'px' });
      world._w = w; world._h = hgt;
      return { view, world };
    },
    camera(view, world, keys, e = 'inOut') {
      keys = keys.slice().sort((a, b) => a[0] - b[0]);
      return t => {
        let a = keys[0], b = keys[keys.length - 1];
        for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0] && t <= keys[i + 1][0]) { a = keys[i]; b = keys[i + 1]; break; }
        if (t < keys[0][0]) b = a; if (t > keys[keys.length - 1][0]) a = b;
        const k = b[0] > a[0] ? ease[e](clamp((t - a[0]) / (b[0] - a[0]))) : 1;
        // span 'fit' = the whole world in frame (with a margin)
        const vw = view.clientWidth || 1, vh = view.clientHeight || 1, m = Math.min(vw, vh);
        // span: number | 'fit' (whole world) | {w, h} (fit that box of world px, whatever the frame's shape)
        const box = (bw, bh) => m / (Math.min(vw / bw, vh / bh) * 0.92);
        const res = v => v === 'fit' ? box(world._w, world._h) : typeof v === 'object' ? box(v.w, v.h) : v;
        const sa = res(a[3]), sb = res(b[3]);
        // interpolate zoom in log space so close-up <-> wide feels even
        const fx = h.lerp(a[1], b[1], k), fy = h.lerp(a[2], b[2], k), span = Math.exp(h.lerp(Math.log(sa), Math.log(sb), k));
        const sc = m / span; // the view size is fixed by the stage, so measuring it is deterministic
        world.style.transform = `translate(${vw / 2 - fx * sc}px, ${vh / 2 - fy * sc}px) scale(${sc})`;
      };
    },
    /** arrow cursor (svg), size in px; position it yourself with left/top + h.click(cur,k) for a press */
    cursor(parent, size = 56) {
      const c = h.el(parent, 'div', 'mg-cursor', '', { width: size + 'px', height: size + 'px' });
      c.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M4 2 L4 19 L8.6 14.8 L11.6 21.6 L14.4 20.4 L11.4 13.7 L17.6 13.4 Z" fill="var(--ink)" stroke="var(--card)" stroke-width="1.4" stroke-linejoin="round"/></svg>';
      return c;
    },
    /** press feedback: k 0..1 over a short window -> cursor dips and returns */
    click(cur, k) { const d = Math.sin(clamp(k) * Math.PI); cur.style.transform = `scale(${1 - 0.18 * d})`; },
    /** hand-drawn marker stroke BEHIND an inline text span. Put the span in a parent with
     * position:relative. Returns draw(k): the stroke wipes left->right. Deterministic wobble (seed). */
    marker(span, seed = 1, colour = 'var(--accent-mid)') {
      span.style.position = 'relative'; span.style.zIndex = 1; span.style.whiteSpace = 'nowrap';
      const svg = h.svg(null, 'svg', { viewBox: '0 0 100 20', preserveAspectRatio: 'none' });
      Object.assign(svg.style, { position: 'absolute', left: '-3%', width: '106%', top: '18%', height: '78%', zIndex: -1, overflow: 'visible' });
      let r = seed * 9301 % 233280; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
      const top = [], bot = [];
      for (let i = 0; i <= 10; i++) { const x = i * 10; top.push(`${x},${2 + rnd() * 3}`); bot.push(`${x},${17 + rnd() * 3}`); }
      const d = `M${top.join(' L')} L${bot.reverse().join(' L')} Z`;
      const clip = 'mk' + seed + Math.round(rnd() * 1e6);
      const defs = h.svg(svg, 'defs'); const cp = h.svg(defs, 'clipPath', { id: clip }); const rect = h.svg(cp, 'rect', { x: 0, y: -5, width: 0, height: 30 });
      h.svg(svg, 'path', { d, fill: colour, opacity: 0.85, 'clip-path': `url(#${clip})` });
      span.appendChild(svg);
      return k => rect.setAttribute('width', 100 * clamp(k));
    },
  };

  const registry = [];
  const MG = {
    h, registry,
    add(def) {
      if (!def || !def.id || !def.build) return console.warn('MG.add: bad def', def);
      if (registry.some(d => d.id === def.id)) return console.warn('MG.add: duplicate id', def.id);
      def.dur = def.dur || 4;
      registry.push(def);
    },
    get(id) { return registry.find(d => d.id === id); },
    /** Build a stage DOM for a graphic. `props` override def.props. Returns { stage, update }. */
    mount(def, host, props) {
      const stage = h.el(host, 'div', 'mg-stage');
      h.el(stage, 'div', 'mg-bg');
      const card = h.el(stage, 'div', 'mg-card');
      const body = h.el(card, 'div', 'mg-body');
      const face = h.el(stage, 'div', 'mg-face', '<span>face cam</span>');
      let update = () => {};
      const P = Object.assign({}, def.props || {}, props || {});
      try { update = def.build(body, h, P) || (() => {}); }
      catch (e) { console.error('build failed', def.id, e); body.innerHTML = `<p class="mg-err">${def.id}: ${e.message}</p>`; }
      const safe = t => { try { update(t); } catch (e) { if (!def._warned) { console.error('update failed', def.id, e); def._warned = true; } } };
      return { stage, card, body, face, update: safe };
    },
  };
  window.MG = MG;
})();
