// Liga a tela de curvas a propriedade escolhida do clipe selecionado. Leitura e desfazer pelo ExtendScript; gravacao pelo motor UXP (keyframes nativos).
(async () => {
  const cep = window.__adobe_cep__, fs = require('fs'), AQUI = decodeURIComponent(cep.getSystemPath('extension')).replace(/^file:\/+/, '').replace(/\\/g, '/').replace(/\/?$/, '/');
  // Pasta de conversa com o motor: os dois lados chegam nela pela pasta do usuario. Quem cria e o painel.
  const P = require('os').homedir().replace(/\\/g, '/').replace(/\/?$/, '/') + 'AppData/Roaming/Sinuosa/', HOST = (() => { try { return JSON.parse(cep.getHostEnvironment()) || {}; } catch (e) { return {}; } })(), PR = String(HOST.appVersion || ''), IDIOMA = /^[a-z]{2}([-_][a-z]+)*$/i.test(HOST.appUILocale) ? HOST.appUILocale : 'en_US', bib = require(AQUI + 'biblioteca.cjs')(P, PR);
  // trava.json: { "projeto": "nome.prproj" } so funciona nele; "*" libera todos. Sem o arquivo, nada e permitido.
  let trava = '', vinculo = '', preparar = false; try { const j = JSON.parse(fs.readFileSync(AQUI + 'trava.json', 'utf8')); trava = String(j.projeto || ''); preparar = j.preparar === true; vinculo = String(j.vinculo || ''); } catch (e) {}
  fs.mkdirSync(P, { recursive: true }); fs.writeFileSync(P + 'trava.json', JSON.stringify({ projeto: trava, vinculo }));
  const ev = s => new Promise(r => cep.evalScript(s, r)), $ = id => document.getElementById(id), espera = ms => new Promise(r => setTimeout(r, ms)), TK = 254016000000;
  const M = window.medidas = { trocas: 0, ms: [], imp: [], fim: [], erros: [] };
  // Erros da tela tambem ficam no registro que o Frey Hub sabe ler. Sem ele, a Sinuosa funciona igual.
  let reg = { anota() {}, lista: () => [] }; try { reg = require(AQUI + 'registro.cjs')(P, AQUI, PR); M.erros = reg.lista('curvas'); } catch (e) {}
  window.addEventListener('error', e => reg.anota(e.message + ' @ ' + e.filename + ':' + e.lineno, 'painel', 'SINUOSA_PANEL_ERROR')); window.addEventListener('unhandledrejection', e => reg.anota(e.reason && (e.reason.stack || e.reason.message) || e.reason, 'painel', 'SINUOSA_PANEL_ERROR'));
  let nid = 0, fila = Promise.resolve();
  const pede = (cmd, a, lim = 15000) => (fila = fila.catch(() => {}).then(async () => {
    const id = Date.now() + '-' + ++nid, t0 = Date.now(); fs.writeFileSync(P + 'pede.json', JSON.stringify({ id, cmd, a, ate: t0 + lim }));
    for (;;) { let m = null; try { m = JSON.parse(fs.readFileSync(P + 'resposta.json', 'utf8')); } catch (e) {}
      if (m && m.id === id) { if (m.r.erro) throw Object.assign(new Error(m.r.erro), { j: m.r.j || 0, gravou: !!m.r.gravou }); return m.r; } if (Date.now() - t0 > lim) throw new Error('motor sem resposta'); await espera(3); }
  }));
  await ev(`$.global.SINUOSA=(function(){app.enableQE();var U=null;
    function clipe(){if(!app.project)return {e:'Abra uma sequência'};var L=${JSON.stringify(trava)};if(L!=='*'&&(app.project.name!==L||app.projects.numProjects!==1))return {e:'Esta versão só funciona no projeto de teste'};var s=app.project.activeSequence;if(!s)return {e:'Abra uma sequência'};
      var q=s.getSelection();for(var i=0;i<q.length;i++)if(q[i].mediaType==='Video'&&q[i].components)return {s:s,c:q[i],v:q[i].parentTrackIndex};return {e:'Selecione um clipe'};}
    function alvo(){var a=clipe();if(a.e)return a;if(U&&U.c<a.c.components.numItems&&a.c.components[U.c].matchName===U.m&&!pai(a.c.components[U.c]))a.p=a.c.components[U.c].properties[U.i];return a;}
    function txt(t){t=String(t);var o='',i,k;for(i=0;i<t.length;i++){k=t.charCodeAt(i);o+=k<32||k===34||k===92?' ':t.charAt(i);}return '"'+o+'"';}
    function val(x){return x instanceof Array?'['+x[0]+','+x[1]+']':String(x);}
    function n(p){try{return p&&p.isTimeVarying()?p.getKeys().length:0;}catch(e){return 0;}}
    // O Transform do Parent link nao e editado aqui: a marca dele esta em Skew Axis.
    function pai(m){var p,k;if(m.matchName!=='AE.ADBE Geometry2')return false;try{p=m.properties;k=p[6].getValue();return !p[6].isTimeVarying()&&!p[5].isTimeVarying()&&p[5].getValue()===0&&k>=20000&&k<=32766&&k===Math.floor(k);}catch(e){return false;}}
    function serve(p){var x;try{x=p.getValueAtKey(p.getKeys()[0]);}catch(e){return 0;}return x instanceof Array?(x.length===2?2:0):(typeof x==='number'&&isFinite(x)&&Math.abs(x)<1e12?1:0);}
    // Vai junto quantos efeitos o clipe tem: um efeito novo muda a posicao dos outros, e a lista precisa ser lida de novo.
    return {sinal:function(){try{var a=alvo();if(a.e)return 'e'+a.e;return [a.s.sequenceID,a.v,a.c.start.ticks,a.c.end.ticks+':'+a.c.components.numItems,qe.project.undoStackIndex(),n(a.p)].join('|')+'#'+a.s.getPlayerPosition().ticks;}catch(e){return 'e'+e.message;}},
      acha:function(m,i){var a=clipe(),c;if(a.e)return -1;for(c=0;c<a.c.components.numItems;c++)if(a.c.components[c].matchName===m&&!pai(a.c.components[c])&&n(a.c.components[c].properties[i])>1&&serve(a.c.components[c].properties[i]))return c;return -1;},
      lista:function(){try{var a=clipe(),o=[],i,j,m,p,k,t;if(a.e)return '{"e":'+txt(a.e)+'}';for(i=0;i<a.c.components.numItems;i++){m=a.c.components[i];if(pai(m))continue;for(j=0;j<m.properties.numItems;j++){p=m.properties[j];k=n(p);if(k<2)continue;t=serve(p);if(t)o.push('{"c":'+i+',"m":'+txt(m.matchName)+',"i":'+j+',"k":'+k+',"ponto":'+(t===2)+',"nome":'+txt(p.displayName)+',"grupo":'+txt(m.displayName)+'}');}}return '{"p":['+o.join(',')+']}';}catch(e){return '{"e":'+txt(e.message)+'}';}},
      usa:function(c,m,i){U={c:c,m:m,i:i};return 1;},
      le:function(){try{var a=alvo(),k,o=[],i;if(a.e)return '{"e":'+txt(a.e)+'}';if(!a.p)return '{"e":"A propriedade sumiu do clipe"}';k=n(a.p)?a.p.getKeys():[];for(i=0;i<k.length;i++)o.push('["'+k[i].ticks+'",'+val(a.p.getValueAtKey(k[i]))+']');
        return '{"seq":"'+a.s.sequenceID+'","v":'+a.v+',"ini":"'+a.c.start.ticks+'","fim":"'+a.c.end.ticks+'","inp":"'+a.c.inPoint.ticks+'","tb":"'+a.s.timebase+'","drop":'+(a.s.videoDisplayFormat==102||a.s.videoDisplayFormat==106)+',"k":['+o.join(',')+']}';}catch(e){return '{"e":'+txt(e.message)+'}';}},
      am:function(a0,a1,n){var a=alvo(),o=[];if(!a.p)return '[]';for(var i=1;i<n;i++){var t=new Time();t.seconds=a0+(a1-a0)*i/n;o.push(val(a.p.getValueAtTime(t)));}return '['+o.join(',')+']';},
      idx:function(){return qe.project.undoStackIndex();},desfaz:function(){qe.project.undo();return 1;},ate:function(u){var a,b=qe.project.undoStackIndex(),n=0;while(b>u&&n<400){a=b;qe.project.undo();n++;b=qe.project.undoStackIndex();if(b>=a)break;}return b;},vai:function(t){app.project.activeSequence.setPlayerPosition(t);return 1;}};})();'ok'`);

  // Onde a curva passa do limite da propriedade (Opacity acima de 100, por exemplo) o Premiere devolve o proprio limite, repetido.
  function cortes(ys, lim) { const o = {}; for (const [k, f, l] of [['lo', Math.min, lim && lim[0]], ['hi', Math.max, lim && lim[1]]]) { const v = f(...ys); if (v === l || ys.filter(y => y === v).length > 1) o[k] = v; } return o; }
  const falta = (e, y, co) => co && ((y === co.lo && e < y) || (y === co.hi && e > y)) ? 0 : e - y;
  // Limites conhecidos das propriedades fixas. Nas outras, vale o que as amostras mostram.
  const limites = p => p.m === 'AE.ADBE Opacity' && p.i === 0 ? [0, 100] : p.m === 'AE.ADBE Motion' ? { 1: [0, 10000], 2: [0, 10000], 6: [0, 1], 7: [0, 100], 8: [0, 100], 9: [0, 100], 10: [0, 100] }[p.i] || null : null;
  // Caminho automatico do Premiere para propriedades de ponto: tangente = (proximo - anterior) / 6. Medido no 27, tambem com tempos desiguais.
  function caminho(ps) {
    const n = ps.length, d = (a, b) => [(a[0] - b[0]) / 6, (a[1] - b[1]) / 6], cub = (a, b, c, e, u) => { const w = 1 - u; return w * w * w * a + 3 * w * w * u * b + 3 * w * u * u * c + u * u * u * e; }, segs = []; let tot = 0;
    const tan = i => i === 0 ? d(ps[1], ps[0]) : i === n - 1 ? d(ps[i], ps[i - 1]) : d(ps[i + 1], ps[i - 1]);
    for (let i = 0; i < n - 1; i++) { const a = ps[i], b = ps[i + 1], o = tan(i), t = tan(i + 1), pts = [[a[0], a[1], 0]]; for (let k = 1; k <= 400; k++) { const u = k / 400, x = cub(a[0], a[0] + o[0], b[0] - t[0], b[0], u), y = cub(a[1], a[1] + o[1], b[1] - t[1], b[1], u), q = pts[k - 1]; pts.push([x, y, q[2] + Math.hypot(x - q[0], y - q[1])]); } segs.push({ pts, de: tot, L: pts[400][2] }); tot += pts[400][2]; }
    return { segs, tot };
  }
  // Distancia andada (em % do caminho) de cada amostra, e o quanto ela esta fora do caminho automatico.
  // O caminho pode passar duas vezes pelo mesmo lugar (sobe, passa do ponto e volta): cada amostra guarda todas as distancias possiveis
  // em op, e fica a sequencia que so avanca e muda de velocidade com menos trancos. alvo: distancias esperadas, quando ja se sabe a curva.
  function noCaminho(cam, i, am, alvo) {
    const g = cam.segs[i], pc = v => 100 * (g.de + v) / cam.tot, ini = pc(0), fim = pc(g.L); let fora = 0;
    const op = am.map(([x, y]) => {
      const e = [], s = [], o = []; let m = 1 / 0, ant = -2;
      for (let j = 0; j < 400; j++) { const a = g.pts[j], b = g.pts[j + 1], vx = b[0] - a[0], vy = b[1] - a[1], q = vx * vx + vy * vy, u = q ? Math.min(1, Math.max(0, ((x - a[0]) * vx + (y - a[1]) * vy) / q)) : 0; e.push(Math.hypot(a[0] + vx * u - x, a[1] + vy * u - y)); s.push(a[2] + (b[2] - a[2]) * u); m = Math.min(m, e[j]); }
      for (let j = 0; j < 400; j++) if (e[j] <= m + 1e-5) { if (ant !== j - 1) o.push(j); else if (e[j] < e[o[o.length - 1]]) o[o.length - 1] = j; ant = j; }
      fora = Math.max(fora, m); return o.map(j => pc(s[j]));
    });
    return { ys: alvo ? perto(op, alvo) : suave(op, ini, fim), fora, op };
  }
  const perto = (op, alvo) => op.map((o, k) => o.reduce((a, b) => Math.abs(b - alvo[k]) < Math.abs(a - alvo[k]) ? b : a));
  function suave(op, ini, fim) {
    if (op.every(o => o.length === 1)) return op.map(o => o[0]);
    const L = [[ini], ...op, [fim]], cai = (a, b) => b < a - 1e-6 ? 1e9 * (a - b) : 0; let C = L[1].map(b => [cai(ini, b)]); const de = [];
    for (let k = 2; k < L.length; k++) { const D = []; de.push(D); C = L[k].map((c, z) => { D[z] = []; return L[k - 1].map((b, y) => { let m = 1 / 0; L[k - 2].forEach((a, x) => { const v = C[y][x] + (c - 2 * b + a) ** 2 + cai(b, c); if (v < m) { m = v; D[z][y] = x; } }); return m; }); }); }
    let z = 0, y = C[0].indexOf(Math.min(...C[0])); const r = []; for (let k = L.length - 1; k > 1; k--) { r.unshift(L[k - 1][y]); const x = de[k - 2][z][y]; z = y; y = x; } return r;
  }
  // Amostras de um trecho, ja na unidade da tela.
  async function amostra(r, i, a, b, N, alvo) { const inp = Number(r.inp) / TK, v = JSON.parse(await ev(`SINUOSA.am(${inp + a.t},${inp + b.t},${N})`)); if (v.length !== N - 1) throw new Error('não li a propriedade'); return r.cam ? noCaminho(r.cam, i, v, alvo) : { ys: v, fora: 0 }; }

  // Descobre as alcas que o Premiere usa num trecho, a partir de amostras dele.
  function curva(p, x, dt, a, b) { const c = (a, b, c, d, u) => { const w = 1 - u; return w * w * w * a + 3 * w * w * u * b + 3 * w * u * u * c + u * u * u * d; }; let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (c(0, p[0], 1 - p[2], 1, m) < x) lo = m; else hi = m; } return c(a, a + p[1] * p[0] * dt, b - p[3] * p[2] * dt, b, (lo + hi) / 2); }
  function ajusta(xs, ys, dt, va, vb, co) {
    const cl = p => [Math.min(1, Math.max(.002, p[0])), p[1], Math.min(1, Math.max(.002, p[2])), p[3]], R = p => xs.map((x, i) => falta(curva(p, x, dt, va, vb), ys[i], co)), E = r => r.reduce((a, b) => a + b * b, 0), s0 = (vb - va) / dt; let best = null, be = 1 / 0;
    for (const st of [[.17, 0, .17, s0], [.33, 0, .33, 0], [.33, s0, .33, s0], [.6, 0, .6, 0], [.17, 3 * s0, .17, s0], [.17, -s0, .17, s0]]) {
      let p = cl(st), r = R(p), e = E(r), l = .01;
      for (let k = 0; k < 50 && e > 1e-8; k++) {
        const h = [1e-4, .01, 1e-4, .01], J = h.map((d, j) => { const q = p.slice(); q[j] += d; return R(q).map((v, i) => (v - r[i]) / d); });
        const A = [0, 1, 2, 3].map(a => [...[0, 1, 2, 3].map(b => J[a].reduce((s, v, i) => s + v * J[b][i], 0)), -J[a].reduce((s, v, i) => s + v * r[i], 0)]); for (let i = 0; i < 4; i++) { A[i][i] *= 1 + l; A[i][i] += 1e-12; }
        for (let i = 0; i < 4; i++) { let m = i; for (let j = i + 1; j < 4; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; [A[i], A[m]] = [A[m], A[i]]; for (let j = 0; j < 4; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let c = i; c < 5; c++) A[j][c] -= f * A[i][c]; } }
        const q = cl(p.map((v, i) => v + A[i][4] / A[i][i])), rq = R(q), eq = E(rq); if (eq < e) { p = q; r = rq; e = eq; l = Math.max(1e-7, l / 5); } else { l *= 5; if (l > 1e9) break; }
      }
      if (e < be) { be = e; best = p; } if (be < 1e-6) break;
    }
    return { p: best, erro: Math.sqrt(be / xs.length) };
  }
  let prop = null, props = [], recentes = []; const semTipo = new Set(); try { recentes = JSON.parse(localStorage.getItem('sinuosa.prop') || '[]'); } catch (e) {}
  const chave = p => p.m + ':' + p.i, exata = p => p.c + ':' + chave(p);
  let outras = [], juntas = [], selProx = null, clipe = '', marca = '', aqui = false;
  let c = null, base = [], ocupado = false, pend = null, gesto = null, sinal = '', msg = '', nowT = 0;
  // undoStackIndex conta acoes, nao passos de Ctrl+Z (uma troca vale varias): sempre desfazer ATE um indice, nunca N vezes.
  const mostra = (t, normal) => { const e = $('st'); e.textContent = traduz(t); e.toggleAttribute('data-normal', !!normal); }, diz = t => { msg = t; mostra(t); };
  const tick = t => String(BigInt(c.inp) + BigInt(Math.round(t * TK)));
  const vel = (ks, n, s) => { const k = ks[n], L = s === 'out' ? (n < ks.length - 1 ? ks[n + 1].t - k.t : 0) : (n ? k.t - ks[n - 1].t : 0); return L ? (s === 'out' ? 1 : -1) * k[s].d / (k[s].x * L) : 0; };
  const linha = (ks, n) => [vel(ks, n, 'in'), ks[n].in.x, vel(ks, n, 'out'), ks[n].out.x].map(v => +v.toPrecision(9));
  // Nada mudou: usa os keyframes originais do Premiere. Mudou algo: todos levam as alcas da tela, porque num trecho quase reto
  // alcas diferentes dao o mesmo desenho, e misturar uma da tela com uma original daria outra curva.
  // Faixa = uma propriedade aberta: { j, prop, c, base }. j 0 e a principal; as outras sao editadas junto.
  const assina = (ks, novos, F = { j: 0, c, base }) => {
    const { j, c, base } = F;
    const L = ks.map((k, n) => linha(ks, n)), f = c.cam ? c.cam.tot / 100 : 1, de = k => base.find(q => Math.abs(q.t - k.t) < 1e-7);
    const igual = !novos && ks.every((k, n) => base[n] && Math.abs(base[n].t - k.t) < 1e-7 && base[n].lin.every((v, i) => Math.abs(v - L[n][i]) <= 1e-6 * Math.max(Math.abs(v), Math.abs(L[n][i]))));
    // Ponto: a tela mostra % do caminho; o arquivo leva a velocidade na unidade do Premiere. O valor (x, y) nunca muda aqui.
    return ks.map((k, n) => { const b = de(k), r = [L[n][0] * f, L[n][1], L[n][2] * f, L[n][3]].map(v => +v.toPrecision(9)); return { ticks: b ? b.ticks : tick(k.t), v: c.cam ? c.k[n][1] : k.v, r, p: !!c.cam, sig: igual ? 'o' + j + '.' + b.ticks : (c.cam ? 'p' : 'n') + j + '.' + n + ':' + r.join(',') }; });
  };
  const g = SinuosaGraph.createGraph($('g').parentNode ? (() => { const o = $('g'), n = o.cloneNode(false); o.replaceWith(n); return n; })() : null, { fps: 30, duration: 1, start: 0, now: 0, keys: [{ t: 0, v: 0, in: { x: 1 / 6, d: 0 }, out: { x: 1 / 6, d: 0 } }],
    onChange(s) { ['value', 'speed'].forEach(m => $(m).setAttribute('aria-pressed', m === s.mode)); if (c) mostra(s.message || msg || (prop ? prop.nome : '') + ': ' + (s.selected ? s.selected + (s.selected > 1 ? ' selecionados' : ' selecionado') : 'nada selecionado'), !s.message && !msg); },
    onSeek(t) { nowT = t; leva(); }, onEdit(keys, fim, info, extras) { msg = ''; agita(); pend = { keys, fim, info, extras: extras || [], de: c }; trabalha(); }, onPrincipal: principal, onUndo: () => volta(1), onRedo: () => diz('Refaça pelo Premiere (Ctrl+Shift+Z)') });
  window.tela = g; window.prende = () => { sinal = ''; };
  $('g').style.visibility = 'hidden';
  let vivo = performance.now(), levando = false, quer = null; const agita = () => { vivo = performance.now(); }; window.addEventListener('mousemove', () => { aqui = true; agita(); }); document.addEventListener('mouseleave', () => { aqui = false; });
  async function leva() { quer = nowT; if (levando || !c) return; levando = true; while (quer !== null) { const t = quer; quer = null; const q = Math.round((Number(c.ini) / TK + t) * TK / Number(c.tb)) * Number(c.tb); await ev(`SINUOSA.vai("${q}")`); } levando = false; }
  // Com uma importacao em andamento, o desfazer espera a vez dele em vez de se perder.
  async function volta(n) { while (ocupado) await espera(15); ocupado = true; try { if (!pai || !await pai.desfaz()) for (let i = 0; i < n; i++) await ev('SINUOSA.desfaz()'); } finally { ocupado = false; sinal = ''; } }
  const ocupa = async f => { while (ocupado) await espera(15); ocupado = true; try { return await f(); } finally { ocupado = false; sinal = ''; if (pend) trabalha(); } };
  const pai = vinculo ? SinuosaPai.tela({ ev, pede, V: SinuosaVinculo, projeto: vinculo, espera, diz, $, ocupa, traduz, curvas: { caminho, noCaminho, perto, ajusta, curva }, garante, linha: {
    // Arquivo vazio ou ocupado: o ajudante esta escrevendo agora, e vale a ultima leitura. Sem arquivo: null, nao ha quem avise.
    anota(t) { try { const f = P + 'vinculo.log'; if (fs.existsSync(f) && fs.statSync(f).size > 200000) fs.writeFileSync(f, ''); fs.appendFileSync(f, new Date().toTimeString().slice(0, 8) + ' ' + t + '\r\n'); } catch (e) {} },
    era: null, preso() { try { const t = fs.readFileSync(P + 'mouse.txt', 'utf8')[0]; if (t) this.era = t === '1'; return this.era; } catch (e) { return e.code && e.code !== 'ENOENT' ? this.era : null; } },
    pede(x, y) { const id = String(Date.now()), k = window.devicePixelRatio || 1; try { fs.writeFileSync(P + 'linha.txt.tmp', id + ' ' + Math.round(x * k) + ' ' + Math.round(y * k)); fs.renameSync(P + 'linha.txt.tmp', P + 'linha.txt'); } catch (e) {} return id; },
    resposta(id) { try { const r = JSON.parse(fs.readFileSync(P + 'linha.json', 'utf8')); return String(r.id) === id ? r : null; } catch (e) { return null; } },
    diz(id, n, estado, nome) { try { fs.writeFileSync(P + 'linha.ok.tmp', [id, n, estado, String(nome || '').replace(/[|\r\n]/g, ' ')].join('|')); fs.renameSync(P + 'linha.ok.tmp', P + 'linha.txt.ok'); } catch (e) {} } } }) : null; if (pai) { M.pai = pai.M; M.pai.erros = reg.lista('parent', 'SINUOSA_PARENT_FAILED'); }
  const idx = async () => Number(await ev('SINUOSA.idx()'));
  const volta0 = async u => { if (Number(await ev(`SINUOSA.ate(${u})`)) !== u) throw new Error('o histórico não voltou ao ponto certo'); };
  // Importa curvas novas e tira a importacao do historico na hora. Os keyframes lidos continuam valendo.
  // ks = [{ r, sig, p }]: p marca as de Position. Os dois tipos vao na mesma biblioteca, com uma importacao so.
  async function importa(ks, grade, leve) {
    const N = ks.filter(k => !k.p), Q = ks.filter(k => k.p), so = !N.length, A = so ? Q : N, R = l => l.map(k => k.r), G = l => l.map(k => k.sig), mais = !so && Q.length ? Q : null;
    const t = performance.now(), f = bib.grava(R(A), so, mais && R(mais));
    // Se voltar vazia, tenta de novo; previas e curvas adiantadas nao insistem.
    for (let n = 0; ; n++) {
      const u = await idx();
      try { await pede('importa', { ...f, ponto: so, sigs: G(A), grade, ...(mais ? { sigsP: G(mais) } : {}) }, 30000); break; }
      catch (e) { if (!/^biblioteca/.test(e.message)) throw e; M.vazias = (M.vazias || 0) + 1; if (n > 1 || grade || leve) throw e; }
      finally { await volta0(u); }
      diz('Preparando a curva…'); await espera(300);
    }
    M.imp.push(Math.round(performance.now() - t));
  }
  async function garante(a) {
    const novos = a.filter(k => k.sig[0] !== 'o'), falta = novos.length ? (await pede('tem', { sigs: novos.map(k => k.sig) })).falta : [], L = novos.filter(k => falta.includes(k.sig));
    if (L.length) await importa(L);
  }
  // Troca os keyframes. Se falhar, volta ao ponto de antes: eles nunca ficam pela metade.
  const chaves = a => a.map(k => [k.ticks, k.v, k.sig]);
  async function poe(a, mais = []) {
    const antes = await idx(); try { const r = await pede('poe', { ks: chaves(a), ponto: !!c.cam, nome: 'Sinuosa: ' + [prop, ...mais.map(x => x.F.prop)].map(p => p.nome).join(', '), outros: mais.map(x => ({ j: x.F.j, ks: chaves(x.a), ponto: !!x.F.c.cam })) }); M.trocas++; return r.vezes; }
    catch (e) { if (await idx() > antes) await ev(`SINUOSA.ate(${antes})`); if (e.message === 'tipo') { semTipo.add(exata(e.j ? outras[e.j - 1].prop : prop)); e.fatal = true; } throw e; }
  }
  // As extras que mudaram na tela, prontas para gravar.
  const mudadas = extras => outras.map(F => { const x = extras.find(q => q.id === exata(F.prop)); return x && !semTipo.has(x.id) ? { F, ks: x.keys, a: assina(x.keys, false, F) } : null; }).filter(x => x && x.a.some(k => k.sig[0] !== 'o'));
  // So com o mouse na Sinuosa: escolher propriedades no Effect Controls nao pode disparar importacoes enquanto a pessoa trabalha la.
  // Curvas prontas: com o menu delas aberto e keyframes selecionados, todas sao importadas de uma vez, com a tela parada. O clique so grava.
  let adiantada = '';
  async function adianta() {
    const cs = $('pre').hidden ? [] : [...minhas.lista.map(q => q.b), ...PRONTAS.map(p => p.slice(1))].slice(0, 40).map(b => g.preve(b)).filter(Boolean).flatMap(v => [assina(v.keys), ...mudadas(v.outras).map(x => x.a)]), m = new Map(cs.flat().filter(k => k.sig[0] !== 'o').map(k => [k.sig, k])), q = [...m.keys()].join('|');
    if (!q || q === adiantada || m.size > 800) return false; ocupado = true;
    try { const { falta } = await pede('tem', { sigs: [...m.keys()] }); if (falta.length) await importa(falta.map(s => m.get(s)), false, true); adiantada = q; M.adiantadas = (M.adiantadas || 0) + 1; }
    catch (e) { if (!/^biblioteca/.test(e.message)) { adiantada = q; M.erros.push('adianta: ' + e.message); } } finally { ocupado = false; if (pend) trabalha(); }
    return true;
  }
  // Arrasto de alca: uma importacao so, com uma grade de influencia x altura para cada keyframe selecionado. As previas usam o ponto
  // mais perto da grade; ao soltar, a curva exata e gravada.
  async function fazMalha({ n, s, sel, mode, range, start }) {
    const lado = m => s === 'out' ? m < start.length - 1 : m > 0, ms = sel.filter(lado), corte = Math.sqrt(Math.max(1, ms.length)), NX = Math.max(9, Math.round(20 / corte)), NJ = Math.max(13, Math.round(28 / corte)), dir = s === 'out' ? 1 : -1;
    const span = m => s === 'out' ? start[m + 1].t - start[m].t : start[m].t - start[m - 1].t, k = start[n], z = mode === 'value' ? k.v : 0, passo = (range[1] - range[0]) / NJ, j0 = Math.floor((range[0] - z) / passo), j1 = Math.ceil((range[1] - z) / passo), f = c.cam ? c.cam.tot / 100 : 1, linhas = [], sigs = [];
    const a0 = assina(start, true); a0.forEach((q, m) => { if (!ms.includes(m)) { linhas.push(q.r); sigs.push('g' + m); } });
    for (const m of ms) { const L = span(m), D = c.cam ? Math.abs(start[m + dir].v - start[m].v) : 0; for (let i = 0; i <= NX; i++) { const x = Math.max(0.01, i / NX); for (let j = j0; j <= j1; j++) {
      let v = mode === 'value' ? dir * j * passo / (x * span(n)) : j * passo; if (c.cam) v = Math.min(D, Math.max(0, v * x * L)) / (x * L);
      const r = a0[m].r.slice(), p = s === 'out' ? 2 : 0; r[p] = +(v * f).toPrecision(9); r[p + 1] = +x.toPrecision(9); linhas.push(r); sigs.push('g' + m + ':' + i + ':' + j); } } }
    await importa(linhas.map((r, i) => ({ r, sig: sigs[i], p: !!c.cam })), true); M.malha = linhas.length;
    return ks => { const h = ks[n][s], L = span(n), val = mode === 'value' ? h.d : dir * h.d / (h.x * L), i = Math.round(h.x * NX), j = Math.min(j1, Math.max(j0, Math.round(val / passo))); return a0.map((q, m) => ({ ...q, v: c.cam ? q.v : ks[m].v, sig: ms.includes(m) ? 'g' + m + ':' + i + ':' + j : 'g' + m })); };
  }
  // Mover keyframe: a previa leva os originais para o novo tempo e valor, sem importar nada.
  const movidos = ks => ks.map((k, m) => ({ ticks: Math.abs(base[m].t - k.t) < 1e-7 ? base[m].ticks : tick(k.t), v: c.cam ? c.k[m][1] : k.v, sig: 'o0.' + base[m].ticks }));
  async function trabalha() {
    if (!c) pend = null; if (ocupado || !c) return; ocupado = gravando = true;
    try {
      while (pend) {
        const { keys, fim, info, de, extras } = pend; pend = null; if (de !== c) { sinal = ''; continue; } const t0 = performance.now(), agora = await idx();
        if (!gesto) gesto = { u0: agora, ult: agora, n: 0 };
        // Se alguem mexeu no Premiere no meio do arrasto, nao desfaz o trabalho dele: o gesto passa a contar dali.
        if (agora !== gesto.ult) { gesto.u0 = gesto.ult = agora; gesto.n = 0; }
        if (!fim) {
          if (gesto.semPrevia) continue;
          try {
            if (info.kind === 'handle' && !gesto.malha) { gesto.malha = await fazMalha(info); if (pend) continue; }
            if (gesto.n >= 10) { await volta0(gesto.u0); gesto.n = 0; M.dobras = (M.dobras || 0) + 1; }
            await poe(gesto.malha ? gesto.malha(keys) : movidos(keys)); gesto.n++;
          } catch (e) { if (e.fatal) throw e; gesto.semPrevia = true; M.erros.push('previa: ' + e.message); }
          gesto.ult = await idx(); M.ms.push(Math.round(performance.now() - t0));
        } else {
          // Curva exata, num unico Ctrl+Z para o gesto inteiro.
          const a = assina(keys); let mais = mudadas(extras); await garante([a, ...mais.map(x => x.a)].flat());
          // A espera entre tentativas deixa o Premiere livre: se a pessoa mexeu nele nesse tempo, nada dela e desfeito nem coberto.
          if (await idx() !== gesto.ult) { gesto = null; throw new Error('o projeto mudou enquanto eu preparava a curva'); }
          if (gesto.n) await volta0(gesto.u0);
          // Uma extra que nao aceita curva fica de fora; as demais sao gravadas.
          const fora = []; for (;;) try { if (await poe(a, mais) > 1) { await volta0(gesto.u0); await poe(a, mais); } break; } catch (e) { if (e.message !== 'tipo' || !e.j) throw e; const x = mais.find(q => q.F.j === e.j); if (!x) throw e; mais = mais.filter(q => q !== x); fora.push(x.F.prop.nome); }
          const u0 = gesto.u0; let foi = await idx(); gesto = null; diz(info && info.aviso || ''); if (fora.length) { aviso = fora.join(', ') + ' ficou de fora'; sinal = ''; } else for (let n = 0; ; n++) {
            // Position: de vez em quando as alcas entram certas, mas o Premiere mostra o movimento com o caminho calculado no meio da
            // troca. Desfazer e gravar de novo refaz essa conta. So se ninguem mexeu no Premiere nesse meio tempo.
            if (await fixa(keys, mais) !== 'outra' || n > 1 || !(c.cam || mais.some(x => x.F.c.cam)) || await idx() !== foi) break;
            await volta0(u0); await poe(a, mais); foi = await idx(); aviso = ''; M.erros.pop(); M.refeitas = (M.refeitas || 0) + 1;
          }
          if (/^curva diferente/.test(M.erros[M.erros.length - 1]) && aviso) reg.anota(M.erros[M.erros.length - 1]);
          M.fim.push(Math.round(performance.now() - t0));
        }
      }
    } catch (e) { M.erros.push(e.message); try { if (gesto && await idx() >= gesto.ult) await ev(`SINUOSA.ate(${gesto.u0})`); } catch (x) {} gesto = null; pend = null; diz(e.message === 'tipo' ? prop.nome + ' não aceita curvas por aqui' : 'Não consegui gravar: ' + e.message); sinal = ''; } finally { ocupado = gravando = false; if (trocaDepois) { const f = trocaDepois; trocaDepois = null; f(); } }
  }
  // Maior diferenca entre o desenho e o que o Premiere devolve, em % da altura do trecho (0,1 = um milesimo).
  async function confere(ks, r, { c, prop }) {
    let w = 0; if (!c.cam) ks.forEach((k, n) => { if (Math.abs(k.v - r.k[n][1]) > 1e-5 * Math.max(1, Math.abs(k.v))) w = 100; });
    for (let i = 0; i < ks.length - 1; i++) { const a = ks[i], b = ks[i + 1], dt = b.t - a.t, p = [a.out.x, a.out.d / (a.out.x * dt), b.in.x, -b.in.d / (b.in.x * dt)], e = Array.from({ length: 11 }, (_, j) => curva(p, (j + 1) / 12, dt, a.v, b.v)), { ys } = await amostra({ inp: r.inp, cam: c.cam }, i, a, b, 12, e), co = cortes(ys, prop.lim), h = Math.max(Math.abs(b.v - a.v), Math.max(...e) - Math.min(...e), 1e-3 * Math.max(1, Math.abs(a.v))); ys.forEach((y, j) => { w = Math.max(w, 100 * Math.abs(falta(e[j], y, co)) / h); }); }
    return w;
  }
  const usa = p => ev(`SINUOSA.usa(${p.c},${JSON.stringify(p.m)},${p.i})`), local = (p, r) => ({ c: p.c, m: p.m, i: p.i, ks: r.k.map(k => k[0]) });
  const aponta = (r, p = prop, ext = []) => pede('alvo', { seq: r.seq, trilha: r.v, ini: r.ini, ...local(p, r), outros: ext.map(F => local(F.prop, F.c)) });
  // Depois de gravar, o que esta no Premiere vira a nova base.
  async function fixa(ks, mais = []) {
    const L = [{ F: { j: 0, prop, c, base }, ks }, ...mais]; M.confere = 0;
    try { for (const x of L) {
      if (mais.length) await usa(x.F.prop); const r = x.r = JSON.parse(await ev('SINUOSA.le()')); if (r.e || r.k.length !== x.ks.length || r.seq !== c.seq || r.v !== c.v || r.ini !== c.ini) { sinal = ''; return; }
      const w = await confere(x.ks, r, x.F); M.confere = Math.max(M.confere, w); if (w > 0.6) { sinal = ''; M.erros.push('curva diferente ' + w.toFixed(2)); aviso = 'O Premiere ficou com outra curva; mostro a dele'; return 'outra'; }
    } } finally { if (mais.length) await usa(prop); }
    for (const { F, ks, r } of L) { const b = ks.map((k, n) => ({ t: k.t, ticks: r.k[n][0], lin: linha(ks, n) })); if (F.j) F.base = b; else base = b; F.c.k = r.k; }
    await aponta(L[0].r, prop, outras); sinal = (await ev('SINUOSA.sinal()')).split('#')[0];
  }
  let aviso = '';
  // Fica na mesma propriedade se der; senao, na ultima usada que este clipe tenha animada; senao, na ordem do Motion.
  function escolhe() {
    const ordem = ['AE.ADBE Motion:1', 'AE.ADBE Motion:0', 'AE.ADBE Motion:4', 'AE.ADBE Opacity:0'];
    return (prop && props.find(p => exata(p) === exata(prop))) || [...recentes, ...ordem].map(k => props.find(p => chave(p) === k)).find(Boolean) || props[0] || null;
  }
  function mostraProps() {
    const s = $('prop'); s.textContent = ''; s.disabled = !props.length; let gr = null, de = -1; const vistos = {};
    for (const p of props) { if (p.c !== de) { de = p.c; gr = document.createElement('optgroup'); vistos[p.grupo] = (vistos[p.grupo] || 0) + 1; gr.label = p.grupo + (vistos[p.grupo] > 1 ? ' ' + vistos[p.grupo] : ''); s.append(gr); } const o = document.createElement('option'); o.value = o.dataset.v = exata(p); o.dataset.nome = o.textContent = p.nome; if (juntas.includes(exata(p))) o.dataset.junta = 1; if (prop && juntas.length && exata(p) === exata(prop)) o.textContent = p.nome + ' +' + juntas.length; gr.append(o); }
    if (prop) { s.value = exata(prop); s.title = [prop, ...props.filter(p => juntas.includes(exata(p)))].map(p => p.grupo + ' › ' + p.nome).join('\n'); }
  }
  // Trocar enquanto uma curva esta sendo gravada: a troca espera a gravacao acabar, senao a edicao se perderia.
  let gravando = false, trocaDepois = null;
  const troca = p => { prop = p; trocas++; c = null; pend = null; $('g').style.pointerEvents = 'none'; agita(); acorda(); recentes = [chave(p), ...recentes.filter(k => k !== chave(p))].slice(0, 12); try { localStorage.setItem('sinuosa.prop', JSON.stringify(recentes)); } catch (x) {} sinal = ''; g.busy() || document.activeElement.blur(); };
  // Muda o conjunto aberto: p e a principal, ids as outras. sel: { id: tempos } ou { id: true } (todos), aplicado quando a carga terminar.
  const abre = (p, ids, sel) => { const vai = () => { juntas = ids.filter(i => i !== exata(p)); selProx = sel || null; troca(p); }; if (gravando) { trocaDepois = vai; $('g').style.pointerEvents = 'none'; } else vai(); };
  $('prop').onchange = e => { const p = props.find(q => exata(q) === e.target.value); if (p) abre(p, []); };
  // Ctrl+clique no menu junta ou tira uma propriedade.
  $('prop').addEventListener('junta', e => { const id = e.detail; if (!prop) return; const eu = exata(prop); if (id !== eu) return abre(prop, juntas.includes(id) ? juntas.filter(i => i !== id) : [...juntas, id], marcados()); const p = props.find(q => juntas.includes(exata(q))); if (p) abre(p, juntas, marcados()); });
  // O que esta selecionado agora, por tempo, para continuar selecionado depois de trocar a principal.
  function marcados() { const v = g.get(), o = { [exata(prop)]: v.selected.map(n => v.keys[n].t) }; v.outras.forEach(q => { o[q.id] = q.selected.map(n => q.keys[n].t); }); return o; }
  function principal(id, ts) { const p = props.find(q => exata(q) === id); if (!p || !c) return; const ids = [exata(prop), ...juntas]; abre(p, ids, ts ? Object.fromEntries(ids.map(i => [i, ts])) : marcados()); }
  // Trocar de propriedade no meio de uma carga descarta a carga: uma edicao nunca pode cair na propriedade anterior.
  let mostrada = '', trocas = 0, sujo = false, acorda = () => {};
  // A lista custa caro (o Lumetri sozinho tem 130 propriedades): so e relida quando o clipe muda, quando a propriedade some
  // ou quando a pessoa vai abrir o menu.
  let listaDe = '';
  const listaVale = s => !!prop && props.length > 0 && !!listaDe && s.split('|').slice(0, 4).join('|') === listaDe && Number(s.split('|')[5]) > 1;
  let relendo = false; const releLista = async () => { if (relendo || ocupado) return; relendo = true; try { const l = JSON.parse(await ev('SINUOSA.lista()')); if (!l.e && !ocupado && JSON.stringify(l.p) !== JSON.stringify(props.map(({ lim, ...p }) => p))) { props = l.p; prop = props.find(p => prop && exata(p) === exata(prop)) || prop; if (prop) prop.lim = limites(prop); mostraProps(); } } finally { relendo = false; } };
  $('prop').addEventListener('mouseenter', releLista); $('prop').addEventListener('focus', releLista);
  // Le uma propriedade do clipe e descobre as alcas dela. { erro } se ela nao puder ser editada.
  async function leCurva(p) {
    p.lim = limites(p); await usa(p); const r = JSON.parse(await ev('SINUOSA.le()')), nome = p.nome;
    if (r.e) return { erro: r.e }; if (semTipo.has(exata(p))) return { erro: nome + ' não aceita curvas por aqui' }; if (r.k.length > 40) return { erro: nome + ' tem ' + r.k.length + ' keyframes; o limite é 40' };
    if (p.ponto) { r.cam = caminho(r.k.map(k => k[1])); if (r.cam.tot < 1e-6) return { erro: nome + ' não sai do lugar entre os keyframes' }; }
    if ((await aponta(r, p)).hold) return { erro: nome + ' usa keyframes Hold, que não têm curva' };
    const ks = r.k.map(([t, v], n) => ({ t: Number(BigInt(t) - BigInt(r.inp)) / TK, v: r.cam ? 100 * (n < r.cam.segs.length ? r.cam.segs[n].de : r.cam.tot) / r.cam.tot : v, in: { x: 1 / 6, d: 0 }, out: { x: 1 / 6, d: 0 } })); let pior = 0;
    for (let i = 0; i < ks.length - 1; i++) {
      const a = ks[i], b = ks[i + 1], N = 24, am = await amostra(r, i, a, b, N), { fora } = am; let { ys } = am; const xs = ys.map((_, k) => (k + 1) / N), dv = b.v - a.v;
      if (fora > 0.001) return { erro: 'O caminho de ' + nome + ' foi desenhado à mão. Mudar a curva aqui desfaria o desenho' };
      // Conta feita com o trecho em 1 s e altura 100, para valer igual em qualquer propriedade.
      const h = Math.max(Math.abs(dv), Math.max(...ys) - Math.min(...ys)), e = 100 / h, reta = !(h > 1e-9 * Math.max(1, Math.abs(a.v))) || ys.every((y, k) => Math.abs(y - a.v - dv * xs[k]) < h * (r.cam ? 1e-3 : 1e-5));
      const co = cortes(ys, p.lim), z = {}; for (const k in co) z[k] = (co[k] - a.v) * e;
      const f = reta ? { p: [1 / 6, dv, 1 / 6, dv], erro: 0 } : ajusta(xs, ys.map(y => (y - a.v) * e), 1, 0, dv * e, z);
      // Perto de onde o caminho volta, as duas passadas quase se tocam: a curva achada diz em qual delas cada amostra esta.
      for (let n = 0; n < 4 && !reta && am.op && am.op.some(o => o.length > 1); n++) { const w = perto(am.op, xs.map(x => a.v + curva(f.p, x, 1, 0, dv * e) / e)); if (w.every((y, k) => y === ys[k])) break; const g2 = ajusta(xs, w.map(y => (y - a.v) * e), 1, 0, dv * e, z); if (g2.erro >= f.erro) break; ys = w; Object.assign(f, g2); }
      const q = f.p, k = reta ? 1 : e; pior = Math.max(pior, f.erro);
      a.out = { x: q[0], d: q[1] * q[0] / k }; b.in = { x: q[2], d: -q[3] * q[2] / k };
    }
    if (r.cam) for (let i = 0; i < ks.length - 1; i++) { const D = ks[i + 1].v - ks[i].v; ks[i].out.d = Math.min(D, Math.max(0, ks[i].out.d)); ks[i + 1].in.d = Math.max(-D, Math.min(0, ks[i + 1].in.d)); }
    M.ajuste = pior; if (pior > (r.cam ? 0.1 : 0.02)) return { erro: 'Não consegui ler a curva de ' + nome + ' com exatidão' };
    return { r, ks, base: ks.map((k, n) => ({ t: k.t, ticks: r.k[n][0], lin: linha(ks, n) })) };
  }
  async function carrega(s) {
    const vez = trocas, para = t => { c = null; mostrada = ''; $('g').style.visibility = 'hidden'; diz(t); }, l = listaVale(s) ? { p: props } : JSON.parse(await ev('SINUOSA.lista()')); if (!l.e) listaDe = s && s.split('|').slice(0, 4).join('|');
    if (l.e) { props = []; juntas = []; mostraProps(); return para(l.e); }
    // Outro clipe: as propriedades juntas eram do anterior.
    const este = s.split('|').slice(0, 3).join('|'); if (este !== clipe) { if (clipe && !selProx) juntas = []; clipe = este; marca = ''; }
    props = l.p; juntas = juntas.filter(id => props.some(p => exata(p) === id)); prop = escolhe(); if (prop) juntas = juntas.filter(id => id !== exata(prop)); mostraProps(); if (!prop) return para('Anime uma propriedade com 2 keyframes');
    const L = await leCurva(prop); if (vez !== trocas) return; if (L.erro) return para(L.erro); const { r, ks } = L, ext = [], fora = [];
    for (const p of props.filter(p => juntas.includes(exata(p)))) { const q = await leCurva(p); if (vez !== trocas) return; if (q.erro) fora.push(p); else ext.push({ j: ext.length + 1, prop: p, c: q.r, base: q.base, ks: q.ks }); }
    if (fora.length) { juntas = juntas.filter(id => !fora.some(p => exata(p) === id)); mostraProps(); aviso = aviso || fora.map(p => p.nome).join(', ') + ' ficou de fora'; }
    if (juntas.length || fora.length) { await usa(prop); await aponta(r, prop, ext); }
    if (vez !== trocas) return; c = r; base = L.base; outras = ext; msg = aviso; aviso = '';
    const qual = [r.seq, r.v, r.ini, exata(prop)].join('|'), novo = qual !== mostrada, ordem = props.filter(p => p === prop || juntas.includes(exata(p))), sel = selProx;
    if (g.load({ keys: ks, novo, id: exata(prop), nome: prop.nome, sel, outras: ext.map(F => ({ id: exata(F.prop), nome: F.prop.nome, cor: ordem.indexOf(F.prop), keys: F.ks, fixo: !!F.c.cam, lim: F.c.cam ? null : F.prop.lim })), fixo: !!r.cam, lim: r.cam ? null : prop.lim, fps: TK / Number(r.tb), drop: r.drop, duration: Number(BigInt(r.fim) - BigInt(r.ini)) / TK, start: Number(r.ini) / TK })) { mostrada = qual; if (selProx === sel) selProx = null; $('g').style.visibility = ''; $('g').style.pointerEvents = ''; $('g').setAttribute('aria-label', traduz('Gráfico de ' + prop.nome + ': arraste keyframes e alças')); } else { c = null; sujo = true; }
  }
  ['value', 'speed'].forEach(m => $(m).onclick = () => g.setMode(m)); $('undo').onclick = g.undo; $('fit').onclick = g.fit;
  $('tog').onclick = () => { const p = $('pre'); p.hidden = !p.hidden; $('tog').setAttribute('aria-expanded', !p.hidden); g.redraw(); };
  const aplica = b => c ? g.apply(b) : diz('Selecione um clipe');
  document.querySelectorAll('#pre .fab').forEach((b, i) => b.onclick = () => aplica(PRONTAS[i].slice(1)));
  const minhas = SinuosaMinhas({ fs, pasta: P, graph: { captura: () => c ? g.captura() : 'Selecione um clipe' }, aplica, diz });
  // A janela segue o Effect Controls enquanto existir. No simulador nao ha child_process.
  // Se o encaixe cair por qualquer motivo, volta sozinho.
  try { const { spawn } = require('child_process'); let f, vezes = 0, saindo = false; const liga = () => { f = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', AQUI + 'encaixe.ps1', '-Pasta', P, '-Projeto', trava || '-', ...(vinculo ? ['-Vinculo', vinculo] : []), '-Idioma', IDIOMA], { windowsHide: true, stdio: 'ignore' }); f.on('error', () => {}); f.on('exit', () => { if (!saindo && ++vezes < 6) setTimeout(liga, 2000 * vezes); }); }; liga(); window.addEventListener('unload', () => { saindo = true; f.kill(); }); } catch (e) {}
  diz('Preparando…'); const chamou = Date.now(); let calado = false;
  for (;;) try { const v = (await pede('oi', {}, 2500)).versao; if (!/^0\.(1\.|2\.[01]$)/.test(v)) break; diz('Feche e abra o Premiere para terminar a atualização da Sinuosa'); await espera(5000); } catch (e) { diz('Esperando o motor da Sinuosa'); if (!calado && Date.now() - chamou > 60000) { calado = true; reg.anota('motor sem resposta por 1 minuto ao abrir', 'abertura'); } await espera(700); }
  // A primeira importacao de um arquivo demora mais. Fica para depois de encaixar e mostrar a curva, com o mouse longe da tela.
  // Ela ocupa o Premiere por alguns segundos, uma vez por sessao. So com preparar: true em trava.json: sem isso, nada e importado enquanto a pessoa nao mexe na Sinuosa.
  let pronta = !preparar, ultT = -1, ultI = 0, topo = 0, paiVez = 0, laco = 0; const abriu = performance.now();
  async function prepara() { ocupado = true; pronta = true; try { diz('Preparando, uma vez por sessão…'); const t = performance.now(), u = await idx(); try { await pede('importa', { ...bib.grava([[0, .5, 0, .5]]), sigs: ['aquece'] }, 60000); } finally { await volta0(u); } M.aquece = Math.round(performance.now() - t); } catch (e) { M.erros.push('preparo: ' + e.message); } finally { diz(''); ocupado = false; if (pend) trabalha(); } }
  // Segue a selecao do Effect Controls: encaixe.ps1 le o painel uma vez depois de cada clique nele e escreve selecao.json.
  const leSel = () => { try { return fs.readFileSync(P + 'selecao.json', 'utf8'); } catch (e) { return ''; } }; let visto = leSel(), chegou = null;
  setInterval(() => { const t = leSel(); if (t && t !== visto) try { chegou = JSON.parse(t).l; visto = t; agita(); acorda(); } catch (e) {} }, 100);
  const parecenca = (window.sinuosaIdioma || 'en') === 'en' ? .72 : .85;
  async function segue(l) {
    let r = SinuosaSegue.casa(l, props, exata, parecenca); const marcadas = l.filter(q => q.a >= 6 && (q.m || q.ch.some(k => k[1]))).length;
    if (r.length < marcadas) { await releLista(); r = SinuosaSegue.casa(l, props, exata, parecenca); }
    M.seguiu = { marcadas, achei: r.map(q => q.id), duvida: r.duvida }; if (!r.length) return;
    // O mesmo de antes, ja aberto: o clique foi em outra coisa do painel, e a selecao feita aqui continua.
    const ids = r.map(q => q.id), nova = JSON.stringify(r), aberta = prop ? [exata(prop), ...juntas] : []; if (nova === marca && ids.length === aberta.length && ids.every(i => aberta.includes(i))) return; marca = nova; aqui = false;
    const p = props.find(q => prop && exata(q) === exata(prop) && ids.includes(exata(q))) || props.find(q => exata(q) === ids[0]);
    abre(p, ids, Object.fromEntries(r.map(q => [q.id, q.sel === true || { n: q.sel }])));
  }
  // Parado, pergunta pouco ao Premiere; com o mouse aqui ou algo mudando, acompanha de perto.
  for (;;) {
    // Com vinculos na sequencia, olha mais vezes se algo mudou (uma pergunta de 1 ms); o resto do laco segue no ritmo de sempre.
    const perto = pai && pai.tem(), ritmo = performance.now() - vivo < 4000 ? 120 : 450; let foi = false; await Promise.race([espera(perto ? pai.pressa() ? 10 : 60 : ritmo), new Promise(r => { acorda = () => { foi = true; r(); }; })]); if (ocupado || g.busy()) { if (foi) laco = 0; continue; }
    // O vinculo continua valendo com a janela escondida.
    if (pai && performance.now() - paiVez > (perto ? 8 : 200) && !(perto && pai.calmo())) { ocupado = true; let antes = false; try { const q = await pai.passo(); if (q === 2) antes = true; else if (q) { sinal = ''; foi = true; } } finally { ocupado = false; paiVez = performance.now(); if (pend) trabalha(); } if (antes) continue; } // o filho primeiro, o grafico depois
    if (ocupado || document.hidden) continue; if (perto && !foi && performance.now() - laco < ritmo) continue; laco = performance.now();
    const [s, t] = (await ev('SINUOSA.sinal()')).split('#'); if (ocupado || g.busy()) continue;
    // So com o clipe ja carregado: a leitura e do clipe que esta aberto agora.
    if (chegou && s === sinal && !gravando) { const l = chegou; chegou = null; try { await segue(l); } catch (e) { M.erros.push('segue: ' + e.message); } continue; }
    if (!pronta && c && s === sinal && performance.now() - abriu > 1500 && performance.now() - vivo > 600) { await prepara(); continue; }
    // Importar apaga o "refazer" do Premiere: logo depois de um Ctrl+Z, nada e adiantado.
    const parou = ultT, i = Number(s.split('|')[4]) || 0; ultT = Number(t); if (i > ultI) topo = i; ultI = i; M.abriu = M.abriu || (c ? Math.round(performance.now()) : 0);
    if (s !== sinal) { agita(); ocupado = true; const vez = trocas; sujo = false; try { await carrega(s); sinal = vez !== trocas || sujo ? '' : s; } catch (e) { if (vez !== trocas) { sinal = ''; continue; } const mudo = e.message === 'motor sem resposta'; c = null; mostrada = ''; $('g').style.visibility = 'hidden'; M.erros.push(e.message); diz(mudo ? 'Esperando o motor da Sinuosa' : e.message); sinal = mudo ? '' : s; } finally { ocupado = false; if (pend) trabalha(); } }
    else if (c && Number(t) === parou && performance.now() - vivo > 250 && i >= topo && aqui && await adianta()) continue;
    else if (c && t && !levando) { const q = (Number(t) - Number(c.ini)) / TK; if (Math.abs(q - nowT) > 1e-4) { agita(); nowT = q; g.seek(q); } }
  }
})();
