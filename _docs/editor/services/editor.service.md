## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EditorService** | [src/editor/services/editor.service.ts](/src/editor/services/editor.service.ts) |

This component serves as the central orchestration service for the editor environment, managing the lifecycle of the game engine, the editor camera, and various editor states. Its primary responsibility is to bridge the high-level editor controls (like scene loading, view manipulation, and quality settings) with the underlying `omega-game-engine` instance.

It acts as a core service layer within the application architecture, coordinating interactions between specialized services such as [EditorStateService](/src/editor/services/editor-state.service.md), [EditorSettingsService](/src/editor/services/editor.settings.md), and [AssetCodeService](/src/code-editor/asset-code.service.md). It exposes numerous event emitters and subjects to allow UI components to react to state changes, rendering events, and user inputs.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `onSceneLoaded` | EventEmitter<Scene> | Emitted when a scene has been successfully loaded into the editor. |
| `onScenePlay` | EventEmitter<Scene> | Emitted when the scene is requested to start playing. |
| `onScenePause` | EventEmitter<Scene> | Emitted when the scene is requested to pause. |
| `onSceneStop` | EventEmitter<Scene> | Emitted when the scene is requested to stop. |
| `onSceneUpdated` | EventEmitter<Scene> | Emitted whenever the scene state is updated. |
| `onEditorSaveStateRequest` | EventEmitter | Emitted when the editor state needs to be saved. |
| `editorRunningState` | EventEmitter<boolean> | Emitted to signal the running state of the editor. |
| `onRenderingContextCreated` | EventEmitter<WebGL2RenderingContext> | Emitted when the WebGL2 rendering context is available. |
| `onCanvasRequestResize` | BehaviorSubject<{width: number; height: number}> | Subject used to signal requests for canvas resizing. |
| `onCanvasRequestReset` | EventEmitter | Emitted to signal a request to reset the canvas state. |
| `onRenderFrame` | BehaviorSubject<WebGL2RenderingContext \| null> | Subject emitting the GL context during a render frame. |
| `onUpdateFrame` | BehaviorSubject<number> | Subject emitting the frame count. |
| `onBeforeRender` | Subject<WebGL2RenderingContext> | Subject emitting the GL context just before rendering. |
| `gizmoMode` | BehaviorSubject<GizmoMode> | Subject holding the current gizmo mode. |
| `terrainTool` | BehaviorSubject<TerrainToolState \| null> | Subject holding the currently selected terrain editing tool. |
| `terrainHistoryChanged` | EventEmitter<void> | Emitted when the terrain history state changes. |
| `transformSpace` | BehaviorSubject<TransformSpace> | Subject holding the current transformation space. |
| `setCanvas(canvas: HTMLCanvasElement)` | Method | Sets the internal reference to the HTMLCanvasElement. |
| `scene` | Getter<Scene> | Returns the currently loaded scene. |
| `camera` | Getter<Camera> | Returns the editor's active camera instance. |
| `gl` | Getter<WebGL2RenderingContext> | Returns the initialized WebGL2RenderingContext. |
| `gameEngine` | Getter<Engine \| null> | Returns or initializes the core game engine instance. |
| `loadScene(scene: Scene)` | Method | Loads a specified scene into the editor environment. |
| `requestCanvasResize()` | Method | Triggers an event to request a canvas resize based on current viewport dimensions. |
| `requestScenePlay(scene?: Scene)` | Method | Emits an event to request the scene to start playing. |
| `requestScenePause(scene?: Scene)` | Method | Emits an event to request the scene to pause. |
| `requestSceneStop(scene?: Scene)` | Method | Emits an event to request the scene to stop. |
| `setGizmoMode(mode: GizmoMode)` | Method | Updates the editor's gizmo mode. |
| `setTransformSpace(space: TransformSpace)` | Method | Updates the editor's active transformation space. |
| `setToggleWorkspacePanel(panel: "left" \| "right" \| "footer", visible: boolean)` | Method | Controls the visibility of specific workspace panels. |
| `viewMode` | Signal<ViewMode> | A signal representing the current view mode (e.g., "scene" or "game"). |
| `gameCameraMissing` | Signal<boolean> | A signal indicating if the game view lacks a camera. |
| `gameAspect` | Signal<GameAspectId> | A signal storing the ID of the game view aspect. |
| `setGameAspect(id: GameAspectId)` | Method | Sets the game view aspect ID and persists it. |
| `setViewMode(mode: ViewMode)` | Method | Changes the editor's view mode and triggers frame preparation. |
| `prepareFrame()` | Method | Updates the active camera and aspect ratio before rendering a frame, depending on the current view mode. |
| `addGameCamera()` | Method | Creates and adds a new camera to the scene, setting it as the main camera for the Game view. |
| `focusEntity(entity: SceneEntity \| null \| undefined)` | Method | Animates the camera to focus on a specific entity. |
| `focusPoint(point: vec3)` | Method | Animates the camera to focus on a specific world point on the terrain. |
| `currentView(): EditorView \| null` | Method | Generates an `EditorView` object representing the current camera position and orientation. |
| `applyView(view: EditorView)` | Method | Sets the editor camera to match a previously saved `EditorView`. |
| `frameScene(scene: Scene)` | Method | Calculates and positions the editor camera to frame the entire bounds of a given scene. |
| `applyViewportCamera(c: ViewportCameraSettings)` | Method | Applies camera settings from the viewport configuration to the editor camera. |
| `applyPreviewQuality(preview: QualityOverrides)` | Method | Applies rendering quality overrides for the editor preview layer. |
| `reloadEngineRuntime(): Promise<Engine \| null>` | Method | Destroys and reloads the entire game engine runtime based on the active project's compiled assets. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service manages engine initialization by registering dependencies and loading project scripts via dynamic `import()` from a Blob URL, which is fetched using the JWT token. Camera manipulation involves using `requestAnimationFrame` for smooth, animated transitions (`slideCamera`). View mode switching (`setViewMode`) triggers `prepareFrame`, which dynamically selects the active camera—either the editor camera or a derived game view camera—and adjusts the projection matrix based on the canvas aspect ratio.
- **Side Effects:** Interacts heavily with the network via `fetch` when calling `reloadEngineRuntime` to download compiled project scripts. Mutates external state by calling `Camera.setMainCamera()` and updating the state managed by `EditorStateService` and `EditorSettingsService`. It also manages the lifecycle of the `Engine` instance.
- **Error Handling:** Catches errors during script loading (`try...catch` in `reloadEngineRuntime`) and handles cases where the project lacks a compiled bundle ID or where the loaded module does not export the expected `Game` class.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `rxjs`, `gl-matrix`.
- **Internal:** [omega-game-engine](/node_modules/omega-game-engine/index.d.ts), [EditorStateService](/src/editor/services/editor-state.service.md), [EditorSettingsService](/src/editor/services/editor.settings.md), [EditorResourceLoader](/src/editor/services/editor-resource-loader.service.md), [AuthService](/src/app/api/services/auth.service.md), [AssetCodeService](/src/code-editor/asset-code.service.md).