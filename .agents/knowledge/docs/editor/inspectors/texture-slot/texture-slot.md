# TextureSlot (`src/editor/inspectors/texture-slot/texture-slot.ts`)

This component provides a Unity-style texture field allowing users to select a texture from the project assets, built-in library, or scene cameras, and handles drag-and-drop asset selection.

## Look here to
- How to change the default behavior when no texture is selected (`noneLabel` or `isEmpty`).
- Where to modify the logic for loading textures from the active project assets (`loadProjectTextures`).
- How to enable or disable the inclusion of textures rendered by scene cameras (`showCameraTextures`).
- How to implement custom logic for handling dropped assets (`onDrop`).
- Where to adjust the display name resolution for assets using their IDs (`displayName`).

## Not here
- The core logic for listing assets by project ID is in the asset service ([app/api/services/asset.service.md]).
- The definition of what constitutes a texture asset is in the texture references module ([editor/assets/texture-refs.md]).
- The mechanism for loading preview URLs is handled by the resource loader ([editor/assets/editor-resource-loader.service.md]).

## How it works
### Initializing and Displaying State
1. The component initializes by calling `loadAssetNames()` to populate the static cache mapping asset IDs to filenames based on the current project.
2. The `isEmpty` getter determines if a texture is selected by checking if `activeUri` is null or resolves to 'None' via `TextureRefs.displayName`.
3. The `previewUrl` getter uses `resourceLoader.previewUrl` to generate the thumbnail URL, defaulting to `MISSING_TEXTURE_URI` if `isEmpty` is true.

### Toggling and Loading Textures
1. Calling `toggle(event)` stops propagation, checks the current `isOpen` state, and if closed, sets `isOpen` to true, clears the search term, and calls `loadProjectTextures()` and conditionally `loadCameraTextures()`.
2. `loadProjectTextures()` retrieves the active project ID from `editorState`, calls `assetService.listAssets(projectId)`, filters for textures, updates the static asset name cache via `TextureSlot.rememberNames`, and populates `projectTextures`.
3. `loadCameraTextures()` retrieves objects from `editorService.scene`, filters for `Camera` instances with `targetTexture`, and populates `cameraTextures` using `RenderTexture.uriOf`.

### Handling User Interaction
1. `choose(choice, event)` closes the dropdown and emits the selected `TextureChoice` via `textureSelected`.
2. `onDrop(event)` intercepts drag events, parses the dropped asset, validates it using `TextureRefs.isTexture(asset)`, updates the asset name cache, and calls `choose` with the resulting texture URI.

## Changing it
### Modifying Asset Name Caching
1. Modify the logic within `TextureSlot.rememberNames` if the mapping between asset ID and filename needs a different transformation.
2. Ensure that `loadProjectTextures` and `loadAssetNames` are called when the project context changes, as they rely on `editorState.activeProject()`.

### Changing Texture Loading Sources
1. To add a new source of textures (e.g., from a specific scene object type), modify `loadCameraTextures` to query the relevant objects from `editorService.scene`.
2. To change how project assets are fetched, modify the subscription logic inside `loadProjectTextures` which calls `assetService.listAssets(projectId)`.

## Contracts & pitfalls
- The component relies on `editorState.activeProject()` being available to correctly load asset names and textures.
- The static cache `TextureSlot.assetNames` is shared across instances and must be correctly updated via `TextureSlot.rememberNames` after any asset listing operation.
- Drag-and-drop relies on the data transfer containing the specific `OMEGA_ASSET_DRAG_TYPE` and the payload being parsable as `DraggedAsset`.
- The `displayName` getter assumes that if an ID starts with `asset://`, it is an asset ID that should be looked up in the static cache.

## Configuration
No configuration.
