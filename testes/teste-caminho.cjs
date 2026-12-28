// node testes/teste-caminho.cjs : le a curva de Position mesmo quando o caminho volta pelo mesmo lugar.
const fs = require('fs'), assert = require('assert'), src = fs.readFileSync(__dirname + '/../painel/ligada.js', 'utf8'), corte = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert(i > 0 && j > i, a); return src.slice(i, j); };
const { caminho, noCaminho, leCurva, curva } = new Function('ev', 'usa', 'aponta', `const TK = 254016000000, M = {}, semTipo = new Set(), exata = p => p.nome, linha = () => 0;` + corte('  // Onde a curva passa do limite', '  let prop = null') + corte('  async function leCurva', '  async function carrega') + 'return { caminho, noCaminho, leCurva, curva };')(s => global.ev(s), async () => 1, async () => ({}));
const TK = 254016000000, some = (cam, i, s) => { const P = cam.segs[i].pts; let k = 0; while (k < 399 && P[k + 1][2] < s) k++; const a = P[k], b = P[k + 1], u = Math.min(1, Math.max(0, (s - a[2]) / (b[2] - a[2] || 1))); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
// Premiere de mentira: pontos e alcas (velocidade em % do trecho, influencia) conhecidos.
async function prova(pts, alcas) {
  const cam = caminho(pts), T = pts.map((_, i) => i * .4), pos = t => { let i = 0; while (i < pts.length - 2 && t >= T[i + 1]) i++; return some(cam, i, cam.segs[i].L * curva(alcas[i], (t - T[i]) / .4, 1, 0, 1)); };
  global.ev = async s => s.startsWith('SINUOSA.le') ? JSON.stringify({ inp: '0', k: pts.map((p, i) => [String(Math.round(T[i] * TK)), p]) }) : (([a, b, n]) => JSON.stringify(Array.from({ length: n - 1 }, (_, i) => pos(a + (b - a) * (i + 1) / n).map(v => +v.toFixed(12)))))(s.match(/\((.*)\)/)[1].split(',').map(Number));
  const L = await leCurva({ nome: 'Position', ponto: true, m: 'x', i: 0 }); if (L.erro) return L.erro; let w = 0;
  L.ks.slice(1).forEach((b, i) => { const a = L.ks[i], h = b.v - a.v, p = [a.out.x, a.out.d / a.out.x, b.in.x, -b.in.d / b.in.x]; for (let x = .02; x < 1; x += .02) w = Math.max(w, 100 * Math.abs((curva(p, x, 1, a.v, b.v) - a.v) / h - curva(alcas[i], x, 1, 0, 1))); });
  return w;
}
(async () => {
  let n = 0, ruins = [], pior = 0, z = 7; const R = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const formas = [[[.5, .2111], [.5, .5], [.5, .4704], [.5, .5361]], [[.5, .5], [.5, .8], [.5, .5]], [[.2, .5], [.6, .5], [.55, .5], [.58, .5]], [[.2, .2], [.6, .6], [.5, .5]], [[.2, .5], [.6, .5], [.3, .7], [.55, .3]], [[.1, .1], [.9, .3]]];
  for (const f of formas) for (let k = 0; k < 12; k++) { const al = f.slice(1).map(() => { const a = .1 + .8 * R(), b = .1 + .8 * R(); return [a, k % 3 ? 0 : R() / a, b, k % 2 ? 0 : R() / b]; }), w = await prova(f, al); n++; if (typeof w === 'string' || w > .5) ruins.push([JSON.stringify(f), al.map(q => q.map(v => +v.toFixed(2)).join('/')).join(' '), w]); else pior = Math.max(pior, w); }
  // Amostras lidas no Premiere 27, no clipe em que a leitura falhou (trecho do meio, 16 partes).
  const y = [.50152018935987, .50441153549314, .50787817029513, .51166428414133, .51036389546567, .50625358008317, .50207153882113, .4978551908635, .49363624987281, .48945450418149, .48534580396626, .48136143033677, .4775761570602, .474109766806, .47121817663159], cam = caminho([[.5, .21111111342907], [.5, .5], [.5, .47037038207054], [.5, .5361111164093]]), c = noCaminho(cam, 1, y.map(v => [.5, v])), d = [100 * cam.segs[1].de / cam.tot, ...c.ys, 100 * cam.segs[2].de / cam.tot], pas = d.slice(1).map((v, i) => v - d[i]);
  console.log('Premiere: passos', pas.map(v => v.toFixed(2)).join(' ')); assert(pas.every(v => v > 0) && c.fora < 1e-3);
  if (ruins.length) { ruins.slice(0, 8).forEach(r => console.log('RUIM', ...r)); console.log(ruins.length + ' de ' + n); process.exitCode = 1; } else console.log('caminho ok, ' + n + ' curvas, pior ' + pior.toFixed(3) + '%');
})();
