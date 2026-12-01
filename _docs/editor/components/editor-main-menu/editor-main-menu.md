## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EditorMainMenu** | [src/editor/components/editor-main-menu/editor-main-menu.ts](/src/editor/components/editor-main-menu/editor-main-menu.ts) |

This component is responsible for rendering the main menu structure of the editor application, providing users with access to core functionalities like Settings, View options, and various panels. It manages the display of predefined menu items and handles the user interaction when any menu item is clicked.

It functions as a primary UI component within the editor's interface layer. It coordinates actions by interacting with several services, such as [WindowService](/src/editor/services/window.service.md) to open new windows, [EditorSettingsService](/src/editor/services/editor.settings.md) to modify application state, and [EditorStateService](/src/editor/services/editor-state.service.md) to change the active view.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EditorMainMenu` | Class | Manages the editor's main menu structure and handles menu item click events. |
| `items` | Input | An array of `MenuItem` objects passed into the component, allowing external customization of the menu. |
| `menuItemClicked` | Output | An event emitter that fires when a user clicks on any menu item, passing the clicked `MenuItem`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes its menu structure in the constructor by calling `createMenuItems()`. This method populates `displayItems` with standard entries (Edit, View) and merges any externally provided `items`. The `onMenuItemClick` method uses a `switch` statement to execute specific logic based on the `menuItem.id`. For panel-related clicks, it toggles settings and then requests a canvas resize via `editorService.requestCanvasResize()`.
- **Side Effects:** The code mutates external state via `EditorSettingsService` (toggling panel visibility, saving settings) and interacts with external components/services by calling methods on `WindowService` (opening windows), `showDockedAssetExplorer`, and `openEngineQualityWindow`.
- **Error Handling:** No explicit error handling (try/catch blocks) is present in the provided logic.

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