<p align="center"><img src="docs/logo.svg" width="96" alt="Logo da Sinuosa: três curvas"></p>

# Sinuosa

Editor de curvas dentro do Premiere Pro 25.6, 2026 e 2027, encaixado na área de keyframes do Effect Controls. Você arrasta as alças e a curva muda direto nos keyframes da propriedade: sem colar atributos e sem criar keyframes extras.

*A curve editor that sits inside the Effect Controls panel of Premiere Pro 25.6, 2026 and 2027. You drag the handles and the property's own keyframes change. Windows only. It works with Premiere in any of its languages. [Install in English](#install-in-english).*

![Gráfico da Sinuosa com os keyframes selecionados e as alças à mostra](docs/tela.jpg)

**Versão 0.5.6.** Comece em cópias dos seus projetos.

## Antes de instalar

- Windows e Premiere Pro 25.6 ou mais novo, até o 2027.
- Aplicativo Creative Cloud instalado: é ele que põe o motor no Premiere.
- Premiere em qualquer um dos idiomas dele: inglês, português, espanhol, francês, alemão, italiano, japonês, coreano, chinês simplificado ou russo.
- A janela acompanha o idioma do Premiere. As traduções ainda não passaram por nativos: correções são bem-vindas.
- Com o Premiere em japonês, coreano, chinês ou russo, seguir o clique no nome da propriedade depende de o Windows ter o leitor de texto desse idioma. Sem ele, escolha a propriedade no menu da Sinuosa.
- A extensão não tem assinatura da Adobe. O instalador liga a opção do Premiere que aceita extensões assim (`PlayerDebugMode` igual a `1` em `HKEY_CURRENT_USER\Software\Adobe\CSXS.11` a `CSXS.14`). Ela vale para todas as extensões CEP do seu usuário do Windows: instale só se concordar.

## Instalar

