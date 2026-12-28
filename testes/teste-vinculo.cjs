// node testes/teste-vinculo.cjs : confere a conta do vinculo contra matrizes completas, em poses sorteadas.
const V = require('../painel/vinculo.js'), assert = require('assert');
const mul = (a, b) => [a[0] * b[0] + a[1] * b[3], a[0] * b[1] + a[1] * b[4], a[0] * b[2] + a[1] * b[5] + a[2], a[3] * b[0] + a[4] * b[3], a[3] * b[1] + a[4] * b[4], a[3] * b[2] + a[4] * b[5] + a[5]];
const T = (x, y) => [1, 0, x, 0, 1, y], S = s => [s, 0, 0, 0, s, 0], R = g => { const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180); return [c, -s, 0, s, c, 0]; };
const inv = m => { const d = m[0] * m[4] - m[1] * m[3]; return [m[4] / d, -m[1] / d, (m[1] * m[5] - m[2] * m[4]) / d, -m[3] / d, m[0] / d, (m[2] * m[3] - m[0] * m[5]) / d]; };
const M = p => mul(mul(mul(T(p.x, p.y), R(p.r)), S(p.e)), T(-(p.ax || 0), -(p.ay || 0))), pt = (m, x, y) => [m[0] * x + m[1] * y + m[2], m[3] * x + m[4] * y + m[5]];
let sem = 7; const al = (a, b) => { sem = (sem * 16807) % 2147483647; return a + (b - a) * sem / 2147483647; }, pose = () => ({ x: al(-500, 2400), y: al(-300, 1400), e: al(.1, 3), r: al(-900, 900), ax: al(0, 600), ay: al(0, 600) });
let pior = 0;
for (let n = 0; n < 3000; n++) {
  const w = 554, h = 553, avo0 = pose(), avo = pose(), pai0 = pose(), pai = pose(), f = pose(), semA = p => ({ ...p, ax: 0, ay: 0 });
  // Com avo: o pai do filho e o pai "no mundo", nos dois instantes. O quadro do vinculo do pai com o avo e avo0.
  const usaAvo = n % 2, dA = usaAvo ? V.delta(avo, avo0) : null, P0 = pai0, P = V.mundo(pai, dA);
  const E = V.assa([P], P0, [f], w, h), ef = mul(mul(mul(T(E.pos[0][0] * w, E.pos[0][1] * h), R(E.rot[0])), S(E.esc[0] / 100)), T(-w / 2, -h / 2));
  const mundoPai = usaAvo ? mul(mul(M(semA(avo)), inv(M(semA(avo0)))), M(semA(pai))) : M(semA(pai)), certo = mul(mul(mundoPai, inv(M(semA(pai0)))), M(f)), nosso = mul(M(f), ef);
  for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) { const a = pt(certo, x, y), b = pt(nosso, x, y); pior = Math.max(pior, Math.hypot(a[0] - b[0], a[1] - b[1]) / (1 + Math.hypot(...a))); }
}
assert(pior < 1e-9, 'erro ' + pior);
{ // No quadro do vinculo o filho nao sai do lugar; pai parado nao gera keyframes.
  const p = pose(), f = pose(), r = V.assa([p, p, p], p, [f, pose(), pose()], 100, 80); assert.deepStrictEqual([r.pos.length, r.esc, r.rot], [1, [100], [0]]); assert(Math.hypot(r.pos[0][0] - .5, r.pos[0][1] - .5) < 1e-9); }
{ // Varias voltas: a rotacao nao pode pular em 180 ou 360.
  const p0 = { x: 0, y: 0, e: 1, r: 0 }, f = { x: 100, y: 0, e: 1, r: 0, ax: 50, ay: 50 }, r = V.assa([0, 200, 400, 800].map(r => ({ ...p0, r })), p0, [f, f, f, f], 100, 100); assert.deepStrictEqual(r.rot, [0, 200, 400, 800]); }
{ const f = pose(), z = { ...f, e: 0 }, p = pose(), q = pose(), r = V.assa([p, q, p], p, [f, z, f], 100, 100); assert(r.pos.flat().every(Number.isFinite)); assert.throws(() => V.assa([p], { ...p, e: 0 }, [f], 100, 100), /escala 0/); }
{ const m = new Map([['b', 'a'], ['c', 'b'], ['d', 'b']]); assert(V.circulo(m, 'a', 'c') && V.circulo(m, 'a', 'a') && !V.circulo(m, 'd', 'c')); const o = V.ordem(new Map([['c', 'b'], ['d', 'b'], ['b', 'a']])); assert(o.indexOf('b') < o.indexOf('c') && o.indexOf('b') < o.indexOf('d') && o.length === 3); }
console.log('vinculo ok, pior erro relativo ' + pior.toExponential(1));
