## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **Editor** | [src/editor/editor.ts](/src/editor/editor.ts) |

The `Editor` component serves as the primary orchestration layer for the entire editor application. Its main responsibility is to manage the lifecycle of the scene, handle user interactions (like saving, loading, and toggling fullscreen), and coordinate various specialized sub-components responsible for rendering, editing, and inspecting scene data. It acts as the central hub that ties together the visual canvas, the scene tree, the inspector, and the various editing behaviors.

Architecturally, this component functions as a high-level controller/view container. It consumes services like [EditorService](/src/editor/services/editor.service.md), [SceneTreeService](/src/editor/services/scene-tree.service.md), and [EditorSettingsService](/src/editor/services/editor.settings.md) to manage application state. It integrates numerous specialized components such as [Canvas](/src/editor/components/canvas/canvas.md), [SceneTree](/src/editor/components/scene-tree/scene-tree.md), and [WorkspaceComponent](/src/editor/components/workspace/workspace.md) to build the complete editing interface.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `isLeftVisible` | Getter | Returns boolean indicating if the left panel is visible based on editor settings. |
| `isRightVisible` | Getter | Returns boolean indicating if the right panel is visible based on editor settings. |
| `isFooterVisible` | Getter | Returns boolean indicating if the footer is visible based on editor settings. |
| `isInspectorFloating` | Getter | Returns boolean indicating if the inspector window is floating based on editor settings. |
| `isEngineStatsVisible` | Getter/Setter | Controls the visibility of engine statistics in the viewport and triggers settings save. |
| `onEditorSaveInStorage` | Method | Serializes the current scene and saves it to the browser's session storage. |
| `loadFromStorage` | Method | Attempts to load a scene state from the browser's session storage. |
| `clearStorage` | Method | Removes the saved scene data from the browser's session storage. |
| `toggleFullscreen` | Method | Toggles the fullscreen state of the editor and requests a canvas resize. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by subscribing to various state change events from services like [EditorService](/src/editor/services/editor.service.md). Upon view initialization, it attempts to load a project and scene based on route parameters. It manages the rendering loop by reacting to `onRenderFrame` and `onUpdateFrame` events, where it delegates drawing and updating tasks to specialized behaviors like [EditorGridBehaviour](/src/editor/behaviours/scene-editor/grid-behaviour.md) and [GizmosBoxBehaviour](/src/editor/behaviours/scene-editor/gizmos-behaviour.md). Physics simulation is initialized asynchronously via `startPhysics` only when needed, leveraging `RapierBackend` if available.
- **Side Effects:** The code interacts heavily with external state: it reads/writes to `sessionStorage` via `onEditorSaveInStorage` and `loadFromStorage`. It interacts with the network via `AssetService` when saving or loading scenes (`saveSceneToApi`). It mutates the global state of the editor by setting `(window as any)["omegaEditor"] = this;` in the constructor.
- **Error Handling:** Scene loading catches JSON parsing errors and general loading errors, logging them via `EngineLogger` and hiding the loading indicator. Physics initialization includes a `try...catch` block to handle potential failures when loading the large `RapierBackend`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `angular/core`, `angular/router`.
- **Internal:** [CommonModule](/src/editor/editor.ts.md), [EditorInpector](/src/editor/components/inspectors/inpector-window/inpector.md), [TopBar](/src/editor/components/top-bar/top-bar.md), [SceneTree](/src/editor/components/scene-tree/scene-tree.md), [NewTerrainDialog](/src/editor/components/new-terrain-dialog/new-terrain-dialog.md), [HeightmapTerrainDialog](/src/editor/components/heightmap-terrain-dialog/heightmap-terrain-dialog.md), [AssetExplorerWindow](/src/editor/components/window/window.md), [EngineStatsComponent](/src/editor/components/engine-stats/engine-stats.md), [WorkspaceComponent](/src/editor/components/workspace/workspace.md), [EditorMainMenu](/src/editor/components/editor-main-menu/editor-main-menu.md), [CodeWorkspaceComponent](/src/editor/code-editor/editor/code-editor.component.md), [Canvas](/src/editor/components/canvas/canvas.md), [OmegaLoggerPanelComponent](/src/editor/components/problems-panel/problems-panel.md), [EditorSettings](/src/editor/interfaces/editor-settings.md), [EditorService](/src/editor/services/editor.service.md), [SceneTreeService](/src/editor/services/scene-tree.service.md), [EditorSettingsService](/src/editor/services/editor.settings.md), [EditorStateService](/src/editor/services/editor-state.service.md), [AssetService](/src/editor/api/services/asset.service.md), [LoadingService](/src/app/services/loading.service.md), [EngineQualityService](/src/editor/behaviours/services/engine-quality.service.md).