## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Editor | [src/editor/editor.ts](/src/editor/editor.ts) |

This component serves as the primary host and orchestrator for the entire application editor interface. Its core responsibility is managing the lifecycle of a scene or prefab within the editor environment, handling loading, saving, rendering, and user interaction across various editor tools. It bridges the gap between the application's state management, the underlying game engine (`omega-game-engine`), and the various UI components that constitute the editor workspace.

Architecturally, the `Editor` component acts as a high-level controller and service aggregator. It initializes and manages specialized behaviors (like `EditorGridBehaviour`, `GizmosBoxBehaviour`, etc.) and integrates multiple services such as [app/api/services/asset.service.md] for asset persistence, [app/api/services/project.service.md] for project state, and [app/services/confirmation.service.md] for user confirmations. It coordinates the transition between different views, such as the canvas viewport, the code editor, and various inspector panels.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `Editor` | Class | Manages the editor state, scene lifecycle, and UI interactions. |
| `isLeftVisible` | Getter | Returns true if the left panel is visible based on current editor settings. |
| `isRightVisible` | Getter | Returns true if the right panel is visible based on current editor settings. |
| `isFooterVisible` | Getter | Returns true if the footer panel is visible based on current editor settings. |
| `isInspectorFloating` | Getter | Returns true if the inspector panel is set to float mode based on current editor settings. |
| `isEngineStatsVisible` | Getter | Returns true if engine statistics are visible in the viewport. |
| `isEngineStatsVisible` | Setter | Sets the visibility of engine statistics and triggers a settings save. |
| `onViewportDragOver` | Method | Handles drag-over events on the viewport, checking for valid asset types. |
| `onViewportDrop` | Method | Handles asset drop events on the viewport, placing the asset in the scene. |
| `onViewportDoubleClick` | Method | Handles double-click events on the viewport to focus on terrain or an entity. |
| `onBeforeUnload` | Method | Called before the window unloads to save the current camera view state. |
| `onGlContextCreated` | Method | Initializes editor behaviors once the WebGL context is available. |
| `onSceneLoaded` | Method | Called when a scene is successfully loaded, setting up editor behaviors. |
| `onScenePlay` | Method | Handles the transition to game mode, initializing physics if necessary. |
| `onScenePause` | Method | Handles pausing the scene, stopping physics simulation. |
| `onSceneStop` | Method | Handles stopping the scene, restoring the previous view, and potentially reloading from state. |
| `onSceneTreeEntitySelected` | Method | Updates the inspector and gizmos when an entity is selected in the scene tree. |
| `onEditorSaveInStorage` | Method | Saves the current scene state to the browser's session storage. |
| `loadFromStorage` | Method | Loads a scene state from the browser's session storage. |
| `clearStorage` | Method | Clears the saved scene state from session storage. |
| `onFpsUpdated` | Method | Updates the internal engine statistics state. |
| `onFullscreenKey` | Method | Toggles fullscreen mode when Shift+Space is pressed, respecting input fields. |
| `onFocusKey` | Method | Frames the selected entity when 'F' is pressed, respecting input fields. |
| `onKeydownHandler` | Method | Triggers scene saving when Ctrl+S is pressed. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages the editor's state machine, transitioning between loading, editing, and game modes. Scene loading involves fetching JSON data via [app/api/services/asset.service.md], parsing it, and using `SceneManager.loadScene` from `omega-game-engine`. Prefab editing operates in a separate mode, loading a neutral scene and instantiating the prefab. View management relies on saving and restoring camera states using `storeView` and `readStoredView`.
- **Side Effects:** The component interacts heavily with external systems: it reads/writes to `sessionStorage` for view and scene state persistence, communicates with the network via [app/api/services/asset.service.md] for loading/saving assets, and manipulates the browser window state (fullscreen, beforeunload).
- **Error Handling:** It catches errors during scene loading (e.g., invalid JSON, 404 errors) and displays user-facing load errors via `showLoadError`. It also handles errors during prefab saving and scene saving, displaying toasts.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `gl-matrix`, `@angular/core`, `@angular/router`, `omega-game-engine`, `@dimforge/rapier3d-compat`
- **Internal:** [app/api/services/asset.service.md], [app/api/services/project.service.md], [app/services/confirmation.service.md], [app/services/loading.service.ts], [engine/logger.md], [code-editor/editor/code-editor.component.md], [editor/editor.ts]
