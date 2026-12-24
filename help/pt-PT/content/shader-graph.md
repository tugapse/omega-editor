# Shader graphs

Um shader graph é um material desenhado por ti, a ligar caixas em vez de escrever código. Usa um para efeitos que um material normal não dá: um contorno a brilhar, lava a correr, uma parede a dissolver-se.

![O grafo de um escudo de energia, com a pré-visualização numa bola](shader-graph.webp)

## Criar um

1. No Explorador de Recursos, escolhe {{editor.asset_explorer.assets_explorer.button.new_menu_label}} ▸ {{editor.asset_explorer.assets_explorer.list.new_shader_graph}} e dá-lhe um nome.
2. Dá-lhe um duplo clique para abrir o grafo.
3. Prime <kbd>Space</kbd>, ou carrega com o botão direito do rato no espaço vazio, para adicionar um nó. Escreve para procurar.
4. Puxa do ponto à direita de um nó para um ponto à esquerda de outro, para os ligar.
5. Liga o resultado a {{editor.shader_graph.node.output_surface}}. É isto que é desenhado.
6. Prime <kbd>Ctrl</kbd>+<kbd>S</kbd>. O grafo é guardado e compilado, e todos os objetos que o usam mudam.

Escolhe um nó para ler o que faz e para mudar as suas definições.

## Usar num objeto

1. No Explorador de Recursos, abre o menu do grafo e escolhe {{editor.asset_explorer.assets_explorer.menu.new_material_from_graph}}.
2. Coloca esse material no objeto. Vê [Partilhar um material](materials.md#share-a-material).

## Deixar cada material escolher

Adiciona um nó do grupo {{editor.shader_graph.category.property}}, como {{editor.shader_graph.node.property_color}}, e dá-lhe um nome. Ele aparece então no inspetor de todos os materiais criados a partir do grafo: um só grafo dá um escudo vermelho e outro azul. Os valores de {{editor.shader_graph.category.constant}} são fixos.

## Exemplo: um contorno a brilhar

1. Adiciona {{editor.shader_graph.node.effect_fresnel}}, {{editor.shader_graph.node.property_color}} e {{editor.shader_graph.node.math_multiply}}.
2. Liga os dois primeiros a {{editor.shader_graph.port.a}} e {{editor.shader_graph.port.b}} do terceiro.
3. Liga o resultado dele a {{editor.shader_graph.port.emissive}} em {{editor.shader_graph.node.output_surface}}.
4. Guarda.

## Teclas úteis

| Teclas | O que fazem |
| --- | --- |
| <kbd>Space</kbd> | Adicionar um nó |
| <kbd>F</kbd> | Mostrar todos os nós |
| <kbd>Ctrl</kbd>+<kbd>Z</kbd> e <kbd>Ctrl</kbd>+<kbd>Y</kbd> | Anular e refazer |
| <kbd>Delete</kbd> | Apagar o que está selecionado |

## Bom saber

- O nó {{editor.shader_graph.node.preview}} mostra o que passa num ponto qualquer do grafo. É a melhor forma de descobrir onde está o erro.
- {{editor.shader_graph.menu.group_selection}} põe uma moldura com nome à volta dos nós, para um grafo grande se ler bem.
- Os nós que leem o que está atrás da superfície só funcionam em objetos desenhados como {{editor.inspectors.renderer_inspector.option.layer_transparent}}.
- Também podes criar nós teus: um {{editor.asset_explorer.assets_explorer.list.new_shader_subgraph}} a partir de outros nós, ou um {{editor.asset_explorer.assets_explorer.list.new_shader_node}} escrito em GLSL.
