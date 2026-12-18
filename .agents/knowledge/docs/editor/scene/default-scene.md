# DefaultScene (`editor/scene/default-scene.ts`)

This file defines the `DefaultScene` class, which is responsible for constructing and returning a standard, pre-configured `Scene` object for a new project.

## Look here to
- How to create a new scene with a specific name.
- What lights are automatically included in a default scene.
- Where to modify the initial rotation of the directional light.

## Not here
- The definition of `Scene`, `Light`, or `DirectionalLight`: these come from `omega-game-engine`.
- The translation mechanism used for light names: handled by `i18n/i18n.ts`.

## How it works
### Creating a default scene
1. `DefaultScene.create(name)` is called, initializing a new `Scene` object and setting its `name`.
2. An ambient `Light` is instantiated using a translated label and added to the scene.
3. A `DirectionalLight` (the "sun") is instantiated, its color is set to `Colors.white`, and its transform is rotated (50, -30, 0).
4. The configured `DirectionalLight` is added to the scene.
5. The fully configured `Scene` instance is returned.

## Changing it
### Changing the default scene name
1. Modify the input `name` string passed to `DefaultScene.create()`.

### Adjusting initial light properties
1. To change the ambient light name, modify the translation key used: `tr('label.ambient_light')`.
2. To change the directional light's color, modify `sun.color = Colors.white;`.
3. To change the directional light's initial orientation, modify `sun.transform.rotate(50, -30, 0);`.

## Contracts & pitfalls
- The `create` method assumes that the translation function `tr` (scoped to 'editor.scene.default_scene') will successfully resolve the required labels.
- The scene creation relies on the `omega-game-engine` types (`Scene`, `Light`, `DirectionalLight`) being correctly implemented and available.

## Configuration
No configuration.
