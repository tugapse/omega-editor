# DefaultScene (`src/editor/scene/default-scene.ts`)

This file provides static factory methods for creating default starting scenes, distinguishing between 2D and 3D configurations based on project settings.

## Look here to
- How do I create a base scene instance with a specific name?
- What is the structure of the default 2D scene file output?
- How is the default 3D scene constructed, including optional skybox logic?
- Where is the default 2D camera configuration defined?
- How can I customize the default directional light (sun) entity?

## Not here
- The definition of `Scene`, `Camera`, or `Light` entities: these come from `omega-game-engine`.
- The specific structure of `ProjectSettings` or `Camera2DSettings`: see ([runtime/project-settings.md](/runtime/project-settings.md)) or ([runtime/new-scene-settings.md](/runtime/new-scene-settings.md)).
- The translation keys used: these are managed by ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Creating a basic scene
1. Call `DefaultScene.create(name)` to instantiate a new `Scene` object, setting its name, and adding a default sun entity and an ambient light entity.

### Generating a scene file (JSON)
1. Call `DefaultScene.file(name, settings)` to generate serialized data.
2. Check `settings.dimension`: if '2d', call `DefaultScene.flat` using `settings.camera2D` to build a 2D scene.
3. If 3D, call `DefaultScene.world` using `settings.scene3D` to build a 3D scene.
4. If the 3D scene does not have a skybox (`!settings.scene3D.sky`), return the base 3D JSON.
5. Otherwise, merge the base JSON with an additional `DefaultSky.entity` object.

### Building a 2D scene
1. Call `DefaultScene.flat(name, camera)` to create a `Scene`.
2. Add the camera created by `DefaultScene.camera2D` (using the provided camera settings) and an ambient light.

### Building a 3D scene
1. Call `DefaultScene.world(name, settings)` to create a `Scene`.
2. Conditionally add the camera (via `DefaultScene.camera3D`), the sun (`DefaultScene.sun`), and an ambient light based on `settings.scene3D` flags.

## Changing it
### Modifying the 2D camera defaults
1. Update the default values within `NewSceneSettings.camera2D()` called inside `DefaultScene.camera2D`.
2. Ensure any related logic in `DefaultScene.flat` correctly uses the updated settings object.

### Altering the default 3D lighting setup
1. Modify the `DefaultScene.sun()` method to change the `DirectionalLight` properties (e.g., color, rotation).
2. If the ambient light needs to change, modify the `new Light(tr('label.ambient_light'))` instantiation in `DefaultScene.create` and `DefaultScene.world`.

## Contracts & pitfalls
- The `DefaultScene.file` method relies on `settings.dimension` being exactly '2d' or something else (implicitly 3D).
- The 3D scene construction (`DefaultScene.world`) depends on the presence of specific flags (`settings.camera`, `settings.sun`, `settings.ambientLight`) within `settings.scene3D` to determine which entities are added.
- The 2D camera is hardcoded to look down -Z at the XY plane with specific rotation and position.

## Configuration
No configuration.
