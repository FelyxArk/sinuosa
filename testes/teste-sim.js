// Roda na pagina do simulador: mexe em cada propriedade e confere que so ela mudou e que um desfazer volta igual.
const E = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 40 && !(window.medidas && medidas.ajuste !== undefined); i++) await E(200);
const M = medidas, out = [], cv = () => document.getElementById('g'), st = () => document.getElementById('st').textContent, sel = document.getElementById('prop'), mv = (t, x, y) => cv().dispatchEvent(new MouseEvent(t, { clientX: x, clientY: y, bubbles: true, button: 0 }));
const arr = async (a, b, n = 10, ms = 25) => { mv('mousedown', ...a); for (let i = 1; i <= n; i++) { mv('mousemove', a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); await E(ms); } mv('mouseup', ...b); await E(650); };
const J = () => sim.props.map(p => JSON.stringify(p.keys)), vals = [...sel.options].map(o => [o.value, o.parentNode.label + '/' + o.text]);
// ?parte=1, 2 ou 3: um terco das propriedades; 4: as trocas no meio da carga. Sem parte, roda tudo.
const so = +new URLSearchParams(location.search).get('parte') || 0;
for (const [v, nm] of vals.filter((_, i) => !so || i % 3 === so - 1)) {
  const p = sim.props.find(q => v === q.c + ':' + q.m + ':' + q.i), ip = sim.props.indexOf(p), a0 = J(); sel.value = v; sel.dispatchEvent(new Event('change')); await E(700);
  if (cv().style.visibility === 'hidden') { out.push(nm + ' => RECUSA "' + st() + '" intacto ' + (J().join() === a0.join())); continue; }
  const r = [], passo = async (n, f) => { const a = J(), h = sim.hist.length, e = M.erros.length; await f(); const b = J(), outros = b.every((x, k) => k === ip || x === a[k]), mudou = b[ip] !== a[ip], hi = sim.hist.length - h, cf = M.confere; if (mudou) { tela.undo(); await E(550); } r.push(n + (mudou ? '' : ' NAO MUDOU [' + st() + ']') + (outros ? '' : ' MEXEU EM OUTRA') + ' n' + JSON.parse(b[ip]).length + ' h' + hi + ' c' + (cf || 0).toFixed(3) + (J().join() === a.join() ? '' : ' DESFAZER RUIM') + (M.erros.length > e ? ' ERRO ' + M.erros.slice(e) : '')); };
  tela.clear(); const clica = async n => { const t = tela.locate(n); mv('mousedown', ...t); mv('mouseup', ...t); await E(80); };
  await passo('alca', async () => { await clica(0); const h = tela.locate(0, 'out'); await arr(h, [h[0] + 40, h[1] - 15]); });
  if (cv().style.visibility === 'hidden') { out.push(nm + ' => ' + r + ' depois RECUSA "' + st() + '"'); continue; }
  // Meio do arrasto: compara o que ja esta no Premiere com o desenho da tela, em % da altura do trecho.
  const meio = async (lado, k, dx, dy, modo, todos) => passo('meio ' + lado + (modo ? ' vel' : '') + (todos ? ' x' + p.keys.length : ''), async () => {
    if (modo) { document.getElementById('speed').click(); await E(80); } tela.clear(); if (todos) tela.selectAll(); else await clica(k); await E(60);
    const h = tela.locate(k, lado); mv('mousedown', ...h); let pior = 0; for (let n = 1; n <= 12; n++) { mv('mousemove', h[0] + dx * n / 12, h[1] + dy * n / 12); await E(40); if (n === 6 || n === 12) { await E(500); pior = Math.max(pior, difere()); } } mv('mouseup', h[0] + dx, h[1] + dy); await E(650); r.push('[durante ' + pior.toFixed(1) + '%, solto ' + difere().toFixed(2) + '%]'); if (modo) { document.getElementById('value').click(); await E(80); } });
  const cub = (a, b, c, e, u) => { const w = 1 - u; return w * w * w * a + 3 * w * w * u * b + 3 * w * u * u * c + u * u * u * e; };
  const TK = 254016000000, difere = () => { const ks = tela.get().keys, ponto = p.tipo === 'p'; let w = 0; if (ks.length !== p.keys.length) return 999;
    for (let n = 0; n < ks.length - 1; n++) { const a = ks[n], b = ks[n + 1], L = b.t - a.t, A = p.keys[n], B = p.keys[n + 1], y0 = a.v, y1 = b.v, D = y1 - y0, H = Math.max(Math.abs(D), 1e-9);
      // alcas do modelo, no mesmo desenho: ponto usa % do caminho
      const f = ponto ? D / (S1(p, n)) : 1, X = [0, a.out.x, 1 - b.in.x, 1], Y = [y0, y0 + a.out.d, y1 + b.in.d, y1], X2 = [0, A.a[3], 1 - B.a[1], 1], Y2 = [y0, y0 + A.a[2] * A.a[3] * L * f, y1 - B.a[0] * B.a[1] * L * f, y1];
      const y = (X, Y, x) => { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (cub(...X, m) < x) lo = m; else hi = m; } return cub(...Y, lo); };
      for (let i = 1; i < 20; i++) w = Math.max(w, 100 * Math.abs(y(X, Y, i / 20) - y(X2, Y2, i / 20)) / Math.max(H, Math.max(...Y) - Math.min(...Y))); }
    return w; };
  const S1 = (p, n) => sim.cam(p)[n][1500][2];
  const ult = p.keys.length - 1;
  await meio('out', 0, 60, -40); await meio('in', ult, -60, 40); await meio('out', 0, 50, -60, true); await meio('in', ult, -50, -60, true); await meio('out', 0, 40, -30, false, true);
  await passo('tempo', async () => { const k = tela.locate(p.keys.length - 1); await arr(k, [k[0] - 40, k[1]]); });
  for (const b of [2, 8]) await passo('pronta' + b, async () => { tela.selectAll(); document.querySelectorAll('#pre .fab')[b].click(); await E(600); });
  out.push(nm + ' => ' + r.join(' | '));
}
if (!so || so === 4) {
// Troca de propriedade no meio da carga, com um arrasto logo em seguida: a anterior nao pode mudar.
for (const w of [0, 15, 40, 80, 120, 160, 200, 260]) { const vA = vals.find(x => x[1] === 'Motion/Rotation')[0], vB = vals.find(x => x[1] === 'Motion/Scale')[0], pega = v => sim.props.find(q => v === q.c + ':' + q.m + ':' + q.i); sel.value = vB; sel.dispatchEvent(new Event('change')); await E(700);
  const a = JSON.stringify(pega(vA).keys), b = J(); sel.value = vA; sel.dispatchEvent(new Event('change')); await E(w); sel.value = vB; sel.dispatchEvent(new Event('change')); const n = Math.min(1, tela.get().keys.length - 1), k = tela.locate(n); mv('mousedown', ...k); mv('mousemove', k[0] - 20, k[1]); await E(20); mv('mousemove', k[0] - 40, k[1]); mv('mouseup', k[0] - 40, k[1]); await E(900);
  const d = J(); out.push('troca ' + w + ' ms: Rotation ' + (JSON.stringify(pega(vA).keys) === a ? 'intacta' : 'MUDOU') + ', outras ' + d.filter((x, q) => x !== b[q]).length + ', erros ' + M.erros.length); if (d.join() !== b.join()) { tela.undo(); await E(400); } }
for (const w of [0, 30, 90, 160]) { const vA = vals.find(x => x[1] === 'Motion/Scale')[0], vB = vals.find(x => x[1] === 'Motion/Position')[0], ip = sim.props.findIndex(q => vA === q.c + ':' + q.m + ':' + q.i), n0 = M.erros.length; sel.value = vA; sel.dispatchEvent(new Event('change')); await E(700); tela.clear();
  const k = tela.locate(0); mv('mousedown', ...k); mv('mouseup', ...k); await E(80); const a = J(), h = tela.locate(0, 'out'); mv('mousedown', ...h); for (let i = 1; i <= 8; i++) { mv('mousemove', h[0] + 5 * i, h[1] - 2 * i); await E(25); } mv('mouseup', h[0] + 40, h[1] - 16); await E(w); sel.value = vB; sel.dispatchEvent(new Event('change')); await E(1500);
  const b = J(); out.push('solta e troca ' + w + ' ms: Scale ' + (b[ip] !== a[ip] ? 'ficou' : 'PERDEU') + ', outras ' + b.filter((x, q) => q !== ip && x !== a[q]).length + ', aberta ' + st() + ', erros ' + (M.erros.length - n0)); if (b.join() !== a.join()) { tela.undo(); await E(400); } }
}
out.push(JSON.stringify([M.erros, M.vezes, M.ajuste, sim.max])); out
