## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **Canvas** | [src/editor/components/canvas/canvas.ts](/src/editor/components/canvas/canvas.ts) |

This component is responsible for hosting and managing the primary rendering surface (the HTML Canvas) for the 3D editor environment. Its core responsibility is to initialize, manage the lifecycle of, and drive the rendering loop for the `omega-game-engine`, handling the continuous update and draw cycles based on user input and application state.

It acts as the central view controller for the editor's visual output. It integrates the game engine's logic with Angular's change detection cycle, managing performance metrics like FPS, frame time, and GPU utilization. It communicates state changes (like gizmo mode or scene updates) via its public outputs, allowing parent components to react to the editor's internal state.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `onGlContextCreated` | EventEmitter<WebGL2RenderingContext> | Emitted when the WebGL2 rendering context has been successfully initialized on the canvas element. |
| `stats` | EventEmitter<EngineStats> | Emitted periodically (once per second) containing aggregated performance statistics for the current frame cycle. |
| `gizmoMode` | GizmoMode | Public property reflecting the current gizmo mode set by the editor service. |
| `transformSpace` | TransformSpace | Public property reflecting the current coordinate space used for transformations. |
| `setGizmoMode(mode: GizmoMode)` | Method | Sets the gizmo mode by calling the corresponding method on the `EditorService`. |
| `toggleTransformSpace()` | Method | Toggles the current transformation space between `World` and `Local` by calling the `EditorService`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component operates a continuous rendering loop driven by `requestAnimationFrame`. It separates the frame into distinct phases: tracking browser overhead, calling `editorService.gameEngine?.update(delta)` for simulation logic, executing the render pass (which involves clearing the canvas and calling `editorService.gameEngine?.render()`), and finally, emitting performance statistics periodically. It uses RxJS observables to react to external events like canvas resizing and engine reset requests from the `EditorService`.
- **Side Effects:** Interacts heavily with the DOM by accessing and manipulating the `HTMLCanvasElement` via `@ViewChild`. It interacts with the external `omega-game-engine` instance, which manages rendering context state and game logic. It uses `requestAnimationFrame` and `fromEvent` to manage asynchronous browser events.
- **Error Handling:** Catches errors during engine initialization (`try...catch` in `ngAfterViewInit`) and during the update/render phases (`try...catch` in `render`), logging them to the console.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`
- **Internal:** [Icon](/src/app/components/icon/icon.md), [EditorService](/src/editor/services/editor.service.md), [EditorSettingsService](/src/editor/services/editor.settings.md), [FrameStatsService](/src/editor/services/frame-stats.service.md), [SceneStats](/src/editor/scene/scene-stats.md)