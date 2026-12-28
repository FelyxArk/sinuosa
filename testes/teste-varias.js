// Roda na pagina do simulador: varias propriedades editadas juntas, selecao vinda do Premiere e curvas salvas.
const E = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 40 && !(window.medidas && medidas.ajuste !== undefined); i++) await E(200);
const M = medidas, out = [], $q = s => document.querySelector(s), cv = () => $q('#g'), st = () => $q('#st').textContent, sel = $q('#prop'), mv = (t, x, y, o = {}) => cv().dispatchEvent(new MouseEvent(t, { clientX: x, clientY: y, bubbles: true, button: 0, ...o }));
const val = n => [...sel.options].filter(o => o.parentNode.label + '/' + o.dataset.nome === n).map(o => o.value)[0], ip = v => sim.props.findIndex(q => v === q.c + ':' + q.m + ':' + q.i), J = () => sim.props.map(p => JSON.stringify(p.keys)), muda = (a, b) => b.flatMap((x, i) => x !== a[i] ? [i] : []);
const ate = async f => { const t = performance.now(); while (!f() && performance.now() - t < 9000) await E(20); await E(350); }, solo = async v => { sel.value = v; sel.dispatchEvent(new Event('change')); await E(700); }, junta = async v => { sel.dispatchEvent(new CustomEvent('junta', { detail: v })); await E(800); };
const passo = async (n, quais, f) => { const a = J(), h = sim.hist.length, m = M.fim.length, e = M.erros.length; await f(); await ate(() => M.fim.length > m); const b = J(), c = muda(a, b), hi = sim.hist.length - h; if (c.length) { tela.undo(); await E(900); } const volta = J().join() === a.join();
  out.push((c.join() === quais.map(ip).sort((x, y) => x - y).join() && hi === (quais.length ? 1 : 0) && volta && M.erros.length === e ? 'ok ' : 'RUIM ') + n + ': mudou [' + c + '], historico ' + hi + ', desfazer ' + (volta ? 'igual' : 'DIFERENTE') + ', confere ' + (M.confere || 0).toFixed(3) + (st() ? ', "' + st() + '"' : '') + (M.erros.length > e ? ' ERRO ' + M.erros.slice(e) : '')); return b; };
