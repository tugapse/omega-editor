# Particles

Smoke, fire, sparks, rain, coins that jump out of a chest: many small things that are born, move and die. A particle system makes them, and each one can be an image or a 3D model.

## Add an effect

Choose one in the {{editor.editor_main_menu.menu.particles}} group of the Entity menu, such as {{editor.scene_tree.label.particles_smoke}}, {{editor.scene_tree.label.particles_fire}} or {{editor.scene_tree.label.particles_coins}}. To make your own from the beginning, choose {{editor.scene_tree.label.particles}}.

The effect plays in the Scene view while its entity is selected. A bar at the bottom plays it, pauses it or starts it again, and shows how many particles there are. Drag its slider to look at one moment. Playing an effect there changes nothing in the scene.

An effect with more than one part is made of entities inside one another, with a particle system in each. Select any of them and they all play.

## What each particle is

Under {{editor.inspectors.particle_inspector.title.look}}, choose what it is:

- **{{editor.inspectors.particle_inspector.option.kind_image}}:** it always faces the camera. Without an image, it is a soft dot. {{editor.inspectors.particle_inspector.label.blending}} says whether it covers what is behind it, as smoke does, or adds light to it, as sparks do. With {{editor.inspectors.particle_inspector.label.brightness}} above 1× it glows, if the scene has the glow effect.
- **{{editor.inspectors.particle_inspector.option.kind_model}}:** pick a mesh from one of your model files, or a {{editor.inspectors.particle_inspector.label.simple_shape}}. It has a material as any other object, takes the light and casts shadows.

## How they are born, move and end

| Section | What it sets |
| --- | --- |
| {{editor.inspectors.particle_inspector.title.start}} | How long each one lasts, its speed, size, colour and turn |
| {{editor.inspectors.particle_inspector.title.emission}} | How many are born, by time or by distance, and bursts of many at once |
| {{editor.inspectors.particle_inspector.title.shape}} | The shape they come out of. Its outline shows in the Scene view: drag its squares to change it |
| {{editor.inspectors.particle_inspector.title.motion}} | Gravity, a steady push such as wind, and air drag |
| {{editor.inspectors.particle_inspector.title.over_life}} | How size and colour change from birth to the end |

Many of the numbers have a list beside them:

- **{{editor.shared.value_field.option.constant}}:** the same for all.
- **{{editor.shared.value_field.option.range}}:** each particle gets a number between two.
- **{{editor.shared.value_field.option.curve}}:** it changes with time. Double-click the curve to add a point.
- **{{editor.shared.value_field.option.curve_range}}:** by chance, between two curves.

## Make it look better

- **{{editor.inspectors.particle_inspector.label.softness}}:** without it, smoke has a hard line where it meets the ground. This is the distance over which it fades.
- **{{editor.inspectors.particle_inspector.label.lit}}:** the lights and shadows of the scene fall on it. Good for smoke and dust, not for fire. Without any light in the scene, it is black.
- **{{editor.inspectors.particle_inspector.label.facing}}:** choose {{editor.inspectors.particle_inspector.option.facing_motion}} for rain and sparks, and {{editor.inspectors.particle_inspector.option.facing_ground}} for rings on the ground.
- **{{editor.inspectors.particle_inspector.label.noise}}:** in {{editor.inspectors.particle_inspector.title.motion}}. Smoke curls and dust wanders.
- **{{editor.inspectors.particle_inspector.label.columns}} and {{editor.inspectors.particle_inspector.label.rows}}:** for an image with many pictures in it, such as an explosion drawn frame by frame. They show once you choose an image.
- **{{editor.inspectors.particle_inspector.variant_list.title.variants}}:** with 3D models, so stones or leaves are not all alike.

## Particles that bounce, leave trails or make others

- **{{editor.inspectors.particle_inspector.title.collision}}:** turn on {{editor.inspectors.particle_inspector.label.collision}}. {{editor.inspectors.particle_inspector.option.ground_floor}} is enough for most effects. {{editor.inspectors.particle_inspector.option.ground_colliders}} is for ground that is not level, and works while the game runs, not in the Scene view.
- **{{editor.inspectors.particle_inspector.title.trails}}:** a ribbon behind each particle, for sparks, magic or falling stars.
- **{{editor.inspectors.particle_inspector.title.others}}:** a rocket that bursts, or drops that splash. {{editor.inspectors.particle_inspector.sub_emitter_list.button.add}} makes a new system inside this entity and selects it, so you can change its particles. Then select the first one again to choose when they are made, and how many.

For an example, add {{editor.scene_tree.label.particles_fireworks}}. If you rename an entity that makes particles for another, choose it again in the list.

## An effect that happens once

Turn off {{editor.inspectors.particle_inspector.label.loop}} and add a burst. {{editor.inspectors.particle_inspector.label.destroy}} takes the entity out of the scene when the last particle is gone. Save it as a prefab, and a script can add it wherever something breaks.

To start it from a script instead, turn off {{editor.inspectors.particle_inspector.label.play_on_start}}.

## When something is off

- **Fewer particles than expected:** they reached {{editor.inspectors.particle_inspector.label.max}}. Raise it, or make each one last less.
- **The smoke of something that moves goes along with it:** set {{editor.inspectors.particle_inspector.label.space}} to {{editor.inspectors.particle_inspector.option.space_world}}.
- **The game is slower:** large images that cover one another cost the most. Use fewer, or smaller ones. {{editor.engine_quality_window.group.particles}}, in the engine's quality, makes fewer on weaker devices.
