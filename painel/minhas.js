// Curvas da pessoa: ficam em curvas.json, na pasta da Sinuosa, na frente das prontas. Salvar, renomear, trocar e apagar.
window.SinuosaMinhas = ({ fs, pasta, graph, aplica, diz }) => {
  const $ = id => document.getElementById(id), F = pasta + 'curvas.json', faixa = $('pre'), menu = document.createElement('div');
  const boa = q => q && typeof q.nome === 'string' && q.nome.trim() && Array.isArray(q.b) && q.b.length === 4 && q.b.every(v => typeof v === 'number' && isFinite(v) && Math.abs(v) < 1000) && [0, 2].every(i => q.b[i] >= 0 && q.b[i] <= 1);
  let lista = [], els = [];
  // Um arquivo estragado e guardado de lado, nunca coberto.
  let cru = null; try { cru = fs.readFileSync(F, 'utf8'); } catch (e) {}
  if (cru !== null) try { const j = JSON.parse(cru); if (!Array.isArray(j)) throw 0; lista = j.filter(boa).map(q => ({ nome: q.nome.trim().slice(0, 40), b: q.b })); if (lista.length !== j.length) throw 0; } catch (e) { try { fs.writeFileSync(pasta + 'curvas-com-defeito.json', cru); } catch (x) {} }
  // Grava ao lado e troca o nome: uma queda no meio nao perde a lista. A versao anterior fica em curvas-anterior.json.
  function guarda(nova) {
    const antes = lista; lista = nova;
    try { try { fs.writeFileSync(pasta + 'curvas-anterior.json', fs.readFileSync(F, 'utf8')); } catch (e) {} fs.writeFileSync(F + '.novo', JSON.stringify(lista, null, 1)); fs.renameSync(F + '.novo', F); } catch (e) { lista = antes; diz('Não consegui salvar a curva: ' + e.message); mostra(); return false; }
    mostra(); return true;
  }
  function mostra() {
    els.forEach(e => e.remove()); const antes = faixa.firstChild;
    els = lista.map((q, i) => { const e = botaoCurva(q.nome, q.b); e.classList.add('minha'); e.title = q.nome; e.onclick = () => { if (!e.querySelector('input')) aplica(q.b); }; e.oncontextmenu = v => { v.preventDefault(); abre(i, v); }; faixa.insertBefore(e, antes); return e; });
    faixa.classList.toggle('tem', lista.length > 0);
  }
  // Nome editado no proprio lugar. Enter ou clicar fora confirma; Esc desiste.
  function nomeia(e, nome, pronto) {
    const s = e.querySelector('span'), t = document.createElement('input'); t.value = nome; t.maxLength = 40; t.setAttribute('aria-label', traduz('Nome da curva')); s.replaceWith(t); let foi = false;
    const fim = ok => { if (foi) return; foi = true; const n = t.value.trim(); t.replaceWith(s); pronto(ok ? n || nome : null); };
    t.onkeydown = v => { v.stopPropagation(); if (v.key === 'Enter') { v.preventDefault(); fim(true); } else if (v.key === 'Escape') { v.preventDefault(); fim(false); } }; t.onkeyup = v => { v.stopPropagation(); if (v.key === ' ') v.preventDefault(); };
    t.onblur = () => fim(true); t.onclick = v => v.stopPropagation(); e.scrollIntoView({ inline: 'nearest', block: 'nearest' }); t.focus(); t.select();
  }
  const pega = () => { const b = graph.captura(); if (typeof b === 'string') { diz(b); return null; } return b; };
  function salva() {
    const b = pega(); if (!b) return; if (faixa.hidden) $('tog').click();
    let n = 1; while (lista.some(q => q.nome === traduz('Minha curva') + ' ' + n)) n++; const nome = traduz('Minha curva') + ' ' + n;
    if (guarda([{ nome, b }, ...lista])) nomeia(els[0], nome, novo => novo === null ? guarda(lista.slice(1)) : novo !== nome && guarda([{ nome: novo, b }, ...lista.slice(1)]));
  }
  const fecha = () => { menu.hidden = true; };
  function abre(i, v) {
    menu.textContent = ''; const q = lista[i], troca = novo => guarda(lista.map((x, k) => k === i ? { ...x, ...novo } : x));
    for (const [t, f] of [['Renomear', () => nomeia(els[i], q.nome, n => n && n !== q.nome && troca({ nome: n }))], ['Trocar pela curva selecionada', () => { const b = pega(); if (b) troca({ b }); }], ['Apagar', () => guarda(lista.filter((_, k) => k !== i))]]) {
      const d = document.createElement('div'); d.setAttribute('role', 'menuitem'); d.textContent = traduz(t); d.onclick = () => { fecha(); f(); }; d.onmouseenter = () => { [...menu.children].forEach(c => c.classList.toggle('hot', c === d)); }; menu.append(d);
    }
    Object.assign(menu.style, { left: 0, top: 0, maxHeight: 'none' }); menu.hidden = false; menu.style.left = Math.max(2, Math.min(v.clientX, innerWidth - menu.offsetWidth - 4)) + 'px'; menu.style.top = Math.max(2, v.clientY - menu.offsetHeight) + 'px';
  }
  menu.className = 'menu sem'; menu.hidden = true; menu.setAttribute('role', 'menu'); document.body.append(menu); menu.addEventListener('mousedown', e => e.preventDefault());
  window.addEventListener('mousedown', e => { if (!menu.contains(e.target)) fecha(); }, true); window.addEventListener('blur', fecha); window.addEventListener('resize', fecha); window.addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
  $('salva').onclick = salva; mostra();
  return { get lista() { return lista; } };
};
