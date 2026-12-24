# Tilemaps

A tilemap builds a level out of small square pictures, called tiles. You paint it like a drawing on squared paper, which is much faster than placing sprites one by one.

![A village painted with tiles, and the tile set in the inspector](tilemap.webp)

## Paint a level

1. Choose {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.group_2d}} ▸ {{editor.scene_tree.label.tilemap}}.
2. In the inspector, pick a {{editor.inspectors.tilemap_inspector.label.tile_set}}: one image with all the tiles in rows.
3. Set how many {{editor.inspectors.tilemap_inspector.label.columns}} and {{editor.inspectors.tilemap_inspector.label.rows}} the image has.
4. Choose {{editor.inspectors.tilemap_inspector.button.paint}}, and click a tile to select it.
5. Click or drag in the {{editor.view_mode_tabs.label.scene}} view to paint.
6. Choose {{editor.inspectors.tilemap_inspector.button.stop_painting}} when you are done.

To erase, hold <kbd>Shift</kbd> while you paint, or turn on {{editor.inspectors.tilemap_inspector.button.erase}}.

## Settings

| Option | What it does |
| --- | --- |
| {{editor.inspectors.tilemap_inspector.label.grid_width}} and {{editor.inspectors.tilemap_inspector.label.grid_height}} | How big the level is |
| {{editor.inspectors.tilemap_inspector.label.tile_size}} | How big each tile is in the scene |
| {{editor.inspectors.tilemap_inspector.label.solid}} | Things collide with the painted tiles |
| {{editor.inspectors.tilemap_inspector.label.sorting_layer}} | What it is in front of. See [What is in front](sprites.md#what-is-in-front) |
| {{editor.inspectors.tilemap_inspector.label.pixel_art}} | Keeps the pixels sharp |

## Good to know

- Use two tilemaps: a solid one for the ground and the walls, and one that is not solid for the background.
- {{editor.inspectors.tilemap_inspector.button.clear}} removes every tile you painted.
