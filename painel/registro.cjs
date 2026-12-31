// Registro de erros da Sinuosa, para o relatorio que a pessoa pode mandar pelo Frey Hub (Erros, Enviar relatorio).
// Uma linha JSON por erro em %APPDATA%\Sinuosa\erros.jsonl. Nada sai do computador sozinho. Ficam as 300 ultimas linhas,
// sem caminhos de pasta (eles levam o nome do usuario do Windows) e sem nome de projeto ou de clipe.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const MAX = 300, REPETE = 60000;

// Codigo de cada falha: o mesmo problema tem sempre o mesmo codigo. A primeira regra que serve vale.
const CODIGOS = [
  [/motor sem resposta/, 'SINUOSA_ENGINE_SILENT', 'O motor da Sinuosa não respondeu'],
  [/projeto bloqueado/, 'SINUOSA_PROJECT_LOCKED', 'A Sinuosa não está liberada neste projeto'],
  [/^biblioteca|falta curva|^sem alvo/, 'SINUOSA_CURVE_LIBRARY', 'O Premiere não entregou as curvas prontas'],
  [/^curva diferente/, 'SINUOSA_CURVE_MISMATCH', 'O Premiere ficou com uma curva diferente da desenhada'],
  [/outros keyframes|^propriedade$|^sequencia$|o projeto mudou|os vínculos mudaram|sequência mudou/, 'SINUOSA_PROJECT_CHANGED', 'O projeto mudou no meio da gravação'],
  [/histórico/, 'SINUOSA_UNDO', 'O histórico do Premiere não voltou ao ponto certo'],
  [/^tipo$/, 'SINUOSA_PROPERTY_REFUSED', 'A propriedade não aceita curvas'],
  [/recusou a troca|não gravou|não guardou/, 'SINUOSA_WRITE_REFUSED', 'O Premiere recusou a gravação'],
  [/pixel quadrado|velocidade alterada|Uniform Scale|não tem Motion|longo demais|Muitos vínculos|tamanho deste clipe/, 'SINUOSA_PARENT_UNSUPPORTED', 'O clipe tem algo que o Parent ainda não acompanha'],
  [/dados do vínculo/, 'SINUOSA_PARENT_DATA', 'Não consegui ler o vínculo guardado na sequência'],
  [/não li /, 'SINUOSA_READ', 'O Premiere não devolveu os valores'],
];
// Avisos de uso, sem defeito nenhum por tras. A curva diferente e regravada na hora: quem chama anota so se ela ficou.
const AVISOS = /já acompanha o que você quer|fecham um círculo|escala 0 neste quadro|Escolha Nenhum antes/;
// A previa e o preparo antecipado podem falhar sem perder nada: a gravacao final tenta de novo e, se falhar, anota.
const PASSA = /^(?:previa|adianta): /;
const ETAPAS = [['preparo: ', 'preparo'], ['segue: ', 'seguir a seleção'], ['linha: ', 'linha do parent']];

function limpa(t) {
  let s = String(t == null ? '' : t);
  for (const d of [process.env.APPDATA, process.env.LOCALAPPDATA, process.env.USERPROFILE, os.homedir()]) if (d && d.length > 3)
    for (const v of [d, d.replace(/\\/g, '/')]) s = s.split(v).join('%PASTA%');
  s = s.replace(/(['"])((?:[A-Za-z]:[\\/]|%PASTA%|file:)[^'"]*)\1/g, (m, q, p) => q + path.win32.basename(p) + q);
  return s.replace(/(?:[A-Za-z]:[\\/]|%PASTA%|file:\/)[^\s'"()<>|]*/g, p => path.win32.basename(p)).replace(/[^\\/'"<>|:\n]*\.prproj/gi, 'projeto.prproj').replace(/\s*\n\s*/g, ' | ');
}

module.exports = (pasta, painel, premiere = '') => {
  const arquivo = path.join(pasta, 'erros.jsonl'), visto = new Map(); let versao = '';
  try { versao = /ExtensionBundleVersion="([\d.]+)"/.exec(fs.readFileSync(path.join(painel, 'CSXS', 'manifest.xml'), 'utf8'))[1]; } catch (e) {}
  // Uma falha ao anotar nunca atrapalha a edicao.
  function anota(texto, onde = 'curvas', geral = 'SINUOSA_WRITE_FAILED') {
    try {
      let t = String(texto || ''); if (AVISOS.test(t) || PASSA.test(t)) return null;
      const et = ETAPAS.find(e => t.startsWith(e[0])); if (et) { t = t.slice(et[0].length); onde = et[1]; }
      const r = CODIGOS.find(c => c[0].test(t)), code = r ? r[1] : geral, agora = Date.now(), chave = code + onde + t.replace(/\d+/g, '#');
      if (agora - (visto.get(chave) || -REPETE) < REPETE) return null; visto.set(chave, agora);
      const linha = { id: 'S-' + crypto.randomBytes(4).toString('hex').toUpperCase(), at: new Date(agora).toISOString(), tool: 'Sinuosa', code,
        message: limpa(r ? r[2] : 'Falha na Sinuosa: ' + t).slice(0, 300), where: onde,
        detail: ['causa: ' + limpa(t).slice(0, 450), versao && 'Sinuosa ' + versao, premiere && 'Premiere ' + premiere].filter(Boolean).join(' · ').slice(0, 1000), related: '' };
      let l = []; try { if (fs.statSync(arquivo).size < 1048576) l = fs.readFileSync(arquivo, 'utf8').split('\n').filter(Boolean); } catch (e) {}
      const tudo = [...l.slice(1 - MAX), JSON.stringify(linha)].join('\n') + '\n';
      // O Hub pode estar lendo: troca o arquivo de uma vez e, se o Windows nao deixar, grava direto.
      try { fs.writeFileSync(arquivo + '.tmp', tudo); fs.renameSync(arquivo + '.tmp', arquivo); } catch (e) { fs.writeFileSync(arquivo, tudo); }
      return linha;
    } catch (e) { return null; }
  }
  // Lista de erros da tela que tambem anota o que recebe.
  const lista = (onde, geral) => { const a = []; Object.defineProperty(a, 'push', { value: (...t) => { t.forEach(x => /^curva diferente/.test(x) || anota(x, onde, geral)); return Array.prototype.push.apply(a, t); } }); return a; };
  return { anota, lista };
};
