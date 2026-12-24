# EntityTarget (`src/editor/inspectors/entity-settings/entity-target.ts`)

This file provides a settings target specifically for an individual entity, allowing its properties (like camera or light settings) to be modified within the editor interface.

## Look here to
- How to make a specific `SceneEntity` the main camera in a scene.
- What logic controls the relationship between `coneAngles.inner` and `coneAngles.outer` when setting entity properties.
- How to trigger a notification that entity settings have been modified after applying changes.

## Not here
- The definition of `SceneEntity` or `Camera`: provided by `omega-game-engine`.
- The general structure of settings targets: defined in `../settings/settings-target`.
- The overall application entry point: see [main.md](/main.md).

## How it works
### Setting Entity Properties
1. The `EntityTarget` is initialized with a `SceneEntity` instance and a callback `_changed`.
2. When `set(at, value)` is called, it first calls `super.set(at, value)`.
3. If `at` is `'isMain'` and `value` is `true` and the entity is a `Camera` with a scene, `GameView.makeMainCamera` is called on the entity's scene objects.
4. If `at` is `'coneAngles.inner'` and the new value is greater than the current `'coneAngles.outer'`, `super.set('coneAngles.outer', value)` is called to enforce consistency.
5. If `at` is `'coneAngles.outer'` and the new value is less than the current `'coneAngles.inner'`, `super.set('coneAngles.inner', value)` is called to enforce consistency.
6. When `apply()` is called, the internal `_changed()` callback is executed.

## Changing it
### Modifying Camera Main Status Logic
1. Update the condition within `override set` for `at === 'isMain'` if different camera selection rules are needed.
2. Ensure the entity passed into the constructor is indeed a `Camera` instance if this logic is to be used.

### Altering Cone Angle Interdependency
1. Modify the comparison logic within `override set` for `'coneAngles.inner'` and `'coneAngles.outer'` to change how the two angles constrain each other.

## Contracts & pitfalls
- The `_changed` callback must be correctly implemented by the caller to ensure downstream systems are notified of entity property changes.
- The logic for cone angles assumes that `this.get('coneAngles.outer')` and `this.get('coneAngles.inner')` return values that can be reliably cast to `Number()`.
- The `GameView.makeMainCamera` call relies on the entity having a valid `entity.scene` property.

## Configuration
No configuration.
