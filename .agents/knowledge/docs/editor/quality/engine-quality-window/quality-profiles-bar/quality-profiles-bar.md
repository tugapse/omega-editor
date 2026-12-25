# QualityProfilesBar (`src/editor/quality/engine-quality-window/quality-profiles-bar/quality-profiles-bar.ts`)

This component manages the UI elements for viewing, creating, renaming, removing, and setting default quality profiles for the project.

## Look here to
- How do I trigger a full refresh of the assets explorer after creating a new quality profile?
- Where is the logic to copy the currently selected quality profile to create a new one?
- How can I change the default device settings (desktop/mobile) for the project quality?
- What is the flow for deleting a quality profile, including the confirmation step?
- How is the initial list of available quality profiles populated or accessed?

## Not here
- The core logic for creating, adding, renaming, or removing profiles resides in the service ([editor/quality/project-quality.service.md](/editor/quality/project-quality.service.md)).
- The UI structure and styling are defined in the associated HTML and SCSS files.
- The confirmation dialog implementation is handled by ([app/services/confirmation.service.md](/app/services/confirmation.service.md)).
- The asset explorer refresh mechanism is defined in ([editor/assets/explorer/assets-explorer.service.md](/editor/assets/explorer/assets-explorer.service.md)).

## How it works
### Initializing and Refreshing
1. The component initializes by injecting `ProjectQualityService`, `AssetsExplorerService`, and `ConfirmationService`.
2. Calling `create()` first calls `this.quality.create()` to ensure profiles are loaded/created, followed by `this.explorer.refresh()` to update the asset view.

### Adding a New Profile
1. `add()` retrieves the currently selected profile using `this.quality.selected()`.
2. If a profile exists, `this.quality.add()` is called to copy it, using the selected profile's overrides.
3. If no profile is selected, `this.quality.add()` is called to create a generic new profile.

### Removing a Profile
1. `remove()` checks if a profile name exists via `this.quality.selected()?.name`.
2. If a name exists, it triggers a confirmation via `this.confirmation.confirm()`.
3. If the user confirms (`ok` is true) AND the selected profile name matches the name being removed, `this.quality.remove()` is called.

### Setting Start With Device
1. `startWith()` accepts a device type ('desktop' or 'mobile') and an event.
2. It calls `this.quality.startWith()`, passing the device and the value from the target HTMLSelectElement.

## Changing it
### Modifying Profile Creation/Copying Logic
1. Update the logic within `add()` to change how the source profile is determined or how the new profile is initialized.
2. If the logic relies on the selected profile's overrides, ensure the structure passed to `this.quality.add()` matches the expected input of ([editor/quality/project-quality.service.md](/editor/quality/project-quality.service.md)).

### Changing Profile Deletion Behavior
1. Modify `remove()` to change the condition under which deletion proceeds (e.g., removing the check `this.quality.selected()?.name === name`).
2. If the confirmation message needs updating, modify the translation key used in `tr('question.delete', { name })`.

## Contracts & pitfalls
- The `remove()` method relies on the selected profile name remaining consistent between the check and the execution of `this.quality.remove()`.
- The `rename()` method assumes the input event target is an `HTMLInputElement` and that `this.quality.rename()` returns a boolean indicating success.
- `ChangeDetectionStrategy.OnPush` is used, meaning state changes must be managed explicitly via service calls to trigger UI updates.

## Configuration
No configuration.
