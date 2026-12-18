# ScriptSettingsService (`src/editor/assets/explorer/script-settings.service.ts`)

This service manages the reading and writing of metadata embedded within script files, determining if an asset qualifies as a script with settings.

## Look here to
- Determine if a specific asset entry should be treated as a script with settings.
- Implement logic to read script metadata from the content of a script file.
- Change how script metadata is persisted into the script file content.
- Check if a desired class name is already in use by another instantiated class.

## Not here
- The definition of script metadata structures: ([code-editor/script-metadata-literal.ts](/code-editor/script-metadata-literal.md)).
- The logic for reading/writing metadata into content: ([code-editor/script-metadata-source.ts](/code-editor/script-metadata-source.md)).
- The core asset content retrieval mechanism: ([app/api/services/asset.service.ts](/app/api/services/asset.service.md)).
- The registry check for existing names: ([editor/core/script-registry.service.ts](/editor/core/script-registry.service.md)).

## How it works
### Determining if an asset is a script
1. Call `ScriptSettingsService.applies(entry)`: This checks if the asset's kind is 'file', type is 'code', its path starts with `SCRIPTS_DIR`, and it is not the entry script itself (`ENTRY_SCRIPT`).

### Loading script settings
1. Call `load(projectId, file)`: This first calls the private `read(projectId, file)` to fetch the raw asset content string.
2. The raw content is passed to `ScriptMetadataSource.read()`.
3. The resulting state is wrapped with the file entry to return `ScriptSettings`.

### Saving script settings
1. Call `save(projectId, file, metadata)`: This first calls the private `read(projectId, file)` to fetch the raw asset content string.
2. The raw content is passed to `ScriptMetadataSource.write()`, using a check on `file.name` to determine if metadata should be written (i.e., if the file does not end in '.js').
3. If `ScriptMetadataSource.write` returns `null`, the save operation fails and returns `false`.
4. Otherwise, `this.api.updateRawAssetContent` is called to persist the new text content.
5. The method returns `true` upon successful update.

### Checking for taken names
1. Call `isTaken(name, own)`: This checks if the provided `name` is different from the script's current `own` name, if `ObjectInstanciator.getDependency(name)` finds a dependency for that name, and if `this.registry.isGone(name)` returns false.

## Changing it
### Modifying the criteria for identifying a script file
1. Update the logic within `ScriptSettingsService.applies(entry)` to change the path prefix or exclude specific file types.
2. Ensure that any consuming code relying on `applies` is aware of the new criteria.

### Changing how metadata is persisted in JS files
1. Modify the condition `!file.name.endsWith('.js')` inside `ScriptSettingsService.save()`.
2. If this condition is changed, ensure that `ScriptMetadataSource.write` handles the new file type expectations correctly.

## Contracts & pitfalls
- The `save` method returns `false` if `ScriptMetadataSource.write` returns `null`, indicating the code cannot be modified by the service.
- `isTaken` relies on `ObjectInstanciator.getDependency(name)` and `this.registry.isGone(name)` being accurate representations of the current state.
- The `save` method's behavior regarding JS files (not writing metadata) is tied to the file name ending in '.js'.

## Configuration
No configuration.
