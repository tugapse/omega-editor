## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorFooterPanelComponent | [editor/components/footer-panel/footer-panel.ts](/editor/components/footer-panel/footer-panel.ts) |

This component renders the persistent footer panel at the bottom of the editor interface, providing users with access to two primary views: the Console (for logging/output) and the Asset Explorer (for file navigation). It manages the state of which tab is currently active, allowing users to switch between these views via a tab navigation bar.

Architecturally, this component functions as a primary UI container. It relies heavily on dependency injection to access global state management via [EditorStateService](/src/editor/services/editor-state.service.md) and configuration via [EditorSettingsService](/src/editor/services/editor.settings.md). It integrates other specialized UI components, such as [OmegaLoggerPanelComponent](/src/editor/components/problems-panel/problems-panel.md) and [AssetsExplorerComponent](/src/editor/components/asset-explorer/assets-explorer.component.md), to populate the tab body dynamically.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| EditorFooterPanelComponent | Class | Manages the display and state switching of the editor's footer tabs (Console or Assets). |
| tab | Computed Property | Returns the currently active tab type ('console' or 'assets') based on the editor state. |
| select | Method | Sets the active tab to the specified `FooterTab` and persists this choice in both the editor state and settings. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes its state by checking the `EditorStateService` for a saved tab preference; if none exists, it defaults to the value stored in `EditorSettingsService`. The `tab` computed property ensures the UI reflects the current state. The `select` method updates both the transient state and the persistent settings upon user interaction.
- **Side Effects:** Mutates external state by calling `this.state.footerTab.set(tab)` and `this.settings.saveSettings()` when the `select` method is called.
- **Error Handling:** No explicit error handling is implemented; state initialization relies on null checks (`??`) for graceful fallback.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [EditorStateService](/src/editor/services/editor-state.service.md), [EditorSettingsService](/src/editor/services/editor.settings.md), [OmegaLoggerPanelComponent](/src/editor/components/problems-panel/problems-panel.md), [AssetsExplorerComponent](/src/editor/components/asset-explorer/assets-explorer.component.md)