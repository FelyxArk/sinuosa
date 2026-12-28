// Parent link: o clipe filho acompanha Position, Scale e Rotation de outro clipe. O movimento herdado fica em keyframes normais de um
// efeito Transform, e o vinculo fica guardado na sequencia. A conta esta em vinculo.js; quem grava e o motor (vinculos, vincula).
// So a leitura passa pelo ExtendScript, em pedacos curtos para nao prender o Premiere.
(root => {
  const TK = 254016000000, PEDACO = 60, LIMITE = 5400, MIN = 20000, MAX = 32766;
  // Parte que roda dentro do Premiere. L = projeto liberado ("*" libera todos).
  const DENTRO = L => `$.global.SINUOSAP=(function(){app.enableQE();try{if($.global.SINUOSAP&&$.global.SINUOSAP.larguei)$.global.SINUOSAP.larguei();}catch(e){}var H={},L=${JSON.stringify(L)},G='AE.ADBE Geometry2',M='AE.ADBE Motion';
    function seq(){if(!L||!app.project||(L!=='*'&&(app.project.name!==L||app.projects.numProjects!==1)))return null;return app.project.activeSequence||null;}
    function txt(t){t=String(t);var o='',i,k;for(i=0;i<t.length;i++){k=t.charCodeAt(i);o+=k<32||k===34||k===92?' ':t.charAt(i);}return '"'+o+'"';}
    function val(x){return x instanceof Array?'['+x[0]+','+x[1]+']':String(x);}
    function acha(id){var s=seq(),h=H[id],t,i,c;if(!s)return null;try{if(h&&h.s===s.sequenceID&&s.videoTracks[h.v].clips[h.i].nodeId===id){h.c=s.videoTracks[h.v].clips[h.i];return h;}}catch(e){}
      for(t=0;t<s.videoTracks.numTracks;t++)for(i=0;i<s.videoTracks[t].clips.numItems;i++){c=s.videoTracks[t].clips[i];if(c.nodeId===id)return H[id]={s:s.sequenceID,v:t,i:i,c:c};}return null;}
    function comp(c,m){for(var i=0;i<c.components.numItems;i++)if(c.components[i].matchName===m)return c.components[i];return null;}
    function nosso(c){var i,x,p,k;for(i=0;i<c.components.numItems;i++){x=c.components[i];if(x.matchName!==G)continue;p=x.properties;if(p[6].isTimeVarying()||p[5].isTimeVarying()||p[5].getValue()!==0)continue;k=p[6].getValue();if(k>=${MIN}&&k<=${MAX}&&k===Math.floor(k))return {i:i,m:k,x:x};}return null;}
    function le(p){var k,i,o=[],m=[],a,b,t,u=[.27,.64],j;if(!p.isTimeVarying())return '{"v":'+val(p.getValue())+'}';k=p.getKeys();for(i=0;i<k.length;i++){o.push('["'+k[i].ticks+'",'+val(p.getValueAtKey(k[i]))+']');if(i<k.length-1)for(j=0;j<2;j++){a=k[i].seconds;b=k[i+1].seconds;t=new Time();t.seconds=a+(b-a)*u[j];m.push(val(p.getValueAtTime(t)));}}return '{"k":['+o.join(',')+'],"m":['+m.join(',')+']}';}
    // So esquece o valor guardado depois de devolver. Em outra sequencia ele espera; se o clipe ou o efeito sumiu, nao ha o que devolver.
    function volta1(d){var x=VI[d],a=d.split(':'),h,k,p,s=seq();if(!s||s.sequenceID!==x.s)return;try{h=acha(a[0]);k=h&&nosso(h.c);if(k){p=k.x.properties[Number(a[1])];if(x.j<0)p.setValue(x.o,0);else if(p.isTimeVarying()&&p.getKeys()[x.j])p.setValueAtKey(p.getKeys()[x.j],x.o,0);}delete VI[d];}catch(e){}}
    // Valor gravado de verdade: durante um arrasto ao vivo, um quadro do filho esta com um valor provisorio.
    var VI={};function real(d,p,k,j){var x=VI[d];return x&&x.j===j?x.o:k?p.getValueAtKey(k):p.getValue();}
    function pontas(p,d){var k,o=[],i,j;if(!p.isTimeVarying())return '[0,'+val(real(d,p,null,-1))+']';k=p.getKeys();for(i=0;i<=4;i++){j=Math.floor((k.length-1)*i/4);o.push(val(real(d,p,k[j],j)));}return '['+k.length+','+o.join(',')+']';}
    function ajustado(v,ini){var q=qe.project.getActiveSequence().getVideoTrackAt(v),i,z;for(i=0;i<q.numItems;i++){z=q.getItemAt(i);if(z.type!=='Empty'&&String(z.start.ticks)===ini)return !!z.scaleToFrameSize;}return null;}
    return {
      est:function(){try{var s=seq(),q,i,c=null,n=0,t,w=0;if(!s)return '';q=s.getSelection();for(i=0;i<q.length;i++)if(q[i].mediaType==='Video'&&q[i].components){c=q[i];n++;}for(t=0;t<s.videoTracks.numTracks;t++)w+=s.videoTracks[t].clips.numItems;return [s.sequenceID,qe.project.undoStackIndex(),w,n===1?c.nodeId:'',n].join('|');}catch(e){return '';}},
      agulha:function(){return seq().getPlayerPosition().ticks;},
      cheio:function(id){var k=nosso(acha(id).c),o=[],f=[1,3,7],i,j,p,z,l;for(i=0;i<3;i++){p=k.x.properties[f[i]];if(!p.isTimeVarying()){o.push('[[null,'+val(real(id+':'+f[i],p,null,-1))+']]');continue;}z=p.getKeys();l=[];for(j=0;j<z.length;j++)l.push('["'+z[j].ticks+'",'+val(real(id+':'+f[i],p,z[j],j))+']');o.push('['+l.join(',')+']');}return '['+o.join(',')+']';},
      // Ao vivo: o que o clipe selecionado vale agora na agulha. O Premiere muda o valor durante o arrasto, antes de entrar no historico.
      agora:function(id){try{var s=seq(),h=acha(id),p,t,g=s.getPlayerPosition(),tk=Number(g.ticks),o=[],i,f=[0,1,4,5];if(!h||tk<Number(h.c.start.ticks)||tk>=Number(h.c.end.ticks))return '';p=comp(h.c,M).properties;t=new Time();t.seconds=g.seconds-h.c.start.seconds+h.c.inPoint.seconds;for(i=0;i<4;i++)o.push(val(p[f[i]].isTimeVarying()?p[f[i]].getValueAtTime(t):p[f[i]].getValue()));return g.ticks+'|'+qe.project.undoStackIndex()+'|['+o.join(',')+']';}catch(e){return '';}},
      // Valor provisorio so no quadro da agulha, sem passar pelo historico. larguei() devolve o que estava gravado.
      // Escreve so o que mudou, redesenha uma vez, e ja devolve a leitura seguinte do clipe arrastado.
      poe:function(l,id){try{var u=qe.project.undoStackIndex(),W=[],i,j,k,p,z,q,d,v,f=[1,3,7];function perto(a,b){if(a instanceof Array)return Math.abs(a[0]-b[0])<1e-7&&Math.abs(a[1]-b[1])<1e-7;return Math.abs(a-b)<1e-5;}
        for(i=0;i<l.length;i++){k=nosso(acha(l[i][0]).c);if(!k)continue;for(j=0;j<3;j++){p=k.x.properties[f[j]];d=l[i][0]+':'+f[j];v=l[i][2+j];q=-1;z=null;if(p.isTimeVarying()){
          z=p.getKeys();q=Math.max(0,Math.min(z.length-1,Math.round((Number(l[i][1])-Number(z[0].ticks))/l[i][5])));if(Math.abs(Number(z[q].ticks)-Math.max(Number(z[0].ticks),Math.min(Number(z[z.length-1].ticks),Number(l[i][1]))))>l[i][5]/2)continue;}
          if(VI[d]&&VI[d].j!==q)volta1(d);if(!VI[d]){k.o=q<0?p.getValue():p.getValueAtKey(z[q]);if(perto(v,k.o))continue;VI[d]={j:q,o:k.o,w:null,s:seq().sequenceID};}else if(perto(v,VI[d].w))continue;VI[d].w=v;W.push([p,q<0?null:z[q],v]);}}
        for(i=0;i<W.length;i++){k=i===W.length-1?1:0;if(W[i][1])W[i][0].setValueAtKey(W[i][1],W[i][2],k);else W[i][0].setValue(W[i][2],k);}return u+'|'+qe.project.undoStackIndex()+'#'+this.agora(id);}catch(e){return 'ERRO '+e.message+' '+e.line;}},
      larguei:function(){var d,l=[],n=0;for(d in VI)l.push(d);for(d=0;d<l.length;d++)volta1(l[d]);for(d in VI)n++;return n;},
      // Linha: guarda a selecao, limpa para o clique valer sem duvida, e devolve depois. Uma lamina cortando sobe o historico.
      larga:function(){try{var s=seq(),q,i;if(!s)return '';q=s.getSelection();H.sel=[];for(i=0;i<q.length;i++){H.sel.push(q[i]);q[i].setSelected(false,i===q.length-1);}return s.sequenceID+'|'+qe.project.undoStackIndex()+'|'+s.getPlayerPosition().ticks;}catch(e){return '';}},
      volta:function(tk){try{var s=seq(),q=s.getSelection(),i,t=H.sel||[];for(i=0;i<q.length;i++)q[i].setSelected(false,false);for(i=0;i<t.length;i++)t[i].setSelected(true,i===t.length-1);if(tk&&s.getPlayerPosition().ticks!==tk)s.setPlayerPosition(tk);H.sel=null;return 'ok';}catch(e){return 'ERRO '+e.message;}},
      nome:function(id){var h=acha(id);if(!h)return 'null';var l=seq().videoTracks[h.v].clips,c=l[h.i+1],k=!!c&&h.i+1<l.numItems&&c.start.ticks===h.c.end.ticks&&c.name===h.c.name&&Number(c.inPoint.ticks)-Number(c.start.ticks)===Number(h.c.inPoint.ticks)-Number(h.c.start.ticks);return '{"n":'+txt(h.c.name)+',"v":'+h.v+',"fim":"'+h.c.end.ticks+'","cortado":'+k+'}';},
      // Clipes que aparecem ao mesmo tempo que o filho, do mais alto para o mais baixo.
      lista:function(id){var h=acha(id),s=seq(),t,i,c,a,b,o=[];if(!h)return '[]';a=h.c.start.seconds;b=h.c.end.seconds;for(t=s.videoTracks.numTracks-1;t>=0;t--)for(i=0;i<s.videoTracks[t].clips.numItems;i++){c=s.videoTracks[t].clips[i];if(c.start.seconds>=b)break;if(c.end.seconds<=a||c.nodeId===id)continue;o.push('{"id":'+txt(c.nodeId)+',"n":'+txt(c.name)+',"v":'+t+'}');}return '['+o.join(',')+']';},
      marcados:function(){var s=seq(),t,i,c,k,o=[];for(t=0;t<s.videoTracks.numTracks;t++)for(i=0;i<s.videoTracks[t].clips.numItems;i++){c=s.videoTracks[t].clips[i];k=nosso(c);if(k)o.push('['+txt(c.nodeId)+','+k.m+',"'+c.start.ticks+'","'+c.inPoint.ticks+'"]');}return '['+o.join(',')+']';},
      info:function(id,filho){try{var h=acha(id),s=seq(),c,m,o,k,g,x;if(!h)return 'null';c=h.c;m=comp(c,M);o='{"id":'+txt(id)+',"n":'+txt(c.name)+',"v":'+h.v+',"ini":"'+c.start.ticks+'","fim":"'+c.end.ticks+'","inp":"'+c.inPoint.ticks+'","tb":"'+s.timebase+'","W":'+s.frameSizeHorizontal+',"H":'+s.frameSizeVertical+',"seq":"'+s.sequenceID+'","vel":'+(c.getSpeed()===1&&!c.isSpeedReversed());
        if(!m)return o+',"semMotion":true}';o+=',"uni":'+(m.properties[3].getValue()==true)+',"pos":'+le(m.properties[0])+',"esc":'+le(m.properties[1])+',"rot":'+le(m.properties[4]);if(!filho)return o+'}';
        o+=',"anc":'+le(m.properties[5]);g='';if(c.projectItem){x=/VideoInfo(?:>|=")([^<"]*)/.exec(c.projectItem.getProjectMetadata());g=x?x[1]:'';}else if(c.isMGT())g='seq';x=ajustado(h.v,String(c.start.ticks));o+=',"tam":'+txt(g)+',"fit":'+x+',"par":'+txt(s.getSettings().videoPixelAspectRatio);
        k=nosso(c);if(k)o+=',"t":{"c":'+k.i+',"m":'+k.m+',"s":['+pontas(k.x.properties[1],id+':1')+','+pontas(k.x.properties[3],id+':3')+','+pontas(k.x.properties[7],id+':7')+']}';return o+'}';}catch(e){return '{"e":'+txt(e.message)+'}';}},
      am:function(id,i,a,d,n){var p=comp(acha(id).c,M).properties[i],o=[],j,t;for(j=0;j<n;j++){t=new Time();t.seconds=a+d*j;o.push(val(p.getValueAtTime(t)));}return '['+o.join(',')+']';}};})();'ok'`;

  // d depois de b: usado quando um filho troca de pai sem sair do lugar.
  const junta = (d, b) => { if (!b) return d; const c = Math.cos(d.r * Math.PI / 180) * d.s, s = Math.sin(d.r * Math.PI / 180) * d.s; return { x: d.x + b.x * c - b.y * s, y: d.y + b.x * s + b.y * c, s: d.s * b.s, r: d.r + b.r }; };
  const resumo = t => { let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; } return a.toString(36) + b.toString(36); };
  const igual = (a, b) => a.flat(2).length === b.flat(2).length && a.flat(2).every((v, i) => Math.abs(v - b.flat(2)[i]) <= 2e-4 * Math.max(1, Math.abs(v)));
  const NUM = { pos: 0, esc: 1, rot: 4, anc: 5 };

  // o = { ev, pede, V (vinculo.js), projeto, espera }
  function cria(o) {
    const { ev, pede, V, espera } = o, J = async s => { const t = await ev('SINUOSAP.' + s); try { return JSON.parse(t); } catch (e) { throw new Error('não li os clipes'); } };
    let cache = new Map(), lidos = new Map(), texto = '', L = [], sq = ''; const limpa = () => { cache = new Map(); lidos = new Map(); };
    const info = async (id, filho) => { const k = id + (filho ? '+' : ''); if (!cache.has(k)) { const r = await J(`info(${JSON.stringify(id)},${!!filho})`); if (r && r.e) throw new Error(r.e); cache.set(k, r); } return cache.get(k); };
    const de = f => L.find(e => e.f === f);
    async function carrega(seq) { const { d } = await pede('vinculos', { seq }); if (d === texto && seq === sq) return L; let j = null; if (d) { try { j = JSON.parse(d); } catch (e) {} if (!j || j.v !== 1 || !Array.isArray(j.l)) throw new Error('os dados do vínculo não são desta versão'); } texto = d; sq = seq; L = j ? j.l : []; return L; }
    const escreve = l => l.length ? JSON.stringify({ v: 1, l }) : '';

    // Tamanho do clipe na tela com Scale em 100%. Sem certeza, recusa.
    function quadro(c) {
      if (c.tam === 'seq') return [c.W, c.H]; const m = /^\s*(\d+)\s*x\s*(\d+)\s*\((\d+)[.,](\d+)\)/.exec(c.tam || ''); if (!m || c.fit === null) throw new Error('Não consegui ler o tamanho deste clipe');
      if (+(m[3] + '.' + m[4]) !== 1) throw new Error('Este clipe não tem pixel quadrado'); const w = +m[1], h = +m[2], f = c.fit ? Math.min(c.W / w, c.H / h) : 1; return [w * f, h * f];
    }
    function serve(c, quem) {
      if (!c) throw new Error(quem === 'pai' ? 'O pai não está mais nesta sequência' : 'O clipe sumiu'); const q = quem === 'pai' ? 'O pai' : 'Este clipe';
      if (c.semMotion) throw new Error(q + ' não tem Motion'); if (!c.vel) throw new Error(q + ' tem a velocidade alterada'); if (!c.uni) throw new Error(q + ' está sem Uniform Scale');
      if (c.par && !/^1(\.0+)?(:1)?$/.test(String(c.par).replace(/\s/g, ''))) throw new Error('A sequência não tem pixel quadrado'); return c;
    }
    // Valores de uma propriedade nos quadros i0..i1 do filho. Antes do primeiro e depois do ultimo keyframe o valor nao muda.
    async function serie(c, nome, t0, tb, n) {
      const p = c[nome]; if (!p.k) return Array(n).fill(p.v); const tc = i => t0 + BigInt(i) * tb - BigInt(c.ini) + BigInt(c.inp), a = BigInt(p.k[0][0]), b = BigInt(p.k[p.k.length - 1][0]), r = []; let i = 0;
      while (i < n && tc(i) <= a) { r.push(p.k[0][1]); i++; } let f = i; while (f < n && tc(f) < b) f++;
      // O mesmo pai serve a varios filhos: cada quadro dele e lido uma vez so.
      const eu = c.id + ':' + nome; if (!lidos.has(eu)) lidos.set(eu, new Map()); const G = lidos.get(eu);
      for (let j = i; j < f;) { if (G.has(tc(j))) { j++; continue; } let q = 1; while (q < PEDACO && j + q < f && !G.has(tc(j + q))) q++; const v = await J(`am(${JSON.stringify(c.id)},${NUM[nome]},${Number(tc(j)) / TK},${Number(tb) / TK},${q})`); if (v.length !== q) throw new Error('não li o movimento'); v.forEach((x, k) => G.set(tc(j + k), x)); j += q; if (j < f) await espera(0); }
      for (; i < f; i++) r.push(G.get(tc(i)));
      while (r.length < n) r.push(p.k[p.k.length - 1][1]); return r;
    }
    async function poses(c, t0, tb, n, w, h) {
      const [P, E, R, A] = [await serie(c, 'pos', t0, tb, n), await serie(c, 'esc', t0, tb, n), await serie(c, 'rot', t0, tb, n), w ? await serie(c, 'anc', t0, tb, n) : null];
      return P.map((p, i) => ({ x: p[0] * c.W, y: p[1] * c.H, e: E[i] / 100, r: R[i], ...(A ? { ax: A[i][0] * w, ay: A[i][1] * h } : {}) }));
    }
    // Pai, avo... de um vinculo, do mais perto para o mais longe.
    async function cadeia(e) { const l = []; for (let q = e, n = 0; q; q = de(q.p), n++) { if (n > 50) throw new Error('Os vínculos fecham um círculo'); l.push([q, serve(await info(q.p), 'pai')]); } return l; }
    async function mundo(e, C, k, t0, tb, n) { const p = await poses(C[k][1], t0, tb, n); if (!C[k + 1]) return p; const d = await deltas(C[k + 1][0], C, k + 1, t0, tb, n); return p.map((q, i) => V.mundo(q, d[i])); }
    const deltas = async (e, C, k, t0, tb, n) => (await mundo(e, C, k, t0, tb, n)).map(p => junta(V.delta(p, e.p0), e.b));
    // Tempos relativos ao filho (mover tudo junto nao muda nada) e numeros arredondados (salvar e reabrir pode mudar a ultima casa).
    const impressao = (e, f, C) => { const d = (a, b) => String(BigInt(a) - BigInt(b)); return resumo(JSON.stringify([d(f.fim, f.ini), f.inp, f.tb, f.W, f.H, f.tam, f.fit, f.pos, f.esc, f.rot, f.anc, C.map(([q, c]) => [q.p, q.p0, q.b || 0, d(c.ini, f.ini), c.inp, c.pos, c.esc, c.rot])], (k, v) => typeof v === 'number' ? +v.toPrecision(6) : v)); };
    const assinatura = r => [r.pos, r.esc, r.rot].map(l => l.length > 1 ? [l.length, ...[0, 1, 2, 3, 4].map(i => l[Math.floor((l.length - 1) * i / 4)])] : [0, l[0]]);
    // Valores do Transform para um vinculo, e a entrada nova dele.
    // O que esta gravado ja e o resultado certo? Salvar e reabrir pode mudar a ultima casa de um numero sem mudar a imagem.
    const iguais = new Map(), perto = (a, r) => [r.pos, r.esc, r.rot].every((l, i) => a[i].length === l.length && l.every(([t, v], n) => a[i][n][0] === t && [v].flat().every((x, c) => Math.abs(x - [a[i][n][1]].flat()[c]) <= (i ? 2e-3 : 2e-5))));
    async function assa(e) {
      const f = serve(await info(e.f, true)), C = await cadeia(e), [w, h] = quadro(f), tb = BigInt(f.tb), ini = BigInt(f.ini), N = Number((BigInt(f.fim) - ini) / tb); let lo = null, hi = null;
      for (const [c, nomes] of [[f, ['pos', 'esc', 'rot', 'anc']], ...C.map(([, c]) => [c, ['pos', 'esc', 'rot']])]) for (const q of nomes) if (c[q].k) { const k = c[q].k, m = t => Number(BigInt(t) - BigInt(c.inp) + BigInt(c.ini) - ini) / Number(tb), a = m(k[0][0]), b = m(k[k.length - 1][0]); lo = lo === null ? a : Math.min(lo, a); hi = hi === null ? b : Math.max(hi, b); }
      const pr = v => Math.min(Math.max(N - 1, 0), Math.max(0, v)), i0 = lo === null ? 0 : pr(Math.floor(lo)), i1 = lo === null ? 0 : pr(Math.ceil(hi)), n = i1 - i0 + 1; if (n > LIMITE) throw new Error('O movimento é longo demais para o vínculo');
      const t0 = ini + BigInt(i0) * tb, D = await deltas(e, C, 0, t0, tb, n), F = await poses(f, t0, tb, n, w, h);
      // Mesma conta de V.assa, com a mudanca ja pronta.
      const r = V.assaDelta(D, F, w, h), tk = i => String(BigInt(f.inp) + BigInt(i0 + i) * tb), s = assinatura(r), num = l => l.length > 1 ? l.map((v, i) => [tk(i), v]) : [[null, l[0]]];
      return { f, r: { pos: num(r.pos), esc: num(r.esc), rot: num(r.rot) }, e: { ...e, h: impressao(e, f, C), s, d: String(BigInt(f.inp) - ini) }, n };
    }
    // 'ok', 'sem' (o efeito foi tirado) ou 'mexido' (alguem mudou o efeito: nao e mais seguro regravar).
    async function estado(e) { const f = await info(e.f, true); return !f ? 'sem' : !f.t || f.t.m !== e.m ? 'sem' : igual(f.t.s, e.s) ? 'ok' : 'mexido'; }
    const item = (a, x = {}) => ({ f: a.e.f, v: a.f.v, ini: a.f.ini, inp: a.f.inp, m: a.e.m, ...a.r, ...x });
    // Grava tudo de uma vez. Se falhar, volta ao ponto de antes.
    async function grava(seq, itens, l, nome) {
      const u = Number(await ev('SINUOSA.idx()')), antes = texto, dados = escreve(l);
      let ate; try {
        // O desfazer tem que guardar o que valia antes do arrasto, nao o valor provisorio.
        await larguei(); const r = await pede('vincula', { seq, itens, antes, dados, nome }, 30000); ate = Number(await ev('SINUOSA.idx()')); limpa();
        // O Premiere pode aceitar calado e nao gravar: o efeito tem que estar la, com a marca e os valores pedidos.
        for (const i of itens) if (i.f) { const c = await info(i.f, true); if (!c || !c.t || c.t.m !== i.m || !igual(c.t.s, l.find(e => e.f === i.f).s)) throw Object.assign(new Error('o Premiere não guardou o efeito'), { gravou: true }); }
        // Lista grande: confere se o Premiere guardou inteira. Cortada, os vinculos se perderiam sem aviso.
        if (dados.length > 2000 && (await pede('vinculos', { seq })).d !== dados) throw Object.assign(new Error('Muitos vínculos nesta sequência'), { gravou: true });
        texto = dados; L = l; return { de: u, ate, ms: r.ms };
      } catch (e) {
        // So desfaz o que o motor diz que gravou. Sem isso, o passo a mais no historico pode ser uma edicao da pessoa.
        limpa(); texto = '?'; const agora = Number(await ev('SINUOSA.idx()')); if (e.gravou && agora > u && (ate === undefined || agora === ate)) await ev(`SINUOSA.ate(${u})`); throw e;
      }
    }
    async function liga(seq, f, p) {
      limpa(); await carrega(seq); if (f === p || V.circulo(new Map(L.map(e => [e.f, e.p])), f, p)) throw new Error('Este clipe já acompanha o que você quer ligar');
      const velho = de(f), est = velho ? await estado(velho) : 'sem'; if (est === 'mexido') throw new Error('O Transform deste vínculo foi mudado. Escolha Nenhum antes');
      const F = serve(await info(f, true)), tb = BigInt(F.tb), ini = BigInt(F.ini), fim = BigInt(F.fim); let t = BigInt(await ev('SINUOSAP.agulha()')); t = t < ini ? ini : t >= fim ? fim - tb : t; t = ini + (t - ini) / tb * tb;
      const copia = !velho && F.t ? F.t : null, e = { m: est === 'ok' ? velho.m : copia ? copia.m : MIN + Math.floor(Math.random() * (MAX - MIN + 1)), f, p, t0: String(t) };
      if (est === 'ok') { const C = await cadeia(velho); e.b = (await deltas(velho, C, 0, t, tb, 1))[0]; }
      // Copia de um filho: parte de onde o movimento copiado a deixou, se o original ainda existir.
      if (copia) for (const q of L.filter(q => q.m === copia.m)) { const o = await info(q.f, true); if (!o || await estado(q) !== 'ok') continue; try { e.b = (await deltas(q, await cadeia(q), 0, t - ini + BigInt(F.inp) - BigInt(o.inp) + BigInt(o.ini), tb, 1))[0]; } catch (x) {} break; }
      const resto = L.filter(q => q.f !== f), C = await cadeia(e); e.p0 = (await mundo(e, C, 0, t, tb, 1))[0]; if (!(Math.abs(e.p0.e) > 1e-6)) throw new Error('O pai está com escala 0 neste quadro');
      const a = await assa(e); return { ...await grava(seq, [item(a, est === 'ok' || copia ? { c: F.t.c } : { novo: true })], [...resto, a.e], 'Sinuosa: ligar ao pai'), n: a.n };
    }
    async function solta(seq, f) {
      limpa(); await carrega(seq); const e = de(f); if (!e) { const c = await info(f, true); return c && c.t ? grava(seq, [{ v: c.v, ini: c.ini, inp: c.inp, m: c.t.m, c: c.t.c, tira: true }], L, 'Sinuosa: tirar o vínculo') : null; } const est = await estado(e), c = await info(f, true), l = L.filter(q => q !== e), it = est === 'sem' ? [] : [{ v: c.v, ini: c.ini, inp: c.inp, m: e.m, c: c.t.c, [est === 'ok' ? 'tira' : 'larga']: true }];
      return { ...await grava(seq, it, l, 'Sinuosa: tirar o vínculo'), mexido: est === 'mexido' };
    }
    // Refaz o que mudou. varre: procura pedacos cortados do filho, que levam o efeito mas ainda nao estao na lista. Uma copia em outro
    // ponto da timeline nao entra: duplicar pai e filho juntos prenderia o filho novo ao pai antigo.
    async function refaz(seq, varre, direto) {
      // direto: os dados ja lidos servem. Se mudaram, o motor recusa a gravacao e a proxima vez le de novo.
      // Primeiro devolve o que estava gravado (sem redesenhar): a conferencia tem que ver o efeito como ele e, sem o valor provisorio.
      await larguei(); limpa(); if (!(direto && seq === sq && texto !== '?')) await carrega(seq); const erros = new Map(), itens = []; if (!L.length) return { erros, n: 0 }; const u = await ev('SINUOSAP.est()'); let l = L.slice();
      if (varre) { const T = await J('marcados()'), d = (a, b) => String(BigInt(a) - BigInt(b)), onde = new Map(T.map(([id, , a, b]) => [id, d(b, a)])); for (const [id, m] of T) if (!l.some(e => e.f === id)) { const e = l.find(e => e.m === m && (onde.has(e.f) ? onde.get(e.f) : e.d) === onde.get(id)); if (e) l.push({ ...e, f: id, h: '' }); } }
      const antigo = L; L = l;
      try { for (const e of l.slice()) try {
        const est = await estado(e); if (est === 'sem') continue; if (est === 'mexido') { erros.set(e.f, 'O Transform deste vínculo foi mudado'); continue; }
        const f = serve(await info(e.f, true)), C = await cadeia(e); const h = impressao(e, f, C); if (h === e.h || iguais.get(e.f) === h + e.h) continue; const a = await assa(e); if (e.h && perto(await J(`cheio(${JSON.stringify(e.f)})`), a.r)) { iguais.set(e.f, h + e.h); continue; } itens.push(item(a, { c: f.t.c })); l = l.map(q => q.f === e.f ? a.e : q);
      } catch (x) { erros.set(e.f, x.message); } } finally { L = antigo; }
      if (!itens.length) { await larguei(); return { erros, n: 0 }; }
      // Alguem mexeu enquanto eu lia: descarta e espera a proxima vez.
      if (await ev('SINUOSAP.est()') !== u) return { erros, n: 0, denovo: true };
      return { erros, n: itens.length, ...await grava(seq, itens, l, 'Sinuosa: acompanhar o pai') };
    }
    // Ao vivo: enquanto a pessoa arrasta um valor do pai (ou do filho), move o filho so no quadro da agulha. A gravacao de verdade
    // continua sendo refaz(), quando a mudanca entra no historico.
    let falhas = 0, motivo = '', passos = 0, base = '', inicio = '', dono = '', aberto = false, semVivo = false; async function larguei() { if (aberto) aberto = Number(await ev('SINUOSAP.larguei()')) > 0; base = ''; }
    const dela = id => L.filter(e => { for (let q = e, n = 0; q && n < 50; q = de(q.p), n++) if (q.f === id || q.p === id) return true; return false; });
    // O botao do mouse desceu: ja le tudo que a conta vai precisar, para o primeiro passo sair rapido.
    let quente = ''; async function aquece(id) { if (semVivo || !dela(id).length) return; await larguei(); limpa(); dono = id; const a = await ev(`SINUOSAP.agora(${JSON.stringify(id)})`); if (!a) return; try { for (const e of dela(id)) { await estado(e); await cadeia(e); } } catch (x) {} base = a; quente = id; }
    async function vivo(id, preso) {
      if (semVivo || !L.length) return false; const meus = dela(id); if (!meus.length) return false;
      if (id !== dono) { await larguei(); dono = id; } let a = await ev(`SINUOSAP.agora(${JSON.stringify(id)})`);
      // Cada volta e uma conversa so com o Premiere: escreve e ja recebe o valor seguinte.
      for (let vez = 0; vez < 8; vez++) {
        if (!a) return aberto; if (a === base) return aberto; const [tk, i, v] = a.split('|'), [tk0, i0, v0] = base.split('|'); base = a; if (tk !== tk0 || i !== i0 && !preso || v === v0) { // com o botao apertado, o historico pode subir junto com o valor
          if (aberto && tk !== tk0) await larguei(); return aberto; }
        if (!aberto) inicio = v0; else if (v === inicio) { await larguei(); base = a; return false; } // cancelou o arrasto: volta ao gravado
        if (!aberto && !(preso && quente === id)) limpa(); quente = ''; const [pos, esc, rot, anc] = JSON.parse(v), ja = c => c.id === id ? { ...c, pos: { v: pos }, esc: { v: esc }, rot: { v: rot }, anc: { v: anc } } : c, l = [];
        for (const e of meus) try {
          if (await estado(e) !== 'ok') continue; const f = ja(serve(await info(e.f, true))), C = (await cadeia(e)).map(([q, c]) => [q, ja(c)]), [w, h] = quadro(f), tb = BigInt(f.tb), ini = BigInt(f.ini), t = ini + (BigInt(tk) - ini) / tb * tb; if (BigInt(tk) < ini || BigInt(tk) >= BigInt(f.fim)) continue;
          const r = V.assaDelta(await deltas(e, C, 0, t, tb, 1), await poses(f, t, tb, 1, w, h), w, h); l.push([e.f, String(t - ini + BigInt(f.inp)), r.pos[0], r.esc[0], r.rot[0], Number(tb)]);
        } catch (x) {}
        if (!l.length) return aberto; aberto = true; const r = await ev(`SINUOSAP.poe(${JSON.stringify(l)},${JSON.stringify(id)})`), n = r.indexOf('#'), [x, y] = r.slice(0, n).split('|'); if (n < 0 || x !== y) motivo = n < 0 ? r.slice(0, 90) : 'historico ' + x + ' > ' + y;
        // Uma vez so pode ser a pessoa soltando o mouse no mesmo instante. Tres seguidas: esta escrita suja o historico, e o ao vivo se desliga.
        if (n < 0 || x !== y) { if (++falhas > 2) { semVivo = true; await larguei(); return false; } if (n < 0) return aberto; } else falhas = 0; a = r.slice(n + 1); passos++;
      }
      return aberto;
    }
    return { liga, solta, refaz, carrega, vivo, aquece, passos: () => passos, motivo: () => { const m = motivo; motivo = ''; return m; }, larguei, semVivo: () => semVivo, aberto: () => aberto, tem: () => L.length > 0, descende: (de0, eu) => { for (let q = de(de0), n = 0; q && n < 50; q = de(q.p), n++) if (q.p === eu) return true; return false; }, estado: async f => { limpa(); const e = de(f), c = await info(f, true); if (!e) return c && c.t ? { est: 'copia' } : null; const pai = await J(`nome(${JSON.stringify(e.p)})`); return { e, est: await estado(e), pai, cortado: !!(c && pai && pai.cortado && BigInt(c.fim) > BigInt(pai.fim)) }; }, lista: f => J(`lista(${JSON.stringify(f)})`), instala: () => ev(DENTRO(o.projeto)) };
  }

  // Linha "Pai" da tela e o relogio dela. passo() e chamado pelo laco da Sinuosa so quando nada esta sendo gravado.
  function tela({ ev, pede, V, projeto, espera, diz, $, ocupa, traduz, linha: fio }) {
    const X = cria({ ev, pede, V, projeto, espera }), sel = $('quem'), nota = $('paiNota'), linha = $('pai'), alca = $('alca'); let ant = '', seq = '', filho = '', ult = -1, topo = -1, conta = -1, quando = 0, sujo = false, varre = true, desfez = false, rec = null, pronto = false, fora = false, vez = 0, ligou = 0, gravei = -1e9, preso = false, mexeu = -1e9; const conta1 = (q, t) => { const d = M.diario; d.push(Math.round(performance.now()) + ' ' + q + (t ? ' [' + String(t).split('|').slice(-4).join('|') + ']' : '')); if (d.length > 120) d.shift(); }; const erros = new Map(), M = { erros: [], diario: [], refez: 0, ms: [] };
    const op = (v, t) => { const e = document.createElement('option'); e.value = e.dataset.v = v; e.textContent = e.dataset.nome = t; return e; }, avisa = t => { nota.textContent = nota.title = traduz(t || ''); }, rotulo = q => q.n + ' · V' + (q.v + 1);
    async function mostra() {
      const eu = ++vez, q = filho ? await X.estado(filho) : null; if (eu !== vez) return; const tem = q && q.est !== 'sem', copia = tem && q.est === 'copia'; sel.textContent = ''; sel.append(op('', traduz('Nenhum'))); sel.disabled = !filho; alca.disabled = !filho || !fio;
      if (copia) sel.append(op('-', traduz('Movimento copiado'))); else if (tem) sel.append(op(q.e.p, q.pai ? rotulo(q.pai) : '?')); sel.value = copia ? '-' : tem ? q.e.p : ''; avisa(!filho ? '' : copia ? 'Cópia: escolha o pai para ela acompanhar' : tem && q.est === 'mexido' ? 'O Transform deste vínculo foi mudado' : tem && !q.pai ? 'O pai não está mais nesta sequência' : tem ? erros.get(filho) || (q.cortado ? 'O pai foi cortado: só o primeiro pedaço é acompanhado' : performance.now() < ligou ? 'Ligado' : '') : '');
    }
    // A lista e lida so quando a pessoa abre o menu.
    sel.addEventListener('abrindo', async () => { if (!filho) return; const eu = filho, v = sel.value, l = (await X.lista(eu)).filter(q => !X.descende(q.id, eu)); if (eu !== filho) return; const f = document.createDocumentFragment(); f.append(op('', traduz('Nenhum'))); if (v && !l.some(q => q.id === v)) f.append(op(v, [...sel.options].find(o => o.value === v).text)); l.forEach(q => f.append(op(q.id, rotulo(q)))); sel.replaceChildren(f); sel.value = v; });
    const escolhe = async (f, p, s) => {
      try { avisa('Ligando…'); if (!p) avisa(''); const r = p ? await X.liga(s, f, p) : await X.solta(s, f); if (r) { rec = r; topo = ult = r.ate; M.ultimo = r; } erros.delete(f); ant = ''; sujo = true; quando = performance.now(); await mostra(); if (r && r.mexido) avisa('O Transform mudado ficou no clipe'); }
      catch (e) { M.erros.push(e.message); await mostra().catch(() => {}); avisa(e.message); } };
    sel.addEventListener('change', () => { const f = filho, p = sel.value, s = seq; if (!f || p === '-') return; ocupa(() => escolhe(f, p, s)); });
    // Arrastar da alca ate o clipe: o ajudante desenha a linha e, ao soltar em cima dos clipes, clica ali; quem ficou selecionado e o pai.
    if (fio) alca.addEventListener('pointerdown', x => { if (x.button || !filho || alca.disabled) return; x.preventDefault(); const f = filho, s = seq, r = alca.getBoundingClientRect(); alca.classList.add('puxa'); avisa('Solte em cima do clipe pai');
      ocupa(async () => { let recado = '', pai = null, g = '';
        try {
          if (!(g = await ev('SINUOSAP.larga()')) || g.split('|')[0] !== s) throw new Error('A sequência mudou'); const u = Number(g.split('|')[1]), juntos = new Map((await X.lista(f)).map(q => [q.id, q]));
          // Quem esta selecionado agora, e se serve de pai. Uma lamina corta em vez de selecionar: o historico sobe.
          const olha = async () => { const [, i, , id, n] = (await ev('SINUOSAP.est()')).split('|'), q = juntos.get(id); if (Number(i) > u) return { corte: true }; if (!Number(n)) return {}; if (Number(n) > 1) return { nao: 'Este clipe está num grupo. Escolha pela lista' }; if (id === f) return { nao: 'Solte em outro clipe, não nele mesmo' }; if (!q) return { nao: 'O pai precisa aparecer ao mesmo tempo que este clipe' }; if (X.descende(id, f)) return { nao: 'Este clipe já acompanha o que você quer ligar' }; return { id, nome: rotulo(q) }; };
          // Le ate repetir: o clique pode ainda estar na fila do Premiere.
          const firme = async vezes => { let a = await olha(); for (let i = 0; i < vezes && !a.corte; i++) { await espera(40); const b = await olha(); if ((b.id || b.nao || b.corte) && JSON.stringify(a) === JSON.stringify(b)) return b; a = b; } return a; };
          const id = fio.pede(r.left + r.width / 2, r.top + r.height / 2), t0 = performance.now(); let n = 0, visto = '', rever = 0;
          for (;;) {
            const q = fio.resposta(id); if (!q) { if (performance.now() - t0 > 1500) { recado = 'Não consegui usar a linha. Escolha pela lista'; break; } await espera(15); continue; }
            if (q.r === 'cancelou') break; if (q.r === 'fora') { recado = 'Solte em cima de um clipe da timeline'; break; } if (performance.now() - t0 > 65000) break;
            if (q.r === 'solta') { let v = await firme(5); if (!v.id && !v.nao && !v.corte) { fio.diz(id, q.n, 3, ''); v = await firme(9); } else fio.diz(id, q.n, 0, ''); if (v.corte) { await ev(`SINUOSA.ate(${u})`); recado = 'Pegue a Selection Tool (V) para ligar pela linha'; } else if (v.id) pai = v.id; else recado = v.nao || 'Solte em cima de um clipe da timeline'; break; }
            if (q.n !== n) { n = q.n; visto = ''; rever = 4; }
            if (rever > 0) { rever--; await espera(35); const v = await olha(); if (v.corte) { fio.diz(id, n, 2, ''); await ev(`SINUOSA.ate(${u})`); recado = 'Pegue a Selection Tool (V) para ligar pela linha'; break; } const t = (v.id ? 1 : 0) + '|' + (v.nome || traduz(v.nao || '')); if (t !== visto) { visto = t; fio.diz(id, n, ...t.split(/\|(.*)/s)); M.passou = t; } }
            else await espera(15);
          }
        } catch (e) { M.erros.push('linha: ' + e.message); recado = e.message; }
        finally { alca.classList.remove('puxa'); if (g) await ev(`SINUOSAP.volta(${JSON.stringify(g.split('|')[2])})`); }
        M.linha = { recado, pai }; if (pai) { ligou = performance.now() + 4000; await escolhe(f, pai, s); } else { await mostra().catch(() => {}); if (recado) avisa(recado); }
      }); });
    return { M, X, pressa: () => preso || X.aberto() || sujo && !desfez, tem: () => pronto && !fora && !linha.hidden && X.tem(),
      async passo() {
        if (fora) return false; if (!pronto) { if (await X.instala() !== 'ok') { fora = true; return false; } pronto = true; }
        const t = await ev('SINUOSAP.est()'), agora = performance.now(), p = !!(fio && fio.preso && fio.preso());
        if (p !== preso) { preso = p; conta1(p ? 'desceu' : 'subiu' + (X.aberto() ? ', aberto' : ''), t); if (p) { mexeu = agora; if (filho && t === ant && X.tem()) await X.aquece(filho); }
          // Soltou depois de um arrasto: grava sempre. O historico pode ter subido no comeco do arrasto, e nao no fim.
          else if (X.aberto()) { sujo = true; desfez = false; topo = Math.max(ult, Number(t.split('|')[1]) || 0); quando = agora + 30; } }
        if (!t) { linha.hidden = true; ant = ''; await X.larguei(); return false; } linha.hidden = false;
        if (t !== ant) {
          conta1('mudou', t); const [s, i, n, f] = t.split('|'), I = Number(i), so = ant && s === seq && n === conta && f === filho && I > topo && X.tem(); ant = t; if (s !== seq) { await X.larguei(); seq = s; topo = I; varre = sujo = true; erros.clear(); desfez = false; quando = agora; } if (n !== conta) { conta = n; varre = true; }
          // Voltar no historico nunca dispara regravacao: ela apagaria o refazer e prenderia a pessoa no mesmo passo.
          if (I !== ult) { desfez = I < topo; topo = Math.max(topo, I); ult = I; sujo = true; quando = agora; } filho = f;
          // Uma edicao comum: vai direto ao calculo, e o motor ja acorda enquanto isso.
          if (so) { pede('oi', {}, 2500).catch(() => {}); return 2; }
          try { await X.carrega(seq); await mostra(); } catch (e) { ant = ''; if (e.message === 'comando') { fora = true; linha.hidden = true; } else avisa(e.message); return false; }
        }
        const segura = preso && X.tem() && agora - mexeu < 8000; if (segura || !sujo || desfez || agora - quando < (agora - gravei < 600 && !X.aberto() ? 300 : 30)) { if ((segura || !sujo || desfez) && filho) { const n = X.aberto(), t1 = performance.now(), k = X.passos(), v = await X.vivo(filho, segura); if (X.passos() > k) { mexeu = performance.now(); conta1('ao vivo ' + (X.passos() - k) + ' em ' + Math.round(mexeu - t1) + ' ms', ''); } const porque = X.motivo(); if (porque) conta1('ao vivo parou: ' + porque, ''); if (v) { if (!n) M.vivos = (M.vivos || 0) + 1;
            // O valor mudou sem o historico andar: e um arrasto novo, nunca um refazer. Depois de um Ctrl+Z o numero do historico pode se repetir.
            if (desfez) { desfez = sujo = false; topo = ult; conta1('arrasto depois de desfazer', ''); } M.vivoMs = Math.round(performance.now() - t1); } M.semVivo = X.semVivo(); } return X.aberto() || segura ? 2 : false; } sujo = false; const t0 = performance.now();
        try { const r = await X.refaz(seq, varre, true); varre = !!r.denovo; conta1('gravou ' + r.n + (r.denovo ? ', de novo' : '') + [...r.erros.values()].map(q => ', ' + q).join('') + ' em ' + Math.round(performance.now() - t0) + ' ms', r.ate || ''); if (r.denovo) { sujo = true; quando = performance.now(); return true; } const antes = erros.get(filho); erros.clear(); r.erros.forEach((v, k) => erros.set(k, v)); if (r.n) { gravei = performance.now(); rec = r; topo = ult = r.ate; ant = ''; M.refez += r.n; M.ms.push(Math.round(performance.now() - t0)); } if (r.n || antes !== erros.get(filho)) await mostra(); return r.n > 0; }
        catch (e) { M.erros.push(e.message); await X.larguei().catch(() => {}); avisa(e.message); return false; }
      },
      // Desfazer pela Sinuosa: a regravacao automatica, ou os dois passos de ligar, saem junto com o que a pessoa fez.
      // Devolve true se ja desfez tudo.
      async desfaz() { if (!rec || Number(await ev('SINUOSA.idx()')) !== rec.ate) return false; await ev(`SINUOSA.ate(${rec.de})`); const eu = !rec.erros; rec = null; return eu; } };
  }
  const Y = { cria, tela, junta }; root.SinuosaPai = Y; if (typeof module === 'object' && module.exports) module.exports = Y; // no Premiere ha module e tela ao mesmo tempo
})(typeof window === 'object' ? window : globalThis);
