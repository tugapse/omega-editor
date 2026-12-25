# Shader graphs

A shader graph is a material you draw yourself, by linking boxes instead of writing code. Use one for effects that a normal material cannot give: a glowing edge, flowing lava, a dissolving wall.

![The graph of an energy shield, with its preview on a ball](shader-graph.webp)

## Make one

1. In the Asset Explorer, choose {{editor.asset_explorer.assets_explorer.button.new_menu_label}} ▸ {{editor.asset_explorer.assets_explorer.list.shader}} ▸ {{editor.asset_explorer.assets_explorer.list.new_shader_graph}}, and name it.
2. Double-click it to open the graph.
3. Press <kbd>Space</kbd>, or right-click in the empty space, to add a node. Type to search.
4. Drag from the dot on the right of a node to a dot on the left of another, to link them.
5. Link the result to {{editor.shader_graph.node.output_surface}}. This is what gets drawn.
6. Press <kbd>Ctrl</kbd>+<kbd>S</kbd>. The graph is saved and compiled, and every object that uses it changes.

Select a node to read what it does and to change its settings.

## Use it on an object

1. In the Asset Explorer, open the menu of the graph and choose {{editor.asset_explorer.assets_explorer.menu.new_material_from_graph}}.
2. Put that material on the object. See [Share a material](materials.md#share-a-material).

## Let each material choose

Add a node of the {{editor.shader_graph.category.property}} group, such as {{editor.shader_graph.node.property_color}}, and name it. It then shows in the inspector of every material made from the graph, so one graph can give a red shield and a blue one. Values from {{editor.shader_graph.category.constant}} are fixed.

## Example: a glowing edge

1. Add {{editor.shader_graph.node.effect_fresnel}}, {{editor.shader_graph.node.property_color}} and {{editor.shader_graph.node.math_multiply}}.
2. Link the first two to {{editor.shader_graph.port.a}} and {{editor.shader_graph.port.b}} of the third.
3. Link its result to {{editor.shader_graph.port.emissive}} on {{editor.shader_graph.node.output_surface}}.
4. Save.

## Make your own nodes

A graph is a whole material. You can also make new nodes, to use in any graph of the project:

- A **{{editor.asset_explorer.assets_explorer.list.new_shader_subgraph}}** is a node made of other nodes, with no code. Use one when you repeat the same nodes in several graphs.
- A **{{editor.asset_explorer.assets_explorer.list.new_shader_node}}** is a node written in GLSL. Use one for what is hard to do with boxes, if you know GLSL.

To make a subgraph:

1. Choose {{editor.asset_explorer.assets_explorer.button.new_menu_label}} ▸ {{editor.asset_explorer.assets_explorer.list.shader}} ▸ {{editor.asset_explorer.assets_explorer.list.new_shader_subgraph}}, and name it. It opens in the same window as the graphs.
2. Add an {{editor.shader_graph.node.subgraph_input}} for each value the node receives, and give it a name and a type.
3. Add an {{editor.shader_graph.node.subgraph_output}} for each value it gives. It needs at least one.
4. Link your nodes between them, and press <kbd>Ctrl</kbd>+<kbd>S</kbd>.

In a graph, press <kbd>Space</kbd> and find your nodes in {{editor.shader_graph.category.user}}. When you change one and save it, the graphs that use it are compiled again.

## Useful keys

| Keys | What they do |
| --- | --- |
| <kbd>Space</kbd> | Add a node |
| <kbd>F</kbd> | Show every node |
| <kbd>Ctrl</kbd>+<kbd>Z</kbd> and <kbd>Ctrl</kbd>+<kbd>Y</kbd> | Undo and redo |
| <kbd>Delete</kbd> | Delete what is selected |

## Good to know

- The {{editor.shader_graph.node.preview}} node shows what goes through it at any point of the chain. It is the best way to find where something goes wrong.
- {{editor.shader_graph.menu.group_selection}} puts a named frame around nodes, to keep a big graph readable.
- Nodes that read what is behind the surface work only on objects drawn as {{editor.inspectors.renderer_inspector.option.layer_transparent}}.
