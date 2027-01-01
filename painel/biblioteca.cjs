'use strict';
// Grava um .prproj com um keyframe por linha [velEntrada, inflEntrada, velSaida, inflSaida]. O motor importa esse projeto,
// le os keyframes prontos (que carregam as alcas) e a importacao e desfeita em seguida.
const X = require('./prproj.cjs'), fs = require('fs'), path = require('path'), P = 8475667200n, NOME = 'Sinuosa biblioteca', WAV = 'silencio-estereo.wav';
// O Premiere le errado numero redondo no .prproj ("400." vira 40): um quase-inteiro resolve.
const n = x => X.num(x && Number.isInteger(x) ? x + 1e-8 * Math.sign(x) : x);
// O modelo tem um clipe de audio mudo: 20 min em 8 kHz, 8 bits, estereo. Gerado na primeira vez.
function silencio(file) {
  const N = 19200000; try { if (fs.statSync(file).size === N + 44) return; } catch (e) {}
  const b = Buffer.alloc(N + 44, 0x80); b.write('RIFF', 0); b.writeUInt32LE(N + 36, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(16000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(N, 40);
  fs.writeFileSync(file, b);
}
// premiere: a versao do Premiere aberto, como "25.6.0".
module.exports = (pasta, premiere) => {
  // O motor importa o projeto inteiro (Project.importFiles) e quem le o arquivo e o proprio Premiere. Com importSequences quem le e um
  // ajudante da Adobe (PProHeadless) que mantem o arquivo aberto: regravar por baixo dele fazia a importacao voltar vazia e, em
  // 28/12/2026, travou o Premiere de vez. Cada gravacao leva um nome de sequencia proprio, para o motor so aceitar a que acabou de ser
  // gravada. Tudo que ela cita existe na mesma pasta: o audio e o Color Matte.
  const DIR = path.join(pasta, 'biblioteca'), FILE = path.join(DIR, 'biblioteca.prproj'), MATTE = path.join(DIR, '1129270354'); let base, info, vez = 0; fs.mkdirSync(DIR, { recursive: true });
  // ponto = false: as mesmas linhas em Scale (numero duplo) e Anti-flicker (simples). ponto = true: em Position (velocidade no caminho, normalizada).
  // rowsP: linhas de Position gravadas junto com as de numero, para editar propriedades dos dois tipos com uma importacao so.
  function grava(rows, ponto, rowsP = null) {
    if (!base) { const w = path.join(DIR, WAV); silencio(w); if (!fs.existsSync(MATTE)) fs.writeFileSync(MATTE, 'Sinuosa\n'); base = X.relinkMedia(X.relinkMedia(X.load(path.join(__dirname, 'modelo.prproj')), WAV, w), 'Color Matte', MATTE);
      // O esquema de metadados e quase todo o arquivo e nao serve para nada aqui: sem ele a importacao cai de ~0,36 s para ~0,11 s (no 27).
      base = base.replace(/\r?\n\t*<Project\.Metadata\.Schema>[\s\S]*?<\/Project\.Metadata\.Schema>/, ''); if (/^25\./.test(premiere || '')) base = X.paraO25(base); info = X.inspect(base); }
    const t0 = BigInt(info.inTicks), nome = NOME + ' ' + Date.now().toString(36) + '-' + ++vez; let xml = base;
    const NUM = [[1, () => '100.', '', rows], [6, () => '0.5', '', rows]], PT = r => [0, i => i % 2 ? '0.7:0.6' : '0.3:0.3', ',5,4,0,0,0,0', r];
    const partes = (ponto ? [PT(rows)] : rowsP ? [...NUM, PT(rowsP)] : NUM).map(([i, v, fim, rows]) => ({ o: info.map.get(info.motion[i]), v, fim, rows })).sort((a, b) => b.o.start - a.o.start);
    for (const { o, v, fim, rows } of partes) {
      const ind = /\n(\t+)<StartKeyframe>/.exec(o.text)[1], kf = rows.map((r, i) => `${t0 + BigInt(i) * P},${v(i)},5,0,${r.map(n).join(',')}${fim}`).join(';') + ';';
      const tx = o.text.replace(/\n\t*<IsTimeVarying>\w+<\/IsTimeVarying>/, '').replace(/\n\t*<Keyframes>[\s\S]*?<\/Keyframes>/, '').replace(/(\n\t*)(<StartKeyframe>[^<]*<\/StartKeyframe>)/, `\n${ind}<IsTimeVarying>true</IsTimeVarying>$1$2\n${ind}<Keyframes>${kf}</Keyframes>`);
      xml = xml.slice(0, o.start) + tx + xml.slice(o.end);
    }
    xml = xml.split(`<Name>${X.MODELO}</Name>`).join(`<Name>${nome}</Name>`);
    for (let i = 0; ; i++) try { X.save(FILE, xml); break; } catch (e) { if (i > 20) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10); }
    return { file: FILE.replace(/\\/g, '/'), nome };
  }
  return { grava };
};
