/* Sinuosa: conta do Parent link. Sem Premiere aqui dentro, para poder ser testada sozinha.
   Pose = { x, y (pixels da sequencia), e (escala, 1 = 100%), r (graus) }; o filho tem tambem ax, ay (ancora em pixels do proprio quadro). */
(root => {
  const rad = g => g * Math.PI / 180, gira = (x, y, g) => { const c = Math.cos(rad(g)), s = Math.sin(rad(g)); return [x * c - y * s, x * s + y * c]; };
  // O que mudou no pai desde o quadro do vinculo. Rotacao por diferenca (vale para varias voltas) e escala por razao.
  function delta(pai, pai0) { const s = pai.e / pai0.e, r = pai.r - pai0.r, [x, y] = gira(pai0.x * s, pai0.y * s, r); return { x: pai.x - x, y: pai.y - y, s, r }; }
  const aplica = (d, x, y) => { const [a, b] = gira(x * d.s, y * d.s, d.r); return [d.x + a, d.y + b]; };
  // Pose de um clipe que tambem e filho: o movimento dele mais o herdado.
  function mundo(p, d) { if (!d) return p; const [x, y] = aplica(d, p.x, p.y); return { ...p, x, y, e: p.e * d.s, r: p.r + d.r }; }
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
  const X = { delta, mundo, efeito, assa, assaDelta, circulo, ordem }; root.SinuosaVinculo = X; if (typeof module === 'object' && module.exports) module.exports = X;
})(typeof window === 'object' ? window : globalThis);
