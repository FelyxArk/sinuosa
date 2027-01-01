// node testes/teste-textos.cjs : todo texto da janela existe nos 10 idiomas, e nenhum aviso ficou sem traducao.
require('../painel/textos.js'); const { L, T, R, acha, faz } = globalThis.SinuosaTextos, assert = require('assert'), fs = require('fs'), le = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
for (const [k, v] of Object.entries(T)) { assert.equal(v.length, L.length, k); v.forEach((t, i) => { assert(t && typeof t === 'string', k + ' ' + L[i]); assert.equal(/\s$/.test(t), /\s$/.test(k), 'espaco: ' + k + ' ' + L[i]); assert(!/\((F|V|Ctrl\+Z)\)/.test(k) || /\((F|V|(Ctrl|Strg)\+Z)\)/.test(t), 'tecla: ' + k + ' ' + L[i]); }); }
for (const [re, v] of R) { assert.equal(v.length, L.length, String(re)); const n = (re.source.match(/\((?!\?)/g) || []).length; v.forEach((t, i) => { for (let g = 1; g <= n; g++) assert(t.includes('$' + g), re + ' ' + L[i]); assert(!t.includes('$' + (n + 1))); }); }
// Cada letra no alfabeto do idioma: pega uma coluna trocada.
const letras = { ja: /[\u3040-\u30ff\u4e00-\u9fff]/, ko: /[\uac00-\ud7af]/, zh: /[\u4e00-\u9fff]/, ru: /[а-я]/i };
for (const [l, re] of Object.entries(letras)) for (const v of [...Object.values(T), ...R.map(r => r[1])]) assert(re.test(v[L.indexOf(l)]), l + ': ' + v[0]);
for (const l of ['en', 'es', 'fr', 'de', 'it']) for (const v of Object.values(T)) assert(!/[\u0400-\u04ff\u3040-\u9fff\uac00-\ud7af]/.test(v[L.indexOf(l)]), l + ': ' + v[0]);
// O idioma do Premiere.
for (const [a, b] of [['pt_BR', 'pt'], ['de_DE', 'de'], ['zh_CN', 'zh'], ['ko-KR', 'ko'], ['en_US', 'en'], ['sv_SE', 'en'], ['', 'en'], [undefined, 'en']]) assert.equal(acha(a), b);
assert.equal(faz('pt')('Valor'), 'Valor'); assert.equal(faz('de')('Valor'), 'Wert'); assert.equal(faz('it')('Position tem 52 keyframes; o limite é 40'), 'Position ha 52 fotogrammi chiave; il limite è 40'); assert.equal(faz('fr')('constructor'), 'constructor'); assert.equal(faz('ja')(''), '');
assert.equal(faz('es')('Não consegui gravar: o Premiere recusou a troca'), 'No se pudo aplicar: Premiere rechazó el cambio');
// Avisos escritos no codigo.
const internos = ['O caminho de ', 'Não consegui ler a curva de ', 'Gráfico de ']; // comeco de frase montada, coberta pelas regras
let n = 0; for (const f of ['painel/ligada.js', 'painel/pai.js', 'painel/minhas.js', 'painel/vinculo.js', 'painel/graph.js']) for (const m of le(f).matchAll(/(?:diz|avisa|traduz|tr|new Error|erro:|nao:|recado =|mostra)\s*\(?\s*'([^']{4,})'/g)) { n++; if (!internos.includes(m[1])) assert.notEqual(faz('en')(m[1]), m[1], f + ': ' + m[1]); }
assert(n > 40, 'poucos avisos achados: ' + n); console.log('textos ok:', Object.keys(T).length + R.length, 'em', L.length + 1, 'idiomas,', n, 'avisos do codigo');
