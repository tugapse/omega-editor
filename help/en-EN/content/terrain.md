# Terrain

A terrain is ground you shape with brushes: hills, valleys, paths and caves, with grass and trees that grow by themselves. It is made of square pieces, called chunks.

![A golf course made of terrain, with the sculpting tools in the inspector](terrain.webp)

## Create a terrain

1. Choose {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.terrain}} ▸ {{editor.scene_tree.label.terrain}}.
2. Pick the {{editor.new_terrain_dialog.label.chunk_size}} and how many chunks it has across and deep.
3. Choose {{editor.new_terrain_dialog.button.create}}, and select the terrain to see its tools in the inspector.

If you have a height map, a picture where white is high and black is low, choose {{editor.scene_tree.label.terrain_heightmap}} instead.

## Shape the ground

1. Open the {{editor.inspectors.terrain_inspector.button.sculpt}} tab.
2. Pick a tool, and set the size and the strength of the brush.
3. Hold the left mouse button and paint in the viewport.

| Tool | What it does |
| --- | --- |
| {{editor.inspectors.terrain_inspector.tool.raise}} and {{editor.inspectors.terrain_inspector.tool.lower}} | Pull the ground up or push it down |
| {{editor.inspectors.terrain_inspector.tool.smooth}} | Softens sharp slopes |
| {{editor.inspectors.terrain_inspector.tool.flatten}} | Makes a level area, for a building |
| {{editor.inspectors.terrain_inspector.tool.ramp}} | Drag from one point to another for a straight slope |
| {{editor.inspectors.terrain_inspector.tool.stamp}} | Click to place a ready-made hill, crater, plateau or volcano |
| {{editor.inspectors.terrain_inspector.tool.erode}} | Wears the ground down, as rain does |

<kbd>Ctrl</kbd> and the mouse wheel change the size of the brush. The right button still turns the camera.

### Let the editor do it

{{editor.inspectors.terrain_inspector.button.generate_relief}}, in the same tab, makes a whole landscape. Change the {{editor.inspectors.terrain_inspector.label.seed}} for a different one. To keep part of your work, turn on {{editor.inspectors.terrain_inspector.label.mask_only_painted}}, and paint where it may act.

## Colour the ground

The ground is covered by layers, such as grass, dirt and rock. In the {{editor.inspectors.terrain_inspector.button.layers}} tab each one has a texture and rules: at which heights and slopes it appears. Rock on steep slopes and grass on flat ground come out by themselves. The first terrain of a scene shows a grid with a line each metre, as a guide to lay out the scene to scale. The ruler button beside the Scene view changes between the grid and the textures; the game always shows the textures.

To touch it up by hand, open the {{editor.inspectors.terrain_inspector.button.paint}} tab, pick a layer and paint. {{editor.inspectors.terrain_inspector.button.erase}} brings the rules back.

## Grass, trees and stones

In the {{editor.inspectors.terrain_inspector.button.plants}} tab, tick what should grow, and set how dense it is and how far away it is drawn. {{editor.inspectors.terrain_inspector.label.short_grass}} fills the ground between the tufts of grass. Each kind of grass can have layers of its own, such as a low lawn on one and a meadow on another. To choose where, paint with {{editor.inspectors.terrain_inspector.plant.draw}} and {{editor.inspectors.terrain_inspector.plant.erase}}. Plants of your own come from [terrain details](terrain-details.md).

## Caves and more ground

- **{{editor.inspectors.terrain_inspector.button.caves}}:** pick {{editor.inspectors.terrain_inspector.cave.create}}, click the ground where the entrance goes, and click again for each bend.
- **{{editor.inspectors.terrain_inspector.button.chunks}}:** click a plus sign beside the terrain to add a chunk, or a chunk to delete it.

## Good to know

- <kbd>Ctrl</kbd>+<kbd>Z</kbd> undoes everything done to a terrain, in order: strokes, layers, plants, caves, chunks and generated ground. The sliders of the generator are not part of the scene until you generate, and are not undone.
- Large terrains take longer to edit and to save. Start small. You can add chunks at any time.
