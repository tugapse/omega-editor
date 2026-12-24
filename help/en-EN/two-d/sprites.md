# Sprites

A sprite is a picture in the scene: a character, a coin, a tree in a 2D game. Drop an image from the Asset Explorer on the viewport, and it becomes a sprite.

![A 2D scene, with the settings of the player's sprite in the inspector](sprites.webp)

## Use a sprite sheet

A sheet is one image with many frames, side by side.

1. Select the sprite.
2. Under {{editor.inspectors.sprite_inspector.title.sheet}}, set how many {{editor.inspectors.sprite_inspector.label.columns}} and {{editor.inspectors.sprite_inspector.label.rows}} it has.
3. {{editor.inspectors.sprite_inspector.label.frame}} picks the one that shows. They count from 0, left to right and top to bottom.

### Make it move

1. Add a sprite animator to the entity.
2. Choose {{editor.inspectors.sprite_animator_inspector.button.add_clip}}, and name it, for example "walk".
3. In {{editor.inspectors.sprite_animator_inspector.label.frames}}, write which ones it plays, such as `0-3, 6`.
4. Set the {{editor.inspectors.sprite_animator_inspector.label.fps}}, and {{editor.inspectors.sprite_animator_inspector.label.loop}} if it repeats.
5. {{editor.inspectors.sprite_animator_inspector.label.default_clip}} is the clip that plays when the game starts.

## What is in front

Sprites are drawn in layers, from back to front, such as sky, ground and characters.

- Make the layers in the [settings](../workspace/settings.md), under {{editor.project.project_settings_window.title.sorting_layers}}.
- On each sprite, choose its {{editor.inspectors.sprite_inspector.label.sorting_layer}}. Inside a layer, a higher {{editor.inspectors.sprite_inspector.label.order_in_layer}} is in front.

## Settings of a sprite

| Option | What it does |
| --- | --- |
| {{editor.inspectors.sprite_inspector.label.color}} | Tints the picture |
| {{editor.inspectors.sprite_inspector.label.pixels_per_unit}} | How big it is. More pixels in a unit make it smaller |
| {{editor.inspectors.sprite_inspector.label.flip_x}} and {{editor.inspectors.sprite_inspector.label.flip_y}} | Mirror it |
| {{editor.inspectors.sprite_inspector.label.pixel_art}} | Keeps the pixels sharp |
| {{editor.inspectors.sprite_inspector.label.lit}} | 2D lights change how it looks |
| {{editor.inspectors.sprite_inspector.label.casts_shadows_2d}} | It blocks the light of 2D lights |

## Hills, roads and platforms

A {{editor.scene_tree.label.sprite_shape}} fills an outline that you draw. Add it from {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.group_2d}}, choose {{editor.inspectors.sprite_shape_inspector.button.edit_points}}, and drag the points in the scene. Press on a side to add a point. Give it a {{editor.inspectors.sprite_shape_inspector.label.fill_image}} and an {{editor.inspectors.sprite_shape_inspector.label.edge_image}}, and turn on {{editor.inspectors.sprite_shape_inspector.label.solid}} if things should stand on it.

## Good to know

- For a pixel art game, turn on {{editor.project.project_settings_window.label.pixel_art}} in the project settings before you add sprites. New ones then come out sharp.
