# Relva, árvores e rochas tuas

Os detalhes do terreno são as plantas e as pedras que um terreno espalha pelo chão. Podes criar os teus no {{editor.prop_creator.label.prop_creator}}, que faz crescer árvores, relva e rochas a partir de algumas definições, ou os vai buscar a modelos 3D.

## Criar um

1. No Explorador de Recursos, escolhe {{editor.asset_explorer.assets_explorer.button.new_menu_label}} ▸ {{editor.asset_explorer.assets_explorer.list.prop}}, e escolhe uma árvore, relva, uma pedra ou uma rocha.
2. O {{editor.prop_creator.label.prop_creator}} abre numa janela, que podes encaixar ao lado da cena. Arrasta para rodar a pré-visualização, e usa a roda do rato para aproximar. Dois botões por cima mostram uma pessoa com 1,75 m, para dar a escala, e o vento.
3. Muda a forma e as cores.
4. Prime <kbd>Ctrl</kbd>+<kbd>S</kbd> para guardar. Uma caixa avisa quando estiver guardado.

## O que podes mudar

| Opção | O que faz |
| --- | --- |
| {{editor.prop_creator.label.generator}} | Uma forma gerada, ou modelos 3D do projeto |
| {{editor.prop_creator.title.variants}} | Quantas formas diferentes tem, para que não pareçam todas iguais |
| {{editor.prop_creator.label.seed}} | Outro número dá outra forma |
| {{editor.prop_creator.title.lod}} | Formas mais simples ao longe, para o jogo ser rápido |
| {{editor.prop_creator.title.collision}} | Se as coisas chocam com ele |

### Árvores

Escolhe a {{editor.prop_creator.title.species}}, como {{editor.prop_creator.label.tree_preset_oak}}, {{editor.prop_creator.label.tree_preset_pine}} ou {{editor.prop_creator.label.tree_preset_palm}}. Depois define a {{editor.prop_creator.label.tree_height}} em metros, o {{editor.prop_creator.label.trunk_width}}, a copa, as {{editor.prop_creator.label.leaf_amount}} e as cores. {{editor.prop_creator.button.another_tree}} faz crescer uma diferente com as mesmas definições. Se escolheres outra espécie por engano, {{editor.prop_creator.button.previous_tree}} recupera a tua.

{{editor.prop_creator.button.advanced}} mostra tudo o resto. Aí, uma árvore é construída passo a passo. Começa com um {{editor.prop_creator.label.node_trunk}}. Os ramos de {{editor.prop_creator.button.add_branches}} crescem no tronco, outros crescem desses, e {{editor.prop_creator.button.add_leaves}} é o último passo. Cada espécie tem a sua casca ({{editor.prop_creator.label.bark_kind}}).

### Relva

Escolhe um tipo, como {{editor.prop_creator.label.grass_kind_meadow}}, {{editor.prop_creator.label.grass_kind_lawn}} ou {{editor.prop_creator.label.grass_kind_clover}}. Depois define a {{editor.prop_creator.label.grass_height}} em centímetros, quantas {{editor.prop_creator.label.blades}} tem um tufo e a largura delas, e as cores. {{editor.prop_creator.label.on_stems}} pode haver {{editor.prop_creator.label.stems_ears}}, {{editor.prop_creator.label.stems_flowers}} ou {{editor.prop_creator.label.stems_clover}}. A pré-visualização mostra um bocado de campo, como um terreno o faz crescer; um botão mostra um só tufo.

Num terreno, a base da relva fica com a cor do chão, e a relva curta entre os tufos fica com a cor da relva.

### Rochas e pedras

Escolhe um tipo. As rochas vão de {{editor.prop_creator.label.rock_kind_boulder}}, do tamanho de uma pessoa, até {{editor.prop_creator.label.rock_kind_cliff}}, {{editor.prop_creator.label.rock_kind_canyon}} e {{editor.prop_creator.label.rock_kind_spire}}. As pedras pequenas têm os seus tipos, como {{editor.prop_creator.label.rock_kind_pebbles}}, {{editor.prop_creator.label.rock_kind_gravel}} e {{editor.prop_creator.label.rock_kind_flat}}. Depois define a largura, a altura e a profundidade, de que é feita ({{editor.prop_creator.label.stone_kind}}), a força de {{editor.prop_creator.label.rock_layers}} e {{editor.prop_creator.label.rock_cracks}}, e a quantidade de {{editor.prop_creator.label.rock_moss}}. {{editor.prop_creator.button.another_rock}} faz uma diferente com as mesmas definições.

## Pôr no terreno

1. Seleciona o terreno, e abre a aba {{editor.inspectors.terrain_inspector.button.plants}} do inspetor.
2. Na secção de árvores, relva ou pedras, escolhe o botão {{editor.inspectors.terrain_inspector.button.add_prop}}.
3. Escolhe o teu. {{editor.inspectors.terrain_inspector.label.prop_weight}} define com que frequência aparece ao lado dos outros.

Também podes limitá-lo a certas inclinações, alturas e camadas.

As árvores de um terreno começam por ser seis destes: uma folhosa, uma conífera, uma bétula, um carvalho, um pinheiro e um arbusto. São criadas em `Props/Trees` da primeira vez, e podes mudá-las. Um terreno com as árvores simples de antes fica com elas até escolheres {{editor.inspectors.terrain_inspector.button.use_real_trees}}.

### Pintar só um deles

O pincel desenha qualquer um dos detalhes da secção, misturados pelo peso. Para desenhar só um, como um carvalho, trevo ou uma falésia, escolhe-o por cima do pincel. Cresce onde desenhares, seja qual for o chão. Escolhe {{editor.inspectors.terrain_inspector.label.paint_any}} para voltares a ter todos.

Dá peso 0 a um detalhe para ele só aparecer onde o pintares.

### Fazer uma falésia

Cria uma rocha do tipo {{editor.prop_creator.label.rock_kind_cliff}} ou {{editor.prop_creator.label.rock_kind_canyon}}, junta-a às rochas do terreno e pinta-a numa encosta íngreme. As rochas ficam deitadas ao longo da parede e saem dela, umas por cima das outras.

## Usar fora de um terreno

Escolhe {{editor.prop_creator.button.make_prefab}} no topo do {{editor.prop_creator.label.prop_creator}}, ou no menu do ficheiro no Explorador de Assets. O prefab é criado ao lado, com o tamanho que tem num terreno e com a sua colisão. Arrasta-o para a cena como qualquer outro [prefab](../scene/prefabs.md). No inspetor de uma cópia podes escolher a {{editor.inspectors.engine_behaviour_inspector.label.variant}} e a {{editor.inspectors.engine_behaviour_inspector.label.wind_strength}}.

Quando voltas a guardar o detalhe, as cópias na cena e as dos terrenos mudam com ele.

## Bom saber

- Assim que uma secção tem detalhes teus, eles substituem o aspeto de origem. Desmarca-os todos para o teres de volta.
- A relva e as pedras pequenas são desenhadas aos milhares. Usa formas simples.
