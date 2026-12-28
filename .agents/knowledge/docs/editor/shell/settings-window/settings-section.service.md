# SettingsSection (`editor/shell/settings-window/settings-section.service.ts`)

This service manages the state of which specific settings page is currently displayed within the Settings window component.

## Look here to
- Change the default settings page shown when the application starts.
- Add a new distinct settings page option to the Settings window.
- Determine which settings page is currently active in the UI.

## Not here
- The UI components that render the settings pages themselves.
- The logic for loading or saving the actual settings values for any section.

## How it works
### Initializing the current section
1. The `SettingsSection` class is instantiated, providing a signal named `current`.
2. The `current` signal is initialized to the default value, `'viewportCamera'`.

## Changing it
### Adding a new settings page
1. Add the new page identifier string to the `SettingsSectionId` union type.
2. Update any components or logic that consume `SettingsSection.current` to handle the new ID.

## Contracts & pitfalls
- The `current` signal must always hold one of the values defined in `SettingsSectionId`.
- Changing the default value requires modifying the initial state of the `current` signal.

## Configuration
No configuration.
