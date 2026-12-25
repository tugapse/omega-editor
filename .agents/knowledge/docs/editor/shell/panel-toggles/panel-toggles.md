# PanelToggles (`editor/shell/panel-toggles/panel-toggles.ts`)

This component renders the interactive buttons that allow users to show or hide various panels around the editor viewport.

## Look here to
- change the list of panels available to toggle visibility
- update the SVG icon area for a specific panel toggle button
- modify the display title for a panel toggle button in different languages
- change the change detection strategy for the PanelToggles component

## Not here
- the logic for managing panel visibility state: handled by [editor/shell/editor-main-menu/panels.service.md](/editor/shell/editor-main-menu/panels.service.md)
- the translation keys used for panel titles: defined in [i18n/i18n.md](/i18n/i18n.md)

## How it works
### Rendering Panel Toggles
1. The `PanelToggles` component initializes by injecting `PanelsService`.
2. It constructs the `buttons` array, which statically defines the `PanelKey`, localized `title`, and SVG `area` for each toggle button.
3. The component renders its template (`panel-toggles.html`) using this static `buttons` array.

## Changing it
### Adding a new panel toggle button
1. Define a new `PanelKey` if necessary (likely in [editor/shell/editor-main-menu/panels.service.md](/editor/shell/editor-main-menu/panels.service.md)).
2. Add a new object to the `buttons` array in `PanelToggles`, providing the new `key`, the localized `title` (using `tr()`), and the desired SVG `area`.
3. Ensure the corresponding panel logic is available via `PanelsService`.

## Contracts & pitfalls
- The `buttons` array is hardcoded; adding new toggles requires modifying this file directly.
- The `area` string must be a valid SVG path for a 16x16 box.
- Relies on `PanelsService` to manage the actual state changes when a button is clicked.

## Configuration
No configuration.
