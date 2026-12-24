# GameView (`src/editor/viewport/camera/game-view.ts`)

This file manages the camera selection logic for the game view, handles aspect ratio calculations for the viewport, and manages the persistence of the selected game aspect ratio via local storage.

## Look here to
- determine which camera should be used for rendering based on game state and editor context
- calculate the largest fitting box size given a target aspect ratio
- find out how the saved game aspect ratio is loaded or stored
- understand how to set a specific camera as the main camera within the scene entities

## Not here
- The definition of `Camera` or `SceneEntity`: these are imported from `omega-game-engine`.
- The implementation of camera picking logic: this is delegated to `GameCamera.pick` in ([runtime/game-camera.ts](/runtime/game-camera.md)).
- The translation mechanism: localization strings are accessed via `scoped` from ([i18n/i18n.ts](/i18n/i18n.md)).

## How it works
### Determining the Game Camera
1. Call `GameView.camera` with scene entities, current camera, editor camera, and running state.
2. `GameView.camera` delegates to `GameCamera.pick`, passing `null` for the current camera if it matches the `editorCamera`.
3. `GameCamera.pick` determines the appropriate camera based on the provided parameters.

### Setting the Main Camera
1. Call `GameView.makeMainCamera` with scene entities and the target `Camera`.
2. The function iterates over all entities, checking if they are instances of `Camera`.
3. For each camera, it sets `entity.isMain` to `true` only if `entity` matches the provided `camera` instance.

### Aspect Ratio Calculation
1. Call `GameView.fitAspect` with width, height, and desired ratio.
2. If the ratio is non-positive or dimensions are non-positive, it returns the input dimensions.
3. If `width / height > ratio`, it calculates the width based on the height and ratio, ensuring a minimum width of 1.
4. Otherwise, it calculates the height based on the width and ratio, ensuring a minimum height of 1.

### Reading/Storing Aspect Ratio
1. `GameView.readAspect` attempts to retrieve the aspect ID from `localStorage` using `ASPECT_KEY`.
2. If retrieval fails or the stored value is not found in `GAME_ASPECTS`, it defaults to `'free'`.
3. `GameView.storeAspect` saves the provided `GameAspectId` to `localStorage` using `ASPECT_KEY`, suppressing errors for private window contexts.

## Changing it
### Modifying Camera Selection Logic
1. Modify the logic inside `GameView.camera` if the condition for passing `null` to `GameCamera.pick` needs adjustment.
2. Ensure that the `Camera` and `SceneEntity` types are compatible with the expected inputs from the calling context.

### Changing Aspect Ratio Calculation Behavior
1. Modify the conditional logic within `GameView.fitAspect` to alter how the constrained dimensions are calculated.
2. If the fallback behavior for invalid inputs needs to change, update the initial check in `GameView.fitAspect`.

## Contracts & pitfalls
- `GameView.camera` relies on `GameCamera.pick` to correctly resolve the active camera based on the `running` state.
- `GameView.makeMainCamera` assumes that any entity implementing `instanceof Camera` has a mutable `isMain` property.
- `GameView.readAspect` relies on `localStorage` being available and accessible; it defaults to `'free'` on any failure.
- `GameView.storeAspect` silently ignores errors, which is intended for private window contexts but should be noted if stricter error handling is required.

## Configuration
No configuration.
