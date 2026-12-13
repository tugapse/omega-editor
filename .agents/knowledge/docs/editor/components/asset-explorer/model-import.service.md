# ModelImportService (`src/editor/components/asset-explorer/model-import.service.ts`)

This service handles the process of importing 3D model files (FBX, DAE) into the editor, converting them into reusable prefab assets.

## Look here to
- How to automatically import models upon upload (`autoImport` property).
- How to check if a given file name matches an importable model type.
- How to find an existing prefab associated with a source model file.
- How to execute the full import process for a single model file.
- How to resolve texture paths within a model import operation.

## Not here
- The definition of model import settings (`PrefabImportSettings` is used but defined elsewhere).
- The core logic for converting a model to a prefab (`modelToPrefab` is imported from `omega-game-engine`).
- The underlying asset storage and retrieval mechanisms (`AssetService` is injected).

## How it works
### Importing a single model
1. Check for `projectId` and `gl` availability; if missing, return an error report.
2. Call `prefabFor(model)` to check if an existing prefab exists for the model.
3. If an existing prefab is found and no `settings` are provided, attempt to read the existing prefab's settings via `readPrefab(existing)`.
4. Call `modelToPrefab(gl, ...)` using the model, current settings, and a custom `resolveImage` function which calls `resolveProjectImage(path)`.
5. If `existing` prefab was found: update the existing asset content via `api.updateRawAssetContent` and set `reimported: true` in the report.
6. If no existing prefab: create a new `.prefab` file content, upload it via `api.uploadAsset`, and record the new asset ID/path.
7. Assign results (meshCount, materialCount, etc.) from `modelToPrefab` to the report.
8. Catch any errors during the process and populate the report's `error` field.

### Importing multiple models
1. Iterate over the input array of `models`.
2. For each model, sequentially call `importModel(model)` and collect the resulting `ModelImportReport`.

### Resolving Project Images
1. Normalize the input `path` to use forward slashes.
2. Determine the base name and the full path string from the normalized path.
3. Filter all files in the explorer to find matches based on the base name.
4. Select the "best" match: one whose path ends with the original tail, otherwise select the first match found.
5. Return the asset URI (`asset://${best.id}`) or `undefined`.

## Changing it
### Changing the auto-import behavior
1. Modify the logic within the `get autoImport()` getter to change the default behavior when `localStorage` fails.
2. Modify the logic within the `set autoImport(on: boolean)` setter to change how the boolean is stored in `localStorage`.

### Altering the prefab lookup logic
1. Modify `prefabFor(model)` to change how usages are filtered (e.g., change `u.type === 'prefab' || /\.prefab$/i.test(u.name)`).
2. Modify `prefabFor(model)` to change the path calculation for the expected prefab name using `joinPath` and `splitName`.

## Contracts & pitfalls
- The `importModel` function relies on `this.editor.gl` being available to execute `modelToPrefab`.
- If `projectId` is not available, `readPrefab` will throw an error using `tr('error.no_project_open')`.
- When updating an existing prefab, the service attempts to read its settings; if this fails, it falls back to using default settings for the import.
- The `resolveProjectImage` function assumes that if multiple files match the base name, the one whose path matches the tail is the correct texture source.
- The `autoImport` property relies on `localStorage` being available and functional; failures result in a default behavior (true).

## Configuration
No configuration.
