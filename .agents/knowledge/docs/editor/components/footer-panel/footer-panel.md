# EditorFooterPanelComponent (`src/editor/components/footer-panel/footer-panel.ts`)

This component renders the bottom panel of the editor, providing selectable tabs for either the console (problems panel) or the asset explorer.

## Look here to
- change the default tab displayed when the editor first loads
- modify the logic for switching between the console and asset explorer tabs
- update the visual appearance or structure of the footer panel tabs
- see how the selected tab state is persisted across sessions

## Not here
- The definition of the console panel itself: handled by [OmegaLoggerPanelComponent](/src/editor/components/footer-panel/problems-panel.md).
- The implementation of asset browsing: handled by [AssetsExplorerComponent](/src/editor/components/footer-panel/asset-explorer/assets-explorer.component.md).
- The mechanism for saving global editor settings: handled by [EditorSettingsService](/src/editor/services/editor.settings.md).

## How it works
### Initialization and Default Tab Selection
1. The component is instantiated, injecting `EditorSettingsService` and `EditorStateService`.
2. In the constructor, it checks `this.state.footerTab()`. If it is `null`, it initializes `this.state.footerTab` using the value found in `this.settings.settings.workspace.footerTab`, defaulting to `'console'`.
3. The `tab` computed property determines the currently active tab by reading `this.state.footerTab()`, defaulting to `'console'` if the state is null.

### Tab Selection Flow
1. A user clicks a tab button (e.g., the console button).
2. The `select(tab: FooterTab)` method is called with the target tab ('console' or 'assets').
3. `this.state.footerTab.set(tab)` updates the runtime state.
4. `this.settings.settings.workspace.footerTab = tab` updates the settings object.
5. `this.settings.saveSettings()` persists the new tab selection to storage.

## Changing it
### Changing the initial tab on load
1. Modify the logic within the `constructor` of `EditorFooterPanelComponent`.
2. Adjust the fallback value provided to `this.state.footerTab.set()` if `this.state.footerTab() === null`.
3. Ensure the corresponding default value is set in the configuration managed by [EditorSettingsService](/src/editor/services/editor.settings.md).

### Changing the tab persistence mechanism
1. Modify the `select(tab: FooterTab)` method in `EditorFooterPanelComponent`.
2. Change the call to `this.settings.saveSettings()` to use a different persistence mechanism or save to a different location.

## Contracts & pitfalls
- The component relies on `EditorStateService` to hold the current tab state (`footerTab`).
- The component relies on `EditorSettingsService` to read and write the persistent tab setting (`settings.settings.workspace.footerTab`).
- The tab selection logic must ensure that both the runtime state (`footerTab`) and the persistent settings (`workspace.footerTab`) are updated synchronously in `select()`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be managed via observable/computed properties (`tab()`) to trigger updates.

## Configuration
No configuration.
