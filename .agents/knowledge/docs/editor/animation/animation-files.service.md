# AnimationFilesService (`src/editor/animation/animation-files.service.ts`)

This service manages the creation, reading, and writing of animation files (`.anim`) within the project context, interacting with asset storage and the editor state.

## Look here to
- How to create a new animation clip file with a specific name and optional initial data.
- Where to find the URI mapping for an animation clip when reading or writing.
- How to update an existing animation clip file so that other systems load the new version.
- What to do if no project is currently open when accessing animation files.

## Not here
- The definition of animation clip data structures: found in `omega-game-engine`.
- The logic for naming conventions and path manipulation: handled by `editor/assets/explorer/asset-paths.ts` ([editor/assets/explorer/asset-paths.md]).
- The mechanism for uploading assets to the backend: handled by `app/api/services/asset.service.ts` ([app/api/services/asset.service.md]).
- The determination of asset kinds: defined in `editor/assets/explorer/asset-kinds.ts` ([editor/assets/explorer/asset-kinds.md]).

## How it works
### Creating a new animation file
1. Call `create(name, from?)`.
2. Determine the correct folder using `KIND.folder!`.
3. Generate a free file name using `AssetPaths.free` based on the input `name`.
4. Construct the file content using `AnimationClipFile.write` (using `from` or an empty clip).
5. Upload the file to the project using `this.sync.own(() => firstValueFrom(this.api.uploadAsset(...)))`.
6. Refresh the asset explorer using `this.explorer.refresh()`.
7. Return the resulting URI and base name.

### Reading an animation file
1. Call `read(uri)`.
2. Extract the asset ID from the URI using `AnimationFilesService.id(uri)`.
3. Fetch the raw text content from the project using `this.api.getTextAssetContent`.
4. Parse the content into `AnimationClipData` using `AnimationClipFile.read`.

### Writing/Updating an animation file
1. Call `write(uri, clip, project?)`.
2. Serialize the `clip` data into text using `AnimationClipFile.write`.
3. Update the raw asset content in the project using `this.sync.own(() => firstValueFrom(this.api.updateRawAssetContent(...)))`.
4. Remove the animation reference from the editor's GL resources using `Resources.for(this.editor.gl).animations.remove(uri)`.

## Changing it
### Modifying the file extension or type
1. Update the definition of `KIND` in `editor/assets/explorer/asset-kinds.ts` ([editor/assets/explorer/asset-kinds.md]).
2. Update the MIME type used in `create` when calling `this.api.uploadAsset` in `src/editor/animation/animation-files.service.ts`.

### Changing how the URI is derived from the asset ID
1. Update the constant `ASSET_URI_PREFIX` in `editor/assets/texture-refs.ts` ([editor/assets/texture-refs.md]).
2. Update the logic in `private static id(uri: string)` within `src/editor/animation/animation-files.service.ts`.

## Contracts & pitfalls
- The `project()` method throws an error if `this.state.activeProject()` is null, meaning file operations require an active project context.
- The `create` method relies on `this.explorer.namesIn(folder)` to ensure a unique name, which must be correctly populated by the explorer service.
- `write` assumes that the URI provided corresponds to an existing asset that can be updated via `this.api.updateRawAssetContent`.
- The `write` method explicitly removes the animation from the editor's GL resources, implying that any system relying on the old version must be aware of this immediate removal.

## Configuration
No configuration.
