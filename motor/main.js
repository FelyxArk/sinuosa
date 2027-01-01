// Motor da Sinuosa: grava keyframes nativos com curva. So aceita os comandos abaixo, por uma pasta do usuario deste PC.
const ppro = require('premierepro'), fs = require('fs'), VERSAO = '0.5.6';
const PASTA = 'file:/' + require('os').homedir().replace(/\\/g, '/').replace(/^\/+/, '').replace(/\/?$/, '/') + 'AppData/Roaming/Sinuosa/'; let D = '', trava = '', travaV = '';
// Sem painel: o manifesto nao declara nenhum e pede para carregar junto com o Premiere (loadEvent startup). Nada de alert aqui.
let alvo = null; const guarda = new Map(); // assinatura das alcas -> { d, f } (numero duplo e simples), { p } (ponto) ou { o } (original)
const malha = new Map(); // curvas de um arrasto em andamento, para as previas nao importarem nada
const tipos = new Map(); // propriedade -> tipo de numero que ela aceita
// Antes da primeira gravacao vale o palpite: ler uma grade nos dois tipos custa 4 vezes mais.
const tipoDe = id => tipos.get(id) || (/^AE\.ADBE (Lumetri:|Motion:6$)/.test(id) ? 'f' : 'd');
// trava.json, escrito pelo painel: so mexe no projeto indicado; "*" libera todos; sem ele, nenhum.
const proj = async () => { const p = await ppro.Project.getActiveProject(); if (!p || !trava || (trava !== '*' && p.name !== trava)) throw new Error('projeto bloqueado'); return p; };
// O Parent link tem a propria trava.
const projV = async () => { const p = await proj(); if (!travaV || (travaV !== '*' && p.name !== travaV)) throw new Error('projeto bloqueado'); return p; };
const CHAVE = 'sinuosa.vinculos', GEO = 'AE.ADBE Geometry2';
const T = t => ppro.TickTime.createWithTicks(String(t));
// Um keyframe para cada assinatura, em cada tipo: Scale (duplo) e Anti-flicker (simples), ou Position (ponto).
// sigsP: assinaturas das linhas de Position gravadas na mesma biblioteca.
async function pega(p, nome, sigs, ponto, grade, sigsP) {
  const s = (await p.getSequences()).filter(x => x.name === nome).pop(); if (!s) return { erro: 'biblioteca' };
  const it = await (await s.getVideoTrack(0)).getTrackItems(ppro.Constants.TrackItemType.CLIP, false), ch = await it[0].getComponentChain(); let mo = null;
  for (let n = 0; n < ch.getComponentCount(); n++) { const c = ch.getComponentAtIndex(n); if (await c.getMatchName() === 'AE.ADBE Motion') mo = c; }
  const so = grade && alvo && tipoDe(alvo.lista[0].id), fontes = (ponto ? [['p', 0, sigs]] : [...[['d', 1, sigs], ['f', 6, sigs]].filter(x => !so || x[0] === so), ...(sigsP ? [['p', 0, sigsP]] : [])]).map(([k, i, g]) => { const par = mo.getParam(i); return [k, par, par.getKeyframeListAsTickTimes(), g]; });
  for (const [, , l, g] of fontes) if (l.length !== g.length) return { erro: 'biblioteca com ' + l.length + ' de ' + g.length };
  if (grade) malha.clear();
  for (const gs of new Set(fontes.map(f => f[3]))) gs.forEach((g, n) => { const o = {}; for (const [k, par, l, dela] of fontes) if (dela === gs) o[k] = par.getKeyframePtr(l[n]); (grade ? malha : guarda).set(g, o); });
  if (guarda.size > 4000) for (const k of guarda.keys()) { if (guarda.size <= 3000) break; if (k[0] !== 'o' && !sigs.includes(k) && !(sigsP || []).includes(k)) guarda.delete(k); }
  return { n: sigs.length };
}
const le = async f => JSON.parse(await fs.readFile(D + f, { encoding: 'utf-8' }));
// Dados dos vinculos guardados na sequencia. Sem nenhum ainda, o Premiere responde "Unknown property"; outro erro nao pode virar lista vazia.
const leV = pr => { try { return String(pr.getValue(CHAVE) || ''); } catch (e) { if (/unknown property/i.test(String(e && e.message || e))) return ''; throw e; } };
const seqV = async (p, seq) => { const s = await p.getActiveSequence(); if (!s || s.guid.toString().toLowerCase() !== seq.toLowerCase()) throw new Error('sequencia'); return s; };
// Efeitos do clipe, na ordem do Premiere: Opacity e Motion primeiro, e o resto de baixo para cima do Effect Controls. De um Transform vai
// tambem o conteudo, para nao confundir o nosso com o de outra pessoa.
const retrato = async ch => {
  const r = []; for (let n = 0; n < ch.getComponentCount(); n++) { const c = ch.getComponentAtIndex(n), l = [await c.getMatchName()]; if (l[0] === GEO) for (let i = 0; i < 8; i++) { const q = c.getParam(i); if (q.isTimeVarying()) l.push(q.getKeyframeListAsTickTimes().map(t => t.ticks)); else { const k = await q.getStartValue(), v = k && k.value && k.value.value !== undefined ? k.value.value : k && k.value; l.push(v && v.x !== undefined ? [v.x, v.y] : v); } } r.push(JSON.stringify(l)); }
  return r;
};
const cmd = {
  async vinculos({ seq }) { const p = await projV(); return { d: leV(await ppro.Properties.getProperties(await seqV(p, seq))) }; },
  // itens = [{ v, ini, inp, m (marca), c (posicao do efeito) | novo, pos, esc, rot = [[ticks, valor, curva]] ou [[null, valor]] parado,
  // curva: nada (como sempre foi), 'l' reta, 'h' Hold, ou a assinatura de um keyframe da biblioteca ja importada ('!' no fim: e ele e Hold);
  // anc = ancora do efeito [x, y], so nos vinculos que copiam os keyframes do pai,
  // ob = obturador [Use Composition's Shutter Angle, Shutter Angle], so quando muda, tira, larga }].
  // Efeitos, keyframes e dados numa transacao so. Ligar tem uma antes, que poe o efeito neutro: ele so aceita keyframes depois de entrar.
  async vincula({ seq, itens, antes, dados, nome }) {
    const p = await projV(), s = await seqV(p, seq), pr = await ppro.Properties.getProperties(s), t0 = Date.now(), L = []; if (leV(pr) !== antes) return { erro: 'os vínculos mudaram' };
    for (const i of itens) {
      let clip = null; for (const x of await (await s.getVideoTrack(i.v)).getTrackItems(ppro.Constants.TrackItemType.CLIP, false)) if ((await x.getStartTime()).ticks === i.ini && (await x.getInPoint()).ticks === i.inp) clip = x; if (!clip) return { erro: 'clipe' };
      const ch = await clip.getComponentChain(); let x = null, novo = null; if (i.novo) novo = await ppro.VideoFilterFactory.createComponent(GEO); else { x = i.c < ch.getComponentCount() ? ch.getComponentAtIndex(i.c) : null; if (!x || await x.getMatchName() !== GEO) return { erro: 'efeito' }; } L.push({ i, ch, x, novo });
    }
    const parado = (c, par, v) => c.addAction(par.createSetValueAction(par.createKeyframe(v), true));
    const poe = (c, par, l, f) => {
      const d = par.getKeyframeListAsTickTimes(); if (d.length === 1) c.addAction(par.createRemoveKeyframeAction(d[0], false)); else if (d.length) c.addAction(par.createRemoveKeyframeRangeAction(d[0], d[d.length - 1], false));
      if (l[0][0] === null) { if (par.isTimeVarying()) c.addAction(par.createSetTimeVaryingAction(false)); return parado(c, par, f(l[0][1])); }
      if (!par.isTimeVarying()) c.addAction(par.createSetTimeVaryingAction(true)); for (const k of prontos.get(l) || l.map(([t, v]) => { const k = par.createKeyframe(f(v)); k.position = T(t); return k; })) c.addAction(par.createAddKeyframeAction(k));
    }, prontos = new Map(), IM = ppro.Constants.InterpolationMode,
    // Keyframes com curva: montados antes da transacao, porque o modo (Hold, reta) so da para escolher esperando a resposta do Premiere.
    // Se ele recusar o modo, o painel percebe na conferencia do movimento e grava um keyframe por quadro.
    monta = async (par, l, f, ponto) => {
      if (!l.some(k => k[2])) return; const o = []; for (const [t, v, g] of l) { const fixo = !g || g === 'h' || g === 'l', hold = !fixo && g.endsWith('!'), q = fixo ? null : guarda.get(g), k = fixo ? par.createKeyframe(f(v)) : q && q[ponto ? 'p' : 'd']; if (!k) throw new Error('falta curva'); k.position = T(t); if (!fixo) k.value = f(v); if (g === 'h' || g === 'l' || hold) try { await k.setTemporalInterpolationMode(g === 'l' ? IM.LINEAR : IM.HOLD); } catch (e) {} o.push(k); } prontos.set(l, o);
    }, PT = v => new ppro.PointF(v[0], v[1]), N = v => v, G = [['pos', 1, PT], ['esc', 3, N], ['rot', 7, N]]; let ok = true, mexi = false;
    // gravou: diz ao painel se ha algo nosso no historico para desfazer.
    try {
      // O nosso fica logo depois do Motion na lista, que e o ultimo a agir: antes dos outros, uma borda ou mascara do clipe nao andaria junto.
      const novos = L.filter(q => q.novo); for (const q of novos) { q.antes = await retrato(q.ch); q.em = 1 + Math.max(...q.antes.map((t, n) => /^\["AE\.ADBE (Motion|Opacity)"/.test(t) ? n : -1)); }
      if (novos.length) { mexi = true; p.lockedAccess(() => { ok = p.executeTransaction(c => novos.forEach(q => c.addAction(q.em < q.antes.length ? q.ch.createInsertComponentAction(q.novo, q.em) : q.ch.createAppendComponentAction(q.novo))), nome); }); }
      // So escreve se ele entrou mesmo ali e os outros efeitos estao como antes: um lugar errado gravaria por cima do efeito de outra pessoa.
      if (ok) for (const q of novos) { const d = await retrato(q.ch), [eu] = d.splice(q.em, 1); if (!eu || JSON.parse(eu)[0] !== GEO || d.join() !== q.antes.join()) return { erro: 'o Premiere não guardou o efeito', gravou: true }; q.x = q.ch.getComponentAtIndex(q.em); }
      if (ok) for (const { i, x } of L) if (!i.tira && !i.larga) for (const [k, j, f] of G) await monta(x.getParam(j), i[k], f, j === 1);
      p.lockedAccess(() => {
      if (ok) { mexi = true; ok = p.executeTransaction(c => { for (const { i, ch, x, novo } of L) { if (i.tira) c.addAction(ch.createRemoveComponentAction(x)); else if (i.larga) parado(c, x.getParam(6), 0); else { if (novo) { parado(c, x.getParam(2), true); parado(c, x.getParam(6), i.m); } if (i.anc) { const a = x.getParam(0); if (a.isTimeVarying()) c.addAction(a.createSetTimeVaryingAction(false)); parado(c, a, PT(i.anc)); } for (const [k, j, f] of G) poe(c, x.getParam(j), i[k], f); if (i.ob) { const a = x.getParam(10); parado(c, x.getParam(9), !!i.ob[0]); if (a.isTimeVarying()) c.addAction(a.createSetTimeVaryingAction(false)); parado(c, a, i.ob[1]); } } }
        c.addAction(dados ? pr.createSetValueAction(CHAVE, dados, ppro.Constants.PropertyType.PERSISTENT) : pr.createClearValueAction(CHAVE)); }, nome); }
    }); } catch (e) { return { erro: String(e && e.message || e), gravou: mexi }; }
    if (!ok) return { erro: 'o Premiere recusou a troca', gravou: L.some(q => q.novo) };
    for (const { i, x } of L) if (!i.tira && !i.larga) for (const [k, j] of G) { const par = x.getParam(j), n = par.isTimeVarying() ? par.getKeyframeListAsTickTimes().length : 0; if (n !== (i[k][0][0] === null ? 0 : i[k].length)) return { erro: 'o Premiere não gravou ' + k + ': ' + n + ' de ' + i[k].length, gravou: true }; }
    return { n: L.length, ms: Date.now() - t0 };
  },
  async oi() { const j = await le('trava.json'); trava = String(j.projeto || ''); travaV = String(j.vinculo || ''); return { host: require('uxp').host.version, versao: VERSAO }; },
  // Escolhe a propriedade do clipe (efeito pela posicao + nome interno) e guarda os keyframes originais dela.
  // outros = [{ c, m, i, ks }]: mais propriedades do mesmo clipe, editadas junto. Originais: 'o' + posicao na lista + '.' + ticks.
  async alvo({ seq, trilha, ini, c, m, i, ks, outros }) {
    alvo = null; const p = await proj(), s = await p.getActiveSequence(); if (!s || s.guid.toString().toLowerCase() !== seq.toLowerCase()) return { erro: 'sequencia' };
    const it = await (await s.getVideoTrack(trilha)).getTrackItems(ppro.Constants.TrackItemType.CLIP, false); let clip = null;
    for (const x of it) if ((await x.getStartTime()).ticks === ini) clip = x;
    const ch = clip && await clip.getComponentChain(), lista = []; for (const k of [...guarda.keys()]) if (k[0] === 'o') guarda.delete(k);
    let hold = 0; for (const [j, x] of [{ c, m, i, ks }, ...(outros || [])].entries()) {
      const comp = ch && x.c < ch.getComponentCount() ? ch.getComponentAtIndex(x.c) : null; if (!comp || await comp.getMatchName() !== x.m) return { erro: 'propriedade', j };
      const par = comp.getParam(x.i), l = par.getKeyframeListAsTickTimes(); if (l.map(t => t.ticks).join() !== x.ks.join()) return { erro: 'propriedade com outros keyframes', j };
      for (const t of l) { const k = par.getKeyframePtr(t); guarda.set('o' + j + '.' + t.ticks, { o: k }); if (k.getTemporalInterpolationMode && await k.getTemporalInterpolationMode() === ppro.Constants.InterpolationMode.HOLD) hold++; }
      lista.push({ par, id: x.m + ':' + x.i });
    }
    alvo = { p, lista }; return { n: ks.length, hold };
  },
  // Importa a biblioteca e guarda os keyframes. Quem pediu desfaz a importacao em seguida: ela nao pode ficar no historico,
  // porque com o historico cheio (256) o Premiere trava segundos a cada importacao.
  // O projeto inteiro, e nao importSequences: aquela passa por um ajudante da Adobe que trava quando o arquivo e regravado.
  async importa({ file, nome, sigs, ponto, grade, sigsP }) {
    const p = await proj(), t0 = Date.now(); await p.importFiles([file.replace(/\//g, '\\')], true, await p.getRootItem(), false);
    const r = await pega(p, nome, sigs, ponto, grade, sigsP); r.ms = Date.now() - t0; return r;
  },
  // Troca todos os keyframes da propriedade numa transacao so. ks = [[ticks, valor ou [x, y], assinatura]].
  // O Premiere aceita calado um keyframe do tipo errado e nao grava nada: por isso conta depois e tenta o outro tipo.
  // outros = [{ j, ks, ponto }]: as demais propriedades de alvo, na mesma transacao (um Ctrl+Z desfaz tudo).
  async poe({ ks, ponto, nome, outros }) {
    await proj(); if (!alvo) return { erro: 'sem alvo' }; const acha = g => malha.get(g) || guarda.get(g), { p, lista } = alvo, T0 = [{ j: 0, ks, ponto }, ...(outros || [])].map(t => ({ ...t, ...lista[t.j] }));
    for (const t of T0) { if (!t.par) return { erro: 'sem alvo' }; for (const k of t.ks) if (!acha(k[2])) return { erro: 'falta curva' }; t.tipo = t.ponto ? 'p' : tipoDe(t.id); }
    const conta = t => t.par.getKeyframeListAsTickTimes().length;
    const grava = ts => { let ok = false; p.lockedAccess(() => { const ds = ts.map(t => t.par.getKeyframeListAsTickTimes()); ok = p.executeTransaction(c => ts.forEach((t, n) => { const d = ds[n], par = t.par;
      if (d.length === 1) c.addAction(par.createRemoveKeyframeAction(d[0], false)); else if (d.length) c.addAction(par.createRemoveKeyframeRangeAction(d[0], d[d.length - 1], false));
      for (const [tk, v, g] of t.ks) { const q = acha(g), k = q.o || q[t.tipo]; if (!k) throw new Error('falta curva'); k.position = T(tk); k.value = t.ponto ? new ppro.PointF(v[0], v[1]) : v; c.addAction(par.createAddKeyframeAction(k)); }
    }), nome || 'Sinuosa: curva'); }); return ok; };
    if (!grava(T0)) return { erro: 'o Premiere recusou a troca' };
    const mal = T0.filter(t => conta(t) !== t.ks.length); T0.forEach(t => { if (!mal.includes(t) && !t.ponto) tipos.set(t.id, t.tipo); });
    if (!mal.length) return { n: ks.length, vezes: 1, tipo: T0[0].tipo };
    // Numero do tipo errado: o Premiere aceita calado e nao grava. Tenta o outro tipo so nas que falharam.
    for (const t of mal) { if (t.ponto) return { erro: 'tipo', j: t.j }; t.tipo = t.tipo === 'd' ? 'f' : 'd'; if (t.ks.some(k => { const q = acha(k[2]); return !q.o && !q[t.tipo]; })) return { erro: 'tipo a descobrir', j: t.j }; }
    grava(mal); for (const t of mal) { if (conta(t) !== t.ks.length) return { erro: 'tipo', j: t.j }; tipos.set(t.id, t.tipo); }
    return { n: ks.length, vezes: 2, tipo: T0[0].tipo };
  },
  async tem({ sigs }) { return { falta: sigs.filter(g => !guarda.has(g)) }; },
};
(async () => {
  let last = null, quente = 0;
  for (;;) {
    try {
      // Pasta com espaco ou acento: vale a forma do endereco que este Premiere aceitar.
      if (!D) { for (const o of new Set([PASTA, encodeURI(PASTA)])) try { await fs.readFile(o + 'trava.json', { encoding: 'utf-8' }); D = o; break; } catch (e) {} if (!D) throw new Error('sem painel'); try { last = (await le('resposta.json')).id; } catch (e) {} }
      const m = await le('pede.json');
      // Pedido vencido e ignorado: o painel ja desistiu dele, e atende-lo agora mexeria no projeto fora de hora.
      if (m.id !== last) { last = m.id; if (Date.now() < m.ate) { quente = Date.now(); let r;
        try { r = Object.prototype.hasOwnProperty.call(cmd, m.cmd) ? await cmd[m.cmd](m.a || {}) : { erro: 'comando' }; } catch (x) { r = { erro: String(x && x.message || x) }; }
        await fs.writeFile(D + 'resposta.json', JSON.stringify({ id: m.id, r }), { encoding: 'utf-8' }); } }
    } catch (e) { }
    await new Promise(r => setTimeout(r, !D ? 1000 : Date.now() - quente < 1500 ? 4 : Date.now() - quente < 30000 ? 40 : 150));
  }
})();
