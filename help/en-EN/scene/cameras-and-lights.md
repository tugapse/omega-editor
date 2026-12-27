# Cameras and lights

A camera decides what the player sees, and lights decide how it looks. Both are entities: you place them and turn them like anything else.

## Add a camera

Choose {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.camera}}. The game is seen through the camera that has {{editor.inspectors.entity_settings.label.main_camera}} on. Turning it on for one camera turns it off for the others.

To put a camera exactly where you are looking from, open its menu in the scene tree and choose {{editor.scene_tree.menu.label.camera}} ▸ {{editor.scene_tree.menu.label.align_with_view}}.

| Option | What it does |
| --- | --- |
| {{editor.inspectors.entity_settings.label.projection}} | {{editor.inspectors.entity_settings.option.perspective}} makes far things small. {{editor.inspectors.entity_settings.option.orthographic}} does not, as in most 2D games |
| {{editor.inspectors.entity_settings.label.field_of_view}} | How wide a perspective camera sees |
| {{editor.inspectors.entity_settings.label.view_height}} | How much an orthographic camera sees. It is half the height |
| {{editor.inspectors.entity_settings.label.near}} and {{editor.inspectors.entity_settings.label.far}} | What is closer or further than this is not drawn |
| {{editor.inspectors.entity_settings.title.texture}} | Sends the picture to a texture, for a mirror, a map or a security screen |

## Add a light

Choose {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.lights}}, and one of these:

| Light | Good for |
| --- | --- |
| {{editor.editor_main_menu.menu.light_directional}} | The sun. It comes from one direction, everywhere. Turn it to aim it |
| {{editor.editor_main_menu.menu.light_point}} | A bulb or a fire. It shines all around, up to its {{editor.inspectors.entity_settings.label.range}} |
| {{editor.editor_main_menu.menu.light_spot}} | A torch or a lamp. It shines in a cone |
| {{editor.editor_main_menu.menu.light_ambient}} | A little light on everything, so that nothing is fully black |

2D scenes have two lights of their own, in {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.group_2d}}. They light sprites that are set to be lit.

## Shadows

Turn on {{editor.inspectors.entity_settings.label.cast_shadows}} in the light. Then only the objects that cast shadows, in their own settings, shade the others.

- If you see stripes on lit surfaces, raise {{editor.inspectors.entity_settings.label.shadow_depth_bias}} a little.
- If shadows come apart from the objects, lower it.

## Reflections of a room

Shiny materials reflect the sky. Indoors, that looks wrong. Add a {{editor.scene_tree.label.reflection_probe}} from the {{editor.editor_main_menu.menu.lights}} menu, scale it to fit the room, and choose {{editor.inspectors.reflection_probe_inspector.button.capture}}. Materials with reflection inside its box then mirror the room.

## Effects over the picture

Glow around lights, colours like a film's, dark corners: these are effects over the finished picture. Choose {{editor.editor_main_menu.menu.entity}} ▸ {{editor.editor_main_menu.menu.effects}}, and one of these:

| Entity | Where it counts |
| --- | --- |
| {{editor.scene_tree.label.volume_global}} | The whole scene |
| {{editor.scene_tree.label.volume_box}} | Only while the camera is inside its box. Scale the entity to fit the place |

In the inspector, start with one of the ready-made looks, such as {{editor.inspectors.post_process_inspector.button.look_film}} or {{editor.inspectors.post_process_inspector.button.look_night}}. Then turn on the effects you want and change them:

| Effect | What it does |
| --- | --- |
| {{editor.inspectors.post_process_inspector.title.occlusion}} | Shade in corners and where things touch, so nothing looks afloat |
| {{editor.inspectors.post_process_inspector.title.depth_of_field}} | Sharp at one distance, blurred before and beyond it. Glass and particles are blurred as what is behind them |
| {{editor.inspectors.post_process_inspector.title.auto_exposure}} | The picture gets used to the light, as eyes do when leaving a cave |
| {{editor.inspectors.post_process_inspector.title.bloom}} | Light spills around what is brighter than {{editor.inspectors.post_process_inspector.label.threshold}} |
| {{editor.inspectors.post_process_inspector.title.grading}} | Exposure, contrast, saturation and warmth, and a hue for dark, middle and bright parts |
| {{editor.inspectors.post_process_inspector.title.color_table}} | Colours made in a photo editor, from an image |
| {{editor.inspectors.post_process_inspector.title.vignette}} | Darkens the picture towards the corners |
| {{editor.inspectors.post_process_inspector.title.aberration}} | Colours come apart towards the edges |
| {{editor.inspectors.post_process_inspector.title.grain}} | A little moving noise |

To use {{editor.inspectors.post_process_inspector.title.color_table}}, press {{editor.inspectors.post_process_inspector.button.save_table}}. In a photo editor, change the colours of a screenshot until you like it, make the same changes to the table, and save it as PNG. Then add it to the project and choose it.

Where two overlap, the one with more {{editor.inspectors.post_process_inspector.label.priority}} goes over the other. An area fades in over the distance in {{editor.inspectors.post_process_inspector.label.blend}}, so nothing jumps when the camera walks in.

The effects button in the toolbar of the Scene view shows the scene with or without them. A camera with {{editor.inspectors.entity_settings.label.post_processing}} off never has them, which suits maps and mirrors.

{{editor.inspectors.entity_settings.label.anti_aliasing}}, {{editor.inspectors.entity_settings.label.tone_mapping}} and {{editor.inspectors.entity_settings.label.exposure}} are in the inspector of the scene itself, under {{editor.inspectors.entity_settings.title.picture}}. New 3D scenes start with smooth edges. Leave them off with pixel art.

## Good to know

- Every light with shadows takes work. In a big scene, keep them for the ones that matter.
- A camera with too small a {{editor.inspectors.entity_settings.label.near}} makes distant surfaces flicker.
