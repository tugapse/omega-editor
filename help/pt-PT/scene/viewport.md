# O viewport

O viewport é onde vês a cena e colocas coisas nela. Três abas acima dele mudam o que vês: {{editor.view_mode_tabs.label.scene}} para construir, {{editor.view_mode_tabs.label.ui}} para editar a [interface](../two-d/interface.md) do jogo, e {{editor.view_mode_tabs.label.game}} para ver o que o jogador vai ver.

## Mover-se

| Faz isto | Para |
| --- | --- |
| Mantém premido o botão direito do rato | Olhar à volta |
| <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>Q</kbd> <kbd>E</kbd> | Mover, e descer ou subir |
| <kbd>Shift</kbd> | Mover mais depressa |
| Mantém premido o botão do meio do rato | Deslizar a vista |
| Roda a roda | Aproximar ou afastar do que está debaixo do rato |
| <kbd>F</kbd>, ou um duplo clique numa entidade | Enquadrá-la |

Podes mudar os botões e as velocidades nas [definições](../workspace/settings.md), na página {{editor.settings_window.section.viewport_camera}}.

## Mover, rodar e redimensionar

1. Seleciona uma entidade.
2. Escolhe uma ferramenta: mover (<kbd>1</kbd>), rodar (<kbd>2</kbd>) ou redimensionar (<kbd>3</kbd>).
3. Arrasta uma das pegas coloridas.

<kbd>4</kbd> alterna as pegas entre {{editor.viewport_toolbar.label.local}}, que seguem a entidade, e {{editor.viewport_toolbar.label.world}}, que nunca rodam.

### Ir em passos

Mantém <kbd>Ctrl</kbd> premido enquanto arrastas. O botão do íman na barra de ferramentas define o tamanho dos passos: {{editor.snap_settings.label.grid}}, {{editor.snap_settings.label.angle}} e {{editor.snap_settings.label.scale}}.

## A vista 2D

{{editor.editor_main_menu.menu.view}} ▸ {{editor.editor_main_menu.menu.view_2d}} mostra a cena plana, de frente. Só muda a tua vista: as câmaras da cena ficam como estão.

## A vista do jogo

{{editor.view_mode_tabs.label.game}} mostra o que a câmara principal da cena vê. Se a cena não tiver nenhuma, escolhe {{editor.canvas.button.add_camera}} para colocar uma onde estás a olhar. Escolhe outra {{editor.viewport_toolbar.label.aspect_shape}} para veres o jogo como ficaria noutro ecrã.

Quando selecionas uma câmara na vista {{editor.view_mode_tabs.label.scene}}, uma pequena imagem no canto mostra o que ela vê.

## O jogo corre bem?

Mostra as estatísticas com {{editor.editor_main_menu.menu.view}} ▸ {{editor.editor_main_menu.menu.engine_stats}}. Dizem quantas imagens são desenhadas por segundo, e quanto demora cada uma.

## Bom saber

- O teclado é do jogo enquanto ele corre. Escolhe um sítio fora da imagem para usar as teclas do editor.
