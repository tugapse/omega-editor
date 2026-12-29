# ScriptSettingsService (`src/editor/assets/explorer/script-settings.service.ts`)

This service manages the reading and writing of metadata embedded within script files, determining if an asset qualifies as a script with settings.

## Look here to
- determine if a specific asset entry should be treated as a script with settings
- implement logic to load script metadata from the content of a script file
- implement logic to save script metadata back into a script file's content
- check if a given class name is already in use by another instantiated class
- understand how script settings are persisted across project saves

## Not here
- The definition of what constitutes script metadata: see [code-editor/script-metadata-literal.ts](/code-editor/script-metadata-literal.md).
- The mechanism for reading raw asset content: see [app/api/services/asset.service.ts](/app/api/services/asset.service.md).
- The logic for tracking registered script names: see [editor/core/script-registry.service.ts](/editor/core/script-registry.service.md).

## How it works
### Determining if an asset is a script
1. Call `ScriptSettingsService.applies(entry)`: This checks if the asset is a file, has 'code' type, its path matches a script location defined in [code-editor/script-paths.ts](/code-editor/script-paths.md), and it is not the main entry script.

### Loading script settings
1. Call `load(projectId, file)`: This first calls the private `read(projectId, file)` method to fetch the raw text content of the file via `AssetService`.
2. The raw text is passed to `ScriptMetadataSource.read()`.
3. The result is wrapped into a `ScriptSettings` object containing the file entry and the parsed `ScriptMetadataState`.

### Saving script settings
1. Call `save(projectId, file, metadata)`: This first calls the private `read(projectId, file)` method to fetch the raw text content.
2. The raw text, the provided `metadata`, and a check on the file extension (`!file.name.endsWith('.js')`) are passed to `ScriptMetadataSource.write()`.
3. If `ScriptMetadataSource.write()` returns `null`, the save operation fails and returns `false`.
4. Otherwise, the resulting text is updated in the asset using `AssetService.updateRawAssetContent()`.
5. The method returns `true` upon successful update.

## Changing it
### Modifying the script path detection
1. Update the logic within `ScriptSettingsService.applies()` to include new directory patterns or exclude existing ones.
2. Ensure that any changes to path logic are reflected in [code-editor/script-paths.ts](/code-editor/script-paths.md) if that service is used for defining paths.

### Changing how metadata is serialized/deserialized
1. Modify the logic inside `ScriptMetadataSource.read()` or `ScriptMetadataSource.write()` within [code-editor/script-metadata-source.ts](/code-editor/script-metadata-source.ts).
2. If the serialization format changes, ensure that the `ScriptMetadata` structure in [code-editor/script-metadata-literal.ts](/code-editor/script-metadata-literal.ts) is updated to match.

## Contracts & pitfalls
- `save()` returns `false` if `ScriptMetadataSource.write()` returns `null`, indicating the code cannot be modified programmatically (e.g., due to manual edits).
- The `isTaken()` method relies on `ObjectInstanciator.getDependency(name)` being accurate and `this.registry.isGone(name)` correctly reflecting the current state in [editor/core/script-registry.service.ts](/editor/core/script-registry.service.md).
- The `save()` method only updates the asset if the file extension is not `.js`.

## Configuration
No configuration.
