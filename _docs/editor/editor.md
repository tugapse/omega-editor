## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **Editor** | [src/editor/editor.ts](/src/editor/editor.ts) |

This component serves as the central controller for the entire editor application, managing the lifecycle of scenes, prefabs, and the various editor tools. Its primary responsibility is to orchestrate the interaction between the rendering engine (`omega-game-engine`), the user interface elements (like the [TopBar](/src/components/top-bar/top-bar.md) and [Canvas](/src/components/canvas/canvas.md)), and the various editor behaviors (such as [EditorGridBehaviour](/src/editor/editor.ts.md) and [GizmosBoxBehaviour](/src/editor/editor.ts.md)).

Architecturally, the `Editor` acts as a high-level orchestrator, subscribing to events from various services like [EditorService](/src/editor/editor.ts.md) and [SceneTreeService](/src/editor/editor.ts.md). It handles complex state transitions, such as loading scenes from disk, entering and exiting prefab editing mode, and managing the rendering pipeline context, thereby bridging the gap between the application's state management and the low-level game engine execution.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `isLeftVisible` | Getter | Returns true if the left panel is visible based on current editor settings. |
| `isRightVisible` | Getter | Returns true if the right panel is visible based on current editor settings. |
| `isFooterVisible` | Getter | Returns true if the footer panel is visible based on current editor settings. |
| `isInspectorFloating` | Getter | Returns true if the inspector panel is set to float mode based on current editor settings. |
| `isEngineStatsVisible` | Getter/Setter | Controls the visibility of the engine statistics overlay and persists this setting. |
| `onViewportDragOver` | Method | Handles drag events over the viewport, preventing default behavior if the asset type matches the drag type. |
| `onViewportDrop` | Method | Handles asset drop events on the viewport, attempting to place the asset using [AssetPlacementService](/src/editor/editor.ts.md). |
| `onViewportDoubleClick` | Method | Executes scene interaction logic when the viewport is double-clicked, focusing on terrain or entity. |
| `onBeforeUnload` | Method | Called when the window is about to unload, ensuring the current view state is saved. |
| `onGlContextCreated` | Method | Initializes the editor behaviors once the WebGL2RenderingContext is available. |
| `onSceneLoaded` | Method | Sets up the scene instance, applies editor behaviors, and notifies the loading service upon successful scene load. |
| `onScenePlay` | Method | Transitions the editor to game mode, initializes physics if necessary, and sets the scene running. |
| `onScenePause` | Method | Pauses the scene's running state and the associated physics world. |
| `onSceneStop` | Method | Stops the scene, destroys it, and attempts to reload the previous state if a snapshot exists. |
| `onSceneTreeEntitySelected` | Method | Updates the inspector and gizmos when an entity is selected in the scene tree. |
| `subscribeEvents` | Method | Sets up all necessary event listeners from various services to react to state changes. |
| `onCanvasResize` | Method | Resizes the rendering pipeline of the active scene when the canvas dimensions change. |
| `onRenderFrame` | Method | Executes logic for rendering overlays (gizmos, grid) and captures thumbnails if waiters are active. |
| `onUpdateFrame` | Method | Updates editor behaviors based on the elapsed time during the frame update cycle. |
| `onEditorSaveInStorage` | Method | Serializes the current scene state and saves it to `sessionStorage`. |
| `loadFromStorage` | Method | Attempts to load a scene state from `sessionStorage`. |
| `clearStorage` | Method | Removes the saved scene state from `sessionStorage`. |
| `createEditorBehaviours` | Method | Instantiates and initializes all editor-specific behaviors (Grid, Gizmos, TerrainEdit, etc.). |
| `addEditorBehaviours` | Method | Attaches the editor behaviors to the active scene object. |
| `updateEditorSettings` | Method | Applies configuration changes from [EditorSettingsService](/src/editor/editor.ts.md) to the active behaviors. |
| `onFpsUpdated` | Method | Stores the latest engine statistics provided by the engine. |
| `onFullscreenKey` | Method | Handles the Shift+Space keydown event to toggle fullscreen mode. |
| `onFocusKey` | Method | Handles the 'F' keydown event to focus the currently selected entity in the inspector. |
| `onKeydownHandler` | Method | Handles the Ctrl+S keydown event to trigger scene saving. |
| `saveSceneToApi` | Method | Serializes the current scene, saves the editor view state, and uploads the scene data to the API via [AssetService](/src/app/api/services/asset.service.md). |
| `nextFramePicture` | Method | Creates a promise that resolves with a canvas snapshot after a set timeout, used for thumbnail generation. |
| `saveThumbnail` | Method | Captures the current frame and uploads it to the asset service for thumbnail generation. |
| `showToast` | Method | Displays a temporary notification message to the user. |
| `onBeforeRender` | Method | Prepares the camera preview rendering before the main render loop begins. |
| `addGameCamera` | Method | Creates and selects a new camera suitable for the game view. |
| `toggleFullscreen` | Method | Toggles the fullscreen state of the editor viewport. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages the entire editor workflow by reacting to lifecycle events (e.g., `ngOnInit`, `ngAfterViewInit`). Upon initialization, it attempts to load a scene based on route parameters. It maintains distinct modes: standard scene editing, prefab editing, and game view. State changes trigger updates across various behaviors (Gizmos, Grid, TerrainEdit) and services. Scene saving involves serializing the scene object, capturing the current camera view state, and uploading the data via the [AssetService](/src/app/api/services/asset.service.md).
- **Side Effects:** Interacts heavily with the network via [AssetService](/src/app/api/services/asset.service.md) for loading and saving assets/scenes. It reads and writes to `sessionStorage` for view state persistence. It mutates the global state of the engine via `SceneManager` and manages the WebGL rendering context (`this.gl`).
- **Error Handling:** Catches errors during scene loading (e.g., invalid JSON, network failure) and displays user-facing load errors via `showLoadError`. It uses `try...catch` blocks extensively during file operations and prefab instantiation to prevent crashes.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `gl-matrix`, `omega-game-engine`
- **Internal:** [CommonModule](/src/editor/editor.ts.md), [EditorInpector](/src/editor/inspectors/inpector-window/inpector.md), [TopBar](/src/components/top-bar/top-bar.md), [SceneTree](/src/components/scene-tree/scene-tree.md), [NewTerrainDialog](/src/components/new-terrain-dialog/new-terrain-dialog.md), [HeightmapTerrainDialog](/src/components/heightmap-terrain-dialog/heightmap-terrain-dialog.md), [AssetExplorerWindow](/src/components/window/window.md), [EngineStatsComponent](/src/components/engine-stats/engine-stats.md), [WorkspaceComponent](/src/components/workspace/workspace.md), [EditorMainMenu](/src/components/editor-main-menu/editor-main-menu.md), [CodeWorkspaceComponent](/src/code-editor/editor/code-editor.component.md), [Canvas](/src/components/canvas/canvas.md), [EditorFooterPanelComponent](/src/components/footer-panel/footer-panel.md), [AssetPlacementService](/src/editor/components/asset-explorer/asset-placement.service.md), [AssetsExplorerService](/src/editor/components/asset-explorer/assets-explorer.service.md), [PrefabLinkService](/src/editor/components/asset-explorer/prefab-link.service.md), [EditorStateService](/src/editor/editor-state.service.md), [EditorService](/src/editor/editor.service.md), [EditorSettingsService](/src/editor/editor.settings.md), [SceneTreeService](/src/editor/scene-tree.service.md), [WindowService](/src/editor/services/window.service.md), [AssetService](/src/app/api/services/asset.service.md), [LoadingService](/src/app/services/loading.service.md), [EngineLogger](/src/engine/logger.md), [EditorGridBehaviour](/src/editor/editor.ts.md), [GizmosBoxBehaviour](/src/editor/editor.ts.md), [EditorEntityPicker](/src/editor/behaviours/scene-editor/entitypick.behaviour.md), [SceneIcons](/src/editor/behaviours/scene-editor/scene-icons.md), [TerrainOverlay](/src/editor/behaviours/scene-editor/terrain-overlay.md), [GizmosBoxBehaviour](/src/editor/behaviours/scene-editor/gizmos-behaviour.md), [EditorGridBehaviour](/src/editor/behaviours/scene-editor/grid-behaviour.md), [TerrainEditBehaviour](/src/editor/behaviours/scene-editor/terrain-edit.behaviour.md), [ColliderGizmo](/src/editor/behaviours/scene-editor/collider-gizmo.md), [EngineQualityService](/src/editor/services/engine-quality.service.md), [CameraPreview](/src/editor/behaviours/scene-editor/camera-preview.md), [EditorSettings](/src/editor/interfaces/editor-settings.md)