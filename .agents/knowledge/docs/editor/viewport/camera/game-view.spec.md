# GameView Spec (`editor/viewport/camera/game-view.spec.ts`)

This file contains unit tests for the `GameView` logic, specifically covering camera selection, aspect ratio fitting, and camera state management within a scene context.

## Look here to
- verify the logic for selecting the main camera when multiple cameras exist in a scene
- test how `GameView.camera` handles scenarios where no cameras are present in the scene
- check if `GameView.camera` correctly retains the currently active camera across state changes
- confirm that `GameView.camera` removes cameras that are no longer part of the active scene entities
- understand the behavior of `GameView.makeMainCamera` in setting the primary camera flag
- validate the aspect fitting calculations performed by `GameView.fitAspect` for different aspect ratios

## Not here
- The definition or implementation of `Camera` or `SceneEntity` (these are imported from `omega-game-engine`).
- The core logic for scene entity management (this file only tests how `GameView` interacts with them).

## How it works
### Testing Camera Selection
1. Call `GameView.camera([a, b], editor, editor, false)`: The function selects the camera marked as main (`b`) if one is explicitly marked as main.
2. Call `GameView.camera([new SceneEntity('Box')], editor, editor, false)`: If the provided list of entities contains no cameras, the function returns `null`.
3. Call `GameView.camera([a, b], b, editor, true)`: If the current camera (`b`) is provided and the `isCurrent` flag is true, it returns the current camera (`b`).
4. Call `GameView.camera([a, b], b, editor, false)`: If the current camera (`b`) is provided but `isCurrent` is false, it falls back to the main camera (`a`).
5. Call `GameView.camera([a], gone, editor, true)`: If the current camera (`gone`) is provided but is not in the active scene list (`[a]`), the function returns the last known valid camera (`a`).
6. Call `GameView.makeMainCamera([a, b, new SceneEntity('Box')], b)`: This function iterates through the scene entities and explicitly sets the `isMain` flag on the provided camera (`b`) to true, ensuring only one camera is main.

### Testing Aspect Fitting
1. Call `GameView.fitAspect(width, height, ratio)`: The function calculates the resulting viewport dimensions based on the input dimensions and the aspect ratio.
2. The calculation logic determines whether to fill the area (ratio 0) or constrain the view based on the provided ratio (e.g., 16/9).

## Changing it
### Modifying Camera Selection Logic
1. Alter the logic inside `GameView.camera` to change the priority given to the main camera versus the current camera.
2. Update the test cases in `it('uses the scene main camera', ...)` to reflect the new priority.
3. Ensure the `cam` helper function still correctly constructs `Camera` objects for testing purposes.

### Adjusting Aspect Ratio Calculation
1. Modify the mathematical implementation within `GameView.fitAspect` to change how width/height are derived from the input dimensions and aspect ratio.
2. Update the expected return values in the `describe('GameView.fitAspect', ...)` block to match the new calculation.

## Contracts & pitfalls
- `GameView.camera` relies on the `isMain` flag being correctly set on `Camera` instances for primary selection.
- `GameView.camera` assumes that if `isCurrent` is true, the provided camera is the intended active camera, even if it's not in the entity list (though the "drops a current camera" test suggests it handles this by falling back).
- `GameView.makeMainCamera` guarantees that after execution, exactly one camera in the provided list will have `isMain` set to `true`.
- `GameView.fitAspect` behavior is highly dependent on the input ratio (e.g., 16/9 vs 9/16) to determine whether the result is letterboxed or pillarboxed.

## Configuration
No configuration.
