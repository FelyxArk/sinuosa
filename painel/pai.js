// Parent link: o clipe filho acompanha Position, Scale e Rotation de outro clipe, feitos no Motion ou em efeitos Transform. O movimento herdado fica em keyframes normais de um
// efeito Transform, e o vinculo fica guardado na sequencia. A conta esta em vinculo.js; quem grava e o motor (vinculos, vincula).
// So a leitura passa pelo ExtendScript, em pedacos curtos para nao prender o Premiere.
(root => {
  const TK = 254016000000, PEDACO = 60, LIMITE = 5400, MIN = 20000, MAX = 32766;
  // Parte que roda dentro do Premiere. L = projeto liberado ("*" libera todos).
  const DENTRO = L => `$.global.SINUOSAP=(function(){app.enableQE();try{if($.global.SINUOSAP&&$.global.SINUOSAP.larguei)$.global.SINUOSAP.larguei();}catch(e){}var H={},L=${JSON.stringify(L)},G='AE.ADBE Geometry2',M='AE.ADBE Motion';
    function seq(){if(!L||!app.project||(L!=='*'&&(app.project.name!==L||app.projects.numProjects!==1)))return null;return app.project.activeSequence||null;}
    function txt(t){t=String(t);var o='',i,k;for(i=0;i<t.length;i++){k=t.charCodeAt(i);o+=k<32||k===34||k===92?' ':t.charAt(i);}return '"'+o+'"';}
    function val(x){return x instanceof Array?'['+x[0]+','+x[1]+']':String(x);}
    // Quanto cada leitura custou de verdade, para vinculo.log. tempos() devolve e zera.
    var CT={};function agr(){return new Date().getTime();}function gasto(q,a){CT[q]=(CT[q]||0)+agr()-a;}
    // Onde o clipe esta. Guarda a posicao de todos por onde passa: uma volta pela timeline serve a todos os vinculos.
    // Um clipe a mais ou a menos desloca os vizinhos em poucas casas: olha em volta antes de procurar na timeline inteira.
    var VS='',VT=-1e9,VU=-1;function acha(id){var s=seq(),h=H[id],q,t,i,n,l,c,k,w=agr();if(!s)return null;q=s.sequenceID;
      try{if(h&&h.s===q){l=s.videoTracks[h.v].clips;n=l.numItems;for(k=0;k<9;k++){i=h.i+(k%2?(k+1)/2:-k/2);if(i<0||i>=n)continue;c=l[i];if(c.nodeId===id){h.i=i;h.c=c;return h;}}}}catch(e){}
      // Acabou de procurar em tudo e nao estava: nao procura de novo a cada vinculo de clipe apagado.
      if(VS===q&&w-VT<400&&w>=VT&&VU===qe.project.undoStackIndex())return null;
      var z=null;for(t=0;t<s.videoTracks.numTracks;t++){l=s.videoTracks[t].clips;n=l.numItems;for(i=0;i<n;i++){c=l[i];k=c.nodeId;h=H[k];if(h){h.s=q;h.v=t;h.i=i;h.c=null;}else h=H[k]={s:q,v:t,i:i,c:null};if(k===id){h.c=c;z=h;}}}
      VS=q;VT=agr();VU=qe.project.undoStackIndex();gasto('procura',w);return z;}
    function comp(c,m){for(var i=0;i<c.components.numItems;i++)if(c.components[i].matchName===m)return c.components[i];return null;}
    function marca(x){var p=x.properties,k;if(p[6].isTimeVarying()||p[5].isTimeVarying()||p[5].getValue()!==0)return 0;k=p[6].getValue();return k>=${MIN}&&k<=${MAX}&&k===Math.floor(k)?k:0;}
    function nosso(c,h){var i,x,k;
      // h: onde ele estava da ultima vez.
      if(h&&h.g>=0&&h.g<c.components.numItems){x=c.components[h.g];if(x.matchName===G){k=marca(x);if(k)return {i:h.g,m:k,x:x};}}for(i=0;i<c.components.numItems;i++){x=c.components[i];if(x.matchName!==G)continue;k=marca(x);if(k){if(h)h.g=i;return {i:i,m:k,x:x};}}return null;}
    // Um Transform que nao muda nada na imagem nao conta: quem poe o efeito e nao mexe nele continua como antes.
    function neutro(p){var i,f=[0,1,3,4,5,7],a,b;for(i=0;i<6;i++)if(p[f[i]].isTimeVarying())return false;a=p[0].getValue();b=p[1].getValue();return Math.abs(a[0]-b[0])<1e-7&&Math.abs(a[1]-b[1])<1e-7&&Math.abs(p[3].getValue()-100)<1e-6&&(p[2].getValue()==true||Math.abs(p[4].getValue()-100)<1e-6)&&p[5].getValue()===0&&p[7].getValue()===0;}
    // Skew e escala desigual deformam: o filho nao tem como copiar.
    function torto(p){return p[5].isTimeVarying()||p[5].getValue()!==0||(p[2].getValue()!=true&&(p[3].isTimeVarying()||p[4].isTimeVarying()||Math.abs(p[3].getValue()-p[4].getValue())>1e-6));}
    // Os Transform da pessoa, na ordem em que agem: o de posicao mais alta primeiro, o vizinho do Motion por ultimo. O do vinculo fica fora.
    function deles(c){var i,x,o=[];for(i=c.components.numItems-1;i>=0;i--){x=c.components[i];if(x.matchName===G&&!marca(x)&&!neutro(x.properties))o.push({i:i,p:x.properties});}return o;}
    // Quais efeitos sao Transform da pessoa. Num arrasto isso nao muda: le uma vez, e de novo se o numero de efeitos mudar.
    function quais(c){var q=TF[c.nodeId],n=c.components.numItems,i,o;if(q&&q.n===n)return q.o;o=[];for(i=n-1;i>=0;i--)if(c.components[i].matchName===G&&!marca(c.components[i]))o.push(i);TF[c.nodeId]={n:n,o:o};return o;}
    // Obturador: [Use Composition's Shutter Angle, Shutter Angle]. Com keyframes, vale o maior.
    function obt(p){var a=0,k,i;if(!p[10].isTimeVarying())a=p[10].getValue();else{k=p[10].getKeys();for(i=0;i<k.length;i++)a=Math.max(a,p[10].getValueAtKey(k[i]));}return '['+(p[9].getValue()==true?1:0)+','+a+']';}
    // O tamanho vem dos metadados da midia, que sao lentos: um so para todos os clipes da mesma midia, e vale enquanto o arquivo for o mesmo.
    // Sem arquivo (sequencia dentro de sequencia) ou sem resposta, vale por 30 segundos.
    var TM={},TF={};function tam(c){var g,q,d=agr(),x=c.projectItem,n,m='';if(!x)return tam1(c);n=String(x.nodeId);try{m=String(x.getMediaPath()||'');}catch(e){}q=TM[n];if(q&&q.m===m&&d-q.d<(m&&q.g?600000:30000))return q.g;g=tam1(c);TM[n]={m:m,d:d,g:g};gasto('tamanho',d);return g;}
    // Pixel da sequencia: as configuracoes sao uma leitura grande, e quase nunca mudam.
    var PR={};function pixel(s){var q=PR[s.sequenceID],d=agr();if(!q||d-q.d>600000){q=PR[s.sequenceID]={d:d,p:s.getSettings().videoPixelAspectRatio};gasto('config',d);}return q.p;}
    function tam1(c){var g='',x;if(c.projectItem){x=/VideoInfo(?:>|=")([^<"]*)/.exec(c.projectItem.getProjectMetadata());g=x?x[1]:'';}else if(c.isMGT())g='seq';return g;}
    // As amostras no meio mostram que so a curva mudou. Entre keyframes de quadros vizinhos nao ha quadro nenhum no meio.
    var QD=0;function le(p){var k,i,o=[],m=[],a,b,t,u=[.27,.64],j;if(!p.isTimeVarying())return '{"v":'+val(p.getValue())+'}';k=p.getKeys();for(i=0;i<k.length;i++){o.push('["'+k[i].ticks+'",'+val(p.getValueAtKey(k[i]))+']');if(i<k.length-1)for(j=0;j<2;j++){a=k[i].seconds;b=k[i+1].seconds;if(b-a<QD*1.5)break;t=new Time();t.seconds=a+(b-a)*u[j];m.push(val(p.getValueAtTime(t)));}}return '{"k":['+o.join(',')+'],"m":['+m.join(',')+']}';}
    // So esquece o valor guardado depois de devolver. Em outra sequencia ele espera; se o clipe ou o efeito sumiu, nao ha o que devolver.
    function volta1(d){var x=VI[d],a=d.split(':'),h,k,p,z,i,s=seq();if(!s||s.sequenceID!==x.s)return;try{h=acha(a[0]);k=h&&nosso(h.c);if(k){p=k.x.properties[Number(a[1])];if(x.j===-2){z=p.isTimeVarying()?p.getKeys():[];if(z.length===x.o.length)for(i=0;i<z.length;i++)p.setValueAtKey(z[i],x.o[i],0);}else if(x.j<0)p.setValue(x.o,0);else if(p.isTimeVarying()&&p.getKeys()[x.j])p.setValueAtKey(p.getKeys()[x.j],x.o,0);}delete VI[d];}catch(e){}}
    // Valor gravado de verdade: durante um arrasto ao vivo, um quadro do filho esta com um valor provisorio.
    var VI={};function real(d,p,k,j){var x=VI[d];if(x&&x.j===-2&&k)return x.o[j];return x&&x.j===j?x.o:k?p.getValueAtKey(k):p.getValue();}
    function pontas(p,d){var k,o=[],i,j;if(!p.isTimeVarying())return '[0,'+val(real(d,p,null,-1))+']';k=p.getKeys();for(i=0;i<=4;i++){j=Math.floor((k.length-1)*i/4);o.push(val(real(d,p,k[j],j)));}return '['+k.length+','+o.join(',')+']';}
    // Os itens da faixa (clipes e vazios) estao em ordem: procura pelo meio. Se algum nao disser onde comeca, olha um por um. O ajuste em si e lido sempre.
    function ajustado(v,ini){var w=agr(),q=qe.project.getActiveSequence().getVideoTrackAt(v),n=q.numItems,i=AJ[v+':'+ini],z,a,b,k,r=null;function eu(i){z=q.getItemAt(i);return !!z&&z.type!=='Empty'&&String(z.start.ticks)===ini;}
      if(!(i!==undefined&&i<n&&eu(i))){i=-1;a=0;b=n-1;try{while(a<=b){k=(a+b)>>1;if(eu(k)){i=k;break;}r=Number(z.start.ticks);if(!(r>=0))break;if(r===Number(ini)){for(i=Math.max(0,k-3);i<Math.min(n,k+4);i++)if(eu(i))break;if(i>=Math.min(n,k+4))i=-1;break;}if(r<Number(ini))a=k+1;else b=k-1;}}catch(e){i=-1;}
        if(i<0)for(k=0;k<n;k++)if(eu(k)){i=k;break;}if(i<0){gasto('ajuste',w);return null;}AJ[v+':'+ini]=i;}r=!!z.scaleToFrameSize;gasto('ajuste',w);return r;}var AJ={};
    return {
      // Ligar e um pedido da pessoa: le o tamanho da midia de novo.
      fresco:function(){TM={};PR={};VT=-1e9;return 1;},
      tempos:function(){var q,o=[];for(q in CT)if(CT[q]>=10)o.push(q+' '+CT[q]);CT={};return o.join(', ');},
      est:function(){try{var s=seq(),q,i,c=null,n=0,t,w=0;if(!s)return '';q=s.getSelection();for(i=0;i<q.length&&n<2;i++)if(q[i].mediaType==='Video'&&q[i].components){c=q[i];n++;}for(t=0;t<s.videoTracks.numTracks;t++)w+=s.videoTracks[t].clips.numItems;return [s.sequenceID,qe.project.undoStackIndex(),w,n===1?c.nodeId:'',n].join('|');}catch(e){return '';}},
      agulha:function(){return seq().getPlayerPosition().ticks;},
      cheio:function(id){var k=nosso(acha(id).c),o=[],f=[1,3,7],i,j,p,z,l;for(i=0;i<3;i++){p=k.x.properties[f[i]];if(!p.isTimeVarying()){o.push('[[null,'+val(real(id+':'+f[i],p,null,-1))+']]');continue;}z=p.getKeys();l=[];for(j=0;j<z.length;j++)l.push('["'+z[j].ticks+'",'+val(real(id+':'+f[i],p,z[j],j))+']');o.push('['+l.join(',')+']');}return '['+o.join(',')+']';},
      // Ao vivo: o que o clipe selecionado vale agora na agulha. O Premiere muda o valor durante o arrasto, antes de entrar no historico.
      agora:function(id){try{var s=seq(),h=acha(id),p,t,g=s.getPlayerPosition(),tk=Number(g.ticks),o=[],i,f=[0,1,4,5],z,j,d=[1,0,3,7],w,q=[];if(!h||tk<Number(h.c.start.ticks)||tk>=Number(h.c.end.ticks))return '';p=comp(h.c,M).properties;t=new Time();t.seconds=g.seconds-h.c.start.seconds+h.c.inPoint.seconds;for(i=0;i<4;i++)o.push(val(p[f[i]].isTimeVarying()?p[f[i]].getValueAtTime(t):p[f[i]].getValue()));z=quais(h.c);for(i=0;i<z.length;i++){w=[z[i]];for(j=0;j<4;j++){p=h.c.components[z[i]].properties[d[j]];w.push(val(p.isTimeVarying()?p.getValueAtTime(t):p.getValue()));}q.push('['+w.join(',')+']');}o.push('['+q.join(',')+']');return g.ticks+'|'+qe.project.undoStackIndex()+'|['+o.join(',')+']';}catch(e){return '';}},
      // Valor provisorio so no quadro da agulha, sem passar pelo historico. larguei() devolve o que estava gravado.
      // Escreve so o que mudou, redesenha uma vez, e ja devolve a leitura seguinte do clipe arrastado.
      poe:function(l,id){try{var u=qe.project.undoStackIndex(),W=[],i,j,k,p,z,q,d,v,t,b,m,f=[1,3,7];function perto(a,b){if(a instanceof Array)return Math.abs(a[0]-b[0])<1e-7&&Math.abs(a[1]-b[1])<1e-7;return Math.abs(a-b)<1e-5;}
        for(i=0;i<l.length;i++){k=acha(l[i][0]);if(!k)continue;k=nosso(k.c,k);if(!k)continue;for(j=0;j<3;j++){d=l[i][0]+':'+f[j];v=l[i][2+j];q=VI[d];p=k.x.properties[f[j]];
          // Poucos keyframes: a agulha quase sempre esta entre dois deles. Somar a mesma diferenca a todos leva a curva inteira, sem mudar a forma, ate o valor pedido.
          if(l[i][6]&&(q?q.j===-2:p.isTimeVarying())){if(q&&q.tk!==l[i][1]){volta1(d);q=null;}if(!q){t=new Time();t.seconds=Number(l[i][1])/${TK};b=p.getValueAtTime(t);if(perto(v,b))continue;z=p.getKeys();q=VI[d]={j:-2,o:[],b:b,z:z,w:null,tk:l[i][1],s:seq().sequenceID};for(m=0;m<z.length;m++)q.o.push(p.getValueAtKey(z[m]));}else if(perto(v,q.w))continue;
            q.w=v;for(m=0;m<q.z.length;m++)W.push([p,q.z[m],v instanceof Array?[q.o[m][0]+v[0]-q.b[0],q.o[m][1]+v[1]-q.b[1]]:q.o[m]+v-q.b]);continue;}
          // O mesmo quadro do passo anterior: o keyframe ja e conhecido, e listar todos de novo e o que mais pesa.
          if(q&&q.tk===l[i][1]&&q.w!==null){if(!perto(v,q.w)){q.w=v;W.push([k.x.properties[f[j]],q.z,v]);}continue;}p=k.x.properties[f[j]];q=-1;z=null;if(p.isTimeVarying()){
          z=p.getKeys();q=Math.max(0,Math.min(z.length-1,Math.round((Number(l[i][1])-Number(z[0].ticks))/l[i][5])));if(Math.abs(Number(z[q].ticks)-Math.max(Number(z[0].ticks),Math.min(Number(z[z.length-1].ticks),Number(l[i][1]))))>l[i][5]/2)continue;}
          if(VI[d]&&VI[d].j!==q)volta1(d);if(!VI[d]){k.o=q<0?p.getValue():p.getValueAtKey(z[q]);if(perto(v,k.o))continue;VI[d]={j:q,o:k.o,w:null,s:seq().sequenceID};}else if(perto(v,VI[d].w))continue;VI[d].w=v;VI[d].tk=l[i][1];VI[d].z=q<0?null:z[q];W.push([p,VI[d].z,v]);}}
        for(i=0;i<W.length;i++){k=i===W.length-1?1:0;if(W[i][1])W[i][0].setValueAtKey(W[i][1],W[i][2],k);else W[i][0].setValue(W[i][2],k);}return u+'|'+qe.project.undoStackIndex()+'#'+this.agora(id);}catch(e){return 'ERRO '+e.message+' '+e.line;}},
      larguei:function(){var d,l=[],n=0;for(d in VI)l.push(d);for(d=0;d<l.length;d++)volta1(l[d]);for(d in VI)n++;return n;},
      // Linha: guarda a selecao, limpa para o clique valer sem duvida, e devolve depois. Uma lamina cortando sobe o historico.
      larga:function(){try{var s=seq(),q,i;if(!s)return '';q=s.getSelection();H.sel=[];for(i=0;i<q.length;i++){H.sel.push(q[i]);q[i].setSelected(false,i===q.length-1);}return s.sequenceID+'|'+qe.project.undoStackIndex()+'|'+s.getPlayerPosition().ticks;}catch(e){return '';}},
      volta:function(tk){try{var s=seq(),q=s.getSelection(),i,t=H.sel||[];for(i=0;i<q.length;i++)q[i].setSelected(false,false);for(i=0;i<t.length;i++)t[i].setSelected(true,i===t.length-1);if(tk&&s.getPlayerPosition().ticks!==tk)s.setPlayerPosition(tk);H.sel=null;return 'ok';}catch(e){return 'ERRO '+e.message;}},
      nome:function(id){var h=acha(id);if(!h)return 'null';var l=seq().videoTracks[h.v].clips,c=l[h.i+1],k=!!c&&h.i+1<l.numItems&&c.start.ticks===h.c.end.ticks&&c.name===h.c.name&&Number(c.inPoint.ticks)-Number(c.start.ticks)===Number(h.c.inPoint.ticks)-Number(h.c.start.ticks);return '{"n":'+txt(h.c.name)+',"v":'+h.v+',"fim":"'+h.c.end.ticks+'","cortado":'+k+'}';},
      // Clipes que aparecem ao mesmo tempo que o filho, do mais alto para o mais baixo.
      lista:function(id){var h=acha(id),s=seq(),t,i,c,a,b,o=[];if(!h)return '[]';a=h.c.start.seconds;b=h.c.end.seconds;for(t=s.videoTracks.numTracks-1;t>=0;t--){var z=s.videoTracks[t].clips,n=z.numItems,y=n,m;i=0;while(i<y){m=(i+y)>>1;if(z[m].end.seconds<=a)i=m+1;else y=m;}for(;i<n;i++){c=z[i];if(c.start.seconds>=b)break;if(c.nodeId===id)continue;o.push('{"id":'+txt(c.nodeId)+',"n":'+txt(c.name)+',"v":'+t+'}');}}return '['+o.join(',')+']';},
      // Pedacos cortados dos filhos. l = [[filho, inicio na midia menos inicio na timeline, como estava gravado]]. Um pedaco continua com essa diferenca igual
      // a do filho, entao so abre os efeitos de quem tem uma delas. Le por partes (t, n = de onde continuar), para nao prender o Premiere.
      marcados:function(l,t,n){var s=seq(),w=agr(),o=[],D=[],E={},i,j,h,k,c,z,m,d,f=Number(s.timebase)/${TK}/2,fim=null;
        function poe(c,k){o.push('['+txt(c.nodeId)+','+k.m+',"'+c.start.ticks+'","'+c.inPoint.ticks+'"]');}
        for(i=0;i<l.length;i++){E[l[i][0]]=1;if(l[i][1]!==null)D.push(Number(l[i][1])/${TK});h=acha(l[i][0]);if(h){D.push(h.c.inPoint.seconds-h.c.start.seconds);if(!t&&!n){k=nosso(h.c,h);if(k)poe(h.c,k);}}}
        for(;t<s.videoTracks.numTracks&&!fim;t++,n=0){z=s.videoTracks[t].clips;m=z.numItems;for(i=n;i<m;i++){if(i>n&&i%20===0&&agr()-w>60){fim=[t,i];break;}c=z[i];d=c.inPoint.seconds-c.start.seconds;for(j=0;j<D.length;j++)if(Math.abs(D[j]-d)<f)break;if(j===D.length||E[c.nodeId])continue;k=nosso(c);if(k)poe(c,k);}}
        gasto('pedacos',w);return '{"l":['+o.join(',')+'],"vai":'+(fim?'['+fim.join(',')+']':'null')+'}';},
      info:function(id,filho){try{var h=acha(id),s=seq(),c,m,o,k,g,x,i,p,w;if(!h)return 'null';c=h.c;delete TF[id];QD=Number(s.timebase)/${TK};m=comp(c,M);o='{"id":'+txt(id)+',"n":'+txt(c.name)+',"v":'+h.v+',"ini":"'+c.start.ticks+'","fim":"'+c.end.ticks+'","inp":"'+c.inPoint.ticks+'","tb":"'+s.timebase+'","W":'+s.frameSizeHorizontal+',"H":'+s.frameSizeVertical+',"seq":"'+s.sequenceID+'","vel":'+(c.getSpeed()===1&&!c.isSpeedReversed());
        if(!m)return o+',"semMotion":true}';w=agr();o+=',"uni":'+(m.properties[3].getValue()==true)+',"pos":'+le(m.properties[0])+',"esc":'+le(m.properties[1])+',"rot":'+le(m.properties[4]);gasto('motion',w);if(!filho){w=agr();k=deles(c);gasto('efeitos',w);if(!k.length)return o+'}';g=[];for(i=0;i<k.length;i++){p=k[i].p;g.push('{"i":'+k[i].i+',"torto":'+torto(p)+',"ob":'+obt(p)+',"pos":'+le(p[1])+',"anc":'+le(p[0])+',"esc":'+le(p[3])+',"rot":'+le(p[7])+'}');}return o+',"anc":'+le(m.properties[5])+',"tam":'+txt(tam(c))+',"fit":'+ajustado(h.v,String(c.start.ticks))+',"ts":['+g.join(',')+']}';}
        o+=',"anc":'+le(m.properties[5]);g=tam(c);x=ajustado(h.v,String(c.start.ticks));o+=',"tam":'+txt(g)+',"fit":'+x+',"par":'+txt(pixel(s));
        w=agr();k=nosso(c,h);if(k)o+=',"t":{"c":'+k.i+',"m":'+k.m+',"ob":'+obt(k.x.properties)+',"a":'+(k.x.properties[0].isTimeVarying()?'null':val(k.x.properties[0].getValue()))+',"s":['+pontas(k.x.properties[1],id+':1')+','+pontas(k.x.properties[3],id+':3')+','+pontas(k.x.properties[7],id+':7')+']}';gasto('vinculo',w);return o+'}';}catch(e){return '{"e":'+txt(e.message)+'}';}},
      // n = posicao do efeito, ou -1 para o Motion.
      am:function(id,e,i,a,d,n){var c=acha(id).c,p=(e<0?comp(c,M):c.components[e]).properties[i],o=[],j,t;for(j=0;j<n;j++){t=new Time();t.seconds=a+d*j;o.push(val(p.getValueAtTime(t)));}return '['+o.join(',')+']';},
      // O mesmo, em instantes escolhidos.
      em:function(id,e,i,l){var c=acha(id).c,p=(e<0?comp(c,M):c.components[e]).properties[i],o=[],j,t;for(j=0;j<l.length;j++){t=new Time();t.seconds=l[j];o.push(val(p.getValueAtTime(t)));}return '['+o.join(',')+']';}};})();'ok'`;

  // d depois de b: usado quando um filho troca de pai sem sair do lugar.
  const junta = (d, b) => { if (!b) return d; const c = Math.cos(d.r * Math.PI / 180) * d.s, s = Math.sin(d.r * Math.PI / 180) * d.s; return { x: d.x + b.x * c - b.y * s, y: d.y + b.x * s + b.y * c, s: d.s * b.s, r: d.r + b.r }; };
  const resumo = t => { let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; } return a.toString(36) + b.toString(36); };
  const igual = (a, b) => a.flat(2).length === b.flat(2).length && a.flat(2).every((v, i) => Math.abs(v - b.flat(2)[i]) <= 2e-4 * Math.max(1, Math.abs(v)));
  const NUM = { pos: 0, esc: 1, rot: 4, anc: 5 }, NUMT = { pos: 1, anc: 0, esc: 3, rot: 7 }, SEMOB = [1, 0], mesmoOb = (a, b) => (a || SEMOB)[0] === (b || SEMOB)[0] && Math.abs((a || SEMOB)[1] - (b || SEMOB)[1]) < 1e-3;

  // o = { ev, pede, V (vinculo.js), projeto, espera, curvas e garante (ligada.js: ler a curva de um trecho; importar curvas novas) }
  function cria(o) {
    const { ev, pede, V, espera, curvas: K, garante } = o, J = async s => { const t = await ev('SINUOSAP.' + s); try { return JSON.parse(t); } catch (e) { throw new Error('não li os clipes'); } };
    let cache = new Map(), lidos = new Map(), texto = '', L = [], sq = ''; const limpa = () => { cache = new Map(); lidos = new Map(); };
    const info = async (id, filho) => { const k = id + (filho ? '+' : ''); if (!cache.has(k)) { const r = await J(`info(${JSON.stringify(id)},${!!filho})`); if (r && r.e) throw new Error(r.e); cache.set(k, r); } return cache.get(k); };
    const de = f => L.find(e => e.f === f);
    async function carrega(seq) { const { d } = await pede('vinculos', { seq }); if (d === texto && seq === sq) return L; let j = null; if (d) { try { j = JSON.parse(d); } catch (e) {} if (!j || !(j.v === 1 || j.v === 2 || j.v === 3) || !Array.isArray(j.l)) throw new Error('os dados do vínculo não são desta versão'); } texto = d; sq = seq; L = j ? j.l : []; return L; }
    // v 2: algum pai anda por Transform. A Sinuosa ate a 0.4.1 nao sabe ler isso e, vendo o 2, nao mexe em nada.
    // v 3: o filho copia os keyframes do pai (k), com a ancora do efeito (a) fora do centro. q = por que ainda tem um keyframe por quadro.
    const escreve = l => l.length ? JSON.stringify({ v: l.some(e => e.k) ? 3 : l.some(e => e.u) ? 2 : 1, l }) : '';
    // Os Transform do pai que contam para este vinculo. Os vinculos feitos antes disso (sem g) continuam so com o Motion: a pose guardada
    // neles e a do Motion, e contar o Transform agora faria o filho pular.
    const uso = (e, c) => e.g && c.ts || [], anda = t => ['pos', 'anc', 'esc', 'rot'].some(k => t[k].k);
    // O obturador do filho: o do Transform animado que mais borra, entre o pai, o avo...
    const obturador = C => C.flatMap(([q, c]) => uso(q, c).filter(anda).map(t => t.ob)).reduce((a, b) => !a || (b[0] ? 0 : b[1]) > (a[0] ? 0 : a[1]) ? b : a, null) || SEMOB;

    // Tamanho do clipe na tela com Scale em 100%. Sem certeza, recusa.
    function quadro(c, pai) {
      if (c.tam === 'seq') return [c.W, c.H]; const m = /^\s*(\d+)\s*x\s*(\d+)\s*\((\d+)[.,](\d+)\)/.exec(c.tam || ''); if (!m || c.fit === null) throw new Error(pai ? 'Não consegui ler o tamanho do pai' : 'Não consegui ler o tamanho deste clipe');
      if (+(m[3] + '.' + m[4]) !== 1) throw new Error(pai ? 'O pai não tem pixel quadrado' : 'Este clipe não tem pixel quadrado'); const w = +m[1], h = +m[2], f = c.fit ? Math.min(c.W / w, c.H / h) : 1; return [w * f, h * f];
    }
    function serve(c, quem) {
      if (!c) throw new Error(quem === 'pai' ? 'O pai não está mais nesta sequência' : 'O clipe sumiu'); const q = quem === 'pai' ? 'O pai' : 'Este clipe';
      if (c.semMotion) throw new Error(q + ' não tem Motion'); if (!c.vel) throw new Error(q + ' tem a velocidade alterada'); if (!c.uni) throw new Error(q + ' está sem Uniform Scale');
      if (c.par && !/^1(\.0+)?(:1)?$/.test(String(c.par).replace(/\s/g, ''))) throw new Error('A sequência não tem pixel quadrado'); return c;
    }
    // Valores de uma propriedade nos quadros i0..i1 do filho. Antes do primeiro e depois do ultimo keyframe o valor nao muda.
    const serie = (c, nome, t0, tb, n) => valores(c, c[nome], nome, -1, NUM[nome], t0, tb, n), serieT = (c, t, nome, t0, tb, n) => valores(c, t[nome], t.i + '.' + nome, t.i, NUMT[nome], t0, tb, n);
    async function valores(c, p, nome, ef, num, t0, tb, n) {
      if (!p.k) return Array(n).fill(p.v); const tc = i => t0 + BigInt(i) * tb - BigInt(c.ini) + BigInt(c.inp), a = BigInt(p.k[0][0]), b = BigInt(p.k[p.k.length - 1][0]), r = []; let i = 0;
      while (i < n && tc(i) <= a) { r.push(p.k[0][1]); i++; } let f = i; while (f < n && tc(f) < b) f++;
      // O mesmo pai serve a varios filhos: cada quadro dele e lido uma vez so.
      const eu = c.id + ':' + nome; if (!lidos.has(eu)) lidos.set(eu, new Map()); const G = lidos.get(eu);
      for (let j = i; j < f;) { if (G.has(tc(j))) { j++; continue; } let q = 1; while (q < PEDACO && j + q < f && !G.has(tc(j + q))) q++; const v = await J(`am(${JSON.stringify(c.id)},${ef},${num},${Number(tc(j)) / TK},${Number(tb) / TK},${q})`); if (v.length !== q) throw new Error('não li o movimento'); v.forEach((x, k) => G.set(tc(j + k), x)); j += q; if (j < f) await espera(0); }
      for (; i < f; i++) r.push(G.get(tc(i)));
      while (r.length < n) r.push(p.k[p.k.length - 1][1]); return r;
    }
    async function poses(c, t0, tb, n, w, h) {
      const [P, E, R, A] = [await serie(c, 'pos', t0, tb, n), await serie(c, 'esc', t0, tb, n), await serie(c, 'rot', t0, tb, n), w ? await serie(c, 'anc', t0, tb, n) : null];
      return P.map((p, i) => ({ x: p[0] * c.W, y: p[1] * c.H, e: E[i] / 100, r: R[i], ...(A ? { ax: A[i][0] * w, ay: A[i][1] * h } : {}) }));
    }
    // O pai de um vinculo: o Motion dele mais os efeitos Transform.
    async function posesPai(e, c, t0, tb, n) {
      const p = await poses(c, t0, tb, n), ts = uso(e, c); if (!ts.length) return p; if (ts.some(t => t.torto)) throw new Error('O Transform do pai tem Skew ou está sem Uniform Scale');
      const [w, h] = quadro(c, true), A = await serie(c, 'anc', t0, tb, n), q = []; for (const t of ts) q.push([await serieT(c, t, 'pos', t0, tb, n), await serieT(c, t, 'anc', t0, tb, n), await serieT(c, t, 'esc', t0, tb, n), await serieT(c, t, 'rot', t0, tb, n)]);
      return p.map((m, i) => V.comTransform(m, [A[i][0] * w, A[i][1] * h], q.map(([P, N, E, R]) => ({ x: P[i][0] * w, y: P[i][1] * h, ax: N[i][0] * w, ay: N[i][1] * h, e: E[i] / 100, r: R[i] }))));
    }
    // Pai, avo... de um vinculo, do mais perto para o mais longe.
    async function cadeia(e) { const l = []; for (let q = e, n = 0; q; q = de(q.p), n++) { if (n > 50) throw new Error('Os vínculos fecham um círculo'); l.push([q, serve(await info(q.p), 'pai')]); } return l; }
    async function mundo(e, C, k, t0, tb, n) { const p = await posesPai(C[k][0], C[k][1], t0, tb, n); if (!C[k + 1]) return p; const d = await deltas(C[k + 1][0], C, k + 1, t0, tb, n); return p.map((q, i) => V.mundo(q, d[i])); }
    const deltas = async (e, C, k, t0, tb, n) => (await mundo(e, C, k, t0, tb, n)).map(p => junta(V.delta(p, e.p0), e.b));
    // Tempos relativos ao filho (mover tudo junto nao muda nada) e numeros arredondados (salvar e reabrir pode mudar a ultima casa).
    const impressao = (e, f, C) => { const d = (a, b) => String(BigInt(a) - BigInt(b)); return resumo(JSON.stringify([d(f.fim, f.ini), f.inp, f.tb, f.W, f.H, f.tam, f.fit, f.pos, f.esc, f.rot, f.anc, C.map(([q, c]) => [q.p, q.p0, q.b || 0, d(c.ini, f.ini), c.inp, c.pos, c.esc, c.rot, ...(uso(q, c).length ? [c.anc, c.tam, c.fit, c.ts.map(({ i, ...t }) => t)] : [])])], (k, v) => typeof v === 'number' ? +v.toPrecision(6) : v)); };
    const assinatura = r => [r.pos, r.esc, r.rot].map(l => l.length > 1 ? [l.length, ...[0, 1, 2, 3, 4].map(i => l[Math.floor((l.length - 1) * i / 4)])] : [0, l[0]]);
    // Valores do Transform para um vinculo, e a entrada nova dele.
    // O que esta gravado ja e o resultado certo? Salvar e reabrir pode mudar a ultima casa de um numero sem mudar a imagem.
    const iguais = new Map(), perto = (a, r) => [r.pos, r.esc, r.rot].every((l, i) => a[i].length === l.length && l.every(([t, v], n) => a[i][n][0] === t && [v].flat().every((x, c) => Math.abs(x - [a[i][n][1]].flat()[c]) <= (i ? 2e-3 : 2e-5))));
    // --- Copia dos keyframes do pai: o filho recebe os mesmos, nos mesmos tempos e com as mesmas curvas.
    // So da quando uma coisa so se mexe em toda a corrente (o Motion ou um Transform, do pai ou do avo) e o Motion do filho esta parado: o
    // resto sao contas fixas antes e depois dela. A ancora do efeito vai para o ponto em volta do qual o pai gira e cresce.
    const nao = (q, x) => { porque = q + (x ? ' (' + x + ')' : ''); return Object.assign(new Error(), { q }); }, longe = (a, b) => [a].flat().some((v, i) => Math.abs(v - [b].flat()[i]) > 1e-7), anima = x => !!x.k && [...x.k.map(k => k[1]), ...x.m].some(v => longe(v, x.k[0][1])), quieto = x => x.k ? x.k[0][1] : x.v, leva = (d, x, y) => { const q = junta(d, { x, y, s: 1, r: 0 }); return [q.x, q.y]; };
    let porque = ''; const trechos = new Map();
    // A curva de cada trecho, em tempo 0..1: { t: 'l' reta, 'h' Hold ou 'c' curva, p: [influencia, inclinacao, influencia, inclinacao] }.
    // Com cam (Position), o valor e a fracao andada do trecho.
    async function alcas(c, x, ef, num, cam) {
      const k = x.k, n = k.length - 1, dt = i => Number(BigInt(k[i + 1][0]) - BigInt(k[i][0])), cheios = Array.from({ length: n }, (_, i) => dt(i) >= 1.5 * Number(c.tb)), com = x.m.length === 2 * cheios.filter(Boolean).length, R = [], faltam = [], todos = cam ? JSON.stringify(k.map(q => q[1])) : ''; let z = 0;
      const anda = (i, v, alvo) => { if (!cam) return { ys: v }; const g = cam.segs[i], de = 100 * g.de / cam.tot, L = 100 * g.L / cam.tot, r = K.noCaminho(cam, i, v, alvo && alvo.map(y => de + y * L)); if (r.fora > 1e-3) throw nao('caminho'); return { ys: r.ys.map(y => (y - de) / L), op: r.op.map(o => o.map(y => (y - de) / L)) }; };
      for (let i = 0; i < n; i++) {
        const a = k[i][1], b = k[i + 1][1], va = cam ? 0 : a, vb = cam ? 1 : b, reta = { t: 'l', p: [1 / 6, vb - va, 1 / 6, vb - va] }; if (!cheios[i] || cam && cam.segs[i].L < 1e-9 * Math.max(1, cam.tot)) { R[i] = reta; if (cheios[i]) z += 2; continue; }
        const m = com ? [x.m[z++], x.m[z++]] : null; if (m && m.every(v => !longe(v, a))) { R[i] = longe(a, b) ? { t: 'h', p: reta.p } : reta; continue; }
        if (m) { const q = anda(i, m), e = cam ? 2e-5 + 2e-7 / cam.segs[i].L : 2e-7 * (Math.abs(vb - va) + Math.max(Math.abs(va), Math.abs(vb))); if ((!q.op || q.op.every(o => o.length === 1)) && q.ys.every((y, j) => Math.abs(y - va - (vb - va) * [.27, .64][j]) < e)) { R[i] = reta; continue; } }
        const eu = [c.id, ef, num, k[i][0], k[i + 1][0], a, b, m, todos].join('|'); if (trechos.has(eu)) R[i] = trechos.get(eu); else faltam.push([i, va, vb, eu]);
      }
      const N = 24; for (let j = 0; j < faltam.length; j += 4) {
        const L = faltam.slice(j, j + 4), v = await J(`em(${JSON.stringify(c.id)},${ef},${num},[${L.flatMap(([i]) => Array.from({ length: N - 1 }, (_, q) => (Number(k[i][0]) + dt(i) * (q + 1) / N) / TK))}])`); if (v.length !== L.length * (N - 1)) throw new Error('não li o movimento'); if (j) await espera(0);
        L.forEach(([i, va, vb, eu], q) => {
          const am = anda(i, v.slice(q * (N - 1), (q + 1) * (N - 1))), xs = am.ys.map((_, u) => (u + 1) / N), dv = vb - va; let ys = am.ys; const h = Math.max(Math.abs(dv), Math.max(...ys) - Math.min(...ys)) || 1, e = 1 / h, f = V.acha(xs, ys.map(y => (y - va) * e), dv * e);
          for (let u = 0; u < 4 && am.op && am.op.some(o => o.length > 1); u++) { const w = K.perto(am.op, xs.map(x => va + K.curva(f.p, x, 1, 0, dv * e) / e)); if (w.every((y, n) => y === ys[n])) break; const g = V.acha(xs, w.map(y => (y - va) * e), dv * e); if (g.erro >= f.erro) break; ys = w; Object.assign(f, g); }
          if (f.erro > .001) throw nao('leitura', ['pos', 'esc', , , 'rot'][num] + ' trecho ' + i + ' erro ' + (f.erro * 100).toFixed(3) + '% ' + ys.map(y => +((y - va) * e).toFixed(4))); const p = [f.p[0], f.p[1] / e, f.p[2], f.p[3] / e]; if (cam) for (const u of [0, 2]) p[u + 1] = Math.min(1, Math.max(0, p[u + 1] * p[u])) / p[u];
          R[i] = { t: 'c', p }; if (trechos.size > 2000) trechos.clear(); trechos.set(eu, R[i]);
        });
      }
      return R;
    }
    const ponto = (cam, i, g) => { const P = cam.segs[i].pts, s = g * cam.segs[i].L; let j = 0; while (j < P.length - 2 && P[j + 1][2] < s) j++; const a = P[j], b = P[j + 1], u = b[2] > a[2] ? Math.min(1, Math.max(0, (s - a[2]) / (b[2] - a[2]))) : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
    async function poucos(e, f, C, w, h) {
      if (['pos', 'esc', 'rot', 'anc'].some(q => anima(f[q]))) throw nao('filho');
      const fixo = (x, y, s = 1, r = 0) => ({ x, y, s, r }); let mov = null, A = fixo(0, 0), B = A; const soma = d => { if (mov) B = junta(B, d); else A = junta(A, d); };
      const passo = (c, x, ef, W, H, [ax, ay]) => { if (['pos', 'esc', 'rot'].some(q => anima(x[q]))) { if (mov) throw nao('muitos'); mov = { c, x, ef, W, H }; } else { const p = quieto(x.pos); soma(fixo(p[0] * W, p[1] * H, quieto(x.esc) / 100, quieto(x.rot))); } soma(fixo(-ax, -ay)); };
      for (const [q, c] of C.slice().reverse()) {
        const ts = uso(q, c); let a = [0, 0], W, H; if (ts.length) { if (ts.some(t => t.torto)) throw new Error('O Transform do pai tem Skew ou está sem Uniform Scale'); if (anima(c.anc) || ts.some(t => anima(t.anc))) throw nao('ancora'); [W, H] = quadro(c, true); a = quieto(c.anc); a = [a[0] * W, a[1] * H]; }
        passo(c, c, -1, c.W, c.H, a); for (const t of ts.slice().reverse()) { const n = quieto(t.anc); passo(c, t, t.i, W, H, [n[0] * W, n[1] * H]); } soma(fixo(...a)); soma(V.inverte(fixo(q.p0.x, q.p0.y, q.p0.e, q.p0.r))); if (q.b) soma(q.b);
      }
      if (!mov) return null; const P = quieto(f.pos), E = quieto(f.esc) / 100, N = quieto(f.anc); if (!(Math.abs(E) > 1e-6)) throw nao('filho');
      const Mc = junta(fixo(P[0] * f.W, P[1] * f.H, E, quieto(f.rot)), fixo(-N[0] * w, -N[1] * h)), L = junta(V.inverte(Mc), A), Q = junta(B, Mc); if (!(Math.abs(Q.s * L.s) > 1e-9) || !isFinite(Q.s * L.s)) throw nao('ancora');
      const { c, x, ef } = mov, D = BigInt(c.ini) - BigInt(c.inp) + BigInt(f.inp) - BigInt(f.ini), nums = ef < 0 ? NUM : NUMT, o = V.inverte(Q), r = { r: {}, anc: [o.x / w, o.y / h], faltam: [], prova: [] };
      for (const [nome, eu, leva1] of [['pos', 1, v => { const q = leva(L, v[0] * mov.W, v[1] * mov.H); return [q[0] / w, q[1] / h]; }], ['esc', 3, v => v * L.s * Q.s], ['rot', 7, v => v + L.r + Q.r]]) {
        const y = x[nome], pos = nome === 'pos', fator = nome === 'esc' ? L.s * Q.s : 1; if (!anima(y)) { r.r[nome] = [[null, leva1(quieto(y))]]; continue; } if (y.k.length > 40) throw nao('muitos');
        const cam = pos ? K.caminho(y.k.map(q => q[1])) : null, al = await alcas(c, y, ef, nums[nome], cam); let T = y.k.map(q => BigInt(q[0]) + D), v = y.k.map(q => q[1]), ss = al.map((q, i) => ({ ...q, i, de: 0 }));
        // Keyframe do pai antes do comeco da midia do filho: a curva e cortada ali, com a mesma forma dali em diante.
        const j = T.filter(t => t < 0n).length; if (j === T.length) { r.r[nome] = [[null, leva1(v[j - 1])]]; continue; }
        if (j && T[j] > 0n) { const s = ss[j - 1], X = Number(-T[j - 1]) / Number(T[j] - T[j - 1]), a = pos ? 0 : v[j - 1], b = pos ? 1 : v[j], q = s.t === 'h' ? { v: a, p: s.p } : V.corta(s.p, X, a, b); T = [0n, ...T.slice(j)]; v = [pos ? ponto(cam, j - 1, q.v) : q.v, ...v.slice(j)]; if (pos) { const z = 1 - q.v; s.de = q.v; s.p = z > 1e-9 ? [q.p[0], q.p[1] / z, q.p[2], q.p[3] / z] : [1 / 6, 1, 1 / 6, 1]; } else s.p = q.p; if (s.t === 'l') s.p = [1 / 6, pos ? 1 : b - q.v, 1 / 6, pos ? 1 : b - q.v]; ss = ss.slice(j - 1); } else if (j) { T = T.slice(j); v = v.slice(j); ss = ss.slice(j); }
        const novo = v.map(leva1); if (T.length < 2 || !novo.some(q => longe(q, novo[0])) && ss.every(s => s.t !== 'c')) { r.r[nome] = [[null, novo[0]]]; continue; }
        // O Premiere anda no caminho medindo em fracao do quadro. Com o filho girado ou de outro formato, um caminho curvo tem outra medida: so serve se nao der para ver.
        const cam2 = pos ? K.caminho(novo) : null, certo = (s, g) => ponto(cam, s.i, s.de + (1 - s.de) * g); longeP = (a, b) => Math.hypot((a[0] - b[0]) * w, (a[1] - b[1]) * h) * E;
        // A forma do caminho e a mesma, so o passo muda: a curva e acertada de novo para o filho estar no lugar certo em cada instante.
        const sn = pos ? ss.map((s, i) => {
          if (s.t === 'h') return s; const g = cam2.segs[i], Y = x => s.t === 'l' ? x : K.curva(s.p, x, 1, 0, 1), alvo = x => leva1(certo(s, Y(x))), X = Array.from({ length: 23 }, (_, n) => (n + 1) / 24), serve = (p, max) => X.every(x => longeP(alvo(x), ponto(cam2, i, K.curva(p, x, 1, 0, 1))) <= max); if (serve(s.p, .05)) return s;
          const r = K.noCaminho(cam2, i, X.map(alvo)), ys = r.ys.map(y => (y - 100 * g.de / cam2.tot) / (100 * g.L / cam2.tot)), p = V.acha(X, ys, 1).p; for (const u of [0, 2]) p[u + 1] = Math.min(1, Math.max(0, p[u + 1] * p[u])) / p[u];
          if (!serve(p, .5)) throw nao('caminho'); return { ...s, t: 'c', p };
        }) : ss;
        const seg = i => Number(T[i + 1] - T[i]) / TK, lado = (s, i, z) => { if (!s || s.t === 'h') return [0, 1 / 6]; const tam = pos ? cam2.segs[i].L : fator, med = Math.abs(tam * (pos ? 1 : v[i + 1] - v[i])) / seg(i), q = s.p[z + 1] * tam / seg(i); return [Math.abs(q) <= 1e-4 * med ? 0 : +q.toPrecision(6), +s.p[z].toFixed(5)]; };
        r.r[nome] = novo.map((q, n) => { const a = sn[n - 1], b = sn[n], hold = !!b && b.t === 'h', t = String(T[n]); if (!pos && !(a && a.t === 'c') && !(b && b.t === 'c')) return [t, q, hold ? 'h' : 'l']; const l = [...lado(a, n - 1, 2), ...lado(b, n, 0)], sig = 'v' + f.id + '.' + eu + '.' + n + ':' + l.join(',') + (hold ? '!' : ''); r.faltam.push({ r: l, sig, p: pos }); return [t, q, sig]; });
        // O que o Premiere tem que mostrar no meio dos trechos.
        const ts = [], vs = []; ss.forEach((s, i) => { if (seg(i) * TK >= 1.5 * Number(f.tb)) for (const u of [.25, .5, .75]) { ts.push((Number(T[i]) + Number(T[i + 1] - T[i]) * u) / TK); const a = pos ? 0 : v[i], b = pos ? 1 : v[i + 1], y = s.t === 'h' ? a : s.t === 'l' ? a + (b - a) * u : K.curva(s.p, u, 1, a, b); vs.push(leva1(pos ? certo(s, y) : y)); } }); r.prova.push({ i: eu, ts, vs, px: pos ? [w * E, h * E] : [nome === 'esc' ? Math.max(w, h) * E / 100 : Math.max(w, h) * E * Math.PI / 360] });
      }
      return r;
    }
    // O movimento que o Premiere mostra entre os keyframes e o pedido? Diferenca de ate 1 pixel passa.
    async function certa(f, prova) { for (const q of prova || []) { if (!q.ts.length) continue; const v = await J(`em(${JSON.stringify(f.id)},${f.t.c},${q.i},[${q.ts}])`); if (v.length !== q.vs.length || v.some((a, n) => Math.hypot(...[a].flat().map((b, c) => (b - [q.vs[n]].flat()[c]) * q.px[c])) > 1)) return false; } return true; }
    // denso: por que nao copiar os keyframes desta vez.
    async function assa(e, denso) {
      const f = serve(await info(e.f, true)), C = await cadeia(e), [w, h] = quadro(f), tb = BigInt(f.tb), ini = BigInt(f.ini), N = Number((BigInt(f.fim) - ini) / tb); let lo = null, hi = null;
      const T4 = ['pos', 'esc', 'rot', 'anc'], usa = C.some(([q, c]) => uso(q, c).length);
      for (const [c, x, nomes] of [[f, f, T4], ...C.flatMap(([q, c]) => { const ts = uso(q, c); return [[c, c, ts.length ? T4 : T4.slice(0, 3)], ...ts.map(t => [c, t, T4])]; })]) for (const q of nomes) if (x[q].k) { const k = x[q].k, m = t => Number(BigInt(t) - BigInt(c.inp) + BigInt(c.ini) - ini) / Number(tb), a = m(k[0][0]), b = m(k[k.length - 1][0]); lo = lo === null ? a : Math.min(lo, a); hi = hi === null ? b : Math.max(hi, b); }
      const pronto = (r, s, q, x, n) => ({ f, r, ob: e.g ? obturador(C) : null, e: { ...e, h: impressao(e, f, C), s, d: String(BigInt(f.inp) - ini), u: usa ? 1 : undefined, ob: e.g && !mesmoOb(obturador(C)) ? obturador(C) : undefined, ...(e.k ? { q, a: x.anc } : {}) }, n, ...x }), anc = e.k ? { anc: [.5, .5] } : {}; let motivo = denso;
      if (e.k && !motivo) try { const p = await poucos(e, f, C, w, h); if (p) return pronto(p.r, assinatura({ pos: p.r.pos.map(k => k[1]), esc: p.r.esc.map(k => k[1]), rot: p.r.rot.map(k => k[1]) }), undefined, { anc: p.anc, faltam: p.faltam, prova: p.prova }, Math.max(p.r.pos.length, p.r.esc.length, p.r.rot.length)); } catch (x) { if (!x.q) throw x; motivo = x.q; }
      const pr = v => Math.min(Math.max(N - 1, 0), Math.max(0, v)), i0 = lo === null ? 0 : pr(Math.floor(lo)), i1 = lo === null ? 0 : pr(Math.ceil(hi)), n = i1 - i0 + 1; if (n > LIMITE) throw new Error('O movimento é longo demais para o vínculo');
      const t0 = ini + BigInt(i0) * tb, D = await deltas(e, C, 0, t0, tb, n), F = await poses(f, t0, tb, n, w, h);
      // Mesma conta de V.assa, com a mudanca ja pronta.
      const r = V.assaDelta(D, F, w, h), tk = i => String(BigInt(f.inp) + BigInt(i0 + i) * tb), s = assinatura(r), num = l => l.length > 1 ? l.map((v, i) => [tk(i), v]) : [[null, l[0]]];
      return pronto({ pos: num(r.pos), esc: num(r.esc), rot: num(r.rot) }, s, n > 1 ? motivo : undefined, anc, n);
    }
    // 'ok', 'sem' (o efeito foi tirado) ou 'mexido' (alguem mudou o efeito: nao e mais seguro regravar).
    async function estado(e) { const f = await info(e.f, true); return !f ? 'sem' : !f.t || f.t.m !== e.m ? 'sem' : igual(f.t.s, e.s) && mesmaAnc(f.t.a, e.a) ? 'ok' : 'mexido'; }
    const mesmaAnc = (a, b) => !b || !!a && a.every((v, i) => Math.abs(v - b[i]) <= 2e-5 * Math.max(1, Math.abs(v)));
    const item = (a, x = {}) => ({ f: a.e.f, v: a.f.v, ini: a.f.ini, inp: a.f.inp, m: a.e.m, ...a.r, ...(a.anc ? { anc: a.anc } : {}), ...x });
    // Grava tudo de uma vez. Se falhar, volta ao ponto de antes.
    // as: de onde vieram os itens, para importar antes as curvas que faltam e conferir depois o movimento entre os keyframes.
    async function grava(seq, itens, l, nome, as = []) { let semOb = false; const novas = as.flatMap(a => a.faltam || []);
      if (novas.length) { await larguei(); try { await garante(novas); } catch (e) { if (!/^(biblioteca|motor sem resposta)/.test(e.message)) throw e; throw Object.assign(e, { tortos: new Set(as.filter(a => a.faltam && a.faltam.length).map(a => a.e.f)), porque: 'vazia' }); } }
      const u = Number(await ev('SINUOSA.idx()')), antes = texto, dados = escreve(l);
      let ate; try {
        // O desfazer tem que guardar o que valia antes do arrasto, nao o valor provisorio.
        await larguei(); let r; for (let vez = 0; ; vez++) {
          r = await pede('vincula', { seq, itens, antes, dados, nome }, 30000); ate = Number(await ev('SINUOSA.idx()')); limpa(); if (!as.some(a => a.prova)) break;
          // Position: de vez em quando o Premiere mostra outro caminho com as alcas certas. Voltar e gravar de novo refaz essa conta. Se nao resolver, este vinculo fica com um por quadro.
          const tortos = new Set(); for (const a of as) { const c = a.prova && await info(a.e.f, true); if (c && c.t && !await certa(c, a.prova)) tortos.add(a.e.f); } if (!tortos.size) break; if (Number(await ev('SINUOSA.idx()')) !== ate) break;
          if (vez > 1) throw Object.assign(new Error('o Premiere não guardou o efeito'), { gravou: true, tortos, porque: 'curva' }); await ev(`SINUOSA.ate(${u})`); limpa();
        }
        // O Premiere pode aceitar calado e nao gravar: o efeito tem que estar la, com a marca e os valores pedidos.
        for (const i of itens) if (i.f) { const c = await info(i.f, true); if (!c || !c.t || c.t.m !== i.m || !igual(c.t.s, l.find(e => e.f === i.f).s) || !mesmaAnc(c.t.a, i.anc)) throw Object.assign(new Error('o Premiere não guardou o efeito'), { gravou: true }); if (i.ob && !mesmoOb(c.t.ob, i.ob)) semOb = true; }
        // Lista grande: confere se o Premiere guardou inteira. Cortada, os vinculos se perderiam sem aviso.
        if (dados.length > 2000 && (await pede('vinculos', { seq })).d !== dados) throw Object.assign(new Error('Muitos vínculos nesta sequência'), { gravou: true });
        texto = dados; L = l; return { de: u, ate, ms: r.ms, semOb };
      } catch (e) {
        // So desfaz o que o motor diz que gravou. Sem isso, o passo a mais no historico pode ser uma edicao da pessoa.
        limpa(); texto = '?'; const agora = Number(await ev('SINUOSA.idx()')); if (e.gravou && agora > u && (ate === undefined || agora === ate)) await ev(`SINUOSA.ate(${u})`); throw e;
      }
    }
    // pares = [[a (de assa), o que vai a mais no item]]; lista(entradas novas) = a lista inteira de vinculos.
    async function gravaTudo(seq, pares, lista, nome) {
      const vai = ps => grava(seq, ps.map(([a, x]) => item(a, x)), lista(ps.map(([a]) => a.e)), nome, ps.map(([a]) => a));
      try { return await vai(pares); } catch (e) { if (!e.tortos) throw e; limpa(); await carrega(seq); const ps = []; for (const [a, x] of pares) ps.push([e.tortos.has(a.e.f) ? await assa(a.e, e.porque) : a, x]); return await vai(ps); }
    }
    async function liga(seq, f, p) {
      limpa(); await ev('SINUOSAP.fresco()'); await carrega(seq); if (f === p || V.circulo(new Map(L.map(e => [e.f, e.p])), f, p)) throw new Error('Este clipe já acompanha o que você quer ligar');
      const velho = de(f), est = velho ? await estado(velho) : 'sem'; if (est === 'mexido') throw new Error('O Transform deste vínculo foi mudado. Escolha Nenhum antes');
      const F = serve(await info(f, true)), tb = BigInt(F.tb), ini = BigInt(F.ini), fim = BigInt(F.fim); let t = BigInt(await ev('SINUOSAP.agulha()')); t = t < ini ? ini : t >= fim ? fim - tb : t; t = ini + (t - ini) / tb * tb;
      const copia = !velho && F.t ? F.t : null, e = { m: est === 'ok' ? velho.m : copia ? copia.m : MIN + Math.floor(Math.random() * (MAX - MIN + 1)), f, p, t0: String(t), g: 1, ...(K ? { k: 1 } : {}) };
      if (est === 'ok') { const C = await cadeia(velho); e.b = (await deltas(velho, C, 0, t, tb, 1))[0]; }
      // Copia de um filho: parte de onde o movimento copiado a deixou, se o original ainda existir.
      if (copia) for (const q of L.filter(q => q.m === copia.m)) { const o = await info(q.f, true); if (!o || await estado(q) !== 'ok') continue; try { e.b = (await deltas(q, await cadeia(q), 0, t - ini + BigInt(F.inp) - BigInt(o.inp) + BigInt(o.ini), tb, 1))[0]; } catch (x) {} break; }
      const resto = L.filter(q => q.f !== f), C = await cadeia(e); e.p0 = (await mundo(e, C, 0, t, tb, 1))[0]; if (!(Math.abs(e.p0.e) > 1e-6)) throw new Error('O pai está com escala 0 neste quadro');
      const a = await assa(e), tinha = est === 'ok' ? velho.ob : copia ? copia.ob : null; return { ...await gravaTudo(seq, [[a, { ...(est === 'ok' || copia ? { c: F.t.c } : { novo: true }), ...(mesmoOb(a.ob, tinha) ? {} : { ob: a.ob }) }]], es => [...resto, ...es], 'Sinuosa: ligar ao pai'), n: a.n };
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
      await larguei(); limpa(); if (!(direto && seq === sq && texto !== '?')) await carrega(seq); const erros = new Map(), pares = []; if (!L.length) return { erros, n: 0 }; const u = await ev('SINUOSAP.est()'); let l = L.slice();
      if (varre) { const T = []; for (let v = [0, 0]; v;) { const r = await J(`marcados(${JSON.stringify(l.map(e => [e.f, e.d === undefined ? null : e.d]))},${v})`); T.push(...r.l); v = r.vai; if (v) await espera(0); } const d = (a, b) => String(BigInt(a) - BigInt(b)), onde = new Map(T.map(([id, , a, b]) => [id, d(b, a)])); for (const [id, m] of T) if (!l.some(e => e.f === id)) { const e = l.find(e => e.m === m && (onde.has(e.f) ? onde.get(e.f) : e.d) === onde.get(id)); if (e) l.push({ ...e, f: id, h: '' }); } }
      const antigo = L; L = l;
      try { for (const e of l.slice()) try {
        const est = await estado(e); if (est === 'sem') continue; if (est === 'mexido') { erros.set(e.f, 'O Transform deste vínculo foi mudado'); continue; }
        const f = serve(await info(e.f, true)), C = await cadeia(e); const h = impressao(e, f, C); if (h === e.h || iguais.get(e.f) === h + e.h) continue; const a = await assa(e), troca = a.ob && !mesmoOb(a.ob, e.ob); if (!troca && e.h && perto(await J(`cheio(${JSON.stringify(e.f)})`), a.r) && mesmaAnc(f.t.a, a.anc) && await certa(f, a.prova)) { iguais.set(e.f, h + e.h); continue; } pares.push([a, { c: f.t.c, ...(troca ? { ob: a.ob } : {}) }]); l = l.map(q => q.f === e.f ? a.e : q);
      } catch (x) { erros.set(e.f, x.message); } } finally { L = antigo; }
      if (!pares.length) { await larguei(); return { erros, n: 0 }; }
      // Alguem mexeu enquanto eu lia: descarta e espera a proxima vez.
      if (await ev('SINUOSAP.est()') !== u) return { erros, n: 0, denovo: true };
      return { erros, n: pares.length, ...await gravaTudo(seq, pares, es => l.map(q => es.find(e => e.f === q.f) || q), 'Sinuosa: acompanhar o pai') };
    }
    const parado = ([, p, a, s, r]) => Math.abs(p[0] - a[0]) < 1e-7 && Math.abs(p[1] - a[1]) < 1e-7 && Math.abs(s - 100) < 1e-6 && r === 0;
    // Ao vivo: enquanto a pessoa arrasta um valor do pai (ou do filho), move o filho so no quadro da agulha. A gravacao de verdade
    // continua sendo refaz(), quando a mudanca entra no historico.
    let falhas = 0, motivo = '', passos = 0, base = '', inicio = '', dono = '', andou = false, aberto = false, semVivo = false; async function larguei() { if (aberto) aberto = Number(await ev('SINUOSAP.larguei()')) > 0; base = ''; }
    const dela = id => L.filter(e => { for (let q = e, n = 0; q && n < 50; q = de(q.p), n++) if (q.f === id || q.p === id) return true; return false; });
    // O botao do mouse desceu: ja le tudo que a conta vai precisar, para o primeiro passo sair rapido.
    let quente = ''; async function aquece(id) { if (semVivo || !dela(id).length) return; await larguei(); limpa(); dono = id; const a = await ev(`SINUOSAP.agora(${JSON.stringify(id)})`); if (!a) return; try { for (const e of dela(id)) { await estado(e); await cadeia(e); } } catch (x) {} base = a; quente = id; }
    async function vivo(id, preso) {
      if (semVivo || !L.length) return false; const meus = dela(id); if (!meus.length) return false;
      if (id !== dono) { await larguei(); dono = id; } let a = await ev(`SINUOSAP.agora(${JSON.stringify(id)})`);
      // Cada volta e uma conversa so com o Premiere: escreve e ja recebe o valor seguinte.
      for (let vez = 0; vez < 8; vez++) {
        if (!a) return aberto; if (a === base) return aberto; const [tk, i, v] = a.split('|'), [tk0, i0, v0] = base.split('|'); base = a; if (tk !== tk0 || i !== i0 && !preso || v === v0) { // com o botao apertado, o historico pode subir junto com o valor
          if (preso && tk0 && tk !== tk0) andou = true; if (aberto && tk !== tk0) await larguei(); return aberto; }
        if (!aberto) inicio = v0; else if (v === inicio) { await larguei(); base = a; return false; } // cancelou o arrasto: volta ao gravado
        if (!aberto && !(preso && quente === id)) limpa(); quente = ''; const [pos, esc, rot, anc, tv] = JSON.parse(v), l = [];
        // Um Transform que estava neutro e comecou a andar agora ainda nao foi lido.
        const visto = meus.some(e => e.p === id && e.g) ? (await info(id) || {}).ts || [] : null; if (visto && tv.some(t => !visto.some(v => v.i === t[0]) && !parado(t))) limpa();
        const ja = c => c.id !== id ? c : { ...c, pos: { v: pos }, esc: { v: esc }, rot: { v: rot }, anc: { v: anc }, ...(c.ts || tv.length ? { ts: (c.ts || []).flatMap(t => { const q = tv.find(x => x[0] === t.i); return q ? [{ ...t, pos: { v: q[1] }, anc: { v: q[2] }, esc: { v: q[3] }, rot: { v: q[4] } }] : []; }) } : {}) };
        for (const e of meus) try {
          if (await estado(e) !== 'ok') continue; const f = ja(serve(await info(e.f, true))), C = (await cadeia(e)).map(([q, c]) => [q, ja(c)]), [w, h] = quadro(f), tb = BigInt(f.tb), ini = BigInt(f.ini), t = ini + (BigInt(tk) - ini) / tb * tb; if (BigInt(tk) < ini || BigInt(tk) >= BigInt(f.fim)) continue;
          const r = V.assaDelta(await deltas(e, C, 0, t, tb, 1), await poses(f, t, tb, 1, w, h), w, h); let p = r.pos[0]; if (e.a) { const q = leva({ x: p[0] * w, y: p[1] * h, s: r.esc[0] / 100, r: r.rot[0] }, (e.a[0] - .5) * w, (e.a[1] - .5) * h); p = [q[0] / w, q[1] / h]; } l.push([e.f, String(t - ini + BigInt(f.inp)), p, r.esc[0], r.rot[0], Number(tb), e.k && !e.q ? 1 : 0]);
        } catch (x) {}
        if (!l.length) return aberto; aberto = true; const r = await ev(`SINUOSAP.poe(${JSON.stringify(l)},${JSON.stringify(id)})`), n = r.indexOf('#'), [x, y] = r.slice(0, n).split('|'); if (n < 0 || x !== y) motivo = n < 0 ? r.slice(0, 90) : 'historico ' + x + ' > ' + y;
        // Uma vez so pode ser a pessoa soltando o mouse no mesmo instante. Tres seguidas: esta escrita suja o historico, e o ao vivo se desliga.
        if (n < 0 || x !== y) { if (++falhas > 2) { semVivo = true; await larguei(); return false; } if (n < 0) return aberto; } else falhas = 0; a = r.slice(n + 1); passos++;
      }
      return aberto;
    }
    return { porque: () => { const m = porque; porque = ''; return m; }, liga, solta, refaz, carrega, vivo, aquece, passos: () => passos, motivo: () => { const m = motivo; motivo = ''; return m; }, larguei, // O botao desceu: daqui para a frente, agulha andando quer dizer que a pessoa esta correndo a timeline, e nao mudando um valor.
      desceu: () => { andou = false; if (!aberto) base = ''; }, andou: () => andou, envolve: id => !!id && dela(id).length > 0, semVivo: () => semVivo, aberto: () => aberto, tem: () => L.length > 0, descende: (de0, eu) => { for (let q = de(de0), n = 0; q && n < 50; q = de(q.p), n++) if (q.p === eu) return true; return false; }, estado: async f => { limpa(); const e = de(f), c = await info(f, true); if (!e) return c && c.t ? { est: 'copia' } : null; const pai = await J(`nome(${JSON.stringify(e.p)})`); return { e, est: await estado(e), pai, cortado: !!(c && pai && pai.cortado && BigInt(c.fim) > BigInt(pai.fim)) }; }, quantos: () => L.length, lista: f => J(`lista(${JSON.stringify(f)})`), instala: () => ev(DENTRO(o.projeto)) };
  }

  // Linha "Pai" da tela e o relogio dela. passo() e chamado pelo laco da Sinuosa so quando nada esta sendo gravado.
  function tela({ ev, pede, V, projeto, espera, diz, $, ocupa, traduz, curvas, garante, linha: fio }) {
    // Quanto cada comando custou de verdade, para vinculo.log.
    const custo = new Map(), ev0 = ev, soma = (q, t) => { const c = custo.get(q) || [0, 0]; c[0]++; c[1] += performance.now() - t; custo.set(q, c); }, conta2 = () => { const t = [...custo].filter(q => q[1][1] > 15).sort((a, b) => b[1][1] - a[1][1]).slice(0, 6).map(([q, [n, ms]]) => q + ' ' + n + 'x ' + Math.round(ms)).join(', '); custo.clear(); return t && ' (' + t + ')'; }, pede0 = pede;
    ev = async s => { const t = performance.now(); try { return await ev0(s); } finally { soma(s.slice(0, 40).replace(/^SINUOSAP?\.|\(.*$/gs, ''), t); } }; pede = async (...a) => { const t = performance.now(); try { return await pede0(...a); } finally { soma('motor', t); } };
    const X = cria({ ev, pede, V, projeto, espera, curvas, garante: garante && (async l => { const t = performance.now(); try { return await garante(l); } finally { soma('biblioteca', t); } }) }), sel = $('quem'), nota = $('paiNota'), linha = $('pai'), alca = $('alca'); let ant = '', seq = '', filho = '', ult = -1, topo = -1, conta = -1, quando = 0, sujo = false, varre = true, desfez = false, rec = null, pronto = false, fora = false, vez = 0, ligou = 0, gravei = -1e9, olhou = -1e9, preso = false, mexeu = -1e9, soltou = -1e9; const conta1 = (q, t) => { const d = M.diario; d.push(Math.round(performance.now()) + ' ' + q + (t ? ' [' + String(t).split('|').slice(-4).join('|') + ']' : '')); if (d.length > 120) d.shift(); }; const erros = new Map(), M = { erros: [], diario: [], refez: 0, ms: [] };
    const op = (v, t) => { const e = document.createElement('option'); e.value = e.dataset.v = v; e.textContent = e.dataset.nome = t; return e; }, avisa = t => { nota.textContent = nota.title = traduz(t || ''); }, rotulo = q => q.n + ' · V' + (q.v + 1);
    async function mostra() {
      const eu = ++vez, q = filho ? await X.estado(filho) : null; if (eu !== vez) return; const tem = q && q.est !== 'sem', copia = tem && q.est === 'copia'; sel.textContent = ''; sel.append(op('', traduz('Nenhum'))); sel.disabled = !filho; alca.disabled = !filho || !fio;
      if (copia) sel.append(op('-', traduz('Movimento copiado'))); else if (tem) sel.append(op(q.e.p, q.pai ? rotulo(q.pai) : '?')); sel.value = copia ? '-' : tem ? q.e.p : ''; avisa(!filho ? '' : copia ? 'Cópia: escolha o pai para ela acompanhar' : tem && q.est === 'mexido' ? 'O Transform deste vínculo foi mudado' : tem && !q.pai ? 'O pai não está mais nesta sequência' : tem ? erros.get(filho) || (q.cortado ? 'O pai foi cortado: só o primeiro pedaço é acompanhado' : q.e && q.e.q ? q.e.q === 'filho' ? 'Um keyframe por quadro: o Motion deste clipe tem keyframes' : 'Um keyframe por quadro: o movimento do pai não dá para copiar' : performance.now() < ligou ? 'Ligado' : '') : '');
    }
    // A lista e lida so quando a pessoa abre o menu.
    sel.addEventListener('abrindo', async () => { if (!filho) return; const eu = filho, v = sel.value, l = (await X.lista(eu)).filter(q => !X.descende(q.id, eu)); if (eu !== filho) return; const f = document.createDocumentFragment(); f.append(op('', traduz('Nenhum'))); if (v && !l.some(q => q.id === v)) f.append(op(v, [...sel.options].find(o => o.value === v).text)); l.forEach(q => f.append(op(q.id, rotulo(q)))); sel.replaceChildren(f); sel.value = v; });
    const escolhe = async (f, p, s) => {
      try { avisa('Ligando…'); if (!p) avisa(''); const r = p ? await X.liga(s, f, p) : await X.solta(s, f); if (r) { rec = r; topo = ult = r.ate; M.ultimo = r; } erros.delete(f); ant = ''; sujo = true; quando = performance.now(); await mostra(); if (r && r.mexido) avisa('O Transform mudado ficou no clipe'); if (r && r.semOb) avisa('Ligado, mas o desfoque não entrou'); }
      catch (e) { M.erros.push(e.message); await mostra().catch(() => {}); avisa(e.message); } };
    // O mesmo pai outra vez: tenta de novo a copia dos keyframes num vinculo que esta com um por quadro.
    sel.addEventListener('mesmo', async () => { const f = filho, p = sel.value, s = seq; if (!f || p === '-' || !curvas) return; let q; try { await X.carrega(s); q = await X.estado(f); } catch (e) { return; } if (q.est === 'ok' && (!q.e.k || /^(leitura|curva|vazia)$/.test(q.e.q)) && q.pai && f === filho) ocupa(() => escolhe(f, p, s)); });
    sel.addEventListener('change', () => { const f = filho, p = sel.value, s = seq; if (!f || p === '-') return; ocupa(() => escolhe(f, p, s)); });
    // Arrastar da alca ate o clipe: o ajudante desenha a linha e, ao soltar em cima dos clipes, clica ali; quem ficou selecionado e o pai.
    // A linha aparece na hora do clique: o pedido ao ajudante sai antes de tudo. O que depende do Premiere vem depois, e so entao (4) ele pode clicar.
    // Com o mouse em cima da alca, a lista de clipes ja vem.
    let previa = null; const adianta = () => { if (!filho || previa && previa.f === filho && performance.now() - previa.t < 3000) return; const p = previa = { f: filho, t: performance.now(), l: X.lista(filho) }; p.l.catch(() => { if (previa === p) previa = null; }); };
    if (fio) alca.addEventListener('pointerenter', () => { if (!alca.disabled && !alca.classList.contains('puxa')) adianta(); });
    if (fio) alca.addEventListener('pointerdown', x => { if (x.button || !filho || alca.disabled || alca.classList.contains('puxa')) return; x.preventDefault(); const f = filho, s = seq, r = alca.getBoundingClientRect(), id = fio.pede(r.left + r.width / 2, r.top + r.height / 2), tp = performance.now(), tempos = [], marca1 = q => tempos.push(q + ' ' + Math.round(performance.now() - tp)); alca.classList.add('puxa'); avisa('Solte em cima do clipe pai');
      ocupa(async () => { let recado = '', pai = null, g = ''; marca1('vez');
        try {
          if (!(g = await ev('SINUOSAP.larga()')) || g.split('|')[0] !== s) throw new Error('A sequência mudou'); marca1('selecao'); adianta(); const u = Number(g.split('|')[1]), juntos = new Map((await previa.l).map(q => [q.id, q])); previa = null; marca1('lista');
          // Quem esta selecionado agora, e se serve de pai. Uma lamina corta em vez de selecionar: o historico sobe.
          const olha = async () => { const [, i, , id, n] = (await ev('SINUOSAP.est()')).split('|'), q = juntos.get(id); if (Number(i) > u) return { corte: true }; if (!Number(n)) return {}; if (Number(n) > 1) return { nao: 'Este clipe está num grupo. Escolha pela lista' }; if (id === f) return { nao: 'Solte em outro clipe, não nele mesmo' }; if (!q) return { nao: 'O pai precisa aparecer ao mesmo tempo que este clipe' }; if (X.descende(id, f)) return { nao: 'Este clipe já acompanha o que você quer ligar' }; return { id, nome: rotulo(q) }; };
          // Le ate repetir: o clique pode ainda estar na fila do Premiere.
          const firme = async vezes => { let a = await olha(); for (let i = 0; i < vezes && !a.corte; i++) { await espera(40); const b = await olha(); if ((b.id || b.nao || b.corte) && JSON.stringify(a) === JSON.stringify(b)) return b; a = b; } return a; };
          const t0 = performance.now(); let n = 0, visto = '', rever = 0, disse = false;
          for (;;) {
            const q = fio.resposta(id); if (!q) { if (performance.now() - t0 > 1500) { recado = 'Não consegui usar a linha. Escolha pela lista'; break; } await espera(15); continue; }
            if (!disse) { disse = true; if (q.r === 'passa') fio.diz(id, 0, 4, ''); if (fio.anota) fio.anota('linha: ' + tempos.join(', ') + ' ms'); }
            if (q.r === 'cancelou') break; if (q.r === 'fora') { recado = 'Solte em cima de um clipe da timeline'; break; } if (performance.now() - t0 > 65000) break;
            if (q.r === 'solta') { let v = await firme(5); if (!v.id && !v.nao && !v.corte) { fio.diz(id, q.n, 3, ''); v = await firme(9); } else fio.diz(id, q.n, 0, ''); if (v.corte) { await ev(`SINUOSA.ate(${u})`); recado = 'Pegue a Selection Tool (V) para ligar pela linha'; } else if (v.id) pai = v.id; else recado = v.nao || 'Solte em cima de um clipe da timeline'; break; }
            if (q.n !== n) { n = q.n; visto = ''; rever = 4; }
            if (rever > 0) { rever--; await espera(35); const v = await olha(); if (v.corte) { fio.diz(id, n, 2, ''); await ev(`SINUOSA.ate(${u})`); recado = 'Pegue a Selection Tool (V) para ligar pela linha'; break; } const t = (v.id ? 1 : 0) + '|' + (v.nome || traduz(v.nao || '')); if (t !== visto) { visto = t; fio.diz(id, n, ...t.split(/\|(.*)/s)); M.passou = t; } }
            else await espera(15);
          }
        } catch (e) { M.erros.push('linha: ' + e.message); recado = e.message; previa = null; for (let i = 0; i < 20 && !fio.resposta(id); i++) await espera(15); fio.diz(id, 0, 2, ''); }
        finally { alca.classList.remove('puxa'); if (g) await ev(`SINUOSAP.volta(${JSON.stringify(g.split('|')[2])})`); }
        M.linha = { recado, pai }; if (pai) { ligou = performance.now() + 4000; await escolhe(f, pai, s); } else { await mostra().catch(() => {}); if (recado) avisa(recado); }
      }); });
    // Os tempos de cada arrasto vao para vinculo.log quando o botao sobe: so numeros, para achar lentidao num relato.
    let pas = []; const anota = () => { if (pas.length && fio && fio.anota) fio.anota('arrasto: ' + pas.length + ' voltas, media ' + Math.round(pas.reduce((a, b) => a + b) / pas.length) + ' ms, pior ' + Math.round(Math.max(...pas)) + ' ms' + conta2()); pas = []; };
    // Sem o ajudante para dizer do mouse (null), a tela olha sempre, como antes.
    const mouse = () => fio && fio.preso ? fio.preso() : null;
    return { M, X, pressa: () => preso && !X.andou() || X.aberto() || sujo && !desfez && performance.now() > quando - 20,
      // Ninguem esta mexendo com o mouse e nada espera para ser gravado: nao precisa perguntar nada ao Premiere agora.
      calmo() { const p = mouse(), t = performance.now(); return (p === false && !preso && t - soltou > 1200 || p === true && preso && X.andou()) && pronto && !fora && !X.aberto() && !(sujo && !desfez) && t - olhou < (p === false && t - Math.max(soltou, quando) > 5000 ? 800 : 400); }, tem: () => pronto && !fora && !linha.hidden && X.tem(),
      async passo() {
        if (fora) return false; if (!pronto) { if (await X.instala() !== 'ok') { fora = true; return false; } pronto = true; }
        const t = await ev('SINUOSAP.est()'), agora = performance.now(), m = mouse(), p = !!m; olhou = agora;
        if (p !== preso) { preso = p; conta1(p ? 'desceu' : 'subiu' + (X.aberto() ? ', aberto' : ''), t); if (p) mexeu = agora; else soltou = agora; if (!p) anota(); if (p) { custo.clear(); X.desceu(); if (filho && t === ant && X.tem()) await X.aquece(filho); }
          // Soltou depois de um arrasto: grava sempre. O historico pode ter subido no comeco do arrasto, e nao no fim.
          else if (X.aberto()) { sujo = true; desfez = false; topo = Math.max(ult, Number(t.split('|')[1]) || 0); quando = agora + 30; } }
        if (!t) { linha.hidden = true; ant = ''; await X.larguei(); return false; } linha.hidden = false;
        if (t !== ant) {
          conta1('mudou', t); const [s, i, n, f] = t.split('|'), I = Number(i), so = ant && s === seq && n === conta && f === filho && I > topo && X.tem(); ant = t; if (s !== seq) { await X.larguei(); seq = s; topo = I; varre = sujo = true; erros.clear(); desfez = false; quando = agora; } if (n !== conta) { conta = n; varre = true; }
          // Voltar no historico nunca dispara regravacao: ela apagaria o refazer e prenderia a pessoa no mesmo passo.
          if (I !== ult) { desfez = I < topo; topo = Math.max(topo, I); ult = I; sujo = true; quando = agora; } filho = f;
          // A edicao foi em outro clipe: espera a pessoa parar, em vez de reler todos os vinculos a cada passo dela.
          if (sujo && !desfez && !varre && m !== null && X.tem() && !X.envolve(f)) quando = agora + 500;
          // Uma edicao comum: vai direto ao calculo, e o motor ja acorda enquanto isso.
          if (so) { pede('oi', {}, 2500).catch(() => {}); return 2; }
          try { await X.carrega(seq); await mostra(); } catch (e) { ant = ''; if (e.message === 'comando') { fora = true; linha.hidden = true; } else avisa(e.message); return false; }
        }
        const segura = preso && !X.andou() && X.tem() && agora - mexeu < 8000; if (segura || !sujo || desfez || agora - quando < (agora - gravei < 600 && !X.aberto() ? 300 : 30)) { if ((segura || !sujo || desfez) && filho && (m === null || p && !X.andou() || X.aberto() || agora - soltou < 1200)) { const n = X.aberto(), t1 = performance.now(), k = X.passos(), v = await X.vivo(filho, segura); if (X.passos() > k) { mexeu = performance.now(); const d = (mexeu - t1) / (X.passos() - k); pas.push(d); conta1('ao vivo ' + (X.passos() - k) + ' em ' + Math.round(mexeu - t1) + ' ms', ''); } const porque = X.motivo(); if (porque) conta1('ao vivo parou: ' + porque, ''); if (v) { if (!n) M.vivos = (M.vivos || 0) + 1;
            // O valor mudou sem o historico andar: e um arrasto novo, nunca um refazer. Depois de um Ctrl+Z o numero do historico pode se repetir.
            if (desfez) { desfez = sujo = false; topo = ult; conta1('arrasto depois de desfazer', ''); } M.vivoMs = Math.round(performance.now() - t1); } M.semVivo = X.semVivo(); } return X.aberto() || segura ? 2 : false; } sujo = false; const t0 = performance.now();
        try { custo.clear(); ev0('SINUOSAP.tempos()'); const r = await X.refaz(seq, varre, true); varre = !!r.denovo; if (fio && fio.anota && (r.n || performance.now() - t0 > 60)) fio.anota('conferiu ' + X.quantos() + ' vinculo(s), gravou ' + r.n + ' em ' + Math.round(performance.now() - t0) + ' ms' + conta2() + (q => q && ' | dentro: ' + q)(await ev0('SINUOSAP.tempos()')) + (q => q && ' | um por quadro: ' + q)(X.porque())); conta1('gravou ' + r.n + (r.denovo ? ', de novo' : '') + [...r.erros.values()].map(q => ', ' + q).join('') + ' em ' + Math.round(performance.now() - t0) + ' ms', r.ate || ''); if (r.denovo) { sujo = true; quando = performance.now(); return true; } const antes = erros.get(filho); erros.clear(); r.erros.forEach((v, k) => erros.set(k, v)); if (r.n) { gravei = performance.now(); rec = r; topo = ult = r.ate; ant = ''; M.refez += r.n; M.ms.push(Math.round(performance.now() - t0)); } if (r.n || antes !== erros.get(filho)) await mostra(); return r.n > 0; }
        catch (e) { M.erros.push(e.message); await X.larguei().catch(() => {}); avisa(e.message); return false; }
      },
      // Desfazer pela Sinuosa: a regravacao automatica, ou os dois passos de ligar, saem junto com o que a pessoa fez.
      // Devolve true se ja desfez tudo.
      async desfaz() { if (!rec || Number(await ev('SINUOSA.idx()')) !== rec.ate) return false; await ev(`SINUOSA.ate(${rec.de})`); const eu = !rec.erros; rec = null; return eu; } };
  }
  const Y = { cria, tela, junta }; root.SinuosaPai = Y; if (typeof module === 'object' && module.exports) module.exports = Y; // no Premiere ha module e tela ao mesmo tempo
})(typeof window === 'object' ? window : globalThis);
