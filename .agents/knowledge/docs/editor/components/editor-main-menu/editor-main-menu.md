## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorMainMenu | [editor/components/editor-main-menu/editor-main-menu.ts](/editor/components/editor-main-menu/editor-main-menu.ts) |

This component is responsible for rendering and managing the primary menu structure of the editor application. It provides the user interface elements that allow interaction with core application features, such as settings, window management, and workspace layout adjustments. Its primary responsibility is to translate user clicks on menu items into specific application state changes or service calls.

It functions as a high-level controller within the application's UI layer. It coordinates actions by interacting with various services, including [EditorSettingsService](/editor/services/editor.settings.md) to modify configuration, [WindowService](/editor/services/window.service.md) to open new windows, and [EditorStateService](/editor/services/editor-state.service.md) to change the active view, thereby integrating the menu system with the application's overall state management and presentation logic.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EditorMainMenu` | Class | Manages the main application menu structure. Accepts an array of custom `MenuItem`s via `@Input()` and emits a `menuItemClicked` event when an item is selected. |
| `items` | Input | An array of `MenuItem` objects passed into the component to allow for dynamic menu extension. |
| `menuItemClicked` | Output | Emits the `MenuItem` object that was clicked by the user. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes its default menu structure in `createMenuItems()`, which populates `displayItems` with predefined categories like 'Edit' and 'View'. The `onMenuItemClick` method uses a switch statement to execute logic based on the clicked item's ID. For panel-related clicks, it toggles settings via `EditorSettingsService` and then requests a canvas resize via `EditorService`. For window/view changes, it calls specific service methods or external functions.
- **Side Effects:** Interacts with the network (implied by window opening services), reads/writes to the filesystem (implied by `EditorSettingsService.saveSettings()`), and mutates external/global state via `EditorSettingsService`, `EditorStateService`, and `WindowService`.
- **Error Handling:** No explicit try/catch blocks are present; logic relies on the underlying services to handle operational errors.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:**
    - [MenuItemComponent](/editor/components/editor-main-menu/menu-item/menu-item.md)
    - [WindowService](/editor/services/window.service.md)
    - [SoundMixerComponent](/editor/components/sound-mixer/sound-mixer.md)
    - [SettingsWindow](/editor/components/settings-window/settings-window.md)
    - [EditorSettingsService](/editor/services/editor.settings.md)
    - [CodeWorkspaceComponent](/editor/components/code-editor/editor/code-editor.component.md)
    - [EditorStateService](/editor/services/editor-state.service.md)
    - [EditorService](/editor/services/editor.service.md)
