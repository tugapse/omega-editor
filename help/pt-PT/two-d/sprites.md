# Sprites

Um sprite é uma imagem na cena: uma personagem, uma moeda, uma árvore num jogo 2D. Arrasta uma imagem do Explorador de Recursos para o viewport, e passa a ser um sprite.

![Uma cena 2D, com as definições do sprite do jogador no inspetor](sprites.webp)

## Usar uma folha de sprites

Uma folha é uma só imagem com muitos fotogramas, lado a lado.

1. Seleciona o sprite.
2. Em {{editor.inspectors.sprite_inspector.title.sheet}}, diz quantas {{editor.inspectors.sprite_inspector.label.columns}} e {{editor.inspectors.sprite_inspector.label.rows}} tem.
3. {{editor.inspectors.sprite_inspector.label.frame}} escolhe o que aparece. Contam-se a partir do 0, da esquerda para a direita e de cima para baixo.

### Dar-lhe movimento

1. Adiciona à entidade um animador de sprites.
2. Escolhe {{editor.inspectors.sprite_animator_inspector.button.add_clip}}, e dá-lhe um nome, por exemplo "andar".
3. Em {{editor.inspectors.sprite_animator_inspector.label.frames}}, escreve os que toca, como `0-3, 6`.
4. Escolhe os {{editor.inspectors.sprite_animator_inspector.label.fps}}, e {{editor.inspectors.sprite_animator_inspector.label.loop}} se for para repetir.
5. {{editor.inspectors.sprite_animator_inspector.label.default_clip}} é o clip que toca quando o jogo começa.

## O que fica à frente

Os sprites são desenhados por camadas, de trás para a frente, como céu, chão e personagens.

- Cria as camadas nas [definições](../workspace/settings.md), em {{editor.project.project_settings_window.title.sorting_layers}}.
- Em cada sprite, escolhe a {{editor.inspectors.sprite_inspector.label.sorting_layer}}. Dentro da mesma camada, fica à frente o que tiver {{editor.inspectors.sprite_inspector.label.order_in_layer}} maior.

## Definições de um sprite

| Opção | O que faz |
| --- | --- |
| {{editor.inspectors.sprite_inspector.label.color}} | Dá uma cor à imagem |
| {{editor.inspectors.sprite_inspector.label.pixels_per_unit}} | O tamanho. Com mais píxeis por unidade fica mais pequeno |
| {{editor.inspectors.sprite_inspector.label.flip_x}} e {{editor.inspectors.sprite_inspector.label.flip_y}} | Espelham-no |
| {{editor.inspectors.sprite_inspector.label.pixel_art}} | Mantém os píxeis nítidos |
| {{editor.inspectors.sprite_inspector.label.lit}} | As luzes 2D mudam-lhe o aspeto |
| {{editor.inspectors.sprite_inspector.label.casts_shadows_2d}} | Tapa a luz das luzes 2D |

## Colinas, estradas e plataformas

{{editor.scene_tree.label.sprite_shape}} preenche um contorno desenhado por ti. Adiciona-o em {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.group_2d}}, escolhe {{editor.inspectors.sprite_shape_inspector.button.edit_points}}, e arrasta os pontos na cena. Carrega num lado para juntar um ponto. Dá-lhe uma {{editor.inspectors.sprite_shape_inspector.label.fill_image}} e uma {{editor.inspectors.sprite_shape_inspector.label.edge_image}}, e ativa {{editor.inspectors.sprite_shape_inspector.label.solid}} se as coisas puderem pousar nele.

## Bom saber

- Para um jogo em pixel art, ativa {{editor.project.project_settings_window.label.pixel_art}} nas definições do projeto antes de adicionares sprites. Os novos já saem nítidos.
