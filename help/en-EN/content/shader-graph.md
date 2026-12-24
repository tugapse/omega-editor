# Shader graphs

A shader graph is a material you draw yourself, by linking boxes instead of writing code. Use one for effects that a normal material cannot give: a glowing edge, flowing lava, a dissolving wall.

![The graph of an energy shield, with its preview on a ball](shader-graph.webp)

## Make one

1. In the Asset Explorer, choose {{editor.asset_explorer.assets_explorer.button.new_menu_label}} ▸ {{editor.asset_explorer.assets_explorer.list.new_shader_graph}}, and name it.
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
- You can make your own nodes: a {{editor.asset_explorer.assets_explorer.list.new_shader_subgraph}} out of other nodes, or a {{editor.asset_explorer.assets_explorer.list.new_shader_node}} written in GLSL.
