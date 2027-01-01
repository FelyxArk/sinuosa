// Liga o simulador de vinculos a tela de verdade.
(() => {
  const S = window.sim = SimPai({ MOTOR }), AQUI = 'C:/Painel do João/'; S.disco[AQUI + 'trava.json'] = JSON.stringify({ projeto: '*', vinculo: '*' });
  S.novo('p1', 1, 10, 130, { n: 'Logo.png', info: '600 x 309 (1,0)' }); S.novo('f1', 0, 0, 150, { n: 'Entrevista final com o cliente.mp4' }); S.novo('g1', 3, 0, 90, { n: 'Título', info: null, mgt: true }); S.novo('longe', 2, 400, 500, { n: 'Outro momento.mov' });
  S.anima('p1', 0, [[20, [.5, .5]], [80, [.7, .3]]]); S.anima('p1', 4, [[20, 0], [100, 400]]); S.anima('f1', 1, [[40, 60], [110, 90]]); S.sel = ['f1']; S.ph = 50 * S.TB;
  window.__adobe_cep__ = { getSystemPath: () => 'file:///C:/Painel%20do%20Jo%C3%A3o', evalScript: (s, cb) => S.ev(s).then(cb) };
  window.require = n => { if (n === 'fs') return { mkdirSync() {}, writeFileSync: (f, t) => { S.disco[f] = t; }, renameSync: (a, b) => { S.disco[b] = S.disco[a]; delete S.disco[a]; if (S.ajudante) S.ajudante(b); }, readFileSync: f => { if (!(f in S.disco)) throw Error('nao existe'); return S.disco[f]; } }; if (n === 'os') return { homedir: () => S.CASA }; if (n === AQUI + 'biblioteca.cjs') return () => ({ grava() { throw Error('sem biblioteca aqui'); } }); throw Error('sem ' + n); };
  // O ajudante de janela de mentira: responde quando o botao do mouse sobe e clica onde S.alvo mandar.
  S.cliques = 0; S.ditos = []; S.ajudante = f => { const quando = g => { if (S.pode) g(); else S.fila.push(g); }, poe = (id, r, n) => { S.disco[S.D + 'linha.json'] = JSON.stringify({ id, r, n }); };
    // S.alvo.passa: clipes por onde o mouse passa antes de soltar; S.alvo.sel: onde solta.
    const clica = (sel, ag) => { S.cliques++; if (S.alvo.perde && S.cliques === 1) return; setTimeout(() => { if (S.alvo.corta) S.muda(() => S.novo('cortado', 3, 200, 220)); else S.sel = sel || []; if (S.alvo.agulha) S.ph = 0; }, 25); };
    if (/linha\.txt$/.test(f)) { const id = S.pediu = S.disco[f]; const k = id.split(' ')[0]; S.ditos = []; S.pode = false; S.fila = []; S.pediuEm = performance.now(); if (S.alvo.mudo) return; let n = 0; poe(k, 'passa', 0); quando(() => (S.alvo.passa || []).forEach((c, i) => setTimeout(() => { clica([c]); poe(k, 'passa', ++n); }, 60 + 350 * i)));
      window.addEventListener('pointerup', () => setTimeout(() => { if (S.alvo.r) return poe(k, S.alvo.r, n); quando(() => { clica(S.alvo.sel); poe(k, 'solta', ++n); }); }, 30), { once: true }); }
    if (/linha\.txt\.ok$/.test(f)) { const q = S.disco[f].split('|'); if (q[2] === '4') { S.pode = true; S.fila.splice(0).forEach(g => g()); return; } S.ditos.push(q.slice(2).join(' ')); if (q[2] === '3') clica(S.alvo.sel); } };
  S.liga();
})();
