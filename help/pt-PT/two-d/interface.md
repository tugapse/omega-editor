# Menus e texto no ecrã

A interface é o que o jogador vê por cima do jogo: a pontuação, a barra de vida, um menu com botões. Faz-se na vista {{editor.view_mode_tabs.label.ui}}, num ecrã plano só para ela.

## Começar uma interface

1. Abre a aba {{editor.view_mode_tabs.label.ui}} por cima do viewport.
2. Escolhe {{editor.ui_stage.button.add_canvas}}. O canvas é o ecrã onde fica tudo o resto.
3. Com o canvas selecionado, escolhe {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.ui}}, e adiciona {{editor.ui_kinds.label.text}}, {{editor.ui_kinds.label.button}} ou outro elemento.
4. Arrasta-o para o lugar, e arrasta os cantos para lhe mudares o tamanho.

| Elemento | Para que serve |
| --- | --- |
| {{editor.ui_kinds.label.panel}} | Uma caixa por trás de outros elementos |
| {{editor.ui_kinds.label.text}} e {{editor.ui_kinds.label.image}} | Palavras e imagens |
| {{editor.ui_kinds.label.button}} | Uma coisa para carregar |
| {{editor.ui_kinds.label.toggle}}, {{editor.ui_kinds.label.slider}} e {{editor.ui_kinds.label.input}} | Opções que o jogador escolhe |
| {{editor.ui_kinds.label.progress}} | Vida, energia ou carregamento |
| {{editor.ui_kinds.label.layout}} | Arruma o que tem dentro em linha, em coluna ou em grelha |
| {{editor.ui_kinds.label.scroll}} | Uma lista maior do que o espaço que tem |

## Servir em todos os ecrãs

- **{{editor.inspectors.ui_inspector.label.anchor}}:** prende um elemento a um canto, a um lado ou ao centro. Uma pontuação presa em cima à direita fica lá em qualquer ecrã.
- **{{editor.inspectors.ui_inspector.label.scaling}}:** no canvas, {{editor.inspectors.ui_inspector.option.scale}} faz tudo crescer com o ecrã.
- **{{editor.inspectors.ui_inspector.label.safe_area}}:** foge do recorte da câmara de um telemóvel.

Escolhe outro ecrã na barra de ferramentas, como {{editor.ui_stage.label.screen_phone}}, para confirmar.

## Um menu de pausa

No canvas do menu, ativa {{editor.inspectors.ui_inspector.label.modal}}. Enquanto está à vista, o jogo não recebe cliques nem teclas, e o menu pode usar-se com as setas ou com um comando.

## Letreiros no mundo

{{editor.ui_kinds.label.canvas_world}} é uma interface numa superfície da cena, como um painel de controlo. {{editor.ui_kinds.label.text_world}} serve para o nome por cima de uma personagem: ativa {{editor.inspectors.ui_inspector.label.face_camera}}, e lê-se sempre.

## Bom saber

- Um botão não faz nada enquanto um script, na mesma entidade, não disser o que faz. Vê [Scripts](../code/scripts.md).
- Dentro de uma disposição, o lugar de cada elemento é o da ordem na árvore da cena.
- Envia um tipo de letra para o projeto para teres as mesmas letras em todos os aparelhos.
