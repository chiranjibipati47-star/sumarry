// Doodle infographics. A chapter's "graphic" names a type below; everything is drawn from its data.
const Draw = (() => {
  let seed = 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const j = (a = 1.6) => (rnd() - .5) * 2 * a;
  const f = n => n.toFixed(1);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const INK = 'var(--ink)', C = { yellow: 'var(--yellow)', coral: 'var(--coral)', teal: 'var(--teal)', blue: 'var(--blue)', plain: 'var(--bg)' };
  const ORDER = ['yellow', 'teal', 'coral', 'blue'];
  const P = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.w ?? 2.2}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;

  const line = (x1, y1, x2, y2, o) => P(`M${f(x1 + j())} ${f(y1 + j())}Q${f((x1 + x2) / 2 + j(2.5))} ${f((y1 + y2) / 2 + j(2.5))} ${f(x2 + j())} ${f(y2 + j())}`, o);
  const smooth = (pts, closed) => {
    const n = pts.length, g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
      d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
    }
    return d + (closed ? 'Z' : '');
  };
  const circle = (x, y, r, fill) => {
    const ring = k => smooth([...Array(10)].map((_, i) => { const a = i / 10 * 6.283; return [x + Math.cos(a) * (r + j(k)), y + Math.sin(a) * (r + j(k))]; }), true);
    return (fill ? P(ring(1), { fill: C[fill] || fill, stroke: 'none' }).replace('<path', '<path transform="translate(2.5 2.5)"') : '') + P(ring(1.6));
  };
  const box = (x, y, w, h, fill) => {
    const d = `M${f(x + 9)} ${f(y + j())}L${f(x + w - 9)} ${f(y + j())}Q${f(x + w)} ${f(y)} ${f(x + w + j())} ${f(y + 9)}L${f(x + w + j())} ${f(y + h - 9)}Q${f(x + w)} ${f(y + h)} ${f(x + w - 9)} ${f(y + h + j())}L${f(x + 9)} ${f(y + h + j())}Q${f(x)} ${f(y + h)} ${f(x + j())} ${f(y + h - 9)}L${f(x + j())} ${f(y + 9)}Q${f(x)} ${f(y)} ${f(x + 9)} ${f(y)}Z`;
    return (fill ? P(d, { fill: C[fill] || fill, stroke: 'none' }).replace('<path', '<path transform="translate(3 3)"') : '') + P(d);
  };
  const arrow = (x1, y1, x2, y2, bend = 0, o) => {
    const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend, a = Math.atan2(y2 - my, x2 - mx);
    return P(`M${f(x1)} ${f(y1)}Q${f(mx + j())} ${f(my + j())} ${f(x2)} ${f(y2)}M${f(x2 - 10 * Math.cos(a - .5))} ${f(y2 - 10 * Math.sin(a - .5))}L${f(x2)} ${f(y2)}L${f(x2 - 10 * Math.cos(a + .5))} ${f(y2 - 10 * Math.sin(a + .5))}`, o);
  };
  const pen = document.createElement('canvas').getContext('2d');
  const wrap = (s, w, size, head) => {
    const out = ['']; pen.font = `${head ? 700 : 400} ${size}px ${head ? 'Hanken' : 'Hand'}, sans-serif`;
    for (const t of String(s).split(' ')) { const next = (out.at(-1) + ' ' + t).trim(); if (out.at(-1) && pen.measureText(next).width > w) out.push(t); else out[out.length - 1] = next; }
    return out;
  };
  // Text block. valign: the block is centred on y unless top is set, in which case y is its top edge.
  const text = (x, y, s, { size = 18, w = 300, at = 'middle', on, top, head, soft } = {}) => {
    const L = wrap(s, w, size, head), lh = size * 1.14, y0 = top ? y + size * .85 : y - (L.length - 1) * lh / 2 + size * .33;
    return `<text text-anchor="${at}" fill="${on ? 'var(--on)' : soft ? 'var(--soft)' : INK}" style="font:${head ? '700' : '400'} ${size}px ${head ? 'Hanken' : 'Hand'},sans-serif">${L.map((t, i) => `<tspan x="${f(x)}" y="${f(y0 + i * lh)}">${esc(t)}</tspan>`).join('')}</text>`;
  };
  const lines = (s, w, size, head) => wrap(s, w, size, head).length;

  // 48 x 48 doodle icons
  const I = {
    clock: 'M24 6a18 18 0 1 0 .1 0M24 13v11l8 5', coin: 'M24 7a17 17 0 1 0 .1 0M29 17c-6-4-11 0-9 4s9 2 9 7-8 5-11 1M24 13v22',
    sun: 'M24 15a9 9 0 1 0 .1 0M24 4v5M24 39v5M4 24h5M39 24h5M10 10l4 4M34 34l4 4M38 10l-4 4M10 38l4-4', moon: 'M31 7a18 18 0 1 0 10 25A16 16 0 0 1 31 7M38 10v6M35 13h6',
    brain: 'M23 9c-5-4-11 0-10 5-6 1-7 9-2 12-2 6 3 11 8 9 1 4 4 3 4 0V9M25 9c5-4 11 0 10 5 6 1 7 9 2 12 2 6-3 11-8 9-1 4-4 3-4 0M17 19c3 0 4 2 4 4M31 19c-3 0-4 2-4 4',
    book: 'M24 13c-5-4-11-4-18-3v27c7-1 13-1 18 3 5-4 11-4 18-3V10c-7-1-13-1-18 3v27M12 18l7 1M12 25l7 1M36 18l-7 1M36 25l-7 1',
    train: 'M12 7h24q4 0 4 5v18q0 5-5 5H13q-5 0-5-5V12q0-5 4-5M8 22h32M24 8v14M15 29h.1M33 29h.1M14 35l-5 8M34 35l5 8M11 40h26',
    feet: 'M15 6c5 0 7 7 5 13-1 4-8 4-9 0-2-6 0-13 4-13M12 25c3 1 5 1 7 0 0 6-7 7-7 0M33 17c5 0 6 7 4 13-1 4-8 4-9 0-2-6 1-13 5-13M29 36c3 1 5 1 7 0 0 6-7 7-7 0',
    music: 'M17 36V11l20-4v25M12 32a5 4 0 1 0 5 4M32 28a5 4 0 1 0 5 4', lamp: 'M17 31c0-5-6-7-6-14a13 13 0 0 1 26 0c0 7-6 9-6 14ZM18 36h12M20 41h8M24 31V21l-4-3M24 21l4-3',
    seed: 'M24 42V22M24 27c-2-9-9-11-15-10 0 8 7 12 15 10M24 22c0-9 7-13 15-12 1 9-7 14-15 12M12 42h24', target: 'M24 6a18 18 0 1 0 .1 0M24 14a10 10 0 1 0 .1 0M24 22a2 2 0 1 0 .1 0',
    cup: 'M9 17h24v14q0 9-9 9h-6q-9 0-9-9ZM33 20q9-1 8 6t-9 6M16 12q-3-3 0-6M24 12q-3-3 0-6', mirror: 'M24 5a13 15 0 1 0 .1 0M24 35v9M17 44h14M18 15l6-5M18 23l11-10',
    eye: 'M4 24q20-24 40 0-20 24-40 0M24 17a7 7 0 1 0 .1 0M24 22v3', warn: 'M24 6L4 41h40ZM24 18v11M24 35v.2', heart: 'M24 41C2 27 7 8 17 9q5 1 7 7 2-6 7-7c10-1 15 18-7 32',
    walk: 'M27 5a4 4 0 1 0 .1 0M26 15l-3 13 8 7 2 9M23 28l-5 7-8 6M26 16l-9 4-2 7M27 18l5 6 7 1', chat: 'M8 9h32q3 0 3 3v18q0 3-3 3H24l-9 9v-9H8q-3 0-3-3V12q0-3 3-3M13 18h22M13 25h14', hero: 'M24 5a6 6 0 1 0 .1 0M16 20h16l-2 13H18ZM17 20C8 26 7 35 4 42q9-3 14-9M20 33v10M28 33v10M32 21l9-6', hand: 'M14 24V11q3-4 6 0v10V7q3-4 6 0v14V9q3-4 6 0v14-9q3-4 6 0v15q0 13-13 13-8 0-12-7l-7-11q3-5 8 0', star: 'M24 5l6 13 14 2-10 9 3 14-13-7-13 7 3-14-10-9 14-2Z', jump: 'M31 6a4 4 0 1 0 .1 0M28 15l-6 12 10 3-2 9M22 27l-9 2-4 8M28 16l-9-4-7 4M29 17l8 3 6-4M8 44h30',
    tick: 'M8 26l11 11L41 11', cross: 'M11 11l26 26M37 11L11 37', key: 'M15 16a9 9 0 1 0 .1 0M23 25h21M37 25v8M43 25v6', flag: 'M12 44V6q8-4 15 1t14 0v18q-7 4-14 0t-15 1',
    rush: 'M20 24a12 12 0 1 0 24 0 12 12 0 1 0-24 0M32 17v7l5 3M4 16h11M2 24h11M4 32h11', arrow: 'M42 10C20 6 8 18 10 38M3 30l7 9 8-7',
    bell: 'M24 7q-11 1-11 14 0 9-5 13h32q-5-4-5-13 0-13-11-14M20 38q4 5 8 0M24 4v3', gift: 'M8 17h32v8H8ZM11 25h26v16H11ZM24 17v24M24 17C18 17 13 13 16 9s8 2 8 8c0-6 5-12 8-8s-2 8-8 8',
    lock: 'M12 22h24v19H12ZM16 22v-6q0-9 8-9t8 9v6M24 29v5', trophy: 'M15 7h18v11q0 10-9 10t-9-10ZM15 11H7q0 10 9 10M33 11h8q0 10-9 10M24 28v8M16 41h16M19 36h10', link: 'M20 28l8-8M22 14l4-4q6-5 11 0t0 11l-4 4M26 34l-4 4q-6 5-11 0t0-11l4-4',
    fire: 'M24 5c3 8 13 12 13 23a13 13 0 0 1-26 0c0-6 4-9 5-14 3 2 4 4 4 7 4-4 5-9 4-16M24 41c-5 0-7-4-5-8 1-3 4-4 5-8 3 4 7 7 5 12-1 3-3 4-5 4', laptop: 'M11 10h26q2 0 2 2v20H9V12q0-2 2-2M4 32h40l-3 7H7ZM21 35h6',
    horse: 'M10 34V21h17l4-12 5-3 1 4 6 6-3 4-6-1-3 7v8ZM15 37a3 3 0 1 0 .1 0M29 37a3 3 0 1 0 .1 0M10 22q-6 2-4 10M16 25h8v5h-8Z'
  };
  const icon = (n, x, y, s = 40, col) => `<g transform="translate(${f(x - s / 2)} ${f(y - s / 2)}) scale(${s / 48})">${P(I[n] || I.lamp, { w: 2.6, stroke: col })}</g>`;
  const ON = 'var(--on)';
  const col = (o, i) => o.color || ORDER[i % 4];

  // Each returns [svg, height] on a 360-unit-wide sheet.
  const T = {
    // left vs right: {left:{icon,h}, right:{icon,h}, rows:[[leftText,rightText]]}
    versus(g) {
      let s = '', y = 14;
      [[g.left, 14, 'blue'], [g.right, 186, 'yellow']].forEach(([o, x, c]) => { s += box(x, y, 160, 92, c) + icon(o.icon, x + 80, y + 33, 44, ON) + text(x + 80, y + 73, o.h, { size: 20, w: 150, on: 1, head: 1 }); });
      y += 108;
      for (const [a, b] of g.rows) {
        const h = Math.max(lines(a, 124, 19), lines(b, 124, 19)) * 22 + 20;
        s += (g.leftMark === 'none' ? '' : icon(g.leftMark || 'cross', 26, y + h / 2, 17, C.coral)) + text(42, y + h / 2, a, { w: 124, at: 'start', size: 19 }) + (g.rightMark === 'none' ? '' : icon(g.rightMark || 'tick', 198, y + h / 2, 17, C.teal)) + text(214, y + h / 2, b, { w: 124, at: 'start', size: 19 });
        y += h; s += line(18, y, 342, y, { stroke: 'var(--line)', w: 1.5 });
      }
      return [s, y + 12];
    },
    // climbing staircase: {steps:[{h,t}]}
    stairs(g) {
      const n = g.steps.length, X = i => 14 + i * (96 / Math.max(1, n - 1)), W = i => 340 - X(i) - 56;
      const hs = g.steps.map((o, i) => lines(o.h, W(i), 19, 1) * 21 + lines(o.t, W(i), 17) * 19 + 24), H = hs.reduce((a, b) => a + b + 5, 66); let s = '', y = H - 10;
      g.steps.forEach((o, i) => {
        const x = X(i), h = hs[i], k = lines(o.h, W(i), 19, 1) * 21; y -= h + 5;
        s += box(x, y, 346 - x, h, col(o, i)) + text(x + 24, y + h / 2, i + 1, { size: 32, on: 1, head: 1 }) + text(x + 48, y + 9, o.h, { size: 19, at: 'start', top: 1, w: W(i), on: 1, head: 1 }) + text(x + 48, y + 11 + k, o.t, { size: 17, at: 'start', top: 1, w: W(i), on: 1 });
      });
      return [s + icon(g.icon || 'walk', 300, 28, 50), H];
    },
    // part of a whole: {total:"24 h", centre, parts:[{h,t,value}]}
    ring(g) {
      const cx = 180, cy = 128, R = 104, r = 62, sum = g.parts.reduce((a, p) => a + p.value, 0); let a = -Math.PI / 2, s = '', key = '', y = 252;
      g.parts.forEach((p, i) => {
        const b = a + p.value / sum * 6.2832, big = b - a > Math.PI ? 1 : 0, at = (q, k) => `${f(cx + Math.cos(q) * k)} ${f(cy + Math.sin(q) * k)}`;
        s += P(`M${at(a + .025, R)}A${R} ${R} 0 ${big} 1 ${at(b - .025, R)}L${at(b - .025, r)}A${r} ${r} 0 ${big} 0 ${at(a + .025, r)}Z`, { fill: C[col(p, i)] });
        const m = (a + b) / 2; s += text(cx + Math.cos(m) * 83, cy + Math.sin(m) * 83, p.v || p.value, { size: 22, on: 1, head: 1, w: 200 });
        const h = 28 + lines(p.t, 280, 18) * 21; key += circle(30, y + 14, 10, col(p, i)) + text(54, y, p.h, { size: 19, at: 'start', top: 1, head: 1 }) + text(54, y + 24, p.t, { size: 18, at: 'start', top: 1, w: 285 }); y += h + 12; a = b;
      });
      return [s + text(cx, cy - (g.sub ? 9 : 0), g.total, { size: 27, head: 1, w: 200 }) + (g.sub ? text(cx, cy + 21, g.sub, { size: 17, w: 105 }) : '') + key, y];
    },
    // a cycle: {centre, nodes:[{icon,h}]}
    loop(g) {
      const n = g.nodes.length, cx = 180, cy = 190, R = 118, r = 47; let s = '';
      g.nodes.forEach((o, i) => {
        const a = -Math.PI / 2 + i / n * 6.2832, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, gap = .47, a2 = a + 6.2832 / n;
        const S = a + gap, E = a2 - gap;
        if (E > S) s += arrow(cx + Math.cos(S) * R, cy + Math.sin(S) * R, cx + Math.cos(E) * R, cy + Math.sin(E) * R, -.14);
        s += circle(x, y, r, col(o, i)) + icon(o.icon, x, y - 17, 32, ON) + text(x, y + 17, o.h, { size: 16.5, w: 84, on: 1 });
      });
      return [s + text(cx, cy, g.centre, { size: 20, w: 115, head: 1 }), 368];
    },
    // the week: {rows:[{h,min,days:[0/1 x7],color}], total}
    week(g) {
      const X = i => 82 + i * 38, D = ['M', 'T', 'W', 'T', 'F', 'S', 'S']; let s = D.map((d, i) => text(X(i) + 16, 22, d, { size: 19, head: 1 })).join(''), y = 42;
      g.rows.forEach((o, k) => {
        const h = Math.max(40, Math.min(112, o.min * .95));
        s += icon(o.icon, 38, y + h / 2 - 11, 32) + text(38, y + h / 2 + 17, o.h, { size: 16, w: 76 });
        o.days.forEach((v, i) => { s += v ? box(X(i), y, 31, h, col(o, k)) + text(X(i) + 16, y + h / 2, o.min, { size: 18, on: 1, head: 1 }) : line(X(i) + 9, y + h / 2, X(i) + 23, y + h / 2, { stroke: 'var(--soft)', w: 1.8 }); });
        y += h + 22;
      });
      return [s + text(180, y + 8, g.total, { size: 23, head: 1, w: 330 }), y + 32];
    },
    // two cliffs and a bridge: {left:{h,t}, right:{h,t}, bridge}
    bridge(g) {
      let s = '';
      [[g.left, 0, 'blue', 66], [g.right, 236, 'teal', 298]].forEach(([o, x, c, tx], i) => { const e = i ? 236 : 124; s += P(i ? `M360 112L236 110Q244 160 238 236L360 238` : `M0 110L124 112Q116 160 122 236L0 238`, { fill: C[c] }) + text(i ? 300 : 60, 146, o.h, { size: 20, w: 112, on: 1, head: 1 }) + text(i ? 300 : 60, 200, o.t, { size: 17, w: 108, on: 1 }); });
      s += P('M122 110Q180 134 238 110M122 84Q180 108 238 84') + [140, 160, 180, 200, 220].map(x => { const k = 12 * (1 - ((x - 180) / 58) ** 2); return line(x, 110 + k, x, 84 + k); }).join('') + icon('walk', 176, 70, 52) + text(180, 20, g.bridge, { size: 21, w: 330, head: 1 }) + P('M130 226q9-8 18 0t18 0 18 0 18 0 18 0', { stroke: C.blue });
      return [s, 250];
    },
    // A + B = C: {a:{icon,h}, b:{icon,h}, c:{icon,h}}
    sum(g) {
      let s = '';
      [[g.a, 88, 'yellow'], [g.b, 272, 'blue']].forEach(([o, x, c]) => { s += circle(x, 82, 66, c) + icon(o.icon, x, 58, 42, ON) + text(x, 104, o.h, { size: 17.5, w: 108, on: 1 }); });
      s += line(170, 82, 190, 82, { w: 4 }) + line(180, 72, 180, 92, { w: 4 }) + arrow(180, 140, 180, 174, 0, { w: 3 });
      return [s + box(40, 184, 280, 92, 'coral') + icon(g.c.icon, 84, 230, 48, ON) + text(210, 230, g.c.h, { size: 22, w: 196, on: 1, head: 1 }), 292];
    },
    // three overlapping circles: {circles:[{icon,h} top, left, right], centre}
    circles(g) {
      const at = [[180, 118], [118, 224], [242, 224]], put = [[180, 40], [74, 200], [286, 200]]; let s = '';
      at.forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y}" r="106" fill="${C[col(g.circles[i], i)]}" opacity=".82"/>`; });
      at.forEach(([x, y]) => { s += circle(x, y, 106); });
      g.circles.forEach((o, i) => { const [x, y] = put[i]; s += icon(o.icon, x, y, 36, ON) + text(x, y + 24, o.h, { size: 18, w: i ? 96 : 130, on: 1, head: 1, top: 1 }); });
      return [s + circle(180, 190, 37, 'plain') + text(180, 190, g.centre, { size: 16.5, w: 66, head: 1 }), 344];
    },
    // a chain read downwards: {links:[{icon,h,t}]}
    chain(g) {
      let s = '', y = 12;
      g.links.forEach((o, i) => {
        const k = lines(o.h, 246, 20, 1) * 23, h = Math.max(70, k + 20 + lines(o.t, 246, 18) * 21);
        s += box(14, y, 330, h, col(o, i)) + icon(o.icon, 50, y + h / 2, 42, ON) + text(86, y + 11, o.h, { size: 20, at: 'start', top: 1, on: 1, head: 1, w: 246 }) + text(86, y + 12 + k, o.t, { size: 18, at: 'start', top: 1, on: 1, w: 246 });
        y += h; if (i < g.links.length - 1) { s += arrow(180, y + 6, 180, y + 27); y += 34; }
      });
      return [s, y + 14];
    },
    // 2 x 2 cards: {cards:[{icon,h,t}]}
    cards(g) {
      const h = 44 + 34 + Math.max(...g.cards.map(o => lines(o.h, 146, 19, 1) * 22 + lines(o.t, 142, 17) * 20)); let s = '';
      g.cards.forEach((o, i) => { const x = i % 2 ? 186 : 12, y = 12 + (i >> 1) * (h + 14); s += box(x, y, 160, h, col(o, i)) + icon(o.icon, x + 80, y + 32, 42, ON) + text(x + 80, y + 60, o.h, { size: 19, top: 1, w: 146, on: 1, head: 1 }) + text(x + 80, y + 64 + lines(o.h, 146, 19, 1) * 22, o.t, { size: 17, top: 1, w: 142, on: 1 }); });
      return [s, 12 + Math.ceil(g.cards.length / 2) * (h + 14)];
    },
    // a winding road: {stops:[{icon,h}]}
    map(g) {
      const n = g.stops.length, pos = i => { const r = i >> 1, k = i % 2; return [(r % 2 ? 1 - k : k) ? 262 : 98, 58 + r * 116]; }, pts = g.stops.map((_, i) => pos(i));
      if (n % 2) pts[n - 1][0] = 180;
      const road = smooth(pts, false);
      let s = P(road, { stroke: 'var(--line)', w: 26 }) + P(road, { stroke: 'var(--soft)', w: 2.5, dash: '7 9' });
      g.stops.forEach((o, i) => { const [x, y] = pts[i]; s += circle(x, y, 46, col(o, i)) + icon(o.icon, x, y - 15, 32, ON) + text(x, y + 17, o.h, { size: 16.5, w: 82, on: 1 }) + circle(x - 38, y - 32, 13, 'plain') + text(x - 38, y - 32, i + 1, { size: 16, head: 1 }); });
      return [s, pts[n - 1][1] + 62];
    },
    // what shows and what is underneath: {top:{h,t}, layers:[{h,t} x1 or x2]}
    iceberg(g) {
      const water = 128, sh = (d, c) => P(d, { fill: C[c] }), [one, two] = g.layers;
      return [`<path d="M0 ${water}H360V400H0Z" fill="var(--blue)" opacity=".28"/>` + sh('M108 128L140 62L172 26L206 54L232 72L256 128Z', 'plain') + (two ? sh('M62 128L298 128L318 190L300 256L52 256L38 186Z', 'yellow') + sh('M52 256L300 256L266 330L206 382L150 376L86 322Z', 'coral') : sh('M62 128L298 128L318 190L300 256L266 330L206 382L150 376L86 322L52 256L38 186Z', 'yellow')) +
        P('M4 128q10-8 20 0t20 0M304 128q10-8 20 0t20 0', { stroke: INK }) + text(182, 88, g.top.h, { size: 19, head: 1, w: 90 }) + text(60, 42, g.top.t, { size: 17, w: 104 }) + arrow(92, 66, 128, 84, .15) + text(178, two ? 164 : 204, one.h, { size: 21, head: 1, on: 1 }) + text(178, two ? 210 : 254, one.t, { size: 18, w: 226, on: 1 }) + (two ? text(178, 282, two.h, { size: 21, head: 1, on: 1 }) + text(178, 322, two.t, { size: 18, w: 160, on: 1 }) : ''), 400];
    },
    // stepping stones over a river: {from, to, stones:[text]}
    stones(g) {
      const n = g.stones.length, H = 124 + n * 92; let s = `<path d="M0 62H360V${H - 52}H0Z" fill="var(--blue)" opacity=".4"/>`, y = 112;
      s += P(`M0 0H360V56Q300 72 240 60T120 64T0 58Z`, { fill: C.yellow }) + text(180, 28, g.from, { size: 20, head: 1, on: 1, w: 330 });
      for (let i = 0; i < n; i++, y += 92) { const x = i % 2 ? 226 : 134; s += P(smooth([...Array(9)].map((_, k) => { const a = k / 9 * 6.283; return [x + Math.cos(a) * (112 + j(4)), y + Math.sin(a) * (36 + j(2))]; }), true), { fill: C.plain }) + text(x - 84, y, i + 1, { size: 30, head: 1 }) + text(x + 14, y, g.stones[i], { size: 18.5, w: 152 }) + P(`M${i % 2 ? 24 : 282} ${y}q9-7 18 0t18 0t18 0`, { stroke: 'var(--soft)' }); }
      return [s + P(`M0 ${H}H360V${H - 54}Q300 ${H - 68} 240 ${H - 56}T120 ${H - 60}T0 ${H - 54}Z`, { fill: C.teal }) + text(180, H - 26, g.to, { size: 20, head: 1, on: 1, w: 330 }), H];
    },
    // a gauge with a sweet spot: {zones:[{h,t} x3]}
    dial(g) {
      const cx = 180, cy = 158, R = 128, r = 74, at = (q, k) => `${f(cx - Math.cos(q) * k)} ${f(cy - Math.sin(q) * k)}`; let s = '', y = 196;
      ['blue', 'teal', 'coral'].forEach((c, i) => { const a = i * 1.0472 + .02, b = (i + 1) * 1.0472 - .02; s += P(`M${at(a, R)}A${R} ${R} 0 0 1 ${at(b, R)}L${at(b, r)}A${r} ${r} 0 0 0 ${at(a, r)}Z`, { fill: C[c] }); });
      s += arrow(cx, cy, cx + 6, cy - 96, 0, { w: 4 }) + circle(cx, cy, 9, 'yellow');
      g.zones.forEach((o, i) => { s += circle(28, y + 13, 10, ['blue', 'teal', 'coral'][i]) + text(52, y, o.h, { size: 19, at: 'start', top: 1, head: 1 }) + text(52, y + 24, o.t, { size: 18, at: 'start', top: 1, w: 290 }); y += 36 + lines(o.t, 290, 18) * 21; });
      return [s, y + 2];
    },
    // a sketched web page: {logo, offer, button, soft, parts:[text x5]}
    site(g) {
      const tag = (x, y, n) => circle(x, y, 13, 'coral') + text(x, y, n, { size: 16, head: 1, on: 1 }); let y = 372;
      let s = box(14, 14, 330, 334, 'plain') + line(14, 44, 344, 44) + [30, 44, 58].map(x => circle(x, 29, 4)).join('') + text(32, 68, g.logo, { size: 18, at: 'start', head: 1 }) + box(242, 54, 88, 30, 'coral') + text(286, 69, g.button, { size: 16, head: 1, on: 1 }) +
        text(180, 118, g.offer, { size: 23, head: 1, w: 270 }) + box(70, 150, 104, 32, 'coral') + text(122, 166, g.button, { size: 16, head: 1, on: 1 }) + box(186, 150, 104, 32) + text(238, 166, g.soft, { size: 17 }) +
        `<path d="M16 200H342V262H16Z" fill="var(--yellow)" opacity=".55"/>` + [110, 180, 250].map(x => circle(x, 231, 20, 'plain') + P(`M${x - 8} 227v1M${x + 8} 227v1M${x - 9} 236q9 9 18 0`)).join('') + [30, 134, 238].map(x => box(x, 276, 92, 36, 'teal')).join('') + line(30, 330, 210, 330, { stroke: 'var(--soft)' }) + tag(18, 118, 1) + tag(344, 69, 2) + tag(36, 231, 3) + tag(18, 294, 4) + tag(228, 330, 5);
      g.parts.forEach((t, i) => { const h = lines(t, 286, 18.5) * 21; s += tag(28, y + 11, i + 1) + text(52, y + 1, t, { size: 18.5, at: 'start', top: 1, w: 286 }); y += h + 14; });
      return [s, y];
    }
  };
  return {
    esc,
    icon: (n, c = 'yellow') => { seed = 7 + n.length * 31; return `<svg viewBox="0 0 48 48" aria-hidden="true">${c ? P('M8 14Q24 4 40 12T38 40 10 38 8 14', { fill: C[c], stroke: 'none' }) : ''}${icon(n, 24, 24, c ? 34 : 46, c ? ON : 'currentColor')}</svg>`; },
    graphic(g, alt) { seed = 11 + JSON.stringify(g).length; const [s, h] = T[g.type](g); return `<svg viewBox="0 0 360 ${Math.ceil(h)}" role="img" aria-label="${esc(alt)}">${s}</svg>`; }
  };
})();
