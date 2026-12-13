# Default Scene (`src/editor/scene/default-scene.ts`)

This file is responsible for constructing and returning a default `Scene` object for the editor, pre-populated with necessary lighting elements.

## Look here to
- How to initialize a new scene for the editor with a specific name?
- What are the default lighting components included in a new scene?
- How can I customize the initial setup of the default scene?

## Not here
- The definition or usage of `Scene` or `Light` objects: these come from `omega-game-engine`.
- The translation keys used for light names: these are managed by the internationalization system ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Creating the default scene
1. `createDefaultScene` is called with a `name` string.
2. A new `Scene` instance is created and its `name` property is set.
3. An ambient `Light` is created using the translation key `label.ambient_light` and added to the scene.
4. A `DirectionalLight` (the "sun") is created using the translation key `label.directional_light`.
5. The sun's color is explicitly set to `Colors.white`, and its transform is rotated to (50, -30, 0).
6. The sun entity is added to the scene.
7. The fully configured `Scene` object is returned.

## Changing it
### Modifying initial light properties
1. Modify the `sun.color = Colors.white;` line to change the default color of the directional light.
2. Adjust the `sun.transform.rotate(50, -30, 0);` call to change the default orientation of the sun.
3. If changing the ambient light, modify the instantiation of the ambient `Light` object.

## Contracts & pitfalls
- The function assumes that the translation scope `editor.scene.default_scene` is correctly initialized via `scoped('editor.scene.default_scene')`.
- The default rotation (50, -30, 0) is hardcoded for the directional light; changing this affects all default scenes.

## Configuration
No configuration.
