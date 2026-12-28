# ProjectSettingsWindow (`src/editor/project/project-settings-window/project-settings-window.ts`)

This component provides the top-level UI container for managing project-wide configurations, serving as the orchestrator for specific setting categories like physics, sprites, and camera settings.

## Look here to
- Add a new category of project settings to the UI
- Modify the layout or styling of the global project settings window
- Change how the project's dimensional type (2D vs 3D) is toggled
- Debug why a specific project setting isn't updating via the `ProjectSettingsService`

## Not here
- Business logic for project settings persistence: handled by [runtime/project-settings.ts](/runtime/project-settings.md).
- Translation string definitions: managed via the `scoped` utility in [i18n/i18n.ts](/i18n/i18n.md).

## How it works
### Rendering the Settings Window
1. The component injects `ProjectSettingsService` to access the current `ProjectDimension` and state.
2. The template delegates rendering to sub-components (`ProjectCamera2DSection`, `ProjectLoadingSection`, etc.) based on the current project state.
3. User interactions in the UI trigger `setDimension()`, which updates the global project state via `ProjectSettingsService.change()`.

## Changing it
### Adding a new settings section
1. Create a new component for the settings group.
2. Register the new component in the `imports` array of `ProjectSettingsWindow`.
3. Add the component selector to the `project-settings-window.html` template.

## Contracts & pitfalls
- Uses `ChangeDetectionStrategy.OnPush`: ensure that any complex state updates rely on immutable changes to the project object within `ProjectSettingsService`.
- The layout is strictly coupled to `settings.scss` for consistent styling across the editor.

## No configuration.
