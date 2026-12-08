## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Canvas | [editor/components/canvas/canvas.ts](/editor/components/canvas/canvas.ts) |

This component is responsible for hosting and managing the primary rendering surface (the `<canvas>` element) for the application's graphical viewport. Its core responsibility is to initialize, manage, and drive the rendering loop for the underlying game engine, handling frame updates, rendering passes, and performance statistics collection.

It acts as the central rendering service within the application's view layer. It integrates the `omega-game-engine` to handle 3D scene rendering, while coordinating with services like [EditorService](/editor/services/editor.service.md) and [EditorSettingsService](/editor/services/editor.settings.md) to manage state, view modes, and configuration. It reports performance metrics via [FrameStatsService](/editor/services/frame-stats.service.md) and emits events when the WebGL context is ready.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `onGlContextCreated` | Output Event | Emitted when the WebGL2 rendering context has been successfully created on the canvas. |
| `stats` | Output Event | Emitted on every frame update containing detailed `EngineStats` about FPS, rendering times, etc. |
| `addCamera` | Output Event | Emitted to signal the addition of a camera from the Game view's empty state. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component runs a continuous animation frame loop driven by `requestAnimationFrame`. In each frame, it checks if rendering is required (`shouldRender`). If so, it calls `editorService.gameEngine?.update(delta)` to advance the simulation, followed by `executeRenderPass()` which performs the WebGL clear and calls `editorService.gameEngine?.render()`. It tracks various time metrics (frame time, update time, render time, GPU time) and emits aggregated statistics every second.
- **Side Effects:** Interacts heavily with the DOM (reading/setting canvas dimensions via `Renderer2`), interacts with the network/system via `requestAnimationFrame` and `ResizeObserver`. It initializes and manages the WebGL context (`gl`).
- **Error Handling:** Catches errors during engine updates (`try...catch` around `this.editorService.gameEngine?.update(delta)`) and during the render pass (`try...catch` around `this.editorService.gameEngine?.render()`), logging them to the console.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`, `omega-game-engine`
- **Internal:** [EditorService](/editor/services/editor.service.md), [EditorSettingsService](/editor/services/editor.settings.md), [FrameStatsService](/editor/services/frame-stats.service.md), [SceneStats](/editor/scene/scene-stats.ts), [GameView](/editor/scene/game-view.ts)
