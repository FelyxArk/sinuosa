/* Sinuosa: grafico de curvas. Keyframe = { t (s), v, in:{x,d}, out:{x,d} }.
   x = influencia (0..1 do trecho); d = distancia da alca ate o keyframe, na unidade do valor.
   Guardar d absoluto (e nao normalizado) mantem o trecho editavel mesmo quando os dois valores sao iguais. */
(function (root) {
  'use strict';
  const clamp = (v, a, z) => Math.min(z, Math.max(a, v)), MIN = 0.01, PAD = { l: 48, r: 48, t: 37, b: 14 }, RULER = 21;
  // Cores medidas na coluna de keyframes do Effect Controls do Premiere 27.
  const C = { bg: '#1d1d1d', grid: '#0e0e0e', vert: '#181818', zero: '#434343', text: '#b0b0b0', mark: '#8d8d8d', flat: '#434343', line: '#8d8d8d', lineHot: '#d0d0d0', key: '#b0b0b0', keyHot: '#d0d0d0', sel: '#4096f3', now: '#4096f3' };
  const FONT = '"Sinuosa UI","Segoe UI",sans-serif';
  const tr = t => root.traduz ? root.traduz(t) : t;
  const copy = ks => ks.map(k => ({ t: k.t, v: k.v, in: { ...k.in }, out: { ...k.out } }));

  function createGraph(canvas, opt) {
    const ctx = canvas.getContext('2d'), emit = opt.onChange || (() => {}), seeked = opt.onSeek || (() => {}), edited = opt.onEdit || (() => {});
    let fps = opt.fps || 30, dur = opt.duration, start = opt.start || 0;
    let keys = copy(opt.keys), sel = new Set(), mode = 'value', view = [0, dur], range = [0, 1];
    let drop = !!opt.drop, fixo = false, lim = null; // fixo: caminho de Position em % (altura travada, nunca anda para tras). lim: [minimo, maximo] do valor
    let drag = null, hot = '', undo = [], redo = [], now = opt.now || 0, W = 0, H = 0, queued = false;
    // Outras curvas na mesma tela, cada uma na sua escala: { id, nome, cor, keys, sel, range, fixo, lim }. Editar a principal leva a forma para elas.
    let outras = [], nome = opt.nome || '';
    const CORES = ['#c98a5e', '#74ab6d', '#a98ac9', '#c4ab54', '#5fa9ad'];
    // Roda f como se a curva o fosse a principal.
    function com(o, f) {
      const a = [keys, sel, range, fixo, lim]; ({ keys, sel, range, fixo, lim } = o);
      try { return f(); } finally { Object.assign(o, { keys, sel, range, fixo, lim }); [keys, sel, range, fixo, lim] = a; }
    }
    const todas = f => { f(); outras.forEach(o => com(o, f)); };
    // Nas outras, ficam selecionados os keyframes que estao no mesmo quadro dos selecionados aqui.
    const espelha = () => { const ts = [...sel].map(n => keys[n].t); outras.forEach(o => { o.sel = new Set(o.keys.flatMap((k, n) => ts.some(t => Math.abs(t - k.t) < 0.5 / fps) ? [n] : [])); }); };

    const X = t => PAD.l + (t - view[0]) / (view[1] - view[0]) * (W - PAD.l - PAD.r);
    const T = x => view[0] + (x - PAD.l) / (W - PAD.l - PAD.r) * (view[1] - view[0]);
    const Y = v => H - PAD.b - (v - range[0]) / (range[1] - range[0]) * (H - PAD.t - PAD.b);
    const V = y => range[0] + (H - PAD.b - y) / (H - PAD.t - PAD.b) * (range[1] - range[0]);
    const sides = n => [n > 0 && 'in', n < keys.length - 1 && 'out'].filter(Boolean);
    const span = (n, s) => s === 'out' ? keys[n + 1].t - keys[n].t : keys[n].t - keys[n - 1].t;
    const speed = (n, s) => { const h = keys[n][s]; return (s === 'out' ? 1 : -1) * h.d / (h.x * span(n, s)); };
    const keyY = (n, s) => mode === 'value' ? keys[n].v : speed(n, s);
    function handle(n, s) {
      const k = keys[n], h = k[s];
      return [k.t + (s === 'out' ? 1 : -1) * h.x * span(n, s), mode === 'value' ? k.v + h.d : speed(n, s)];
    }
    function points(i) {
      const a = keys[i], b = keys[i + 1], dt = b.t - a.t, o = [];
      const x = [a.t, a.t + a.out.x * dt, b.t - b.in.x * dt, b.t], y = [a.v, a.v + a.out.d, b.v + b.in.d, b.v];
      const at = (p, u, w) => w * w * w * p[0] + 3 * w * w * u * p[1] + 3 * w * u * u * p[2] + u * u * u * p[3];
      const dv = (p, u, w) => 3 * (w * w * (p[1] - p[0]) + 2 * w * u * (p[2] - p[1]) + u * u * (p[3] - p[2]));
      for (let n = 0; n <= 72; n++) {
        const u = clamp(n / 72, 0.0005, 0.9995), w = 1 - u;
        o.push([at(x, u, w), mode === 'value' ? at(y, u, w) : dv(y, u, w) / Math.max(dt * 0.02, dv(x, u, w))]);
      }
      return o;
    }
    function fitRange() {
      const all = keys.length > 1 ? keys.slice(1).flatMap((_, i) => points(i).map(p => p[1])) : [keys[0].v];
      if (mode === 'speed') all.push(0);
      const lo = Math.min(...all), hi = Math.max(...all), m = hi - lo > 1e-9 ? (hi - lo) * 0.12 : Math.max(Math.abs(hi) * 0.1, 0.01);
      range = [lo - m, hi + m];
    }
    function step(size, n) { const p = 10 ** Math.floor(Math.log10(size / n)); return p * [1, 2, 5, 10].find(m => p * m >= size / n); }
    // Drop frame (;): a numeracao pula 2 quadros por minuto (4 em 59,94), menos nos minutos multiplos de 10, como no Premiere.
    function timecode(t) {
      const base = Math.round(fps), n = base / 15; let f = Math.round((start + t) * fps);
      if (drop) { const dez = base * 600 - 9 * n, um = base * 60 - n, d = Math.floor(f / dez), m = f % dez; f += 9 * n * d + (m >= base * 60 ? n * (1 + Math.floor((m - base * 60) / um)) : 0); }
      const s = Math.floor(f / base); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, f % base].map(q => String(q).padStart(2, '0')).join(drop ? ';' : ':');
    }
    // Altura da linha desenhada no instante t; null fora dos keyframes no grafico de velocidade.
    function lineAt(t) {
      const last = keys.length - 1;
      if (t <= keys[0].t || t >= keys[last].t) return mode === 'value' ? keys[t <= keys[0].t ? 0 : last].v : null;
      const p = points(keys.findIndex(k => k.t > t) - 1), at = p.findIndex(q => q[0] >= t), i = at < 0 ? p.length - 1 : Math.max(1, at), a = p[i - 1], b = p[i];
      return b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0]), 0, 1) * (b[1] - a[1]) + a[1] : b[1];
    }
    const num = v => { const a = range[1] - range[0], c = a < 0.2 ? 1e4 : a < 2 ? 1e3 : 100; return String(Math.round(v * c) / c).replace('.', ',') + (fixo ? '%' : ''); };
    function arruma() {
      if (fixo) for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], b = keys[i + 1], D = Math.max(0, b.v - a.v); a.out.d = clamp(a.out.d, 0, D); b.in.d = clamp(b.in.d, -D, 0); }
    }

    function paint() {
      queued = false;
      const r = canvas.getBoundingClientRect(), dpr = root.devicePixelRatio || 1;
      if (!r.width || !r.height) return;
      if (canvas.width !== Math.round(r.width * dpr) || canvas.height !== Math.round(r.height * dpr)) {
        canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      }
      W = r.width; H = r.height; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      if (!drag || drag.kind === 'box') fitRange();
      outras.forEach(o => com(o, () => { if (!drag || drag.kind !== 'handle') fitRange(); }));
      // Linhas retas em pixel inteiro, como as do Premiere.
      const px = v => Math.round(v * dpr) / dpr, box = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(px(x), px(y), w, h); };
      const line = (a, b, c, d, color, w) => { ctx.strokeStyle = color; ctx.lineWidth = w || 1; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); };
      ctx.font = '12px ' + FONT; ctx.textBaseline = 'middle';
      const sv = step(range[1] - range[0], 5), pf = (W - PAD.l - PAD.r) / ((view[1] - view[0]) * fps), base = Math.round(fps), F = [1, 2, 5, 10, 15, base, base * 2, base * 5, base * 10, base * 30, base * 60, base * 300];
      const every = F.find(n => n * pf >= 84) || base * 600, mini = F.find(n => n * pf >= 6 && every % n === 0) || every, f0 = (start + T(0)) * fps, f1 = (start + T(W)) * fps, fx = f => X(f / fps - start);
      for (let f = Math.ceil(f0 / every) * every; f <= f1; f += every) box(fx(f), RULER, 1, H - RULER, C.vert);
      ctx.textAlign = 'right';
      for (let v = Math.ceil(range[0] / sv) * sv; v <= range[1]; v += sv) { if (Y(v) < RULER + 8) break; box(0, Y(v), W, 1, C.grid); ctx.fillStyle = C.text; ctx.fillText(num(v), PAD.l - 12, Y(v) - 8); }
      if (mode === 'speed') box(0, Y(0), W, 1, C.zero);
      // Regua: marcas em quadros inteiros, com folga para o timecode. Antes de 0 nao ha clipe.
      ctx.textAlign = 'center';
      for (let f = Math.max(Math.ceil(start * fps - 1e-6), Math.ceil(f0 / mini) * mini); f <= f1 + 1e-6; f += mini) { const g = Math.round(f / every) * every === f; box(fx(f), RULER - (g ? 6 : 4), 1, g ? 5 : 3, C.mark); if (g) { ctx.fillStyle = C.text; ctx.fillText(timecode(f / fps - start), fx(f), 8); } }
      box(0, RULER - 1, W, 1, C.grid);
      ctx.save(); ctx.beginPath(); ctx.rect(0, RULER, W, H - RULER); ctx.clip();
      if (mode === 'value') { const a = keys[0], b = keys[keys.length - 1]; if (X(a.t) > 0) box(0, Y(a.v) - .5, X(a.t), 1, C.flat); if (X(b.t) < W) box(X(b.t), Y(b.v) - .5, W - X(b.t), 1, C.flat); }
      ctx.lineJoin = 'round';
      outras.forEach((o, q) => com(o, () => {
        const forte = hot.startsWith('o' + q); ctx.strokeStyle = o.cor; ctx.lineWidth = forte ? 2 : 1.25; ctx.globalAlpha = forte ? 1 : 0.8;
        for (let i = 0; i < keys.length - 1; i++) { ctx.beginPath(); points(i).forEach((p, n) => (n ? ctx.lineTo : ctx.moveTo).call(ctx, X(p[0]), Y(p[1]))); ctx.stroke(); }
        ctx.globalAlpha = 1;
        keys.forEach((k, n) => sides(n).forEach(s => { const x = X(k.t), y = Y(keyY(n, s)); box(x - 3, y - 3, 6, 6, o.cor); if (!sel.has(n)) box(x - 2, y - 2, 4, 4, C.bg); }));
      }));
      for (let i = 0; i < keys.length - 1; i++) {
        ctx.strokeStyle = sel.has(i) && sel.has(i + 1) ? C.sel : hot === 's' + i ? C.lineHot : C.line; ctx.lineWidth = 1.5;
        ctx.beginPath(); points(i).forEach((p, n) => (n ? ctx.lineTo : ctx.moveTo).call(ctx, X(p[0]), Y(p[1]))); ctx.stroke();
      }
      // Alcas por baixo, keyframes por cima.
      sel.forEach(n => sides(n).forEach(s => {
        const p = handle(n, s), z = hot === 'h' + n + s || (drag && drag.kind === 'handle' && drag.n === n && drag.s === s) ? 4.5 : 3.5; line(X(keys[n].t), Y(keyY(n, s)), X(p[0]), Y(p[1]), C.sel);
        ctx.fillStyle = C.sel; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), z, 0, 7); ctx.fill();
      }));
      keys.forEach((k, n) => (sides(n).length ? sides(n) : ['in']).forEach(s => { const y = Y(sides(n).length ? keyY(n, s) : k.v), h = hot === 'k' + n, z = h ? 9 : 7; box(X(k.t) - z / 2, y - z / 2, z, z, sel.has(n) ? C.sel : h ? C.keyHot : C.key); }));
      // Nome de cada curva extra, na cor dela, no canto de cima.
      if (outras.length) { ctx.textAlign = 'left'; let x = PAD.l; outras.forEach((o, q) => { const w = ctx.measureText(o.nome).width; o.rotulo = [x - 4, RULER + 2, x + w + 4, RULER + 18]; box(x - 4, RULER + 2, w + 8, 16, C.bg); ctx.fillStyle = hot.startsWith('o' + q) ? C.keyHot : o.cor; ctx.fillText(o.nome, x, RULER + 11); x += w + 14; }); }
      ctx.restore();
      if (now >= view[0] - 1e-6 && now <= view[1] + 1e-6) {
        const x = px(X(now)), v = lineAt(now);
        box(x, RULER - 1, 1, H - RULER + 1, C.now); ctx.fillStyle = C.now;
        ctx.beginPath(); ctx.moveTo(x - 5, 9); ctx.lineTo(x + 6, 9); ctx.lineTo(x + 6, 17); ctx.lineTo(x + 3, 20); ctx.lineTo(x - 2, 20); ctx.lineTo(x - 5, 17); ctx.fill();
        if (v !== null && drag && drag.kind === 'now') { const left = x > W - 90; ctx.textAlign = left ? 'right' : 'left'; ctx.fillText(num(v), x + (left ? -8 : 9), clamp(Y(v) - 11, RULER + 8, H - 8)); }
      }
      if (drag && drag.moved && drag.kind === 'box') {
        const a = drag.from.map(px), b = drag.to.map(px); ctx.strokeStyle = C.lineHot; ctx.lineWidth = 1; ctx.strokeRect(a[0] + .5, a[1] + .5, b[0] - a[0], b[1] - a[1]);
      }
    }
    // O que o arrasto esta mudando, para o texto de estado.
    function tip() {
      if (!drag || drag.kind === 'box') return '';
      if (drag.kind === 'handle') return tr('Influência ') + Math.round(keys[drag.n][drag.s].x * 100) + '%';
      return timecode(keys[drag.n].t) + '  ' + num(keys[drag.n].v);
    }
    const draw = () => { if (!queued) { queued = true; root.requestAnimationFrame(paint); } };
    const changed = message => { emit({ selected: sel.size, mode, message: message || '' }); draw(); };
    const snapshot = () => ({ keys: copy(keys), sel: [...sel], outras: outras.map(o => ({ keys: copy(o.keys), sel: [...o.sel] })) });
    const volta = s => { keys = s.keys; sel = new Set(s.sel); (s.outras || []).forEach((q, i) => { if (outras[i]) { outras[i].keys = q.keys; outras[i].sel = new Set(q.sel); } }); };
    const extras = () => outras.map(o => ({ id: o.id, keys: copy(o.keys) }));
    const remember = s => { undo.push(s); if (undo.length > 100) undo.shift(); redo = []; };
    function travel(from, to, none) {
      if (!from.length) return changed(none);
      to.push(snapshot()); volta(from.pop()); changed(); edited(copy(keys), true, null, extras());
    }

    function seek(t, tell) {
      const f = clamp(Math.round((start + t) * fps) / fps - start, 0, dur);
      if (Math.abs(f - now) > 1e-9) { now = f; if (tell) seeked(now); }
      draw();
    }
    // Arrastar a agulha com Shift encaixa no keyframe mais perto.
    function scrub(x, snap) {
      let t = clamp(T(x), view[0], view[1]);
      if (snap) { const k = keys.reduce((a, b) => Math.abs(X(b.t) - x) < Math.abs(X(a.t) - x) ? b : a); if (Math.abs(X(k.t) - x) <= 10) t = k.t; }
      seek(t, true);
    }
    function hit(p) {
      if (p[1] <= RULER) return { kind: 'now', id: 'now' };
      let best = null, m = 12;
      const near = (x, y, what) => { const z = Math.hypot(x - p[0], y - p[1]); if (z < m) { m = z; best = what; } };
      const sq = () => keys.forEach((k, n) => sides(n).forEach(s => near(X(k.t), Y(keyY(n, s)), { kind: 'key', n, id: 'k' + n })));
      // Alca encolhida fica por cima do keyframe: ali o keyframe ganha, a menos que a alca esteja mais perto.
      sq(); sel.forEach(n => sides(n).forEach(s => { const h = handle(n, s); near(X(h[0]), Y(h[1]), { kind: 'handle', n, s, id: 'h' + n + s }); }));
      if (best) return best;
      m = 8; for (let i = 0; i < keys.length - 1; i++) points(i).forEach(q => near(X(q[0]), Y(q[1]), { kind: 'segment', n: i, id: 's' + i }));
      // Clicar em outra curva, ou no nome dela, faz dela a principal.
      if (!best) outras.forEach((o, q) => {
        const r = o.rotulo; if (r && p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3]) { m = 0; best = { kind: 'outra', o, q, ns: null, id: 'o' + q }; }
        com(o, () => { keys.forEach((k, n) => sides(n).forEach(s => near(X(k.t), Y(keyY(n, s)), { kind: 'outra', o, q, ns: [n], id: 'o' + q + 'k' + n }))); for (let i = 0; i < keys.length - 1; i++) points(i).forEach(u => near(X(u[0]), Y(u[1]), { kind: 'outra', o, q, ns: [i, i + 1], id: 'o' + q })); });
      });
      return best || (Math.abs(p[0] - X(now)) <= 5 ? { kind: 'now', id: 'now' } : null);
    }
    const at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

    function moveKeys(p, lock) {
      const base = drag.start.keys, ns = [...sel].sort((a, b) => a - b), soltas = outras.map((o, i) => ({ o, base: drag.start.outras[i].keys }));
      let dt = T(p[0]) - T(drag.from[0]), dv = mode === 'value' && !fixo ? V(p[1]) - V(drag.from[1]) : 0;
      if (lock) { if (Math.abs(p[0] - drag.from[0]) >= Math.abs(p[1] - drag.from[1])) dv = 0; else dt = 0; }
      // Alinha ao quadro e nao deixa atravessar o vizinho parado nem sair do clipe.
      dt = Math.round((base[drag.n].t + dt) * fps) / fps - base[drag.n].t;
      let lo = -Infinity, hi = Infinity;
      const cabe = (base, sel) => sel.forEach(n => {
        lo = Math.max(lo, (n && !sel.has(n - 1) ? base[n - 1].t + 1 / fps : n ? -Infinity : 0) - base[n].t);
        hi = Math.min(hi, (n < base.length - 1 && !sel.has(n + 1) ? base[n + 1].t - 1 / fps : n < base.length - 1 ? Infinity : dur) - base[n].t);
      });
      cabe(base, sel); soltas.forEach(({ o, base }) => cabe(base, o.sel));
      dt = clamp(dt, Math.min(0, lo), Math.max(0, hi));
      if (lim) ns.forEach(n => { dv = clamp(dv, Math.min(0, lim[0] - base[n].v), Math.max(0, lim[1] - base[n].v)); });
      keys = copy(base); ns.forEach(n => { keys[n].t = base[n].t + dt; keys[n].v = base[n].v + dv; });
      soltas.forEach(({ o, base }) => { o.keys = copy(base); o.sel.forEach(n => { o.keys[n].t = base[n].t + dt; }); });
      // A curva acompanha a nova altura do trecho.
      for (let i = 0; i < keys.length - 1; i++) {
        const was = base[i + 1].v - base[i].v, k = Math.abs(was) > 1e-9 ? (keys[i + 1].v - keys[i].v) / was : 1;
        keys[i].out.d = base[i].out.d * k; keys[i + 1].in.d = base[i + 1].in.d * k;
      }
    }
    function moveHandle(p, lock) {
      const { n, s } = drag, base = drag.start.keys, dir = s === 'out' ? 1 : -1, L = span(n, s), k = keys[n];
      const x = clamp(dir * (T(p[0]) - k.t) / L, MIN, 1), old = base[n][s];
      const v0 = dir * old.d / (old.x * L);
      let v = mode === 'value' ? dir * (V(p[1]) - k.v) / (x * L) : V(p[1]);
      if (lock) v = v0; else if (Math.abs(mode === 'value' ? p[1] - Y(k.v) : p[1] - Y(0)) < 5) v = 0; // ima no zero
      sel.forEach(m => { if (sides(m).includes(s)) { keys[m][s] = { x, d: dir * v * x * span(m, s) }; } });
      // As outras tem outra unidade: recebem a mesma influencia e a mesma altura em proporcao ao trecho delas.
      const alto = m => s === 'out' ? keys[m + 1].v - keys[m].v : keys[m].v - keys[m - 1].v, D = alto(n), r = Math.abs(D) > 1e-9 ? keys[n][s].d / D : null;
      outras.forEach((o, i) => com(o, () => { const b = drag.start.outras[i].keys; sel.forEach(m => { if (sides(m).includes(s)) keys[m][s] = { x, d: r === null ? b[m][s].d : r * alto(m) }; }); arruma(); }));
    }

    canvas.addEventListener('mousedown', e => {
      if (e.button) return;
      e.preventDefault(); canvas.focus({ preventScroll: true });
      const p = at(e), f = hit(p), add = e.shiftKey || e.ctrlKey, start = snapshot();
      if (f && f.kind === 'now') { drag = { kind: 'now', from: p }; scrub(p[0], e.shiftKey); return; }
      if (f && f.kind === 'outra') {
        if (add && f.ns) { const u = f.o.sel, all = f.ns.every(n => u.has(n)); f.ns.forEach(n => all ? u.delete(n) : u.add(n)); changed(); } else if (opt.onPrincipal) opt.onPrincipal(f.o.id, f.ns ? f.ns.map(n => f.o.keys[n].t) : null);
        return;
      }
      if (!f) drag = { kind: 'box', from: p, to: p, base: add ? new Set(sel) : new Set(), bases: outras.map(o => add ? new Set(o.sel) : new Set()) };
      else if (f.kind === 'handle') drag = { ...f, from: p, start };
      else {
        const ns = f.kind === 'key' ? [f.n] : [f.n, f.n + 1], all = ns.every(n => sel.has(n));
        if (add) ns.forEach(n => all ? sel.delete(n) : sel.add(n)); else if (!all) { sel = new Set(ns); espelha(); }
        drag = add && all ? null : { kind: 'key', n: f.n, from: p, start, only: !add && all ? ns : null };
      }
      changed();
    });
    root.addEventListener('mousemove', e => {
      const p = at(e);
      if (!drag) {
        const f = e.target === canvas ? hit(p) : null, id = f ? f.id : '';
        canvas.style.cursor = !f ? 'crosshair' : f.kind === 'handle' ? 'grab' : f.kind === 'key' ? 'move' : f.kind === 'now' ? 'ew-resize' : 'pointer';
        if (id !== hot) { hot = id; draw(); }
        return;
      }
      if (drag.kind === 'now') return scrub(p[0], e.shiftKey);
      if (!drag.moved && Math.hypot(p[0] - drag.from[0], p[1] - drag.from[1]) <= 3) return;
      drag.moved = true;
      if (drag.kind === 'box') {
        drag.to = p; sel = new Set(drag.base); outras.forEach((o, i) => { o.sel = new Set(drag.bases[i]); });
        const inside = (x, y) => [x, y].every((q, i) => q >= Math.min(drag.from[i], p[i]) - 4 && q <= Math.max(drag.from[i], p[i]) + 4);
        todas(() => keys.forEach((k, n) => { if (sides(n).some(s => inside(X(k.t), Y(keyY(n, s))))) sel.add(n); }));
      } else {
        canvas.style.cursor = 'grabbing';
        const q = [p[0], clamp(p[1], 4, H - 4)];
        (drag.kind === 'handle' ? moveHandle : moveKeys)(q, e.shiftKey); arruma();
        edited(copy(keys), false, { kind: drag.kind, n: drag.n, s: drag.s, sel: [...sel], mode, range: range.slice(), start: drag.start.keys }, extras());
      }
      changed(tip());
    });
    root.addEventListener('mouseup', () => {
      if (!drag) return;
      const d = drag; drag = null;
      if (d.kind === 'now') return draw();
      if (d.kind === 'box') { if (!d.moved) { sel = d.base; outras.forEach((o, i) => { o.sel = d.bases[i]; }); } } else if (d.moved) { remember(d.start); edited(copy(keys), true, null, extras()); } else if (d.only) { sel = new Set(d.only); espelha(); }
      changed();
    });
    canvas.addEventListener('wheel', e => {
      e.preventDefault(); if (drag) return;
      const w = view[1] - view[0], t = T(at(e)[0]);
      if (e.shiftKey) { const s = clamp((e.deltaY || e.deltaX) / 500 * w, -view[0], dur - view[1]); view = [view[0] + s, view[1] + s]; }
      else { const n = clamp(w * (e.deltaY > 0 ? 1.15 : 0.87), Math.min(dur, 6 / fps), dur), a = clamp(t - (t - view[0]) * n / w, 0, dur - n); view = [a, a + n]; }
      draw();
    }, { passive: false });

    const recusa = b => fixo && (b[1] < 0 || b[1] > 1 || b[3] < 0 || b[3] > 1);
    function apply(b) {
      if (!sel.size && !outras.some(o => o.sel.size)) return changed('Selecione keyframes antes');
      const before = snapshot(); let n = 0; const fora = [], tenta = q => { if (sel.size && recusa(b)) fora.push(q); else if (poe(b)) n++; };
      tenta(nome); outras.forEach(o => com(o, () => tenta(o.nome)));
      if (!n) return changed(fora.length ? 'Esta curva passa do ponto; aqui o caminho não volta' : 'Selecione keyframes vizinhos');
      const m = fora.length ? fora.join(', ') + ' ficou de fora: o caminho não volta' : ''; remember(before); changed(m); edited(copy(keys), true, { aviso: m }, extras());
    }
    // Muda os keyframes selecionados para a curva b. Falso se nao ha trecho a mudar.
    function poe(b) {
      const put = (i, s) => {
        const a = keys[i], z = keys[i + 1], dv = z.v - a.v;
        if (s !== 'in') a.out = { x: Math.max(MIN, b[0]), d: b[1] * dv };
        if (s !== 'out') z.in = { x: Math.max(MIN, 1 - b[2]), d: (b[3] - 1) * dv };
      };
      let hits = 0;
      if (sel.size === 1) { const n = [...sel][0]; sides(n).forEach(s => { put(s === 'in' ? n - 1 : n, s); hits++; }); }
      else for (let i = 0; i < keys.length - 1; i++) if (sel.has(i) && sel.has(i + 1)) { put(i); hits++; }
      if (hits) arruma(); return hits > 0;
    }
    // Como os keyframes ficariam com a curva b, sem mudar nada na tela.
    function preve(b) {
      if (drag) return null; const antes = snapshot(); let n = 0;
      try { todas(() => { if (!recusa(b) && poe(b)) n++; }); return n ? { keys: copy(keys), outras: extras() } : null; } finally { volta(antes); }
    }
    // A curva do trecho selecionado como [x1, y1, x2, y2]; um texto se nao houver o que guardar.
    function captura() {
      const ns = [...sel].sort((a, b) => a - b); if (!ns.length) return 'Selecione o trecho que quer salvar';
      const i = ns.length === 1 ? Math.min(ns[0], keys.length - 2) : ns.find(n => sel.has(n + 1)); if (i === undefined || i < 0) return 'Selecione keyframes vizinhos';
      const a = keys[i], b = keys[i + 1], D = b.v - a.v; if (Math.abs(D) < 1e-6 * Math.max(1, Math.abs(a.v))) return 'Este trecho não muda de valor, então não tem curva para salvar';
      return [a.out.x, a.out.d / D, 1 - b.in.x, 1 + b.in.d / D].map(v => +v.toFixed(4));
    }
    const api = {
      apply, preve, captura, undo: () => opt.onUndo ? opt.onUndo() : travel(undo, redo, 'Nada para desfazer'), redo: () => opt.onRedo ? opt.onRedo() : travel(redo, undo, 'Nada para refazer'),
      // Troca o que esta na tela (outro clipe, ou o Premiere mudou). Mantem selecao e zoom se for o mesmo trecho.
      load(d) {
        if (drag) return false; const same = !d.novo && d.keys.length === keys.length && d.duration === dur && d.start === start;
        keys = copy(d.keys); fixo = !!d.fixo; lim = d.lim || null; nome = d.nome || ''; fps = d.fps; drop = !!d.drop; dur = d.duration; start = d.start; undo = []; redo = []; if (!same) { sel = new Set(); view = [0, dur]; }
        const velhas = outras; outras = (d.outras || []).map((o, i) => { const v = velhas.find(q => q.id === o.id && q.keys.length === o.keys.length); return { id: o.id, nome: o.nome, cor: CORES[(o.cor === undefined ? i : o.cor) % CORES.length], keys: copy(o.keys), fixo: !!o.fixo, lim: o.lim || null, range: [0, 1], sel: new Set(v ? v.sel : []) }; });
        if (d.sel) { const poeSel = (ts, ks) => ts && ts.n ? new Set(ts.n.filter(n => n < ks.length)) : new Set(ks.flatMap((k, n) => ts === true || (ts || []).some(t => Math.abs(t - k.t) < 0.5 / fps) ? [n] : [])); sel = poeSel(d.sel[d.id], keys); espelha(); outras.forEach(o => { if (d.sel[o.id] !== undefined) o.sel = poeSel(d.sel[o.id], o.keys); }); }
        changed(); return true;
      },
      busy: () => !!drag,
      fit: () => { view = [0, dur]; draw(); }, setMode: m => { if (!drag) { mode = m; changed(); } },
      selectAll: () => { todas(() => { sel = new Set(keys.keys()); }); changed(); }, clear: () => { todas(() => { sel = new Set(); }); changed(); },
      get: () => ({ keys: copy(keys), selected: [...sel].sort((a, b) => a - b), mode, view: view.slice(), now, outras: outras.map(o => ({ id: o.id, nome: o.nome, keys: copy(o.keys), selected: [...o.sel].sort((a, b) => a - b) })) }),
      acha: (id, n, s) => { const o = outras.find(q => q.id === id), r = canvas.getBoundingClientRect(); return com(o, () => [r.left + X(keys[n].t), r.top + Y(keyY(n, s || sides(n)[0]))]); },
      locate: (n, s) => { const p = s ? handle(n, s) : [keys[n].t, keyY(n, sides(n)[0])], r = canvas.getBoundingClientRect(); return [r.left + X(p[0]), r.top + Y(p[1])]; },
      redraw: draw, timecode, seek: t => { if (!drag || drag.kind !== 'now') seek(t, false); },
      nowAt: () => { const r = canvas.getBoundingClientRect(); return [r.left + X(now), r.top + 12]; },
    };
    canvas.addEventListener('keydown', e => {
      if (drag) { if (e.key === 'Escape' && drag.start) { const m = drag.moved; volta(drag.start); drag = null; changed(); if (m) edited(copy(keys), true, null, extras()); } return; }
      const k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey;
      if (c && (k === 'y' || (k === 'z' && e.shiftKey))) api.redo(); else if (c && k === 'z') api.undo();
      else if (c && k === 'a') api.selectAll(); else if (k === 'escape') api.clear(); else if (k === 'f9') apply([0.33, 0, 0.67, 1]);
      else if (k === 'f' && !c) api.fit();
      else if (k === 'arrowleft' || k === 'arrowright') seek(now + (k === 'arrowleft' ? -1 : 1) * (e.shiftKey ? 5 : 1) / fps, true);
      else if ((k === 'j' || k === 'k') && !c) { const q = k === 'j' ? keys.filter(a => a.t < now - 1e-6).pop() : keys.find(a => a.t > now + 1e-6); if (q) seek(q.t, true); }
      else return;
      e.preventDefault();
    });
    root.addEventListener('resize', draw);
    changed();
    return api;
  }
  root.SinuosaGraph = { createGraph };
})(window);
