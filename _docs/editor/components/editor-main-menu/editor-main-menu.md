## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorMainMenu | [src/editor/components/editor-main-menu/editor-main-menu.ts](/src/editor/components/editor-main-menu/editor-main-menu.ts) |

This component is responsible for rendering and managing the main menu structure of the editor application. It defines the hierarchical structure of application commands (e.g., Edit, View) and handles the logic triggered when a user selects a specific menu item. Its primary function is to act as the central dispatcher for user interface actions originating from the application's main menu bar.

Architecturally, `EditorMainMenu` functions as a high-level UI controller component. It consumes configuration data via `@Input()` and emits events via `@Output()`. It relies heavily on various services—such as [WindowService](/src/editor/services/window.service.md) and [EditorSettingsService](/src/editor/services/editor.settings.md)—to execute side effects like opening new windows, modifying application state, or resizing the canvas.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `items` | Input | An array of `MenuItem` objects passed into the component, allowing external customization of the menu structure. |
| `menuItemClicked` | Output | An event emitter that fires when any menu item within the component is clicked, passing the clicked `MenuItem`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes its default menu structure in `createMenuItems()`, which populates `displayItems` with predefined entries like 'Edit' and 'View'. The `onMenuItemClick` method uses a `switch` statement to route the click based on the `menuItem.id`. For panel-related clicks, it toggles settings and then schedules a canvas resize via `setTimeout`. For other actions, it calls specific service methods to open windows or change editor states.
- **Side Effects:** The component mutates external state via `EditorSettingsService` (toggling panel visibility, saving settings), interacts with the windowing system via `WindowService` (opening `SoundMixerComponent`, `AssetsExplorerComponent`, etc.), and modifies the editor's view state via `EditorStateService`. It also calls `editorService.requestCanvasResize()`.
- **Error Handling:** No explicit exception handling (try/catch blocks) is present in the provided logic.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:**
    - [MenuItem](/src/editor/components/menu-item/menu-item.md)
    - [WindowService](/src/editor/services/window.service.md)
    - [SoundMixerComponent](/src/editor/components/sound-mixer/sound-mixer.md)
    - [SettingsWindow](/src/editor/components/settings-window/settings-window.md)
    - [EngineQualityWindow](/src/editor/components/engine-quality-window/engine-quality-window.md)
    - [AssetsExplorerComponent](/src/editor/components/asset-explorer/assets-explorer.component.md)
    - [EditorSettingsService](/src/editor/services/editor.settings.md)
    - [CodeWorkspaceComponent](/src/editor/components/code-editor/editor/code-editor.component.md)
    - [EditorStateService](/src/editor/services/editor-state.service.md)
    - [EditorService](/src/editor/services/editor.service.md)