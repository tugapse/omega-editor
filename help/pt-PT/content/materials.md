# Materiais e texturas

Um material decide o aspeto de uma superfície: a cor, se é áspera ou brilhante, e as imagens que tem. Está no inspetor, na secção do que desenha a entidade.

## Mudar o aspeto de uma coisa

1. Seleciona a entidade.
2. Abre {{editor.inspectors.material_settings.title.material}} no inspetor.
3. Escolhe a {{editor.inspectors.material_settings.label.color}}, ou põe uma imagem na textura de cor: carrega no campo para escolher uma, ou arrasta uma do Explorador de Recursos.

| Opção | O que faz |
| --- | --- |
| {{editor.inspectors.material_settings.label.roughness}} | 0% é polido, 100% é mate |
| {{editor.inspectors.material_settings.label.metallic}} | Dá-lhe o aspeto de metal |
| {{editor.inspectors.material_settings.label.normal_strength}} | A profundidade da textura de relevo |
| {{editor.inspectors.material_settings.label.emissive_texture}} | O que tem luz própria, mesmo no escuro |
| {{editor.inspectors.material_settings.label.reflection}} | Quanto espelha do céu à volta |
| {{editor.inspectors.material_settings.label.uv_scale}} | Quantas vezes as texturas se repetem |

## Partilhar um material

Um objeto começa com um material próprio. Para usar o mesmo noutros:

1. Escolhe {{editor.materials.button.save_as_material}}. Torna-se um ficheiro do projeto.
2. Coloca esse ficheiro no campo de material dos outros objetos.

A partir desse momento, uma alteração aparece em todos eles. Se um tiver de ser diferente, seleciona-o e escolhe {{editor.materials.button.make_instance}}. Fica com uma cópia só dele.

## Folhas, tecido rasgado e vidro

**Buracos com contornos nítidos**, como em folhas, cabelo ou tecido rasgado: usa uma textura com partes transparentes, e aumenta {{editor.inspectors.material_settings.label.alpha_cutoff}}. O que fica recortado não esconde nada do que está atrás, nem faz sombra. Para coisas finas, desliga também {{editor.inspectors.renderer_inspector.label.hide_faces}} em {{editor.inspectors.renderer_inspector.title.drawing}}, para as ver dos dois lados.

**Coisas transparentes**, como o vidro: baixa {{editor.inspectors.material_settings.label.opacity}}. Depois, em {{editor.inspectors.renderer_inspector.title.drawing}}, muda {{editor.inspectors.renderer_inspector.label.layer}} para {{editor.inspectors.renderer_inspector.option.layer_transparent}}.

## Texturas com mau aspeto

Abre {{editor.inspectors.texture_sampling.button.sampling}} na textura.

- **Pixel art desfocada:** escolhe um {{editor.inspectors.texture_sampling.label.filter}} pixelizado.
- **Uma linha na margem, ou uma imagem repetida:** muda {{editor.inspectors.texture_sampling.label.wrap}}. {{editor.inspectors.texture_sampling.option.repeat}} repete o mosaico, e {{editor.inspectors.texture_sampling.option.clamp}} não o faz.

## Cubemaps

Um cubemap são seis imagens à volta de um ponto: um céu, ou uma sala para refletir.

1. Nos recursos, carrega em {{editor.asset_explorer.assets_explorer.button.new_menu_label}} e escolhe {{editor.asset_explorer.assets_explorer.list.new_cubemap}}. A janela dele abre.
2. Põe uma imagem em cada lado. Cada lado diz o seu nome e o eixo do mundo para onde está virado: no meio e de cara para {{editor.cubemap.side.front}} (−Z), {{editor.cubemap.side.right}} (+X) fica à tua direita.
3. Arrasta a vista ao lado para olhar em volta, e confirma que as margens se tocam. Depois carrega em {{editor.cubemap.button.save}}.

Usa-o como imagem do céu, ou num [shader graph](shader-graph.md) com {{editor.shader_graph.node.texture_cubemap}}. Um lado sem imagem fica preto. As imagens devem ser quadradas, em png, jpg ou webp.

## Bom saber

- Para efeitos que as definições normais não dão, como água, escudos ou padrões em movimento, cria um [shader graph](shader-graph.md).
- Guardar a cena também guarda os materiais que alteraste.
