# SpriteDefaults (`src/editor/scene/entities/sprite-defaults.ts`)

This file provides static methods to initialize sprite, tilemap, and sprite shape behaviors on scene entities using values defined in the project settings.

## Look here to
- Set default `pixelArt` properties for sprite, tilemap, or sprite shape behaviors based on project settings.
- Apply default sprite configuration when creating a new `SceneEntity` in the editor.
- Understand how `SpriteDefaults.prepare` determines which behaviors receive pixel art settings.

## Not here
- The definition of `SceneEntity` or its `behaviours` array structure.
- The specific structure or content of `ProjectSettings` beyond the `pixelArt` property.
- The implementation details of `SpriteRendererBehaviour`, `SpriteShapeBehaviour`, or `TilemapBehaviour`.

## How it works
### Preparing a single behavior
1. `SpriteDefaults.prepare` receives a `behaviour` and `settings`.
2. It checks if the `behaviour` is an instance of `SpriteRendererBehaviour`, `TilemapBehaviour`, or `SpriteShapeBehaviour`.
3. If the check is true, it sets `behaviour.pixelArt` to `settings.pixelArt`.

### Preparing an entire entity
1. `SpriteDefaults.prepareEntity` receives a `SceneEntity` and `settings`.
2. It iterates over every `behaviour` in `entity.behaviours`.
3. For each behaviour, it calls `SpriteDefaults.prepare(behaviour, settings)`.
4. It returns the modified `entity`.

## Changing it
### Modifying which behaviors receive pixelArt settings
1. Modify the condition inside `SpriteDefaults.prepare` to include or exclude specific behavior types.
2. Ensure the behavior instances passed to `SpriteDefaults.prepare` conform to the expected interface to support the new logic.

## Contracts & pitfalls
- `SpriteDefaults.prepare` assumes that if a behavior is an instance of `SpriteRendererBehaviour`, `SpriteShapeBehaviour`, or `TilemapBehaviour`, it possesses a writable `pixelArt` property.
- `SpriteDefaults.prepareEntity` relies on `entity.behaviours` being an iterable collection.

## Configuration
No configuration.
