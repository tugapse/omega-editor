# Construir a tua primeira cena

Uma cena é um lugar do teu jogo: um nível, um menu, uma sala. Tudo nela é uma entidade, como um cubo, uma luz ou uma câmara. Esta página leva-te de uma cena vazia para uma com algo para ver.

![O editor com um campo de golfe aberto: a árvore da cena à esquerda, o viewport no meio, o inspetor à direita e os ficheiros abaixo](editor.webp)

## O que está no ecrã

- **Esquerda:** a [árvore da cena](../scene/scene-tree.md), com todas as entidades da cena.
- **Meio:** o [viewport](../scene/viewport.md), onde vês a cena e moves as coisas.
- **Direita:** o [inspetor](../scene/inspector.md), com as definições do que está selecionado.
- **Em baixo:** os ficheiros do teu projeto, a consola e o painel de animação.

## Adicionar alguma coisa

1. Abre o menu {{editor.editor_main_menu.menu.entity}}.
2. Escolhe {{editor.editor_main_menu.menu.primitives}}, depois um cubo. Num projeto 2D, escolhe {{editor.editor_main_menu.menu.group_2d}} e um sprite quadrado.
3. A nova entidade aparece à tua frente, já selecionada.

## Mover

1. Prime <kbd>1</kbd> para mover, <kbd>2</kbd> para rodar ou <kbd>3</kbd> para redimensionar.
2. Arrasta uma das setas, dos anéis ou das pegas coloridas da entidade. Mantém <kbd>Ctrl</kbd> premido para avançar em passos.
3. Para números exatos, escreve-os em {{editor.inspectors.transform_inspector.title.transform}} no inspetor.

## Olhar à volta

- Mantém o botão direito do rato premido e move o rato para olhar à volta.
- Enquanto o manténs pressionado, usa <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> para voar, e <kbd>Q</kbd> <kbd>E</kbd> para descer e subir.
- Mantém o botão do meio premido para deslizar a vista, e roda a roda para te aproximares do que está debaixo do rato.
- Prime <kbd>F</kbd> para enquadrar a entidade selecionada.

## Dar uma câmara ao jogo

Vês a cena pela câmara do próprio editor, que não faz parte do jogo. O jogo precisa de uma sua, na cena.

1. Move a vista para onde o jogo deve ser visto.
2. Escolhe {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.camera}}.
3. Muda para a vista {{editor.view_mode_tabs.label.game}}, acima do viewport, para ver o que a câmara vê.

As novas cenas 2D têm uma câmara desde o início. As novas cenas 3D começam com um céu e um sol, mas sem câmara, a não ser que peças uma nas [definições do projeto](../workspace/settings.md).

## Guardar

Prime <kbd>Ctrl</kbd>+<kbd>S</kbd>, ou escolhe {{editor.editor_main_menu.menu.file}} ▸ {{editor.editor_main_menu.menu.save_scene}}. Depois experimenta-a: [jogar a cena](play-and-build.md).

## Bom saber

- <kbd>Ctrl</kbd>+<kbd>Z</kbd> anula a última alteração, e <kbd>Ctrl</kbd>+<kbd>Y</kbd> volta a fazê-la.
- Prime <kbd>F1</kbd> em qualquer lado para abrir este guia na página sobre o que está debaixo do rato.
