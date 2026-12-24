# Sky, time of day and water

The sky fills the background and lights the whole scene. Add water for a lake or a sea. Both change with the light and move by themselves.

## Set up the sky

New 3D scenes come with a sky. Select it in the scene tree to see its settings.

{{editor.inspectors.sky_inspector.label.mode}} is the choice that matters most:

| Option | What you get |
| --- | --- |
| {{editor.inspectors.sky_inspector.option.atmosphere}} | A real sky. Its colours follow the height of the sun |
| {{editor.inspectors.sky_inspector.option.colors}} | Colours you pick for the top, the horizon and the ground |
| {{editor.inspectors.sky_inspector.option.picture}} | A picture all around, twice as wide as high. An `.hdr` file also keeps how strong its light is |

For a quick start, pick one of the ready-made skies: {{editor.inspectors.sky_inspector.option.clear}}, {{editor.inspectors.sky_inspector.option.cloudy}}, {{editor.inspectors.sky_inspector.option.storm}}, {{editor.inspectors.sky_inspector.option.sunset}} or {{editor.inspectors.sky_inspector.option.night}}.

Then adjust each part in its section: {{editor.inspectors.sky_inspector.title.sun}}, {{editor.inspectors.sky_inspector.title.moon}}, {{editor.inspectors.sky_inspector.title.clouds}} and {{editor.inspectors.sky_inspector.title.stars}}. {{editor.inspectors.sky_inspector.label.volumetric}} gives the clouds real height, and {{editor.inspectors.sky_inspector.label.shadows}} lets them darken the ground.

## Move the sun

The sun is where the scene's directional light comes from. Turn that light, and the sky follows.

To make the day go by, add a sun behaviour to that light. It has these settings:

- **{{editor.inspectors.day_cycle_inspector.label.time}}:** the hour of the day now.
- **{{editor.inspectors.day_cycle_inspector.label.day_speed}}:** how fast the day goes by in the game. With 0 it stops.
- **{{editor.inspectors.day_cycle_inspector.label.noon_height}}:** how high the sun gets.
- **{{editor.inspectors.day_cycle_inspector.label.moon_light}}:** a soft light from the moon, at night.

## Add water

1. Choose {{editor.editor_main_menu.menu.entity}} ▸ {{editor.scene_tree.label.water}}.
2. Scale it to the size of your lake or sea. Its height is the water's level.
3. Set the waves: {{editor.inspectors.water_inspector.label.wave_height}}, {{editor.inspectors.water_inspector.label.wave_length}} and {{editor.inspectors.water_inspector.label.wave_speed}}.
4. Pick the colours for {{editor.inspectors.water_inspector.label.shallow_color}} and {{editor.inspectors.water_inspector.label.deep_color}}.

| Option | What it does |
| --- | --- |
| {{editor.inspectors.water_inspector.label.clarity}} | How far you see through the water |
| {{editor.inspectors.water_inspector.label.foam_depth}} | How wide the foam is at the shore |
| {{editor.inspectors.water_inspector.label.reflection_source}} | What it mirrors: the sky, the sky and the scene, or one colour |
| {{editor.inspectors.water_inspector.title.underwater}} | How things look while the camera is under the surface |

## Good to know

- To see the waves without playing, turn on {{editor.inspectors.water_inspector.label.play_in_editor}}.
- Clouds with volume and reflections of the scene take more work. You can lower them for weak machines in {{editor.settings_window.section.engine_quality}}, in the [settings](../workspace/settings.md).
