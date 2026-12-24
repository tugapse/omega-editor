# SettingsWindow (`src/editor/shell/settings-window/settings-window.ts`)

This component aggregates and displays all settings for the editor, project, and engine within a single window structure.

## Look here to
- change the structure or grouping of settings displayed in the settings window
- add a new settings section (e.g., a new tab or group) to the main settings window
- modify the component's change detection strategy
- find out which specific settings components are loaded into the window

## Not here
- the implementation details of individual settings sections (e.g., how `ProjectSettingsWindow` saves data) ([editor/project/project-settings-window/project-settings-window.md]).
- the logic for managing the currently active settings section ([./settings-section.service]).
- the translation keys used for labels (see [i18n/i18n.md]).

## How it works
### Initialization and Rendering
1. The `SettingsWindow` component initializes by injecting the `SettingsSection` service to retrieve the `current` active section.
2. It defines the `groups` array, which dictates the layout: three main groups ('editor', 'project', 'engine').
3. Each group contains an array of section configurations (`SectionGroup`), specifying the `id`, `label`, and `icon` for the contained sections.
4. The component renders using its template, which utilizes the imported child components (`EngineQualityWindow`, `McpTokensSection`, etc.) based on the defined structure.

## Changing it
### Adding a new Editor Group
1. Define a new `SectionGroup` object containing the desired `label` and an array of sections.
2. Populate the sections array with new section configurations, ensuring the `id` matches a known `SettingsSectionId`.
3. Update the `groups` array within `SettingsWindow` to include the new group definition.

### Adding a new Settings Section
1. Define a new section configuration object (containing `id`, `label`, `icon`) and place it within an existing or new `SectionGroup` in the `groups` array.
2. Ensure the corresponding component for the new `id` is imported into the `@Component` decorator's `imports` array.

## Contracts & pitfalls
- The `groups` array structure dictates the entire UI layout; modifying it changes the user experience fundamentally.
- The component relies on the `SettingsSection` service providing a valid `current` section upon initialization.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning any state changes must trigger change detection explicitly or through inputs/events handled by the child components.

## Configuration
No configuration.
