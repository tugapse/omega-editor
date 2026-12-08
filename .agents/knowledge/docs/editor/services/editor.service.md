## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorService | [editor/services/editor.service.ts](/editor/services/editor.service.ts) |

This component serves as the central orchestrator for the editor environment, managing the lifecycle of the game engine, scene loading, and user interaction within the editor interface. Its primary responsibility is to provide a unified interface for manipulating the editor's state, including camera positioning, rendering context management, and handling scene-specific operations like playing, pausing, and saving.

It functions as a high-level service layer within the application architecture. It coordinates between low-level engine components (like `Engine` from `omega-game-engine`), state management services such as [EditorStateService](/editor/services/editor-state.service.md), and external APIs via [AuthService](/app/api/services/auth.service.md) and [AssetCodeService](/code-editor/asset-code.service.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `onSceneLoaded` | EventEmitter | Emitted when a scene has been successfully loaded into the editor. |
| `onScenePlay` | EventEmitter | Emitted when the scene is requested to start playing. |
| `onScenePause` | EventEmitter | Emitted when the scene is requested to pause. |
| `onSceneStop` | EventEmitter | Emitted when the scene is requested to stop. |
| `onSceneUpdated` | EventEmitter | Emitted whenever the scene state has been modified. |
| `onEditorSaveStateRequest` | EventEmitter | Emitted to signal a request to save the current editor state. |
| `editorRunningState` | EventEmitter | Emitted to broadcast the current running state of the editor. |
| `onRenderingContextCreated` | EventEmitter | Emitted when the WebGL2RenderingContext is available. |
| `onCanvasRequestResize` | BehaviorSubject | Subject used to signal the canvas dimensions for resizing the viewport. |
| `onCanvasRequestReset` | EventEmitter | Emitted to signal a request to reset the canvas state. |
| `onRenderFrame` | BehaviorSubject | Subject providing the WebGL2RenderingContext for the current render frame. |
| `onUpdateFrame` | BehaviorSubject | Subject providing the current frame update count. |
| `onBeforeRender` | Subject | Subject emitting the GL context just before rendering begins. |
| `gizmoMode` | BehaviorSubject | Broadcasts the currently active gizmo mode (e.g., Translate, Rotate). |
| `terrainTool` | BehaviorSubject | Broadcasts the currently selected terrain editing tool state. |
| `terrainHistoryChanged` | EventEmitter | Emitted when the terrain editing history is modified. |
| `transformSpace` | BehaviorSubject | Broadcasts the current coordinate system space (e.g., Local, World). |
| `scene` | Getter | Returns the currently loaded `Scene` object. |
| `camera` | Getter | Returns the active `Camera` object used by the editor. |
| `gl` | Getter | Returns the initialized `WebGL2RenderingContext`. |
| `gameEngine` | Getter | Returns the active `Engine` instance, initializing it if necessary. |
| `setCanvas(canvas)` | Method | Sets the internal reference to the HTMLCanvasElement. |
| `loadScene(scene)` | Method | Loads a new `Scene` into the editor and updates the engine. |
| `requestCanvasResize()` | Method | Triggers an event to request a canvas resize based on current viewport dimensions. |
| `requestScenePlay(scene?)` | Method | Emits an event to initiate scene playback. |
| `requestScenePause(scene?)` | Method | Emits an event to pause scene playback. |
| `requestSceneStop(scene?)` | Method | Emits an event to stop scene playback. |
| `setGizmoMode(mode)` | Method | Sets the active gizmo mode. |
| `setTransformSpace(space)` | Method | Sets the active transform space. |
| `setToggleWorkspacePanel(panel, visible)` | Method | Controls the visibility of specific workspace panels. |
| `focusEntity(entity?)` | Method | Animates the camera to focus on a specific `SceneEntity`. |
| `focusPoint(point)` | Method | Animates the camera to focus on a specific world point on the terrain. |
| `currentView()` | Method | Calculates and returns the current editor view state based on the camera's position and direction. |
| `applyView(view)` | Method | Sets the editor camera to a previously saved view state. |
| `frameScene(scene)` | Method | Calculates and positions the editor camera to encompass the entire bounds of a given scene. |
| `applyViewportCamera(c)` | Method | Applies camera settings (FOV, speed, etc.) retrieved from viewport configuration. |
| `applyPreviewQuality(preview)` | Method | Applies quality overrides for the engine's preview layer. |
| `reloadEngineRuntime()` | Method | Asynchronously destroys and reloads the entire game engine runtime based on the active project's compiled assets. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service manages the engine's initialization via `DependencyManager` and `EditorResourceLoader`. Camera manipulation involves using `vec3` functions for positioning and applying smooth transitions (`slideCamera`) using `requestAnimationFrame`. View mode switching (`setViewMode`) dynamically swaps the active camera between the editor's dedicated camera and a derived game camera based on the scene state. The `reloadEngineRuntime` method handles asynchronous fetching and dynamic module loading of compiled project scripts.
- **Side Effects:** Interacts with the network via `fetch` during `reloadEngineRuntime` to download compiled assets. It reads/writes to external state via `EditorStateService` and communicates configuration changes via `EditorSettingsService`. It utilizes `requestAnimationFrame` for smooth camera animations.
- **Error Handling:** `reloadEngineRuntime` includes `try...catch` blocks to handle failures during asset ID retrieval, network fetching, or script execution, logging errors to the console and returning `null` upon failure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `API_URL` — Stores the base URL for API endpoints, used for fetching project assets.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `gl-matrix`, `@angular/core`
- **Internal:** [EditorStateService](/editor/services/editor-state.service.md), [EditorSettingsService](/editor/services/editor.settings.md), [EditorResourceLoader](/editor/services/editor-resource-loader.service.md), [AuthService](/app/api/services/auth.service.ts), [AssetCodeService](/code-editor/asset-code.service.ts)
