# game-view.spec.ts (`src/editor/scene/game-view.spec.ts`)

This file contains unit tests for functions related to camera management and aspect ratio fitting within the game view context.

## Look here to
- verify the logic of `gameViewCamera` when multiple cameras are present.
- test how `makeMainCamera` correctly designates a single main camera.
- check the behavior of `fitAspect` for different aspect ratio scenarios (free, bars on sides, bars above/below).
- confirm `gameViewCamera` returns null when no cameras are present in the scene.

## Not here
- The implementation details of `Camera` or `SceneEntity` are defined in `omega-game-engine`.
- The primary game loop or scene management logic is likely in `main.ts`.

## How it works
### Testing `gameViewCamera`
1. A list of cameras and scene entities is provided to `gameViewCamera`.
2. The function checks the provided parameters (e.g., `isPlaying` flag) to determine the active camera.
3. It returns the designated camera, or `null` if no cameras are found in the scene entities.

### Testing `makeMainCamera`
1. A list of cameras and scene entities is passed to `makeMainCamera`.
2. The function iterates through the cameras and sets the `isMain` flag on the specified camera.
3. It ensures only one camera has `isMain` set to `true` after execution.

### Testing `fitAspect`
1. `fitAspect` receives a target width, target height, and a target aspect ratio.
2. It calculates and returns a resulting width and height based on the provided aspect ratio constraints.

## Changing it
### Adjusting `gameViewCamera` selection logic
1. Modify the test cases in `game-view.spec.ts` to reflect new desired selection criteria for `gameViewCamera`.
2. If the underlying logic in `game-view` needs changing, update `src/editor/scene/game-view.ts` (not provided here).

### Altering `fitAspect` behavior
1. Modify the expected return values in the `fitAspect` tests within `game-view.spec.ts`.
2. If the calculation logic needs changing, update `src/editor/scene/game-view.ts`.

## Contracts & pitfalls
- The tests assume that `Camera` objects correctly maintain the `isMain` boolean state.
- The tests rely on the specific implementation of `gameViewCamera` to correctly handle the `isPlaying` flag's effect on camera selection.
- The `fitAspect` tests define the expected behavior for different aspect ratio calculations; deviations require updating the test assertions.

## Configuration
No configuration.
