## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EditorService** | [src/editor/services/editor.service.ts](/src/editor/services/editor.service.ts) |

This component serves as the central orchestration service for the editor environment, managing the lifecycle of the game engine, rendering context, and editor state. Its primary responsibility is to bridge the editor UI/logic with the underlying `omega-game-engine`, handling tasks such as scene loading, camera configuration, and rendering frame management.

It acts as a high-level service layer within the application architecture. It consumes state from [EditorStateService](/src/editor/services/editor-state.service.md) and [EditorSettingsService](/src/editor/services/editor.settings.md) to configure the engine and camera, while exposing events and subjects to notify other parts of the application about state changes, such as scene loading or rendering updates.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `onSceneLoaded` | EventEmitter<Scene> | Emitted when a scene has been successfully loaded into the engine. |
| `onScenePlay` | EventEmitter<Scene> | Emitted when the scene playback is requested to start. |
| `onScenePause` | EventEmitter<Scene> | Emitted when the scene playback is requested to pause. |
| `onSceneStop` | EventEmitter<Scene> | Emitted when the scene playback is requested to stop. |
| `onSceneUpdated` | EventEmitter<Scene> | Emitted when the scene state has been updated. |
| `onEditorSaveStateRequest` | EventEmitter | Emitted to signal a request to save the editor's current state. |
| `editorRunningState` | EventEmitter<boolean> | Emitted to broadcast the current running state of the editor. |
| `onRenderingContextCreated` | EventEmitter<WebGL2RenderingContext> | Emitted when the WebGL2 rendering context is initialized. |
| `onCanvasRequestResize` | BehaviorSubject<{width: number; height: number}> | Subject used to request the canvas to resize to a specific dimension. |
| `onCanvasRequestReset` | EventEmitter | Emitted to signal a request to reset the canvas state. |
| `onRenderFrame` | BehaviorSubject<WebGL2RenderingContext \| null> | Subject that emits the rendering context for the current frame. |
| `onUpdateFrame` | BehaviorSubject<number> | Subject that emits the current frame update count. |
| `gizmoMode` | BehaviorSubject<GizmoMode> | Subject controlling the active gizmo mode (e.g., Translate, Rotate). |
| `terrainTool` | BehaviorSubject<TerrainToolState \| null> | Subject indicating the currently selected terrain editing tool. |
| `terrainHistoryChanged` | EventEmitter<void> | Emitted when the terrain editing history has changed (e.g., after an undo/redo). |
| `transformSpace` | BehaviorSubject<TransformSpace> | Subject defining the coordinate space used for transformations (e.g., Local, World). |
| `setCanvas(canvas: HTMLCanvasElement)` | Method | Sets the internal reference to the HTMLCanvasElement used for rendering. |
| `scene` | Getter<Scene> | Retrieves the currently loaded scene object. |
| `camera` | Getter<Camera> | Retrieves the editor's primary camera instance. |
| `gl` | Getter<WebGL2RenderingContext> | Retrieves the initialized WebGL2 rendering context. |
| `gameEngine` | Getter<Engine \| null> | Lazily initializes and returns the core `Engine` instance. |
| `setGizmoMode(mode: GizmoMode)` | Method | Updates the active gizmo mode via the `gizmoMode` subject. |
| `setTransformSpace(space: TransformSpace)` | Method | Updates the active transformation space via the `transformSpace` subject. |
| `setToggleWorkspacePanel(panel: "left" \| "right" \| "footer", visible: boolean)` | Method | Toggles the visibility of specified workspace panels. |
| `loadScene(scene: Scene)` | Method | Loads a specified `Scene` into the engine and emits `onSceneLoaded`. |
| `requestCanvasResize()` | Method | Triggers the `onCanvasRequestResize` subject with current viewport dimensions. |
| `requestScenePlay(scene?: Scene)` | Method | Emits `onScenePlay` to start scene playback. |
| `requestScenePause(scene?: Scene)` | Method | Emits `onScenePause` to pause scene playback. |
| `requestSceneStop(scene?: Scene)` | Method | Emits `onSceneStop` to stop scene playback. |
| `applyViewportCamera(c: ViewportCameraSettings)` | Method | Applies camera settings from the viewport configuration to the editor camera. |
| `applyPreviewQuality(preview: QualityOverrides)` | Method | Applies rendering quality overrides for the editor preview layer. |
| `reloadEngineRuntime(): Promise<Engine \| null>` | Method | Destroys the current engine instance and attempts to reload the runtime using assets from the active project. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service initializes itself by registering engine dependencies and subscribing to settings changes. The `gameEngine` getter ensures the `Engine` instance is created only upon first access. Scene loading involves setting the current scene and calling `gameEngine?.loadScene(scene)`. The `reloadEngineRuntime` method is complex, involving fetching compiled JavaScript bundles from a remote API endpoint using the project ID and authentication token, creating a Blob URL, dynamically importing the module, and instantiating the `Engine` from the exported `Game` class.
- **Side Effects:** The code interacts heavily with the network via `fetch` within `reloadEngineRuntime` to download compiled project assets. It mutates internal state (`_gameEngine`, `_camera`, `currentScene`) and emits events to external subscribers.
- **Error Handling:** `reloadEngineRuntime` includes extensive `try...catch` blocks to handle failures during asset fetching (network errors, non-OK HTTP responses) or during script execution (errors thrown by the imported module). It logs errors to the console in these failure paths.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `rxjs`, `omega-game-engine`
- **Internal:** [EditorStateService](/src/editor/services/editor-state.service.md), [EditorSettingsService](/src/editor/services/editor.settings.md), [EditorResourceLoader](/src/editor/services/editor-resource-loader.service.md), [AuthService](/src/app/api/services/auth.service.md), [AssetCodeService](/src/code-editor/asset-code.service.md)