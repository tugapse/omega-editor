# Mudar entre animações

Uma personagem está parada, anda, corre e salta. Um controlador de animação decide qual dessas animações toca, e mistura uma com a seguinte. Desenha-se como um mapa: uma caixa para cada animação e uma seta para cada mudança.

## Juntar as animações

1. Seleciona a personagem. O animador mostra os {{editor.inspectors.animator_clips.title.clips}} no inspetor.
2. Escolhe {{editor.inspectors.animator_clips.button.add_clips}} ou arrasta para lá ficheiros de modelos ou de animações.
3. Usa o botão de tocar ao lado de um clip para o ver na cena.

## Criar o controlador

1. No animador, em {{editor.animator_controller.controller_section.title.controller}}, escolhe {{editor.animator_controller.controller_section.button.create_controller}}. Cada clip passa a ser uma caixa, chamada estado.
2. Escolhe {{editor.animator_controller.controller_section.button.edit_controller}} para abrir o mapa.
3. Seleciona o estado por onde deve começar e escolhe {{editor.animator_controller.state_panel.button.make_first_state}}.
4. Arrasta do ponto de um estado para outro estado, para criar uma seta, chamada transição.

## Dizer quando muda

As transições olham para parâmetros, valores que os teus scripts mudam, como a velocidade.

1. Em {{editor.animator_controller.parameters_panel.title.parameters}}, adiciona um. {{editor.animator_controller.parameters_panel.option.float}} serve para uma velocidade, {{editor.animator_controller.parameters_panel.option.bool}} está ligado ou desligado, e {{editor.animator_controller.parameters_panel.option.trigger}} acontece uma vez, como um salto.
2. Seleciona uma transição e escolhe {{editor.animator_controller.transition_panel.button.add_condition}}.
3. Escolhe o parâmetro e o teste, por exemplo velocidade {{editor.animator_controller.transition_panel.option.greater}} 0.1.

| Opção | O que faz |
| --- | --- |
| {{editor.animator_controller.transition_panel.label.blend}} | Durante quantos segundos se misturam as duas animações. 0.2 fica natural |
| {{editor.animator_controller.transition_panel.label.exit_time}} | Espera que passe esta parte da animação. 1 é a animação toda |
| {{editor.animator_controller.controller_graph.label.any_state}} | As transições que saem daqui podem acontecer a qualquer momento, como ao ser atingida |

## Experimentar

Joga a cena com o mapa aberto. O estado atual fica marcado, e podes mudar os parâmetros à mão.

## Bom saber

- Uma transição sem condição e sem tempo de saída nunca acontece.
- Quando podem acontecer várias transições, ganha a primeira da lista.
- Sem um controlador, só um script pode escolher o que toca.
