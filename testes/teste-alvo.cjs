// node testes/teste-alvo.cjs : a propriedade aberta na janela, com efeitos entrando no clipe. Roda o ExtendScript de verdade de ligada.js.
const fs = require('fs'), path = require('path'), assert = require('assert'), t = fs.readFileSync(path.join(__dirname, '..', 'painel/ligada.js'), 'utf8');
const ini = t.indexOf('$.global.SINUOSA=(function(){'), fim = t.indexOf('`', ini), fonte = new Function('trava', 'TK', 'return `' + t.slice(ini, fim) + '`')('*', 254016000000);
const G = 'AE.ADBE Geometry2', prop = (v, n = 0) => ({ displayName: 'Position', isTimeVarying: () => n > 0, getKeys: () => Array.from({ length: n }, (_, i) => ({ ticks: String(i) })), getValue: () => v, getValueAtKey: () => v });
const geo = (n, marca) => { const p = [[.5, .5], [.5, .5], true, 100, 100, 0, marca, 0].map(v => prop(v)); p[1] = prop([.5, .5], n); return { matchName: G, displayName: marca ? 'vinculo' : 'da pessoa', properties: Object.assign(p, { numItems: 8 }) }; };
const fixo = m => ({ matchName: m, displayName: m, properties: { numItems: 0 } }), co = [fixo('AE.ADBE Opacity'), fixo('AE.ADBE Motion'), geo(3, 0)];
const clip = { mediaType: 'Video', parentTrackIndex: 0, start: { ticks: '0' }, end: { ticks: '9' }, get components() { return Object.assign(co.slice(), { numItems: co.length }); } };
const $ = { global: {} }, seq = { sequenceID: 's', getSelection: () => [clip], getPlayerPosition: () => ({ ticks: '5' }) };
new Function('$', 'app', 'qe', fonte)($, { enableQE() {}, project: { name: 'p', activeSequence: seq }, projects: { numProjects: 1 } }, { project: { undoStackIndex: () => 1 } });
const S = $.global.SINUOSA, parte = () => S.sinal().split('#')[0].split('|'); S.usa(2, G, 1); const antes = parte(); assert.equal(antes[5], '3');
co.splice(2, 0, geo(30, 24680)); // entra o efeito do vinculo no lugar onde estava o da pessoa
const depois = parte(); assert.notEqual(depois[3], antes[3]); assert.equal(depois[5], '0'); assert(JSON.parse(S.le()).e, 'nunca le o efeito do vinculo'); assert.deepEqual(JSON.parse(S.lista()).p.map(p => [p.c, p.k, p.grupo]), [[3, 3, 'da pessoa']]);
S.usa(3, G, 1); assert.equal(parte()[5], '3'); co.splice(2, 0, geo(7, 0)); assert.notEqual(parte()[3], depois[3]); console.log('alvo ok');
