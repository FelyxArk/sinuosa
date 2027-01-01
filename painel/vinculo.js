/* Sinuosa: conta do Parent link. Sem Premiere aqui dentro, para poder ser testada sozinha.
   Pose = { x, y (pixels da sequencia), e (escala, 1 = 100%), r (graus) }; o filho tem tambem ax, ay (ancora em pixels do proprio quadro). */
(root => {
  const rad = g => g * Math.PI / 180, gira = (x, y, g) => { const c = Math.cos(rad(g)), s = Math.sin(rad(g)); return [x * c - y * s, x * s + y * c]; };
  // O que mudou no pai desde o quadro do vinculo. Rotacao por diferenca (vale para varias voltas) e escala por razao.
  function delta(pai, pai0) { const s = pai.e / pai0.e, r = pai.r - pai0.r, [x, y] = gira(pai0.x * s, pai0.y * s, r); return { x: pai.x - x, y: pai.y - y, s, r }; }
  const aplica = (d, x, y) => { const [a, b] = gira(x * d.s, y * d.s, d.r); return [d.x + a, d.y + b]; };
  // Pose de um clipe que tambem e filho: o movimento dele mais o herdado.
  function mundo(p, d) { if (!d) return p; const [x, y] = aplica(d, p.x, p.y); return { ...p, x, y, e: p.e * d.s, r: p.r + d.r }; }
  // Pose de um clipe que tambem anda por efeitos Transform: onde a ancora do Motion (a, em pixels do quadro dele) vai parar depois deles.
  // ts na ordem em que agem; cada um leva o ponto ax, ay para x, y. Sem nenhum, e a propria pose do Motion.
  function comTransform(m, a, ts) {
    let [x, y] = a, e = m.e, r = m.r; for (const t of ts) { const [u, v] = gira((x - t.ax) * t.e, (y - t.ay) * t.e, t.r); x = t.x + u; y = t.y + v; e *= t.e; r += t.r; }
    const [u, v] = gira((x - a[0]) * m.e, (y - a[1]) * m.e, m.r); return { ...m, x: m.x + u, y: m.y + v, e, r };
  }
  // Valores do efeito Transform, que age antes do Motion do filho: posicao normalizada pelo quadro do clipe, escala em %, rotacao em graus.
  // A ancora do efeito fica no centro do quadro.
  function efeito(f, d, w, h) {
    const [mx, my] = aplica(d, f.x, f.y), [kx, ky] = gira((mx - f.x) / f.e, (my - f.y) / f.e, -f.r), [cx, cy] = gira((w / 2 - f.ax) * d.s, (h / 2 - f.ay) * d.s, d.r);
    return { x: (f.ax + kx + cx) / w, y: (f.ay + ky + cy) / h, e: 100 * d.s, r: d.r };
  }
  // pai e filho: uma pose por quadro do filho. Devolve as tres propriedades; as que nao mudam vem com um valor so.
  function assa(pai, pai0, filho, w, h) {
    if (!(Math.abs(pai0.e) > 1e-6)) throw new Error('O pai está com escala 0 neste quadro');
    return assaDelta(pai.map(p => delta(p, pai0)), filho, w, h);
  }
  // O mesmo, com a mudanca de cada quadro ja calculada.
  function assaDelta(ds, filho, w, h) {
    let ult = null; const l = filho.map((f, i) => { const d = ds[i]; return ult = Math.abs(f.e) > 1e-6 ? efeito(f, d, w, h) : ult; });
    const bom = l.find(Boolean); if (!bom) throw new Error('O clipe está com escala 0'); for (let i = 0; i < l.length && !l[i]; i++) l[i] = bom;
    const fixo = (v, tol) => v.every(q => Math.abs(q - v[0]) <= tol) ? [v[0]] : v, xs = fixo(l.map(q => q.x), 1e-7), ys = fixo(l.map(q => q.y), 1e-7), n = Math.max(xs.length, ys.length);
    return { pos: Array.from({ length: n }, (_, i) => [xs[xs.length > 1 ? i : 0], ys[ys.length > 1 ? i : 0]]), esc: fixo(l.map(q => q.e), 1e-5), rot: fixo(l.map(q => q.r), 1e-5) };
  }
  // pais: Map(filho -> pai). Ligar f a p fecharia um circulo?
  const circulo = (pais, f, p) => { for (let q = p, n = 0; q !== undefined && n < 1000; q = pais.get(q), n++) if (q === f) return true; return false; };
  // Ordem para recalcular: o avo antes do pai, o pai antes do filho.
  function ordem(pais) { const o = [], v = new Set(), vai = f => { if (v.has(f) || !pais.has(f)) return; v.add(f); vai(pais.get(f)); o.push(f); }; for (const f of pais.keys()) vai(f); return o; }
  // Mudancas como contas que se encaixam: d leva v para (x, y) + s * giro(r) * v. inverte(d) desfaz d.
  function inverte(d) { const [x, y] = gira(-d.x / d.s, -d.y / d.s, -d.r); return { x, y, s: 1 / d.s, r: -d.r }; }
  // Trecho de curva p = [influencia, inclinacao, influencia, inclinacao] em tempo 0..1, de a ate b: o pedaco de X em diante, com a mesma
  // forma, de novo em tempo 0..1. Devolve { v (valor em X), p }.
  function corta(p, X, a, b) {
    const l = (A, B, u) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], P = [[0, a], [p[0], a + p[1] * p[0]], [1 - p[2], b - p[3] * p[2]], [1, b]]; let lo = 0, hi = 1, r;
    for (let i = 0; i < 60; i++) { const u = (lo + hi) / 2, A = l(P[0], P[1], u), B = l(P[1], P[2], u), C = l(P[2], P[3], u), D = l(A, B, u), E = l(B, C, u), F = l(D, E, u); r = [F, E, C]; if (F[0] < X) lo = u; else hi = u; }
    const [F, E, C] = r, T = 1 - X, x1 = Math.max(1e-6, E[0] - F[0]), x2 = Math.max(1e-6, 1 - C[0]); return { v: F[1], p: [Math.min(1, x1 / T), (E[1] - F[1]) / x1 * T, Math.min(1, x2 / T), (b - C[1]) / x2 * T] };
  }
  // Acha as alcas de um trecho que vai de 0 a fim, a partir de amostras (xs em 0..1). Procura os dois pontos de controle, e nao influencia e
  // velocidade: numa curva que sai muito rapido a velocidade e enorme, a influencia e minima, e a conta parava antes de chegar.
  // Devolve { p: [influencia, inclinacao, influencia, inclinacao], erro }.
  function acha(xs, ys, fim) {
    const bez = (a, b, c, d, u) => { const w = 1 - u; return w * w * w * a + 3 * w * w * u * b + 3 * w * u * u * c + u * u * u * d; }, n = xs.length, lim = 1e-10 * n;
    const em = (q, x) => { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (bez(0, q[0], q[2], 1, m) < x) lo = m; else hi = m; } return bez(0, q[1], q[3], fim, (lo + hi) / 2); };
    const cabe = q => [Math.min(1, Math.max(.002, q[0])), q[1], Math.max(0, Math.min(.998, q[2])), q[3]], R = q => xs.map((x, i) => em(q, x) - ys[i]), S = r => r.reduce((a, b) => a + b * b, 0); let best = null, be = 1 / 0;
    const ini = [...[[.17, .17, .83, .83], [.33, 0, .67, 1], [.05, .6, .5, 1], [.5, 0, .95, .4], [.02, .9, .2, 1], [.8, 0, .98, .1], [.02, .5, .98, .5], [.7, 0, .3, 1], [.3, 1.3, .7, 1], [.3, 0, .7, -.3], [.1, 0, .1, 1], [.9, 0, .9, 1]].map(([a, b, c, d]) => [a, b * fim, c, d * fim]), [.3, 1, .7, 1], [.3, -1, .7, -1], [.3, 1, .7, -1], [.3, -1, .7, 1]].map(q => [S(R(q)), q]).sort((a, b) => a[0] - b[0]);
    for (const [, st] of ini) {
      let q = st.slice(), r = R(q), e = S(r), l = .01;
      for (let k = 0; k < 60 && e > lim * .01; k++) {
        const J = [0, 1, 2, 3].map(j => { const h = j % 2 || q[j] <= .5 ? 1e-5 : -1e-5, p = q.slice(); p[j] += h; return R(p).map((v, i) => (v - r[i]) / h); });
        const A = [0, 1, 2, 3].map(a => [...[0, 1, 2, 3].map(b => J[a].reduce((s, v, i) => s + v * J[b][i], 0)), -J[a].reduce((s, v, i) => s + v * r[i], 0)]); for (let i = 0; i < 4; i++) A[i][i] = A[i][i] * (1 + l) + 1e-14;
        for (let i = 0; i < 4; i++) { let m = i; for (let j = i + 1; j < 4; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; [A[i], A[m]] = [A[m], A[i]]; for (let j = 0; j < 4; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let c = i; c < 5; c++) A[j][c] -= f * A[i][c]; } }
        const p = cabe(q.map((v, i) => v + A[i][4] / A[i][i])), rp = R(p), ep = S(rp); if (ep < e) { const pouco = e - ep < 1e-4 * e; q = p; r = rp; e = ep; l = Math.max(1e-9, l / 5); if (pouco && k > 25) break; } else { l *= 5; if (l > 1e8) break; }
      }
      if (e < be) { be = e; best = q; } if (be < lim) break;
    }
    return { p: [best[0], best[1] / best[0], 1 - best[2], (fim - best[3]) / (1 - best[2])], erro: Math.sqrt(be / n) };
  }
  const X = { acha, inverte, corta, delta, mundo, comTransform, efeito, assa, assaDelta, circulo, ordem }; root.SinuosaVinculo = X; if (typeof module === 'object' && module.exports) module.exports = X;
})(typeof window === 'object' ? window : globalThis);
