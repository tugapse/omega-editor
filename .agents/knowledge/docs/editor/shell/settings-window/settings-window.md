# SettingsWindow (`editor/shell/settings-window/settings-window.ts`)

This component aggregates and displays all configuration settings for the editor, including editor, project, and engine-specific options, organized into distinct groups.

## Look here to
- determine which settings sections are available in the main settings window
- modify the grouping or ordering of settings sections (e.g., moving 'viewportCamera' to a different group)
- change the default set of sections loaded into the `SettingsWindow`
- understand how the `SettingsSection` service provides the current active section state

## Not here
- the implementation details of individual settings sections (e.g., how `ProjectSettingsWindow` saves data) ([editor/project/project-settings-window/project-settings-window.md]).
- the logic for handling audio-specific settings ([editor/audio/project-sound-window/project-sound-window.md]).
- the logic for input configuration ([editor/project/input-settings/input-settings-page.md]).
- the translation keys used for labels and titles ([i18n/i18n.md]).

## How it works
### Initialization and Structure
1. The `SettingsWindow` component initializes by injecting the `SettingsSection` service to retrieve the `current` active section.
2. It defines a static structure, `groups`, which dictates the layout of the settings window, containing labels and arrays of section definitions (`SectionGroup`).
3. The component renders its template (`settings-window.html`), which uses the defined `groups` to present the available settings sections.

## Changing it
### Adding a new top-level settings group
1. Define a new `SectionGroup` object, including a `label` (using `tr()` for translation).
2. Populate the `sections` array within the new group with objects defining the `id`, `label`, and `icon` for each new section.
3. Insert the new group into the `protected readonly groups` array in the desired position.

### Adding a new settings section to an existing group
1. Identify the target group within `protected readonly groups`.
2. Append a new section object (containing `id`, `label`, `icon`) to that group's `sections` array.
3. Ensure the new section ID corresponds to an existing implementation component (e.g., `EngineQualityWindow`).

## Contracts & pitfalls
- The structure of `protected readonly groups` dictates the UI layout; modifying this array directly changes the navigation structure.
- The component relies on `inject(SettingsSection).current` to reflect the currently active setting, which is managed externally by the `SettingsSection` service.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning UI updates relying on external state changes must trigger change detection explicitly or via input binding.

## Configuration
No configuration.
