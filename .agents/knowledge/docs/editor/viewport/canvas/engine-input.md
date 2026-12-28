# EngineInput (`editor/viewport/canvas/engine-input.ts`)

This class manages the binding of an `omega-game-engine` instance to a specific `HTMLCanvasElement`, handling input listening and engine updates for the editor viewport.

## Look here to
- How do I switch the active game engine listening to this canvas?
- Where is the logic to stop an engine from receiving input?
- How should I call `update` to ensure the engine processes input correctly?
- What happens when multiple engines try to listen to the same canvas?

## Not here
- The definition of `Engine` or `Input`: provided by `omega-game-engine`.
- The specific state of the canvas's owner document: accessed via `this.canvas.ownerDocument`.

## How it works
### Initializing Engine Listening
1. An instance of `EngineInput` is created, requiring an `HTMLCanvasElement` upon construction.
2. The `listen(engine: Engine)` method is called to establish the connection.
3. It checks if the provided `engine` is the same as the current `this.engine`; if so, it returns immediately.
4. If a previous engine (`before`) exists, `EngineInput.letGo(before)` is called to detach it.
5. `this.engine` is set to the new `engine`.
6. `engine.initialize(this.canvas)` is called to start the engine on this canvas.
7. `engine.isFocused` is set based on whether `this.canvas` is the active element in the document.

### Updating the Engine State
1. The `update(engine: Engine, delta: number, playing: boolean)` method is called.
2. `this.listen(engine)` is called first to ensure the engine is correctly bound.
3. If `engine.autoUpdateInput` is true and `playing` is true, `Input.update()` is called.
4. `engine.autoUpdateInput` is temporarily set to false.
5. `engine.update(delta)` is executed within a `try...finally` block.
6. In the `finally` block, `engine.autoUpdateInput` is restored to its original value.

### Detaching Engine Listening
1. The private static method `letGo(engine: Engine)` is called to stop an engine from hearing the canvas.
2. It sets `engine['scene']` to `undefined` and calls `engine.destroy()`.

## Changing it
### Switching the Active Engine
1. Call `engineInputInstance.listen(newEngineInstance)` with the desired `Engine` object.
2. Ensure the `newEngineInstance` is correctly initialized before calling `listen`.

### Preventing Engine Input Updates
1. To stop input updates during a frame, ensure `playing` is false when calling `update`.
2. Alternatively, modify the logic within `update` to bypass the `Input.update()` call if required.

## Contracts & pitfalls
- `listen` assumes that if `before` engine exists, calling `EngineInput.letGo(before)` is the correct cleanup mechanism.
- The `update` method relies on `engine.autoUpdateInput` being correctly managed around the call to `engine.update(delta)`.
- `EngineInput.letGo` directly modifies the engine object by setting `engine['scene'] = undefined as never;`, which is a specific contract for engine shutdown.

## Configuration
No configuration.
