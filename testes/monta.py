# Junta painel + motor + um Premiere de mentira em testes/simulador.html, e com as provas em testes/simulador-teste.html
# (abra num navegador; o resultado aparece em window.resultado).
import json, os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
R = lambda f: open(f, encoding='utf-8').read(); esc = lambda x: x.replace('</script', '<\\/script')
def W(f, t): open(f, 'w', encoding='utf-8', newline='\n').write(t)
h = R('painel/index.html')
for a, b in (('<script src="textos.js"></script>', '<script>' + esc(R('painel/textos.js')) + '</script>'), ('<script src="graph.js"></script>', '<script>' + esc(R('painel/graph.js')) + '</script>'), ('<script src="ligada.js"></script>', '<script>const MOTOR=' + esc(json.dumps(R('motor/main.js'))) + ';' + esc(R('testes/sim.js')) + '</script><script>' + esc(R('painel/ligada.js')) + '</script>'), ('<script src="minhas.js"></script>', '<script>' + esc(R('painel/minhas.js')) + '</script>'), ('<script src="vinculo.js"></script>', '<script>' + esc(R('painel/vinculo.js')) + '</script>'), ('<script src="pai.js"></script>', '<script>' + esc(R('painel/pai.js')) + '</script>'), ('<script src="segue.js"></script>', '<script>' + esc(R('painel/segue.js')) + '</script>')):
    assert h.count(a) == 1; h = h.replace(a, b)
W('testes/simulador.html', h)
W('testes/simulador-motor-depois.html', h.replace('<script>const MOTOR=', '<script>window.MOTOR_DEPOIS=6000;const MOTOR='))
for nome, saida in (('teste-sim.js', 'simulador-teste.html'), ('teste-ajudante.js', 'simulador-ajudante.html'), ('teste-varias.js', 'simulador-varias.html')):
    t = R('testes/' + nome).rstrip(); assert t.endswith('out')
    W('testes/' + saida, h.replace('</body>', '<script>window.roda=async()=>{' + t[:-3] + 'return out;};window.resultado="rodando";roda().then(r=>window.resultado=r,e=>window.resultado="FALHOU "+e.stack);</script></body>'))
# Parent link: a mesma tela com o simulador de varios clipes.
h = R('testes/simulador.html'); a = esc(R('testes/sim.js')); assert h.count(a) == 1; h = h.replace(a, esc(R('testes/sim-pai.js')) + '\n' + esc(R('testes/sim-pai-tela.js')))
# No Premiere a pagina tambem tem Node: module existe junto com a tela.
a = '<script src="graph.js"></script>' if '<script src="graph.js"></script>' in h else '<script>' + esc(R('painel/graph.js')) + '</script>'; assert h.count(a) == 1; h = h.replace(a, '<script>var module={exports:{}};</script>' + a)
W('testes/simulador-pai.html', h)
t = R('testes/teste-pai-tela.js').rstrip(); assert t.endswith('out')
W('testes/simulador-pai-teste.html', h.replace('</body>', '<script>window.roda=async()=>{' + t[:-3] + 'return out;};window.resultado="rodando";roda().then(r=>window.resultado=r,e=>window.resultado="FALHOU "+e.stack);</script></body>'))
