## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **Editor** | [src/editor/editor.ts](/src/editor/editor.ts) |

This component serves as the primary orchestrator for the entire editor application interface. Its main responsibility is to manage the lifecycle of the editing session, handling the loading, rendering, state management, and interaction between various editor subsystems such as the canvas, scene tree, asset explorer, and inspector. It coordinates the initialization of specialized behaviors like `EditorGridBehaviour` and `GizmosBoxBehaviour` based on the loaded scene.

Architecturally, the `Editor` acts as a high-level controller, integrating numerous specialized components and services. It subscribes to events from services like [EditorService](/src/editor/services/editor.service.md) and [SceneTreeService](/src/editor/services/scene-tree.service.md) to react to user actions (like entity selection or scene state changes). It manages the global state, including the current `Scene` instance and editor settings retrieved from [EditorSettingsService](/src/editor/services/editor.settings.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `isLeftVisible` | Getter | Returns true if the left panel is visible based on current editor settings. |
| `isRightVisible` | Getter | Returns true if the right panel is visible based on current editor settings. |
| `isFooterVisible` | Getter | Returns true if the footer panel is visible based on current editor settings. |
| `isInspectorFloating` | Getter | Returns true if the inspector window is configured to float based on current editor settings. |
| `isEngineStatsVisible` | Getter | Returns true if the engine statistics overlay is visible. |
| `isEngineStatsVisible` | Setter | Sets the visibility of the engine statistics overlay and saves the setting. |
| `onKeydownHandler` | Method | Handles global keyboard events, specifically saving the scene when Ctrl+S is pressed. |
| `saveSceneToApi` | Method | Serializes the current scene and uploads it to the backend API using the active project context. |
| `toggleFullscreen` | Method | Toggles the full-screen mode for the editor view and requests a canvas resize. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by subscribing to various state-changing events from services. Upon route parameter detection, it triggers an engine reload, fetching scene data from the API and loading it into the `SceneManager`. It manages the transition between editing and playing modes by controlling the `Scene`'s running state and initializing the physics world (`PhysicsWorld`) when necessary. Rendering and updating logic is driven by event subscriptions (`onRenderFrame`, `onUpdateFrame`).
- **Side Effects:** Interacts heavily with external systems: it reads/writes to `sessionStorage` for local scene persistence (`loadFromStorage`, `onEditorSaveInStorage`), communicates with the network via `AssetService` for loading and saving scenes, and mutates global state through the `SceneManager` and `PhysicsWorld`.
- **Error Handling:** Catches errors during scene loading (e.g., JSON parsing errors or `SceneManager.loadScene` failures) and logs them using `EngineLogger`, while also hiding the loading indicator. Physics loading includes a `try...catch` block to gracefully handle failure to load the large Rapier backend.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `window` (global object access).
- **Internal:**
    - [CommonModule](/src/editor/editor.ts)
    - [EditorInpector](/src/editor/components/inspectors/inpector-window/inpector.md)
    - [TopBar](/src/editor/components/top-bar/top-bar.md)
    - [SceneTree](/src/editor/components/scene-tree/scene-tree.md)
    - [NewTerrainDialog](/src/editor/components/new-terrain-dialog/new-terrain-dialog.md)
    - [HeightmapTerrainDialog](/src/editor/components/heightmap-terrain-dialog/heightmap-terrain-dialog.md)
    - [AssetExplorerWindow](/src/editor/components/window/window.md)
    - [EngineStatsComponent](/src/editor/components/engine-stats/engine-stats.md)
    - [WorkspaceComponent](/src/editor/components/workspace/workspace.md)
    - [EditorMainMenu](/src/editor/components/editor-main-menu/editor-main-menu.md)
    - [CodeWorkspaceComponent](/src/editor/code-editor/editor/code-editor.component.md)
    - [Canvas](/src/editor/components/canvas/canvas.md)
    - [OmegaLoggerPanelComponent](/src/editor/components/problems-panel/problems-panel.md)
    - [EditorSettings](/src/editor/interfaces/editor-settings.md)
    - [EditorService](/src/editor/services/editor.service.md)
    - [SceneTreeService](/src/editor/services/scene-tree.service.md)
    - [EditorSettingsService](/src/editor/services/editor.settings.md)
    - [EditorStateService](/src/editor/services/editor-state.service.md)
    - [WindowService](/src/editor/services/window.service.md)
    - [AssetService](/src/editor/api/services/asset.service.md)
    - [EngineQualityService](/src/editor/services/engine-quality.service.md)
    - [LoadingService](/src/app/services/loading.service.md)
    - [EngineLogger](/src/engine/logger.md)