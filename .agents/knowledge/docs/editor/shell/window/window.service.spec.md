# WindowService layers (`src/editor/shell/window/window.service.spec.ts`)

This file contains unit tests verifying the layering, focus, and window management logic of the `WindowService`.

## Look here to
- verify how `WindowService` handles Z-index stacking between layers and windows
- test the behavior of `service.focus()` when a layer is active
- confirm that `service.openOnceWhere()` correctly manages window instances based on inputs
- check the lifecycle of layer tracking using `service.removeLayer()`

## Not here
- The implementation details of `WindowService` itself (see `src/editor/shell/window/window.service.ts`).
- The definition of `DummyComponent` (it is only used as a test placeholder).

## How it works
### Testing Layer Stacking
1. Call `open()` to create an initial window instance.
2. Call `service.raiseLayer('panel')` to elevate a layer.
3. Assert that the layer's Z-index is greater than the Z-index of the existing window (`windows()[0].zIndex`).

### Testing Window Focus Over Layer
1. Call `open()` to create an initial window instance.
2. Call `service.raiseLayer('panel')` to elevate a layer.
3. Call `service.focus(windows()[0].id)` to bring the window to the front.
4. Assert that the window's Z-index is greater than the layer's Z-index (`service.layerZIndex('panel')!`).

### Testing Layer Removal
1. Call `service.raiseLayer('panel')`.
2. Call `service.removeLayer('panel')`.
3. Assert that `service.layerZIndex('panel')` is `undefined`.

### Testing `openOnceWhere` Ordering
1. Call `script('a.ts')` (which calls `service.openOnceWhere` with path 'a.ts').
2. Call `script('b.ts')` (which calls `service.openOnceWhere` with path 'b.ts').
3. Call `script('a.ts')` again (which calls `service.openOnceWhere` with path 'a.ts').
4. Retrieve the window list (`windows()`).
5. Assert the total count is 2.
6. Assert the Z-index of the first window is greater than the second window's Z-index.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on `WindowService` correctly maintaining a mutable state accessible via `service.windows$`.
- The test assumes `service.layerZIndex()` returns a defined number when a layer is active.
- The test relies on the specific ordering of calls to `service.openOnceWhere` to validate the final Z-index ordering.

## Configuration
No configuration.
