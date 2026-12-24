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

## Good to know

- Every light with shadows takes work. In a big scene, keep them for the ones that matter.
- A camera with too small a {{editor.inspectors.entity_settings.label.near}} makes distant surfaces flicker.
