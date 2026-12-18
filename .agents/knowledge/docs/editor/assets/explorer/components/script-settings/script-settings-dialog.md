# ScriptSettingsDialog (`src/editor/assets/explorer/components/script-settings/script-settings-dialog.ts`)

This component manages the user interface for editing the metadata settings of a script asset, allowing users to modify properties like name and description before saving.

## Look here to
- How do I trigger the save action for the script settings?
- Where is the logic to check if a proposed script name is already in use?
- How can I programmatically close the settings dialog?
- What are the valid `ClassType` values this dialog handles?

## Not here
- The definition of `ScriptMetadata` structure: see [code-editor/script-metadata-literal.md](/code-editor/script-metadata-literal.md).
- The service responsible for checking name uniqueness: `ScriptSettingsService`.
- The internationalization keys used for error messages: [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initializing and Displaying Settings
1. The component receives required `ScriptSettings` via the `settings` input and an optional `busy` input.
2. The `saved` computed signal determines the initial metadata to display, only if `state.kind` is 'ready' or 'missing'.
3. The `draft` linked signal initializes with the value of `saved()`.
4. The `nameError` computed signal checks if the draft name is empty or if `this.scripts.isTaken()` returns true for the proposed name against the saved name.
5. The `renamed` computed signal checks if the script is 'ready' and if the draft name differs from the saved name.

### Submitting Changes
1. The `submit` method is called upon form submission.
2. It checks if a draft exists, if `nameError()` is false, and if `busy()` is false.
3. If valid, it emits the final, trimmed `ScriptMetadata` via the `save` output.

### Handling Escape Key
1. The `onKey` host listener intercepts keyboard events.
2. If the key pressed is 'Escape' and the component is not busy, it emits the `closed` output.

## Changing it
### Modifying the allowed script types
1. Update the `protected readonly types` array within `ScriptSettingsDialog`.
2. Ensure any consuming logic that relies on this list is updated to reflect the new types.

### Changing the save payload structure
1. Modify the object construction within the `submit` method, ensuring the emitted `ScriptMetadata` matches the expected structure.
2. Verify that the consuming component correctly handles the emitted `ScriptMetadata` from the `save` output.

## Contracts & pitfalls
- The component relies on `this.settings().state.kind` being 'ready' or 'missing' for `saved` to return non-null metadata.
- The `submit` method requires the name and path in the draft to be trimmed before emitting.
- The `nameError` computation relies on `this.scripts.isTaken` being accurate against the current state.
- The `onKey` listener explicitly stops propagation to prevent interference from the explorer behind.

## Configuration
No configuration.
