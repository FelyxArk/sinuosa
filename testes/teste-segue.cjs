// node testes/teste-segue.cjs : o que o leitor viu no Effect Controls vira a propriedade certa, ou nenhuma.
require('../painel/segue.js'); const { casa } = globalThis.SinuosaSegue, assert = require('assert'), id = p => p.c + ':' + p.m + ':' + p.i;
const M = 'AE.ADBE Motion', G = 'AE.ADBE Geometry2', P = [{ c: 0, m: 'O', i: 0, k: 2, nome: 'Opacity', grupo: 'Opacity' }, { c: 1, m: M, i: 0, k: 2, nome: 'Position', grupo: 'Motion' }, { c: 1, m: M, i: 1, k: 2, nome: 'Scale', grupo: 'Motion' }, { c: 3, m: G, i: 3, k: 2, nome: 'Scale', grupo: 'Transform' }, { c: 4, m: G, i: 3, k: 3, nome: 'Scale', grupo: 'Transform' }];
const cab = (t, y, m = 0) => ({ t, x: 37, y, m, a: 0, ch: [] }), lin = (t, y, m, ...az) => ({ t, x: 69, y, m, a: 50, ch: az.map((z, i) => [500 + i * 50, z]) }), r = (...l) => { const o = casa(l, P, id); return o.map(q => q.id + '=' + JSON.stringify(q.sel)).join(' ') + (o.duvida ? ' ?' : ''); };
const m1 = cab('fx Motion', 92, 1), t1 = cab('fx Transform', 200), t2 = cab('fx Transform', 300);
assert.equal(r(m1, lin('Positon', 113, 1, 1, 1), lin('Scale', 134, 0, 0, 0)), '1:' + M + ':0=[0,1]');
assert.equal(r(m1, lin('Positon', 113, 1, 1, 1), lin('Scale', 134, 1, 1, 1)), `1:${M}:0=[0,1] 1:${M}:1=[0,1]`);
assert.equal(r(m1, lin('Scale', 134, 0, 1, 0)), `1:${M}:1=[0]`); // so um keyframe marcado
assert.equal(r(m1, lin('Scale', 134, 1, 1)), `1:${M}:1=true`); // o outro keyframe esta fora da tela
assert.equal(r(m1, lin('Scale', 134, 0, 0, 0)), ''); // nada marcado
assert.equal(r(m1, t1, lin('Scale', 220, 1, 1, 1), t2, lin('Scale', 320, 0, 0, 0, 0)), `3:${G}:3=[0,1]`); // dois Transform a vista
assert.equal(r(m1, t1, lin('Scale', 220, 0, 0, 0), t2, lin('Scale', 320, 1, 1, 1, 1)), `4:${G}:3=[0,1,2]`);
assert.equal(r(t1, lin('Scale', 220, 1, 1, 1)), ' ?'); // so um deles na tela: nao da para saber qual
assert.equal(r(lin('Scale', 220, 1, 1, 1)), ' ?'); // sem titulo a vista
assert.equal(r(cab('fx Opacity', 200, 1), lin('Opacity', 221, 1, 1, 1)), '0:O:0=[0,1]'); // titulo e propriedade com o mesmo nome
assert.equal(r(m1, lin('Rotation', 300, 1, 1, 1)), ' ?'); // nao esta na lista
assert.equal(r(m1, lin('Scale', 134, 0, 1, 0, 1)), `1:${M}:1=[]`); // um cinza a vista e a contagem nao bate: abre sem selecionar
const Q = [{ c: 2, m: 'X', i: 1, k: 2, nome: 'Point 1', grupo: 'Bend' }, { c: 2, m: 'X', i: 5, k: 2, nome: 'Blur X', grupo: 'Bend' }], rq = l => casa([l], Q, id).map(q => q.id).join(); // Point 2 e Blur Y tem um keyframe so: nao estao na lista
assert.equal(rq(lin('Point 1', 100, 1, 1, 1)), '2:X:1'); assert.equal(rq(lin('Point 2', 100, 1, 1)), ''); assert.equal(rq(lin('Blur Y', 100, 1, 1)), ''); assert.equal(rq(lin('Blur X', 100, 1, 1, 1)), '2:X:5');
console.log('segue ok');
