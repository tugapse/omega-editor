# EditorFooterPanelComponent (`src/editor/shell/footer-panel/footer-panel.ts`)

This component renders the bottom panel of the editor, allowing users to switch between viewing console output and the Asset Explorer via tabs.

## Look here to
- change the default tab shown when the panel initializes if the state is null
- modify the logic for switching between the 'console' and 'assets' views
- find where the footer tab state is persisted to user settings
- see which components are rendered inside the footer panel tabs

## Not here
- The definition of the available tabs: defined as `FooterTab` type.
- The implementation details of the console view: handled by `OmegaLoggerPanelComponent` ([../problems-panel/problems-panel.md](/editor/shell/footer-panel/problems-panel.md)).
- The implementation details of the Asset Explorer: handled by `AssetsExplorerComponent` ([../assets/explorer/assets-explorer.component.md](/editor/assets/explorer/assets-explorer.component.md)).
- The translation keys used for the tab labels: managed by `scoped` from `i18n/i18n.ts` ([../i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Initialization Flow
1. The `EditorFooterPanelComponent` constructor runs.
2. It checks if `this.state.footerTab()` is `null`.
3. If it is `null`, it sets `this.state.footerTab` to the value found in `this.settings.settings.workspace.footerTab`, defaulting to `'console'`.

### Tab Selection Flow
1. A user clicks a tab button, calling `select(tab)`.
2. `this.state.footerTab.set(tab)` updates the component's observable state.
3. `this.settings.settings.workspace.footerTab = tab` updates the in-memory settings object.
4. `this.settings.saveSettings()` persists the new tab selection to storage.

## Changing it
### Changing the default tab on startup
1. Modify the logic inside the `constructor` method.
2. Change the fallback value from `'console'` to the desired default.
3. Ensure the `EditorSettingsService` ([../core/editor.settings.ts](/editor/core/editor.settings.ts)) is correctly injected.

### Changing the persistence mechanism for the footer tab
1. Modify the `select(tab)` method.
2. Change the line `this.settings.saveSettings()` to call a different persistence function if required.
3. Verify that `EditorSettingsService` ([../core/editor.settings.ts](/editor/core/editor.settings.ts)) supports the new persistence method.

## Contracts & pitfalls
- The component relies on `EditorStateService` ([../core/editor-state.service.md](/editor/core/editor-state.service.md)) to hold the current `footerTab` state, which must be mutable via `set()`.
- The component assumes that `EditorSettingsService` ([../core/editor.settings.ts](/editor/core/editor.settings.ts)) correctly manages and persists the `workspace.footerTab` setting.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must flow through the injected services to trigger updates.
- The initial tab selection relies on `this.state.footerTab() ?? 'console'` if the constructor logic fails to set it.

## Configuration
No configuration.
