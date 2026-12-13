# TerrainLayerTextures (`src/editor/scene/terrain-layer-textures.ts`)

This file manages the synchronization of texture assets for terrain layers, ensuring that textures referenced by URIs are loaded via the editor's resource system and uploaded to WebGL `TextureArray`s.

## Look here to
- determine if a texture URI requires loading through the editor's resource loader
- implement the logic to synchronize `TerrainMaterial` textures when `material.textureVersion` changes
- handle the asynchronous loading and uploading of a single layer texture image
- find the maximum number of terrain layers supported (`MAX_TERRAIN_LAYERS`)

## Not here
- The definition of `TerrainMaterial` or `TextureArray` structures (see `omega-game-engine`).
- The implementation of `ResourceLoader.loadImage` or `builtinTextureUrl` (see `omega-game-engine` or `./texture-refs`).
- The specific logic for asset ID resolution (`assetIdFromUri`).

## How it works
### Syncing Terrain Layer Textures
1. Check if `syncedVersion` for the `material` matches `material.textureVersion`; if so, exit immediately (O(1) optimization).
2. If not synced, update `syncedVersion` for the `material`.
3. Filter `material.layers` to only include up to `MAX_TERRAIN_LAYERS`.
4. Check if any layer requires editor texture loading using `needsEditorTextureLoader` on its albedo or normal URI. If none are custom, exit.
5. Obtain the `TextureArray`s from `material.textures(gl)`.
6. Iterate through layers: if `needsEditorTextureLoader` is true for a URI, call `uploadLayerImage` for that texture slot (albedo or normal).

### Uploading Layer Image
1. Check if `document` is defined; if not, return immediately.
2. Attempt to load the texture using `loader.loadImage(uri)` within a try/catch block; warn on failure and return.
3. Check if `material.textureVersion` still matches `expectedVersion` (bailout if material changed during loading).
4. Create a temporary `canvas` element matching the target texture size.
5. Get the 2D context and draw the loaded image (`img`) onto the canvas.
6. Extract image data using `ctx.getImageData` and set the layer data on the `target` `TextureArray`.
7. Call `target.generateMipmaps()`.
8. Execute `onLoaded?.()` callback.
9. In the `finally` block, close the loaded image resource if it supports closing.

## Changing it
### Modifying Texture Loading Conditions
1. Update `needsEditorTextureLoader` if the criteria for requiring editor loading change, potentially by adjusting how `assetIdFromUri` or `builtinTextureUrl` are called or interpreted.
2. If the definition of "editor-managed URI" changes, update the logic within `needsEditorTextureLoader`.

### Changing Texture Upload Behavior
1. Modify `uploadLayerImage` to change how the image is processed (e.g., resizing, color space conversion).
2. If the material structure changes, update how `material.textures(gl)` is accessed or how `target.setLayer` is called.

## Contracts & pitfalls
- `syncedVersion` relies on `TerrainMaterial` objects being stable references across calls to `syncTerrainLayerTextures`.
- `uploadLayerImage` assumes `target.size` is valid for canvas creation.
- The function relies on the `ResourceLoader` to correctly handle `asset://` and `builtin://` URIs.
- The `onLoaded` callback is executed even if the texture upload fails internally, unless the `try/catch` in `uploadLayerImage` prevents reaching the final steps.

## Configuration
No configuration.
