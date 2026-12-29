# ModelImportService (`src/editor/assets/explorer/model-import.service.ts`)

This service handles the process of reading 3D model files (like FBX, GLB) and converting them into usable prefab assets within the editor environment.

## Look here to
- How to check if a file name matches an importable 3D model extension?
- How to find an existing prefab associated with a model file?
- What steps are needed to import a single model, including updating existing prefabs?
- Where is the logic for resolving texture paths against project assets?
- How to enable or disable automatic prefab creation upon model upload?

## Not here
- The definition of a model import report structure: found in the `ModelImportReport` interface within this file.
- The implementation of asset reading/writing: handled by `AssetService` ([app/api/services/asset.service.md]).
- The core editor state management: provided by `EditorService` ([editor/core/editor.service.md]).
- Internationalization strings: managed by `i18n` ([i18n/i18n.md]).

## How it works
### Importing one model
1. Check if a project ID and editor GL context are available; if not, return an error report.
2. Call `prefabFor(model)` to check for an existing prefab.
3. If an existing prefab is found, call `readPrefab(existing)` to get its data; if this fails, proceed with defaults.
4. Construct the import settings (`s`), prioritizing provided settings or existing prefab settings.
5. Call `Prefabs.fromModel(gl, ...)` using the model data and settings to generate the prefab result.
6. If `existing` prefab was found, call `PrefabIdMatch.keepIds(previous, result.prefab)` to maintain scene references, then update the existing asset via `api.updateRawAssetContent`.
7. If no existing prefab, create a new file by serializing the prefab data and calling `api.uploadAsset`.
8. Populate the `ModelImportReport` with results from `result` (mesh/material/clip counts, missing textures).
9. Return the final `ModelImportReport`.

### Importing multiple models
1. Iterate over the input `models` array.
2. For each model, sequentially call `importModel(model)` and collect the resulting `ModelImportReport`.

## Changing it
### Modifying the autoImport toggle behavior
1. Change the logic within `get autoImport` or `set autoImport` in `ModelImportService`.
2. Ensure any consuming component respects the `localStorage` key `omega.assetExplorer.autoImportModels`.

### Changing how existing prefabs are updated
1. Modify the logic inside `importModel` where `existing` is true.
2. Adjust how `previous` prefab settings are merged into `report.settings` when `settings` is not provided.

## Contracts & pitfalls
- The `importModel` function requires an active project ID and an initialized GL context (`this.editor.gl`) to proceed; otherwise, it fails early.
- `readPrefab` throws if no project is open or if the asset content is not valid JSON/PrefabData.
- When updating an existing prefab, `PrefabIdMatch.keepIds` is used to ensure scene instances retain their references, which must be respected.
- The `resolveProjectImage` function assumes that if multiple files match the base name, the one whose path ends with the texture path suffix is the best match.

## Configuration
No configuration.
