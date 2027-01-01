# Parent link

Um clipe (o filho) acompanha o movimento de outro (o pai), dentro do Premiere.

## Como usar

1. Selecione o clipe filho.
2. Na linha **Parent** da Sinuosa, arraste a alça até o clipe pai na timeline, ou escolha o pai pelo nome na lista.
3. O filho não sai do lugar no quadro da agulha. Dali em diante, acompanha Position, Scale e Rotation do pai. Opacity não passa.

- Os keyframes de Motion do filho continuam dele, editáveis e com curvas. O movimento herdado fica num efeito Transform, com os mesmos keyframes do pai: a mesma quantidade, nos mesmos tempos e com as mesmas curvas.
- Mudou o pai ou o filho? O vínculo é recalculado sozinho enquanto a Sinuosa está aberta.
- Um pai pode ter vários filhos, e um filho pode ser pai de outro.
- **None** desliga o vínculo e tira o efeito.
- O movimento do pai pode vir do Motion, de efeitos **Transform**, ou dos dois juntos.
- O projeto toca igual num computador sem a Sinuosa.
- Ligar pela primeira vez leva dois Ctrl+Z do Premiere: o primeiro deixa um Transform neutro, sem mudar a imagem. O botão de desfazer da Sinuosa desfaz os dois juntos.

## Desfoque de movimento

Se o movimento do pai está animado num efeito Transform, o filho recebe o mesmo **Shutter Angle** e a mesma escolha de **Use Composition's Shutter Angle**. Mudou no pai, muda no filho.

- Pai animado só no Motion: o filho acompanha sem desfoque, como o próprio pai.
- O obturador age no movimento herdado. O que o filho faz no Motion dele não borra por si só, mas pode somar um pouco de desfoque quando o pai já o tirou do lugar: o movimento herdado é recalculado junto.
- Quando o filho precisa de um keyframe por quadro (veja abaixo), um salto do pai feito com keyframe Hold pode borrar o filho por um quadro.
- Pai com Motion e Transform animados ao mesmo tempo: no pai só borra a parte do Transform; no filho borra o movimento herdado inteiro.
- Vários Transform animados, ou um avô com Transform: vale o obturador que mais borra. Um Shutter Angle com keyframes entra pelo maior valor.
- Se você mudar o Shutter Angle no Transform do filho, ele fica, até o obturador do pai mudar.
- Vínculos feitos antes da 0.5.0 continuam só com o Motion do pai. Para incluir o Transform, escolha **None** e ligue de novo.

## Quando o filho recebe um keyframe por quadro

Copiar os keyframes do pai só dá o movimento certo quando uma coisa só se mexe. Nestes casos o filho recebe um keyframe por quadro, e a Sinuosa avisa:

- O Motion do filho tem keyframes próprios. Para evitar, anime o filho num efeito Transform dele.
- O pai se mexe por mais de um lugar: Motion e Transform, dois Transform, ou o pai e o avô ao mesmo tempo.
- O Anchor Point do pai tem keyframes, com Transform no pai.
- O caminho do Position do pai foi desenhado à mão, ou é curvo e o filho está girado ou tem outro formato de quadro.
- Uma propriedade do pai tem mais de 40 keyframes, ou a curva dela não deu para ler com exatidão.

Quando o motivo some, o vínculo volta a copiar os keyframes sozinho. Vínculos feitos antes da 0.5.5 continuam com um keyframe por quadro; escolha o mesmo pai de novo na lista para trocar.

## O que ele recusa

- Escala não uniforme e pixel não quadrado.
- Transform do pai com Skew ou sem Uniform Scale.
- Clipe com velocidade alterada ou invertida.
- Clipe de tamanho que não dá para ler.
- Pai com escala 0 no quadro do vínculo.
- Círculo de vínculos.

Se o pai não está mais na sequência, nada é mexido: a Sinuosa só avisa. Pai cortado em pedaços: vale o primeiro, com aviso.

O filho pode ficar um pouco mais nítido, com uma linha finíssima na borda, por causa do efeito Transform.

## A conta

Está em `painel/vinculo.js`, com provas em `testes/teste-vinculo.cjs`.

A pose do pai é posição, escala e rotação; a âncora dele não entra. Com efeitos Transform, a posição é a do ponto da âncora do Motion depois de passar por cada Transform, na ordem em que agem (de cima para baixo no Effect Controls) e por último pelo Motion; as escalas se multiplicam e as rotações se somam. O Transform do próprio vínculo nunca entra nessa conta. Se o pai também é filho, vale a pose já com o movimento herdado. Δ(t) é o que mudou no pai desde o quadro da agulha ao ligar. Rotação é diferença de ângulos e escala é razão, para valer em várias voltas.

O Transform fica depois dos outros efeitos do clipe (no fim da lista do Effect Controls), logo antes do Motion fixo: assim bordas e máscaras andam junto. Um efeito posto no clipe depois de ligar entra abaixo dele; para incluí-lo, escolha **None** e ligue de novo. O Transform leva E(t) = Mc(t)⁻¹ · Δ(t) · Mc(t), com a âncora no centro do quadro do clipe quando há um keyframe por quadro.

Na cópia dos keyframes, Δ(t) = A · K(t) · B, em que K é a única parte que se mexe (Position, Scale e Rotation em volta da âncora dela) e A e B são fixas. A âncora do Transform do filho vai para (B · Mc)⁻¹ da âncora de K, e aí Position, Scale e Rotation do filho são os do pai com uma conta fixa por cima: mesmos tempos, mesmas influências, velocidades na mesma proporção. Depois de gravar, a Sinuosa lê o movimento entre os keyframes e confere com o esperado; diferença acima de 1 pixel é regravada, e se insistir o vínculo fica com um keyframe por quadro. Propriedade que não muda fica com um valor só, sem keyframes.

## Atualização

- O índice do histórico do Premiere só avisa que algo mudou. O vínculo é recalculado apenas se a leitura do pai ou do filho mudou de verdade.
- Durante o arrasto, com o botão do mouse apertado, o filho recebe um valor provisório só no quadro da agulha, fora do histórico. Ao soltar, a animação inteira é gravada.
- Com o mouse parado, a Sinuosa quase não consulta o Premiere. Uma edição em clipe sem vínculo só é conferida quando você para por meio segundo.
- Depois de um desfazer, nada é recalculado até a próxima mudança.

## O que fica guardado

Os vínculos ficam na própria sequência (`sinuosa.vinculos`) e vão junto no projeto: filho, pai, quadro do vínculo, pose do pai nele e uma assinatura do efeito. A Sinuosa só regrava ou remove o Transform se a assinatura bater; se você mexeu nele, o vínculo é marcado como quebrado e o efeito fica como está.

O Skew Axis do Transform leva um número que não muda a imagem, porque o Skew fica em 0. É por ele que os pedaços de um filho cortado continuam ligados. Uma cópia em outro ponto da timeline leva o movimento, mas só acompanha um pai depois que você escolhe.

## A linha

`painel/encaixe.ps1` desenha a linha por cima do Premiere. A cada parada do mouse sobre os clipes da timeline, e ao soltar, ele manda um clique só para essa janela: o Premiere marca o clipe e o nome aparece ao lado do cursor. Depois a Sinuosa devolve a seleção e a agulha. Botões das trilhas, régua e outros painéis nunca recebem clique. Se a lâmina estiver ativa, o corte é desfeito e nada é ligado.
