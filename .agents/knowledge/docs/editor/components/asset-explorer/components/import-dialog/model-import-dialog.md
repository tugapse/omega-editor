# ModelImportDialogComponent (`src/editor/components/asset-explorer/components/import-dialog/model-import-dialog.ts`)

This component manages the user interface for reviewing and modifying import settings for models after they have been processed by the model import service.

## Look here to
- How to trigger a re-import of a model with modified settings
- Where to adjust the default scale or collider settings for an imported model
- How to allow users to select replacement images for missing textures
- How to determine if a model's current draft settings differ from its original import settings
- Where to find the list of models that failed the import process

## Not here
- The definition of the import settings structure: `PrefabImportSettings` is defined in `omega-game-engine`.
- The list of models that were imported: This is provided via the `reports` input from `ModelImportReport[]`.
- The logic for finding missing textures: This is derived from `ModelImportReport.missingTextures`.

## How it works
### Initializing Drafts
1. The component receives `reports` (an array of `ModelImportReport`) via input.
2. For each report, the `draft(report: ModelImportReport)` method is called to create a draft state, defaulting scale to 1, collider to 'none', and copying existing textures from `report.settings.textureMap`.
3. The component maintains these drafts in the private `drafts` signal (a Map keyed by model ID).

### Editing Settings
1. To modify settings, `edit(report: ModelImportReport, change: Partial<Draft>)` is called, which merges the provided `change` into the existing draft for the model ID and updates the `drafts` signal.
2. To fix a missing texture, `pickTexture(report: ModelImportReport, path: string, uri: string)` is called, which updates the `textureMap` in the draft based on whether a `uri` is provided, then calls `edit`.

### Submitting Changes
1. When `submit(report: ModelImportReport)` is called, the current draft is retrieved.
2. A new `PrefabImportSettings` object is constructed, only including settings (scale, collider, textureMap) if they differ from the defaults (scale != 1, collider != 'none', textureMap is not empty).
3. The draft for the model is removed from the `drafts` map.
4. The `reimport` output event is emitted, containing the original `report` and the finalized `settings`.

## Changing it
### Modifying default scale behavior
1. Update the `draft(report: ModelImportReport)` method to change the default value used for `report.settings.scale ?? 1`.
2. If the default needs to be conditional, update the logic within `draft` to check other properties of `ModelImportReport`.

### Changing how settings are finalized for re-import
1. Modify the `submit(report: ModelImportReport)` method.
2. Adjust the conditional checks (`if (d.scale !== 1)`, etc.) to include or exclude specific settings from the final `settings` object emitted via `reimport`.

## Contracts & pitfalls
- The `reports` input must always be provided.
- The `draft` method relies on `report.settings` containing valid structures for scale, collider, and textureMap, or it defaults them.
- The `changed` method relies on `JSON.stringify` comparison for `textureMap`, which is sensitive to key ordering if the underlying implementation changes how it serializes maps.
- The `submit` method removes the model ID from `drafts` after emitting `reimport`, meaning subsequent calls to `edit` or `pickTexture` for that model ID will fail to find a draft.

## Configuration
No configuration.
