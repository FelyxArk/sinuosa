# Parent link

Um clipe (o filho) acompanha o movimento de outro (o pai), dentro do Premiere.

## Como usar

1. Selecione o clipe filho.
2. Na linha **Parent** da Sinuosa, arraste a alça até o clipe pai na timeline, ou escolha o pai pelo nome na lista.
3. O filho não sai do lugar no quadro da agulha. Dali em diante, acompanha Position, Scale e Rotation do pai. Opacity não passa.

- Os keyframes de Motion do filho continuam dele, editáveis e com curvas. O movimento herdado fica num efeito Transform, com keyframes normais.
- Mudou o pai ou o filho? O vínculo é recalculado sozinho enquanto a Sinuosa está aberta.
- Um pai pode ter vários filhos, e um filho pode ser pai de outro.
- **None** desliga o vínculo e tira o efeito.
- O projeto toca igual num computador sem a Sinuosa.
- Ligar pela primeira vez leva dois Ctrl+Z do Premiere: o primeiro deixa um Transform neutro, sem mudar a imagem. O botão de desfazer da Sinuosa desfaz os dois juntos.

## O que ele recusa

- Escala não uniforme e pixel não quadrado.
- Clipe com velocidade alterada ou invertida.
- Clipe de tamanho que não dá para ler.
- Pai com escala 0 no quadro do vínculo.
- Círculo de vínculos.

Se o pai não está mais na sequência, nada é mexido: a Sinuosa só avisa. Pai cortado em pedaços: vale o primeiro, com aviso.

O filho pode ficar um pouco mais nítido, com uma linha finíssima na borda, por causa do efeito Transform.

## A conta

Está em `painel/vinculo.js`, com provas em `testes/teste-vinculo.cjs`.

A pose do pai é posição, escala e rotação; a âncora dele não entra. Se o pai também é filho, vale a pose já com o movimento herdado. Δ(t) é o que mudou no pai desde o quadro da agulha ao ligar. Rotação é diferença de ângulos e escala é razão, para valer em várias voltas.

O Transform fica depois dos outros efeitos do clipe (no fim da lista do Effect Controls), logo antes do Motion fixo: assim bordas e máscaras andam junto. Um efeito posto no clipe depois de ligar entra abaixo dele; para incluí-lo, escolha **None** e ligue de novo. O Transform leva E(t) = Mc(t)⁻¹ · Δ(t) · Mc(t), com a âncora no centro do quadro do clipe. Propriedade que não muda fica com um valor só, sem keyframes.

## Atualização

- O índice do histórico do Premiere só avisa que algo mudou. O vínculo é recalculado apenas se a leitura do pai ou do filho mudou de verdade.
- Durante o arrasto, com o botão do mouse apertado, o filho recebe um valor provisório só no quadro da agulha, fora do histórico. Ao soltar, a animação inteira é gravada.
- Depois de um desfazer, nada é recalculado até a próxima mudança.

## O que fica guardado

Os vínculos ficam na própria sequência (`sinuosa.vinculos`) e vão junto no projeto: filho, pai, quadro do vínculo, pose do pai nele e uma assinatura do efeito. A Sinuosa só regrava ou remove o Transform se a assinatura bater; se você mexeu nele, o vínculo é marcado como quebrado e o efeito fica como está.

O Skew Axis do Transform leva um número que não muda a imagem, porque o Skew fica em 0. É por ele que os pedaços de um filho cortado continuam ligados. Uma cópia em outro ponto da timeline leva o movimento, mas só acompanha um pai depois que você escolhe.

## A linha

`painel/encaixe.ps1` desenha a linha por cima do Premiere. A cada parada do mouse sobre os clipes da timeline, e ao soltar, ele manda um clique só para essa janela: o Premiere marca o clipe e o nome aparece ao lado do cursor. Depois a Sinuosa devolve a seleção e a agulha. Botões das trilhas, régua e outros painéis nunca recebem clique. Se a lâmina estiver ativa, o corte é desfeito e nada é ligado.
