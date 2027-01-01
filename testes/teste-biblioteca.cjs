// node testes/teste-biblioteca.cjs : a biblioteca gravada aponta para um audio que existe e guarda as curvas pedidas.
const fs = require('fs'), os = require('os'), path = require('path'), z = require('zlib'), assert = require('assert'), D = fs.mkdtempSync(path.join(os.tmpdir(), 'sinuosa e ç & ')), B = require('../painel/biblioteca.cjs')(D);
try {
  const le = f => z.gunzipSync(fs.readFileSync(f)).toString(), r = B.grava([[0, .5, 400, .5], [1, .3, 0, .9]], false), x = le(r.file), wav = /<FilePath>([^<]*silencio[^<]*)</.exec(x)[1].replace(/&amp;/g, '&');
  assert(fs.statSync(wav).size === 19200044 && path.dirname(wav) === path.dirname(path.normalize(r.file))); assert(x.includes('<AudioClipTrackItem ') && !/fluss/i.test(x));
  for (const m of x.matchAll(/<(?:FilePath|ActualMediaFilePath)>([^<]*)</g)) assert(fs.existsSync(m[1].replace(/&amp;/g, '&')), 'midia que nao existe: ' + m[1]);
  const kf = [...x.matchAll(/<Keyframes>914456685542400,([^<]*)</g)].map(m => m[1]); assert(kf.filter(k => k.includes('0.5,400.00000001,0.5')).length === 2, 'Scale e Anti-flicker');
  assert(x.includes(`<Name>${r.nome}</Name>`)); const r2 = B.grava([[0, .5, 1, .5]], false); assert(r2.nome !== r.nome && r2.file === r.file && !le(r2.file).includes(`<Name>${r.nome}</Name>`), 'nome repetido');
  assert(x.length < 200000 && x.trimEnd().endsWith('</PremiereData>'), 'sem o esquema de metadados');
  assert(le(B.grava([[0, .5, .2, .5]], true).file).includes('0.3:0.3,5,0,')); // Os dois tipos juntos, com quantidades diferentes: Scale e Anti-flicker levam as de numero, Position leva as dela.
  const y = le(B.grava([[0, .5, 11, .5], [12, .3, 13, .9], [14, .5, 0, .5]], false, [[0, .5, 21, .5], [22, .4, 0, .6]]).file), ks = [...y.matchAll(/<Keyframes>914456685542400,([^<]*)<\/Keyframes>/g)].map(m => m[1].split(';').filter(Boolean));
  const num = ks.filter(k => k.length === 3 && k[1].includes('12.')), pos = ks.filter(k => k.length === 2 && k[0].startsWith('0.3:0.3') && k[1].includes('22.')); assert(num.length === 2 && pos.length === 1, 'tipos juntos ' + ks.map(k => k.length)); assert(!num.flat().some(k => /2[12]\.0/.test(k)) && !pos.flat().some(k => /1[1-4]\.0/.test(k)), 'linhas trocadas');
  assert(num.some(k => k[0].startsWith('100.')) || num.flat().some(k => k.includes('100.')), 'Scale'); const V = x => /<Project ObjectID="1" ClassID="[^"]+" Version="(\d+)"/.exec(x)[1], parado = x => x.match(/<(VideoComponentParam|PointComponentParam)\b[^>]*[^/]>[\s\S]*?<\/\1>/g).filter(p => !/<IsTimeVarying>/.test(p)).length;
  // Premiere 25: projeto na versao 43, com toda propriedade parada marcada. No 26 e no 27, o modelo como ele e.
  const abre = v => { const b = require('../painel/biblioteca.cjs')(D, v); return le(b.grava([[0, .5, 400, .5]], false).file); }, a25 = abre('25.6.0'); assert(V(a25) === '43' && parado(a25) === 0 && a25.includes('400.00000001'), '25'); for (const v of ['26.5.3', '27.0.0', '', undefined]) assert(V(abre(v)) === '45', String(v));
  console.log('biblioteca ok');
} finally { fs.rmSync(D, { recursive: true, force: true }); }