1. Baixe o `Sinuosa-<versão>.zip` em [Releases](https://github.com/FelyxArk/sinuosa/releases/latest) e extraia tudo para uma pasta.
2. Feche o Premiere e abra **Instalar.cmd**.
3. Abra o Premiere e selecione um clipe com keyframes. A Sinuosa aparece sozinha sobre o Effect Controls.

Para atualizar, repita com o zip novo. Para tirar, feche o Premiere e abra **Remover.cmd**. As suas curvas salvas continuam em `%APPDATA%\Sinuosa`.

O [Frey Hub](https://github.com/FelyxArk/frey-hub) também instala, atualiza e remove a Sinuosa, nas versões que têm a página dela.

### Install in English

Download `Sinuosa-<version>.zip` from [Releases](https://github.com/FelyxArk/sinuosa/releases/latest), extract it, close Premiere and run **Instalar.cmd**. It needs the Creative Cloud app. It also turns on `PlayerDebugMode` for CSXS 11 to 14, which lets Premiere load unsigned CEP extensions for your Windows user. **Remover.cmd** uninstalls it.

## O que faz

- Gráfico de valor e de velocidade, com alças e keyframes arrastáveis.
- Seleção de vários keyframes clicando e arrastando.
- Segue o Effect Controls: clique no nome de uma propriedade lá e a curva dela abre aqui. No menu de propriedades da Sinuosa, Ctrl+clique junta ou tira uma propriedade.
- Várias propriedades editadas juntas: a mesma forma vai para todas, cada uma na sua escala, num desfazer só.
- Curvas prontas em uma faixa que pode ser recolhida, e as suas próprias na frente: **Save curve** guarda o trecho selecionado; o botão direito renomeia, troca ou apaga.
- **Parent link:** um clipe acompanha a posição, a escala e a rotação de outro, feitas no Motion ou no efeito Transform. Arraste a linha até o clipe pai na timeline ou escolha pelo nome. [Como funciona](docs/PARENT-LINK.md).
- Agulha ligada à linha do tempo, nos dois sentidos.
- O botão de desfazer da janela volta o gesto inteiro de uma vez.
- Abre quando você pede: com o Effect Controls aparecendo na tela, um toque no atalho dele no Premiere abre a Sinuosa, mesmo que você esteja na timeline, e outro toque fecha. Se ele estiver escondido atrás de outra aba, o atalho só traz o painel. O botão no rodapé do painel faz o mesmo.
- Fecha sozinha quando você passa para outro painel do Premiere.

Funciona nas propriedades de vídeo com número (Opacity, Scale, Rotation, controles do Lumetri e de outros efeitos) e em Position e Anchor Point.

## Limites

- Não abre keyframes Hold, caminhos de Position desenhados à mão, nem propriedades com mais de 40 keyframes.
- Áudio, cores, menus e caixas de marcar ficam de fora.
- Para seguir a seleção, a Sinuosa lê a imagem do próprio Effect Controls com o leitor de texto do Windows, uma vez a cada clique nele. O Premiere não informa isso às extensões. Quando o nome é ambíguo (dois efeitos iguais e só um à vista), ela não troca: use o menu.
- Escala de tela do Windows diferente de 100% ainda não foi testada.
- O Parent link tem limites próprios, [descritos aqui](docs/PARENT-LINK.md#o-que-ele-recusa).

## Como funciona

| Peça | Papel |
|---|---|
| `painel/` | Extensão CEP com o gráfico. Lê os keyframes e desfaz pelo ExtendScript. |
| `painel/encaixe.ps1` | Mantém a janela sobre a coluna de keyframes, desenha o botão e a linha do Parent link. |
| `painel/leitura.ps1`, `painel/segue.js` | Leem o que está selecionado no Effect Controls e acham a propriedade. |
| `painel/textos.js` | Os textos da janela nos 10 idiomas do Premiere. |
| `painel/registro.cjs` | O registro de erros. |
| `painel/minhas.js` | As suas curvas, em `%APPDATA%\Sinuosa\curvas.json`. |
| `painel/pai.js`, `painel/vinculo.js` | Parent link: leitura, recálculo e a conta. |
| `painel/biblioteca.cjs` | Escreve um projeto pequeno com keyframes que já têm as curvas pedidas. |
| `motor/` | Plugin UXP sem painel. Importa esse projeto, lê os keyframes prontos e os coloca na propriedade. |

A API do Premiere não deixa escrever as alças de um keyframe, mas um keyframe lido de outra sequência leva as alças junto. Por isso o projeto pequeno. A importação é desfeita na hora: se ficasse no histórico, o Premiere passaria a travar por segundos.

Painel e motor conversam por arquivos em `%APPDATA%\Sinuosa`. Nada sai do computador sozinho. Quando algo falha, a Sinuosa anota o erro em `%APPDATA%\Sinuosa\erros.jsonl` (as últimas 300 linhas, sem nomes de projetos, clipes ou pastas), e você decide se quer enviar. A fonte da interface é lida da pasta do próprio Premiere e não faz parte deste projeto.

## Desenvolver

```powershell
powershell -ExecutionPolicy Bypass -File .\empacota.ps1
```

Monta o motor e o zip em `dist/`, sem instalar nada. Depois, com o Premiere fechado:

```powershell
powershell -ExecutionPolicy Bypass -File .\instala.ps1 -Projeto "Meu teste.prproj"
```

Com `-Projeto`, a Sinuosa só mexe nesse projeto; sem ele, funciona em todos. `-Remover` desinstala.

As provas que não precisam do Premiere:

```powershell
node testes/teste-biblioteca.cjs
node testes/teste-caminho.cjs
node testes/teste-pai.cjs
node testes/teste-segue.cjs
node testes/teste-vinculo.cjs
powershell -ExecutionPolicy Bypass -File testes/teste-instala.ps1
```

`python testes/monta.py` gera telas em `testes/simulador*.html`, com um Premiere de mentira: abra num navegador e veja o resultado em `window.resultado` (a mais longa leva uns 3 minutos). `testes/teste-27.js` roda as provas dentro do Premiere, numa sequência chamada "Sinuosa provas".

## Licença

[Apache 2.0](LICENSE). Você pode usar, mudar e distribuir a sua versão. Mantenha o [NOTICE](NOTICE) e os créditos em versões derivadas, e dê outro nome à sua. Partes vieram do [Fluss](https://github.com/FelyxArk/fluss).

Projeto independente, sem vínculo com a Adobe. Adobe, Premiere Pro, After Effects e Creative Cloud são marcas da Adobe.
