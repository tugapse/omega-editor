# ProjectSettingsDialog (`src/app/components/home/project-dialogs/project-settings-dialog/project-settings-dialog.ts`)

This component renders the settings dialog for a project, allowing users to switch between general project settings and audio-specific settings without opening the full editor.

## Look here to
- How do I change the default tab displayed when the dialog opens?
- Where do I control the behavior when the user presses the Escape key in this dialog?
- How is the `SettingsProject` service notified when this dialog is shown or closed?
- Which components are rendered inside this dialog, specifically the project and sound tabs?

## Not here
- The implementation details of the Project Settings Window itself: ([editor/project/project-settings-window/project-settings-window.md](/editor/project/project-settings-window/project-settings-window.md)).
- The logic for managing project settings state: ([editor/project/settings-project.service.md](/editor/project/settings-project.service.md)).
- The definition of the `ProjectResponse` model: (../../../../api/models/omega-api.models).
- The translation keys used for the tab labels: ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Initialization and Setup
1. The component initializes by injecting `ToastService` and `SettingsProject` from the environment.
2. In `ngOnInit`, `this.settingsProject.show(this.project().id)` is called to register the dialog's context with the settings service.
3. The component maintains a state (`protected readonly page`) defaulting to 'project'.
4. The component listens for the Escape key press via the host binding, which calls `close()`.

### Closing the Dialog
1. The `close()` method is triggered by the Escape key or explicitly.
2. It first ensures focus is removed from any active HTML element via `document.activeElement.blur()`.
3. It then emits the `closed` output event.
4. In `ngOnDestroy`, `this.settingsProject.show(null)` is called to unregister the dialog context from the settings service.

## Changing it
### Changing the default tab
1. Modify the initial value of `protected readonly page` signal in `ProjectSettingsDialog`.
2. Update the `pages` array if new tabs need to be added, ensuring the corresponding component is imported and added to the template.

### Modifying dialog closing behavior
1. Adjust the host binding on the `@Component` decorator to change the key or event that triggers `close()`.
2. Modify the `close()` method to alter the focus management or the emission of the `closed` output.

## Contracts & pitfalls
- The `project` input must always be provided (`input.required<ProjectResponse>()`).
- The `SettingsProject` service relies on the component calling `show(id)` in `ngOnInit` and `show(null)` in `ngOnDestroy` to maintain correct state.
- The `close()` method assumes `document.activeElement` is an `HTMLElement` before calling `.blur()`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be managed via inputs or signals to trigger updates.

## Configuration
No configuration.
