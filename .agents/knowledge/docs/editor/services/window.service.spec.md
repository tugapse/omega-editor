# WindowService layers (`editor/services/window.service.spec.ts`)

This file contains unit tests for the `WindowService`, verifying its logic for managing window stacking order and layer visibility.

## Look here to
- verify how `WindowService` handles layer stacking order relative to opened windows
- test the effect of calling `service.focus(id)` on a window's zIndex
- confirm that calling `service.removeLayer('layerName')` correctly removes the layer's zIndex
- understand the expected behavior of `service.layerZIndex('layerName')`

## Not here
- The implementation details of `WindowService` itself, which is tested here.
- The definition of `WindowService` or `DummyComponent`.

## How it works
### Testing layer stacking
1. Initialize `service` via `beforeEach`.
2. Call `open()` to create an initial window.
3. Call `service.raiseLayer('panel')`.
4. Assert that `service.layerZIndex('panel')` is greater than the initial window's `zIndex`.
### Testing focus interaction
1. Initialize `service` via `beforeEach`.
2. Call `open()` to create an initial window.
3. Call `service.raiseLayer('panel')`.
4. Call `service.focus(windowId)`.
5. Assert that the window's `zIndex` is greater than `service.layerZIndex('panel')`.
### Testing layer removal
1. Initialize `service` via `beforeEach`.
2. Call `service.raiseLayer('panel')`.
3. Call `service.removeLayer('panel')`.
4. Assert that `service.layerZIndex('panel')` is `undefined`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The tests rely on `WindowService` maintaining a consistent state across calls to `open()`, `raiseLayer()`, `focus()`, and `removeLayer()`.
- The test setup assumes that `service.windows$` emits an array of windows containing `id` and `zIndex`.

## Configuration
No configuration.
