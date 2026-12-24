# A platform that goes up and down

A platform that moves by itself and carries what is on it, made with keys and no code.

## Make the platform

1. Add a cube, stretch it into a platform, and name it `Platform`.
2. Add a rigid body, and choose {{editor.inspectors.physics_inspector.label.body_kinematic}}. It then moves only as the animation says, and pushes what it meets.
3. If the body has no collider, choose {{editor.inspectors.physics_inspector.button.add_collider}}.

## Animate it

1. With the platform selected, open the {{editor.footer_panel.label.animation}} tab, and choose {{editor.animation.panel.animation_panel.button.create_clip}}.
2. Set the {{editor.animation.panel.animation_toolbar.label.duration}} to 4 seconds, and turn on the loop.
3. Choose {{editor.animation.panel.animation_toolbar.button.record}}.
4. At the start, move the platform a little and put it back, to make the first key.
5. Click the middle of the timeline, at 2 seconds, and move the platform up.
6. Select the first key and press <kbd>Ctrl</kbd>+<kbd>C</kbd>. Click the end, at 4 seconds, and press <kbd>Ctrl</kbd>+<kbd>V</kbd>. The loop then has no jump.
7. Choose {{editor.animation.panel.animation_toolbar.button.record}} again to stop.

Press <kbd>Space</kbd> to watch it, and play the scene to ride it.

## Change it

- For a smooth start and stop, select the keys and choose another {{editor.animation.panel.animation_toolbar.option.ease}}.
- For a pause at the top, put two equal keys there, one second apart.
- For several platforms, save it as a [prefab](../scene/prefabs.md). They all move as one. To start one later, give it a clip of its own.
