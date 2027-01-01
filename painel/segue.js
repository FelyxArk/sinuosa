// Casa o que o leitor viu no Effect Controls com as propriedades animadas do clipe. Na duvida, nao escolhe: abrir a propriedade
// errada faria a pessoa mudar a curva errada.
(root => {
  const limpa = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^fx\s+/, '').replace(/[^\p{L}\p{N}]/gu, '').normalize('NFC');
  // Semelhanca de 0 a 1: o leitor troca ou engole uma letra de vez em quando ("Positon").
  function perto(a, b) {
    if (!a || !b) return 0; if (a === b) return 1; let l = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(l[j] + 1, n[j - 1] + 1, l[j - 1] + (a[i - 1] !== b[j - 1])); l = n; }
    return 1 - l[b.length] / Math.max(a.length, b.length);
  }
  // Numero ou letra solta no fim separa nomes parecidos (Point 1 e Point 2, Blur X e Blur Y): tem que ser igual.
  const fim = t => (/(\d+|(?<![\p{L}\p{N}])[a-zа-я])\s*$/iu.exec(String(t).trim()) || ['', ''])[1].toLowerCase(), parecido = (a, b) => fim(a) === fim(b) ? perto(limpa(a), limpa(b)) : 0;
  // linhas = [{ t, x, y, m, a, ch: [[x, azul]] }]; props = as de SINUOSA.lista(). Devolve [{ id, sel }] das marcadas, de cima para baixo.
  // min: quanto o nome lido tem que parecer com o da propriedade. Fora do ingles os nomes se parecem mais entre si ("Links zuschneiden" e
  // "Rechts zuschneiden"), e a exigencia sobe.
  function casa(linhas, props, id, min = .72) {
    const L = linhas.slice().sort((a, b) => a.y - b.y || a.x - b.x), grupos = [...new Map(props.map(p => [p.c, p])).values()], vistos = {}, saida = []; let grupo = null, duvida = false;
    for (const l of L) {
      const t = limpa(l.t);
      // Titulo de efeito: sem cronometro azul. Dois efeitos com o mesmo nome aparecem na ordem do clipe; se so um esta na tela, nao da para saber qual e.
      if (l.a < 6) { const g = grupos.filter(p => perto(t, limpa(p.grupo)) >= .8); if (g.length && l.x < 70 * (l.s || 1)) { const k = limpa(g[0].grupo), n = vistos[k] = (vistos[k] || 0) + 1; grupo = { cs: g.map(p => p.c), n: n - 1 }; } continue; }
      const azuis = l.ch.filter(k => k[1]).length; if (!l.m && !azuis) continue;
      const nota = props.map(p => [p, parecido(l.t, p.nome), p.k === l.ch.length ? 1 : 0]).filter(q => q[1] >= min), alto = Math.max(0, ...nota.map(q => q[1])); let c = nota.filter(q => q[1] === alto);
      if (c.length > 1 && grupo) { const g = c.filter(q => grupo.cs.includes(q[0].c)); if (g.length) c = g; }
      if (c.length > 1 && grupo && grupo.cs.length > 1) { const total = L.filter(q => q.a < 6 && perto(limpa(q.t), limpa(c[0][0].grupo)) >= .8).length; if (total === grupo.cs.length) c = c.filter(q => q[0].c === grupo.cs[grupo.n]); }
      if (c.length !== 1) { duvida = true; continue; }
      const p = c[0][0], eu = id(p); if (saida.some(s => s.id === eu)) continue;
      // Todos a vista: vale cada azul. Parte deles fora da tela: a propriedade inteira se os visiveis estao azuis; se algum esta cinza,
      // nao da para saber quais sao, e nada fica selecionado aqui.
      saida.push({ id: eu, sel: l.ch.length === p.k ? l.ch.flatMap((k, n) => k[1] ? [n] : []) : azuis === l.ch.length ? true : [] });
    }
    return Object.assign(saida, { duvida });
  }
  root.SinuosaSegue = { casa, perto, limpa };
})(typeof window === 'undefined' ? globalThis : window);
