## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EditorFooterPanelComponent** | [editor/components/footer-panel/footer-panel.ts](/editor/components/footer-panel/footer-panel.ts) |

This component is responsible for rendering the bottom panel of the editor interface, which functions as a tabbed view. It allows the user to switch between two primary views: a console panel (for logging/output) and an Assets Explorer panel (for file navigation). Its primary responsibility is managing the state of which tab is currently active and ensuring the selected tab persists across sessions.

This component acts as a presentation layer controller within the editor's UI architecture. It consumes state management services, specifically [EditorStateService](/editor/components/footer-panel/editor-state.service.md) and [EditorSettingsService](/editor/components/footer-panel/editor.settings.md), to determine the active tab and persist user preferences. It integrates other UI components like [OmegaLoggerPanelComponent](/editor/components/footer-panel/problems-panel/problems-panel.md) and [AssetsExplorerComponent](/editor/components/footer-panel/asset-explorer/assets-explorer.component.md) based on the current tab selection.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EditorFooterPanelComponent` | Class | Manages the display and state switching of the editor's bottom panel tabs. |
| `tab()` | Computed Property | Returns the currently active tab ('console' or 'assets'), defaulting to 'console' if no state is set. |
| `select(tab: FooterTab)` | Method | Sets the active tab to the provided `FooterTab` and persists this selection in the editor settings. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by checking the `EditorStateService` for a saved tab preference. If none exists, it defaults to the value stored in `EditorSettingsService`. The `tab()` computed property reads the current state, and the `select()` method updates both the in-memory state and the persistent settings.
- **Side Effects:** The component interacts with the `EditorSettingsService` to read initial settings and to write/save the selected tab when `select()` is called.
- **Error Handling:** No explicit exception handling is shown; initialization relies on the services providing sensible defaults.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [EditorStateService](/editor/components/footer-panel/editor-state.service.md), [EditorSettingsService](/editor/components/footer-panel/editor.settings.md), [OmegaLoggerPanelComponent](/editor/components/footer-panel/problems-panel/problems-panel.md), [AssetsExplorerComponent](/editor/components/footer-panel/asset-explorer/assets-explorer.component.md)