const Sc = val('Motion/Scale'), Po = val('Motion/Position'), Ro = val('Motion/Rotation'), Ex = val('Lumetri Color/Exposure'), Lo = val('Lumetri Color/Look'), Op = val('Opacity/Opacity'), pre = i => document.querySelectorAll('#pre .fab')[i].click();
// Forma normalizada de cada trecho gravado: tem que ser a mesma em toda propriedade de numero.
const forma = (p, n) => { const a = p.keys[n], b = p.keys[n + 1], L = Number(BigInt(b.t) - BigInt(a.t)) / 254016000000, D = b.v - a.v; return [a.a[3], a.a[2] * a.a[3] * L / D, 1 - b.a[1], 1 - b.a[0] * b.a[1] * L / D].map(v => +v.toFixed(3)).join(); };
// ?parte=1, 2 ou 3 roda so um pedaco, para as partes rodarem ao mesmo tempo.
const so = +new URLSearchParams(location.search).get('parte') || 0, tem = n => !so || so === n;
if (tem(1)) {
await solo(Sc); await junta(Ro); await junta(Ex); out.push('titulo "' + sel.options[sel.selectedIndex].text + '", outras ' + tela.get().outras.map(o => o.nome));
{ tela.selectAll(); await E(100); const a = J(); pre(2); const n = M.fim.length; await ate(() => M.fim.length > n); out.push('formas Forte: ' + [Sc, Ro, Ex].map(v => forma(sim.props[ip(v)], 0)).join(' | ')); tela.undo(); await E(900); out.push('voltou ' + (J().join() === a.join())); }
await passo('pronta em 3', [Sc, Ro, Ex], async () => { tela.selectAll(); await E(60); pre(3); });
await junta(Po); await passo('pronta em 4 com Position', [Sc, Ro, Ex, Po], async () => { tela.selectAll(); await E(60); pre(1); });
await passo('pronta que passa do ponto', [Sc, Ro, Ex], async () => { tela.selectAll(); await E(60); pre(8); });
const arrasta = async (a, dx, dy) => { mv('mousedown', ...a); for (let i = 1; i <= 8; i++) { mv('mousemove', a[0] + dx * i / 8, a[1] + dy * i / 8); await E(25); } mv('mouseup', a[0] + dx, a[1] + dy); };
await passo('alca da principal', [Sc, Ro, Ex, Po], async () => { tela.clear(); const k = tela.locate(0); mv('mousedown', ...k); mv('mouseup', ...k); await E(80); out.push('  seguem ' + tela.get().outras.map(o => o.nome + ':' + o.selected)); await arrasta(tela.locate(0, 'out'), 50, -20); });
await passo('mover no tempo', [Sc, Ro, Ex, Po], async () => { tela.clear(); const k = tela.locate(0); mv('mousedown', ...k); mv('mouseup', ...k); await E(80); await arrasta(tela.locate(0), 30, 0); });
await passo('biblioteca vazia uma vez', [Sc, Ro, Ex, Po], async () => { tela.selectAll(); sim.vazia = 1; await E(60); pre(4); await E(5600); });
// So uma parte selecionada: a outra propriedade nao pode mudar.
await passo('so a principal selecionada', [Sc], async () => { tela.clear(); const k = tela.locate(1); mv('mousedown', ...k, { ctrlKey: true }); mv('mouseup', ...k); await E(80); pre(1); });
// Clicar em outra curva faz dela a principal e mantem o conjunto.
{ const k = tela.acha(Ro, 1); mv('mousedown', ...k); mv('mouseup', ...k); await E(1000); out.push('clicar na curva de Rotation: principal ' + (sel.value === Ro ? 'Rotation' : 'ERRADA ' + sel.value) + ', ' + tela.get().outras.length + ' outras, selecionados ' + tela.get().selected); }
// Uma que recusa curva fica de fora e as demais gravam.
await solo(Sc); await junta(Lo); { const a = J(), n = M.fim.length; tela.selectAll(); await E(60); pre(2); await ate(() => M.fim.length > n); await E(800); const c = muda(a, J()); out.push((c.join() === String(ip(Sc)) ? 'ok ' : 'RUIM ') + 'uma recusa: mudou [' + c + '], "' + st() + '", outras ' + tela.get().outras.length); tela.undo(); await E(900); out.push('  desfazer ' + (J().join() === a.join())); }
}
// Selecao vinda do Premiere.
const arq = Object.keys(sim.disco).find(k => /pede\.json$/.test(k)).replace('pede.json', ''), li = (t, y, m, a, ...z) => ({ s: 1, t, x: a ? 69 : 37, y, m, a, ch: z.map((q, i) => [500 + 40 * i, q]) }); let ns = 0;
const vem = async (...l) => { sim.disco[arq + 'selecao.json'] = JSON.stringify({ id: ++ns, l }); await E(1300); const v = tela.get(); out.push('  aberta ' + sel.options[sel.selectedIndex].text + ' [' + v.selected + '] ' + v.outras.map(o => o.nome + ' [' + o.selected + ']')); };
if (tem(2)) {
out.push('Premiere: Position e Scale'); await vem(li('fx Motion', 92, 1, 0), li('Positon', 113, 1, 50, 1, 1, 1), li('Scale', 134, 1, 50, 1, 1, 1)); out.push('Premiere: um keyframe de Rotation'); await vem(li('fx Motion', 92, 1, 0), li('Scale', 134, 0, 50, 0, 0, 0), li('Rotation', 155, 1, 50, 0, 1));
tela.clear(); out.push('Premiere: mesmo clique de novo (nao mexe)'); await vem(li('fx Motion', 92, 1, 0), li('Scale', 134, 0, 50, 0, 0, 0), li('Rotation', 155, 1, 50, 0, 1)); out.push('Premiere: nada marcado (nao mexe)'); await vem(li('fx Motion', 92, 0, 0), li('Scale', 134, 0, 50, 0, 0, 0));
// A mesma propriedade em outro clipe: tem que selecionar de novo. E a leitura que chega junto da troca espera o clipe novo.
{ const L = [li('fx Motion', 92, 1, 0), li('Scale', 134, 1, 50, 1, 1, 1)]; await vem(...L); sim.outro = true; await E(1300); out.push('outro clipe: [' + tela.get().selected + ']'); await vem(...L); const n1 = tela.get().selected.length; sim.outro = false; sim.disco[arq + 'selecao.json'] = JSON.stringify({ id: ++ns, l: L }); await E(1600); out.push((n1 === 3 && tela.get().selected.length === 3 ? 'ok ' : 'RUIM ') + 'mesma propriedade em outro clipe: ' + n1 + ' e ' + tela.get().selected.length); }
// Escolher no Effect Controls, com o mouse la, nao importa nada; com o mouse aqui, adianta as prontas.
{ await solo(Sc); { const n = M.fim.length; tela.clear(); const k = tela.locate(0); mv('mousedown', ...k); mv('mouseup', ...k); await E(80); const h = tela.locate(0, 'out'); mv('mousedown', ...h); mv('mousemove', h[0] + 13, h[1] - 7); await E(60); mv('mouseup', h[0] + 13, h[1] - 7); for (let i = 0; i < 100 && M.fim.length === n; i++) await E(30); await E(600); } const ad = M.adiantadas || 0; await vem(li('fx Motion', 92, 1, 0), li('Rotation', 155, 1, 50, 1, 1)); const n = M.imp.length; await E(1500); const a = M.imp.length - n; mv('mousemove', 200, 200); await E(1500); out.push((a === 0 && M.imp.length > n ? 'ok ' : 'RUIM ') + 'adiantar: ' + a + ' com o mouse fora, ' + (M.imp.length - n) + ' com ele aqui, adiantadas ' + ((M.adiantadas || 0) - ad)); }
{ const e = M.erros.length; await solo(Sc); tela.clear(); let k = tela.locate(0); mv('mousedown', ...k); mv('mouseup', ...k); await E(80); const a = J(), h = tela.locate(0, 'out'); mv('mousedown', ...h); mv('mousemove', h[0] + 20, h[1] - 8); await E(60); sim.disco[arq + 'selecao.json'] = JSON.stringify({ id: ++ns, l: [li('fx Motion', 92, 1, 0), li('Positon', 113, 1, 50, 1, 1, 1)] }); await E(200); mv('mousemove', h[0] + 40, h[1] - 15); await E(60); mv('mouseup', h[0] + 40, h[1] - 15); await E(1800); const c = muda(a, J()); out.push((c.join() === String(ip(Sc)) ? 'ok ' : 'RUIM ') + 'selecao no meio de um arrasto: gravou [' + c + '], aberta ' + sel.options[sel.selectedIndex].text + ', erros ' + (M.erros.length - e)); tela.undo(); await E(900); }
}
// Curvas salvas.
if (tem(3)) {
await solo(Sc); tela.clear(); $q('#salva').click(); out.push('salvar sem selecao: "' + st() + '"'); tela.selectAll(); await E(50); { const n = M.fim.length; pre(2); await ate(() => M.fim.length > n); } tela.selectAll(); $q('#salva').click(); await E(60);
let cx = $q('#pre input'); out.push('campo do nome: ' + (cx && cx.value) + ', foco ' + (document.activeElement === cx)); cx.value = 'Pulo do Felix'; cx.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await E(60); out.push('arquivo ' + sim.disco[arq + 'curvas.json'].replace(/\s+/g, ' ')); tela.undo(); await E(900);
await junta(Ro); await passo('aplicar a salva em 2', [Sc, Ro], async () => { tela.selectAll(); await E(60); $q('#pre .minha').click(); });
$q('#salva').click(); await E(50); $q('#pre input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await E(50); out.push('Esc desiste: ' + document.querySelectorAll('#pre .minha').length + ' salva');
const mn = async t => { $q('#pre .minha').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 60, clientY: 480 })); await E(50); [...document.querySelectorAll('.menu.sem div')].find(d => d.textContent === t).click(); await E(60); };
await mn('Renomear'); cx = $q('#pre input'); cx.value = 'Outro <b>nome'; cx.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); await E(50); out.push('renomeada: ' + $q('#pre .minha span').textContent); tela.selectAll(); await mn('Trocar pela curva selecionada'); out.push('trocada: ' + JSON.parse(sim.disco[arq + 'curvas.json'])[0].b); await mn('Apagar'); out.push('apagada: ' + document.querySelectorAll('#pre .minha').length + ', arquivo ' + sim.disco[arq + 'curvas.json'] + ', prontas ' + document.querySelectorAll('#pre .fab').length);
}
out.push(JSON.stringify([M.erros, sim.libs.length, M.seguiu])); if (tem(3)) { // Position mostrado com a conta velha logo depois de gravar: grava de novo, com um desfazer so.
await solo(Po); await junta(Sc); const antes = M.refeitas || 0;
await passo('Position com conta velha', [Po, Sc], async () => { tela.selectAll(); await E(60); const n = M.trocas; sim.velha = () => M.trocas === n + 1; pre(2); }); sim.velha = null;
out.push(((M.refeitas || 0) - antes === 1 ? 'ok ' : 'RUIM ') + 'gravou de novo ' + ((M.refeitas || 0) - antes) + ' vez');
}
out
