'use strict';
// Leitura e gravacao do projeto-modelo (.prproj). Extraido do Fluss (src/helper-project.cjs e src/preset-builder.cjs),
// https://github.com/FelyxArk/fluss, Copyright 2026 Felix (FelyxArk), Apache License 2.0.
// Modificado para a Sinuosa: ficaram so as partes de video usadas aqui; audio e planos sairam.
const fs = require('fs'), zlib = require('zlib');
const MODELO = 'Sinuosa modelo';

function load(file) {
  const b = fs.readFileSync(file);
  return (b[0] === 0x1f && b[1] === 0x8b ? zlib.gunzipSync(b) : b).toString('utf8');
}
// Troca atomica, sempre no mesmo caminho: o Premiere reimporta um caminho conhecido em dezenas de ms; um novo custa segundos.
function save(file, xml) {
  const temp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(temp, zlib.gzipSync(Buffer.from(xml, 'utf8')));
  try { fs.renameSync(temp, file); } catch (e) { try { fs.unlinkSync(temp); } catch (_) {} throw e; }
}
// Objetos de primeiro nivel do .prproj, por ObjectID ou ObjectUID.
function objects(xml) {
  const map = new Map(), re = /\n\t<(\w+) (Object(?:ID|UID))="([^"]+)"[^>]*>[\s\S]*?\n\t<\/\1>/g; let m;
  while ((m = re.exec(xml))) map.set(m[3], { tag: m[1], text: m[0], start: m.index, end: m.index + m[0].length });
  return map;
}
const refs = text => [...text.matchAll(/<[^<>&]*?\bObject(?:Ref|URef)="([^"]+)"/g)].map(m => m[1]);
const field = (text, tag) => { const m = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(text); return m ? m[1] : null; };
function reachable(map, from, stop) {
  const seen = new Set(), out = [], walk = id => { if (seen.has(id) || !map.has(id)) return; seen.add(id); out.push(id); if (stop === map.get(id).tag && id !== from) return; refs(map.get(id).text).forEach(walk); };
  walk(from); return out;
}
// Acha a sequencia-modelo, o unico clipe de video dela e as propriedades do Motion.
function inspect(xml) {
  const map = objects(xml), seqs = [...map].filter(([, o]) => o.tag === 'Sequence' && field(o.text, 'Name') === MODELO);
  if (seqs.length !== 1) throw new Error('modelo sem a sequência "' + MODELO + '"');
  const items = reachable(map, seqs[0][0], 'SubClip').filter(id => map.get(id).tag === 'VideoClipTrackItem');
  if (items.length !== 1) throw new Error('modelo com ' + items.length + ' clipes de vídeo');
  const item = map.get(items[0]), chain = /<Components ObjectRef="([^"]+)"\/>/.exec(item.text);
  const mo = chain && reachable(map, chain[1], 'VideoFilterComponent').map(id => map.get(id)).find(o => o.tag === 'VideoFilterComponent' && field(o.text, 'MatchName') === 'AE.ADBE Motion');
  if (!mo) throw new Error('modelo sem Motion');
  const sub = /<SubClip ObjectRef="([^"]+)"\/>/.exec(item.text), clip = sub && map.has(sub[1]) && /<Clip ObjectRef="([^"]+)"\/>/.exec(map.get(sub[1]).text), ini = clip && map.has(clip[1]) && field(map.get(clip[1]).text, 'InPoint');
  return { map, sequenceId: seqs[0][0], motion: [...mo.text.matchAll(/<Param Index="\d+" ObjectRef="([^"]+)"\/>/g)].map(m => m[1]), inTicks: /^-?\d+$/.test(ini || '') ? ini : '0' };
}
// Aponta a midia de titulo `title` (o silencio do modelo) para `file`, neste PC.
function relinkMedia(xml, title, file) {
  const esc = String(file).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); let out = xml, n = 0;
  for (const o of [...objects(xml).values()].filter(o => o.tag === 'Media' && field(o.text, 'Title') === title).sort((a, b) => b.start - a.start)) { n++; out = out.slice(0, o.start) + o.text.replace(/<(FilePath|ActualMediaFilePath)>[^<]*</g, (m, t) => `<${t}>${esc}<`) + out.slice(o.end); }
  if (n !== 1) throw new Error('modelo com ' + n + ' mídias "' + title + '"'); return out;
}
function num(v) {
  if (!Number.isFinite(v)) throw new Error('valor não finito: ' + v);
  if (Object.is(v, -0)) v = 0;
  return Number.isInteger(v) ? v + '.' : String(Number(v.toPrecision(17)));
}
// O Premiere 25 so abre projetos na versao 43, e nela propriedade parada sem IsTimeVarying conta como animada. O modelo e do 26 (45).
function paraO25(xml) {
  const out = xml.replace(/(<Project ObjectID="1" ClassID="[^"]+" Version=")\d+(")/, '$143$2');
  if (out === xml) throw new Error('modelo sem o número de versão');
  return out.replace(/<(VideoComponentParam|PointComponentParam)\b[^>]*[^/]>[\s\S]*?<\/\1>/g, b => /<IsTimeVarying>|<Keyframes>/.test(b) ? b : b.replace(/(\n(\t*))<StartKeyframe>/, '$1<IsTimeVarying>false</IsTimeVarying>$1<StartKeyframe>'));
}
module.exports = { MODELO, paraO25, load, save, inspect, relinkMedia, num };
