# ModelImportService (`src/editor/assets/explorer/model-import.service.ts`)

This service handles the process of importing 3D model files (like FBX or DAE) into the editor as prefab assets, managing both creation and updating of these assets.

## Look here to
- determine if a model file should be automatically converted to a prefab upon upload
- find the existing prefab associated with a model file to update it instead of creating a new one
- understand the flow for importing a single model and receiving a detailed `ModelImportReport`
- see how texture paths from imported models are resolved against existing project assets
- check the conditions under which an import fails (e.g., no project open)

## Not here
- The definition of what constitutes an importable model file extension: see `IMPORTABLE_MODEL` constant.
- The specific logic for reading raw asset content: handled by `AssetService` ([app/api/services/asset.service.md]).
- The core editor state management required for GL context: see `EditorService` ([editor/core/editor.service.md]).
- The mechanism for persisting the auto-import setting: uses `localStorage` directly.

## How it works
### Importing a single model
1. The entry point is `importModel(model, settings?)`.
2. It first checks if a project ID and GL context are available; if not, it returns an error report.
3. It calls `prefabFor(model)` to check for an existing prefab.
4. If an existing prefab is found and no `settings` are provided, it calls `readPrefab(existing)` to retrieve the existing prefab's settings.
5. It calls `Prefabs.fromModel(gl, ...)` using the model data and determined settings (`s`).
6. If `existing` is true, it updates the existing prefab content via `api.updateRawAssetContent` and sets `reimported: true`.
7. If `existing` is false, it creates a new prefab file via `api.uploadAsset` and records the new asset ID.
8. Finally, it populates the `ModelImportReport` with mesh/material/clip counts and missing textures.

### Importing multiple models
1. The entry point is `importModels(models)`.
2. It iterates over the input `models` array, calling `importModel(model)` sequentially for each one.

## Changing it
### Changing the automatic import setting persistence
1. Modify the `autoImport` getter/setter logic in `ModelImportService`.
2. If persistence needs to change from `localStorage` to a different service, update the injection and usage of `localStorage` within `autoImport`.

### Altering the prefab search logic
1. Modify `prefabFor(model)` to change how usage is filtered or how the expected prefab path is constructed.
2. If the search needs to incorporate new usage types, update the filter condition: `users.filter((u) => u.type === 'prefab' || /\.prefab$/i.test(u.name))`.

## Contracts & pitfalls
- The `importModel` function relies on `EditorService.gl` being available for `Prefabs.fromModel` to execute successfully.
- If `readPrefab` fails due to an unreadable prefab, the import proceeds using default settings, overwriting the unreadable prefab.
- `resolveProjectImage` assumes that if multiple files match the base name, the one whose path ends with the texture path tail is the preferred match.
- The `autoImport` setter silently fails if `localStorage` operations throw, meaning the setting might not be persisted.

## Configuration
No configuration.
