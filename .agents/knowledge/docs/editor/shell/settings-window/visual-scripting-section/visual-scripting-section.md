# VisualScriptingSection (`src/editor/shell/settings-window/visual-scripting-section/visual-scripting-section.ts`)

This component renders the UI section within the Editor Settings Window specifically for controlling Visual Scripting build and debug options.

## Look here to
- How do I change the setting that controls whether debug scripts are emitted?
- Where should I modify the logic to clean up debug scripts for a project?
- How is the `emitDebug` state initialized from the current settings?
- What triggers the `clean()` operation on the debug scripts?

## Not here
- The definition of the `EditorSettingsService` or how settings are globally applied ([editor/core/editor.settings.md](/editor/core/editor.settings.md)).
- The implementation details of refreshing the asset explorer ([editor/assets/explorer/assets-explorer.service.md](/editor/assets/explorer/assets-explorer.service.md)).
- The service responsible for managing visual script files and cleaning debug scripts ([editor/visual-script/files/visual-script-files.service.md](/editor/visual-script/files/visual-script-files.service.md)).

## How it works
### Initializing State
1. The component initializes `emitDebug` by reading `this.settings.settings.visualScripting?.emitDebugScripts` from `EditorSettingsService`.
2. `projectId` is derived by checking `this.editorState.activeProject()?.id` from `EditorStateService`.

### Toggling Debug Emission
1. When the checkbox is toggled via `toggle(checked: boolean)`, `emitDebug` is updated.
2. `this.settings.settings.visualScripting` is updated with the new `emitDebugScripts` value.
3. `this.settings.apply()` is called to persist the change.
4. If the toggle is turned off (`!checked`), `clean()` is called.

### Cleaning Debug Scripts
1. `clean()` is called, first retrieving the `projectId` using `this.projectId()`.
2. If a `projectId` exists, `busy` is set to true.
3. `this.files.cleanDebugScripts(projectId)` is awaited.
4. `this.explorer.refresh()` is called to update the asset view.
5. `status` is set to the translated string for cleaned debug scripts.
6. `busy` is set to false in the `finally` block.

## Changing it
### Modifying the Debug Emission Toggle Logic
1. Update the logic within `protected toggle(checked: boolean)` to change how `this.settings.settings.visualScripting` is updated, ensuring `this.settings.apply()` is called correctly.
2. If the cleanup action should not run when toggling off, modify the conditional check: `if (!checked) void this.clean();`.

### Changing the Debug Script Cleanup Process
1. Modify the `protected async clean(): Promise<void>` method.
2. Change the call to `await this.files.cleanDebugScripts(projectId)` to use a different service or parameter structure.
3. Adjust the call to `void this.explorer.refresh()` if the refresh mechanism needs to change.

## Contracts & pitfalls
- The component relies on `EditorSettingsService` having a structure where `settings.settings.visualScripting` exists and is mutable for setting changes.
- The `clean()` method requires a valid `projectId` from `EditorStateService` to execute successfully; otherwise, it exits early.
- The UI is bound to signals (`emitDebug`, `busy`, `status`), so state changes must use `.set()` or `.update()` methods.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning manual state updates via signals are necessary for UI reactivity.

## Configuration
No configuration.
