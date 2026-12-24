# Mapas de mosaicos

Um mapa de mosaicos faz um nível com pequenas imagens quadradas, os mosaicos. Pinta-se como um desenho em papel quadriculado, e é muito mais rápido do que pôr sprites um a um.

![Uma aldeia pintada com mosaicos, e o conjunto deles no inspetor](tilemap.webp)

## Pintar um nível

1. Escolhe {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.group_2d}} ▸ {{editor.scene_tree.label.tilemap}}.
2. No inspetor, escolhe {{editor.inspectors.tilemap_inspector.label.tile_set}}: uma só imagem com todos os mosaicos em filas.
3. Diz quantas {{editor.inspectors.tilemap_inspector.label.columns}} e {{editor.inspectors.tilemap_inspector.label.rows}} tem a imagem.
4. Escolhe {{editor.inspectors.tilemap_inspector.button.paint}}, e carrega num mosaico para o selecionar.
5. Carrega ou arrasta na vista {{editor.view_mode_tabs.label.scene}} para pintar.
6. Escolhe {{editor.inspectors.tilemap_inspector.button.stop_painting}} quando acabares.

Para apagar, mantém <kbd>Shift</kbd> premido enquanto pintas, ou ativa {{editor.inspectors.tilemap_inspector.button.erase}}.

## Definições

| Opção | O que faz |
| --- | --- |
| {{editor.inspectors.tilemap_inspector.label.grid_width}} e {{editor.inspectors.tilemap_inspector.label.grid_height}} | O tamanho do nível |
| {{editor.inspectors.tilemap_inspector.label.tile_size}} | O tamanho de cada mosaico na cena |
| {{editor.inspectors.tilemap_inspector.label.solid}} | As coisas chocam com os mosaicos pintados |
| {{editor.inspectors.tilemap_inspector.label.sorting_layer}} | À frente do que fica. Vê [O que fica à frente](sprites.md#what-is-in-front) |
| {{editor.inspectors.tilemap_inspector.label.pixel_art}} | Mantém os píxeis nítidos |

## Bom saber

- Usa dois mapas: um sólido para o chão e as paredes, e outro que não seja sólido para o fundo.
- {{editor.inspectors.tilemap_inspector.button.clear}} tira todos os mosaicos que pintaste.
