# EditorFooterPanelComponent (`src/editor/shell/footer-panel/footer-panel.ts`)

This component manages the user interface for the editor's bottom panel, allowing switching between Console, Assets Explorer, and Animation views via a tab navigation system.

## Look here to
- change the default tab shown when the editor first loads
- modify which component is displayed when the 'assets' tab is active
- alter the logic for setting the initial footer tab state
- update the available tabs in the footer panel (e.g., add 'debug')

## Not here
- The specific implementation of the console output view ([editor/shell/footer-panel/footer-panel.ts](/editor/shell/footer-panel/footer-panel.md) uses OmegaLoggerPanelComponent).
- The persistence mechanism for editor settings ([editor/core/editor.settings.ts](/editor/core/editor.settings.ts.md)).
- The internal state management of the active tab ([editor/core/editor-state.service.ts](/editor/core/editor-state.service.md)).

## How it works
### Initializing the Footer Panel State
1. The component constructor runs.
2. It checks if `this.state.footerTab()` is `null`.
3. If null, it sets `this.state.footerTab` using the value from `this.settings.settings.workspace.footerTab`, defaulting to `'console'`.

### Selecting a New Tab
1. A user clicks a tab button, calling `select(tab)`.
2. `this.state.footerTab.set(tab)` updates the reactive state.
3. `this.settings.settings.workspace.footerTab = tab` updates the in-memory settings object.
4. `this.settings.saveSettings()` persists the new tab selection to storage.

## Changing it
### Changing the default tab on load
1. Modify the logic within the `constructor` method of `EditorFooterPanelComponent`.
2. Change the fallback value from `'console'` to the desired tab name.
3. If the setting is read from a different location, update the access path in `this.settings.settings.workspace.footerTab`.

### Adding a new tab type
1. Update the `FooterTab` type definition to include the new tab identifier.
2. Add a new `<button>` element to the template, linking it to the `select()` method.
3. Add a corresponding `@if` block in the template to render the new component when the new tab is active.
4. Update the `select()` method to handle the new tab identifier.

## Contracts & pitfalls
- The component relies on `EditorStateService` to hold the current tab state (`footerTab()`).
- The component relies on `EditorSettingsService` to persist the tab state (`settings.settings.workspace.footerTab`).
- The initial state relies on `EditorSettingsService` providing a fallback value of `'console'` if the setting is missing.
- The template uses specific component selectors: `<app-assets-explorer>`, `<editor-animation-panel>`, and `<editor-problems-panel>`.

## Configuration
No configuration.
