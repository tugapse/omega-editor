# Physics

With physics, things fall, collide and push each other. An entity needs two behaviours for it: a collider, which is its shape, and a rigid body, which makes it move.

## Make something fall

1. Select the entity, and add a rigid body in the inspector.
2. If it says that the body has no collider, choose {{editor.inspectors.physics_inspector.button.add_collider}}.
3. Under {{editor.inspectors.physics_inspector.label.shape}}, pick the closest simple one. {{editor.inspectors.physics_inspector.button.fit_to_mesh}} gives it the size of the model.
4. Give the floor a collider too, with no rigid body. It then stays still, and things land on it.
5. Play the scene.

The shape is drawn in green in the viewport.

## Kinds of body

| Option | What it does |
| --- | --- |
| {{editor.inspectors.physics_inspector.label.body_dynamic}} | Falls, collides and gets pushed. For boxes, balls and characters |
| {{editor.inspectors.physics_inspector.label.body_kinematic}} | Is moved by a script or an animation, and pushes others. For lifts and doors |
| {{editor.inspectors.physics_inspector.label.body_fixed}} | Never moves. For floors and walls |

## Settings you will use

| Option | What it does |
| --- | --- |
| {{editor.inspectors.physics_inspector.label.friction}} | How much it grips. 0 slides like ice |
| {{editor.inspectors.physics_inspector.label.bounciness}} | How much it bounces back |
| {{editor.inspectors.physics_inspector.label.damping}} | Slows it down, like thick air |
| {{editor.inspectors.physics_inspector.label.freeze_rotation}} | Stops it from turning on an axis. Tick X and Z to keep a character upright |
| {{editor.inspectors.physics_inspector.label.gravity_multiplier}} | More or less gravity for this body only |
| {{editor.inspectors.physics_inspector.label.sensor}} | It notices what enters it, but does not stop it. For checkpoints and coins |
| {{editor.inspectors.physics_inspector.label.contact_events}} | Tells your scripts when something touches it |

## Gravity

The gravity of the whole project is in the [settings](../workspace/settings.md), under {{editor.project.project_settings_window.title.physics}}. A game seen from above needs 0. A scene can have a gravity of its own, for a level on the Moon: see [A scene with its own gravity](../workspace/settings.md#a-scene-with-its-own-gravity).

## Good to know

- Physics runs only while you play.
- If a fast object goes through walls, turn on {{editor.inspectors.physics_inspector.label.ccd_description}} in its body.
- Prefer simple shapes. A few boxes work better than one complex shape.
