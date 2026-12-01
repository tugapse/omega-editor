## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Canvas | [src/editor/components/canvas/canvas.ts](/src/editor/components/canvas/canvas.ts) |

This component is responsible for hosting and managing the primary rendering surface for the editor's 3D scene, implemented using WebGL2. Its core responsibility is to orchestrate the game engine's lifecycle—handling updates, rendering, and input processing—within the Angular component structure. It manages the canvas sizing, camera aspect ratio synchronization, and the continuous rendering loop via `requestAnimationFrame`.

Architecturally, `Canvas` serves as the primary view controller for the 3D viewport. It integrates tightly with services like [EditorService](/src/editor/services/editor.service.md) and [EditorSettingsService](/src/editor/services/editor.settings.md) to determine rendering state and configuration. It exposes statistics via the `stats` output event, allowing consuming components to monitor performance metrics derived from the engine's operation.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EngineStats` | Interface | Defines the structure for performance statistics emitted by the canvas, including FPS, frame times, and GPU/browser overhead. |
| `Canvas` | Class | The main component managing the WebGL context, rendering loop, and engine interaction. |
| `onGlContextCreated` | Output Event | Emits the initialized `WebGL2RenderingContext` when the canvas is ready. |
| `stats` | Output Event | Emits an `EngineStats` object whenever performance metrics are calculated and reset. |
| `addCamera` | Output Event | Emits when the component signals the need to add a camera from the Game view's empty state. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component operates a continuous rendering loop driven by `requestAnimationFrame`. It calculates frame timing, separates CPU work into engine update time, rendering time, and editor overhead. Input handling is managed outside of Angular's zone to prevent performance degradation from high-frequency events. Frame statistics are aggregated over intervals (1000ms) and emitted. Canvas sizing is managed via `ResizeObserver` on the parent stage element, ensuring the viewport scales correctly, especially when the view mode is fixed (e.g., a specific game aspect ratio).
- **Side Effects:** Interacts heavily with the DOM (via `ElementRef` and `Renderer2`) to manage canvas dimensions. It initializes and utilizes the WebGL context (`gl`), interacts with the external `omega-game-engine` instance, and listens to window resize events.
- **Error Handling:** Catches errors during engine initialization and during the user code execution within the render loop, logging them to the console.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `rxjs`, `omega-game-engine`
- **Internal:** [EditorService](/src/editor/services/editor.service.md), [EditorSettingsService](/src/editor/services/editor.settings.md), [FrameStatsService](/src/editor/services/frame-stats.service.md), [SceneStats](/src/editor/scene/scene-stats.md), [fitAspect](/src/editor/scene/game-view.md), [GAME_ASPECTS](/src/editor/scene/game-view.md)