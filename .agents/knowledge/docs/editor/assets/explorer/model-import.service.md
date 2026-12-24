# ModelImportService (`src/editor/assets/explorer/model-import.service.ts`)

This service handles the logic for importing 3D model files (like FBX, DAE, OBJ) into the editor as prefab assets, managing both creation and updating of these assets.

## Look here to
- How to enable or disable automatic prefab creation upon model upload (`autoImport`).
- How to find an existing prefab associated with a model file (`prefabFor`).
- The complete flow for importing a single model, including handling existing prefabs (`importModel`).
- How to resolve texture paths from a model import against existing project assets (`resolveProjectImage`).

## Not here
- The definition of the model import settings structure (`PrefabImportSettings` from `omega-game-engine`).
- The core logic for reading raw asset content from the backend (`AssetService` in [app/api/services/asset.service.md]).
- The state of the editor or the GPU context (`EditorService` in [editor/core/editor.service.md]).
- The definition of the model file entry structure (`FileEntry` from `./asset-paths`).

## How it works
### Importing a single model
1. Check for open project and editor GL context; if missing, return an error report.
2. Call `prefabFor(model)` to check for an existing prefab.
3. If an existing prefab is found, attempt to read its data using `readPrefab(existing)`. If reading fails, import with defaults and overwrite.
4. Call `Prefabs.fromModel(gl, ...)` using the model data and current settings (`s`).
5. If `existing` prefab was found, use `PrefabIdMatch.keepIds` to create the new prefab structure, then update the existing asset content via `api.updateRawAssetContent`.
6. If no existing prefab, create a new JSON asset via `api.uploadAsset` and record its new ID/path.
7. Aggregate results (meshCount, missingTextures, etc.) into the `ModelImportReport`.

### Importing multiple models
1. Iterate through the provided array of `models`.
2. For each model, sequentially call `importModel(model)` and collect the resulting `ModelImportReport`.

## Changing it
### Changing the auto-import persistence key
1. Modify the `AUTO_IMPORT_KEY` constant if a different local storage key is required.
2. Update any UI components that read or write this setting to use the new key.

### Altering the model file extension pattern
1. Modify the `IMPORTABLE_MODEL` regex constant to include or exclude specific file extensions.
2. Update any code that calls `ModelImportService.isImportable(name)` to reflect the change.

## Contracts & pitfalls
- The `importModel` function relies on `this.editor.gl` being available; if it is null, the import fails early.
- If an existing prefab is found but `readPrefab` fails, the system defaults to importing with empty settings and overwrites the old prefab, which might lose custom settings.
- `prefabFor` prioritizes finding a prefab file adjacent to the model file, falling back to the first usage found if the exact path match fails.
- The `resolveProjectImage` function assumes that if multiple assets match the base name, the one whose path ends with the texture path tail is the preferred match.

## Configuration
No configuration.
