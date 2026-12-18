# ModelImportDialogComponent (`src/editor/assets/explorer/components/import-dialog/model-import-dialog.ts`)

This component manages the user interface state for reviewing, modifying, and submitting settings for models after an import process.

## Look here to
- How do I update the scale or collider settings for a specific model report draft?
- Where do I find the logic to check if a model's draft settings have changed from the original import?
- How can I trigger a re-import or placement action after modifying model settings?
- What is the flow for assigning a missing texture URI to a specific texture path?

## Not here
- The definition of a model import report outcome: see `ModelImportReport` (from `../../model-import.service`).
- The list of available project images for texture selection: see `FileEntry` (from `../../asset-paths`).
- The global internationalization setup: see [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initializing and Displaying State
1. The component receives `reports` (array of `ModelImportReport[]`), `images` (`FileEntry[]`), and `busy` (`string | null`) via inputs.
2. The internal `drafts` signal maintains a `Map<string, Draft>` storing mutable settings for each model ID.
3. The `failed` computed property filters the input `reports` to count those where `r.error` is true.

### Creating or Retrieving a Draft
1. When a draft is needed, `draft(report)` checks the internal `drafts` map for the model ID.
2. If found, the existing draft is returned; otherwise, a new `Draft` is created using `report.settings` (defaulting scale to 1, collider to 'none', and copying `textureMap`).

### Modifying Draft Settings
1. To update settings, `edit(report, change)` first calls `draft(report)` to get the current state, merges it with `change`, and updates the `drafts` map for the model ID.
2. To map a texture, `pickTexture(report, path, uri)` retrieves the current texture map, updates or deletes the entry based on `uri`, and then calls `edit` to persist the change.

### Submitting Final Settings
1. When `submit(report)` is called, it retrieves the current draft settings.
2. It constructs a `PrefabImportSettings` object, only including non-default values (scale != 1, collider != 'none', or non-empty textureMap).
3. The draft for that model is removed from the internal `drafts` map.
4. The `reimport` output event is emitted with the `report` and the finalized `settings`.

## Changing it
### Adjusting Default Values on Draft Creation
1. Modify the `draft(report)` method to change the default values used when a new draft is created (e.g., changing the default collider from 'none' to 'box').
2. Ensure any related UI logic consuming the draft respects the new default.

### Changing Submission Logic
1. Modify `submit(report)` to alter how `PrefabImportSettings` is constructed (e.g., adding logic to include scale even if it is 1).
2. Verify that the `reimport` output event structure remains compatible with downstream consumers.

## Contracts & pitfalls
- The `draft` method assumes that if `report.settings` is null/undefined, the defaults (`scale: 1`, `collider: 'none'`) are acceptable starting points.
- The `changed(report)` method relies on `JSON.stringify` comparison for `textureMap`; this is sensitive to key ordering if the underlying serialization changes, though it should be stable for simple object comparison.
- The `submit` method explicitly deletes the model ID from `drafts` upon submission; if submission fails downstream, the draft state is lost unless explicitly managed elsewhere.
- The `scaleValue` function enforces that any input value must be finite and greater than 0, defaulting to 1 otherwise.

## Configuration
No configuration.
