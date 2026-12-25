# SettingsSectionService (`editor/shell/settings-window/settings-section.service.ts`)

This service manages the state of which specific settings page is currently displayed within the Settings window.

## Look here to
- How do I change the default settings page shown when the Settings window opens?
- Where is the list of available settings pages defined for the Settings window?
- How can I programmatically change the active settings section from within the application?

## Not here
- The implementation details of any individual settings page (e.g., 'viewportCamera' or 'mcpTokens').
- The UI components that consume the `current` signal to render the correct view.

## How it works
### Initializing the Settings Section State
1. The `SettingsSection` class is instantiated as a root-provided service.
2. The `current` signal is initialized to `'viewportCamera'`, setting the initial active settings page.

## Changing it
### Adding a new settings page
1. Add the new page identifier to the `SettingsSectionId` union type.
2. Update any components or logic that consume `SettingsSection.current` to handle the new ID.

## Contracts & pitfalls
- The `current` signal must always hold one of the values defined in `SettingsSectionId`.
- Changing the `current` signal dictates which specific settings view is rendered by consuming components.

## Configuration
No configuration.
