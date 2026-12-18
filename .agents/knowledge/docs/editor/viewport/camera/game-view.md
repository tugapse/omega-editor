# GameView (`src/editor/viewport/camera/game-view.ts`)

This file manages the logic for determining the active camera in the editor viewport, handling aspect ratio calculations, and persisting game aspect settings via local storage.

## Look here to
- determine which camera should be used for rendering based on game state and editor context
- implement the logic for setting a specific camera as the scene's main camera
- calculate the dimensions of a viewport given a desired aspect ratio
- read or set the saved game aspect ratio from the browser's local storage
- understand the available predefined aspect ratios for the game view

## Not here
- The definition of `Camera` or `SceneEntity`: These types are imported from `omega-game-engine`.
- The specific implementation of camera picking logic: This is delegated to `GameCamera.pick` in ([runtime/game-camera.md](/runtime/game-camera.md)).
- The translation strings used for aspect ratios: These are managed by the internationalization system ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Determining the active camera
1. Call `GameView.camera` with scene entities, current camera, editor camera, and running state.
2. `GameView.camera` delegates the selection to `GameCamera.pick`, passing `null` for the current camera if it matches the `editorCamera`.
3. `GameCamera.pick` determines the appropriate camera based on the provided arguments.

### Setting the main camera
1. Call `GameView.makeMainCamera` with scene entities and the target `camera`.
2. The function iterates over all entities, checking if they are instances of `Camera`.
3. For each camera entity, it sets the `isMain` property to true only if it matches the provided `camera` instance.

### Reading/Storing Aspect Ratio
1. To read the aspect ratio, `GameView.readAspect` attempts to retrieve a value from `localStorage` using `ASPECT_KEY`.
2. It checks if the retrieved value exists within the `GAME_ASPECTS` array; if so, it returns the corresponding `GameAspectId`, otherwise it defaults to `'free'`.
3. To store the aspect ratio, `GameView.storeAspect` attempts to set the provided `id` into `localStorage` using `ASPECT_KEY`.

## Changing it
### Modifying aspect ratio calculation logic
1. Change the logic inside `GameView.fitAspect` to alter how width and height are constrained based on the input `ratio`.
2. Ensure the fallback logic (`width <= 0 || height <= 0`) remains consistent with the desired behavior.

### Adding a new predefined aspect ratio
1. Add a new object to the `GAME_ASPECTS` array, defining its `id`, `ratio`, and optionally a custom label getter.
2. If the new ratio requires specific translation, update the relevant keys in the internationalization system.

## Contracts & pitfalls
- `GameView.camera` relies on `GameCamera.pick` to correctly handle the logic when `current` equals `editorCamera` (passing `null` in that case).
- `GameView.readAspect` assumes that any value retrieved from `localStorage` that is not found in `GAME_ASPECTS` should default to `'free'`.
- `GameView.storeAspect` silently ignores errors during `localStorage.setItem`, which is noted as a potential pitfall for environments without `localStorage` (e.g., private windows).
- The `GAME_ASPECTS` array defines the contract for all valid `GameAspectId` values used throughout the system.

## Configuration
No configuration.
