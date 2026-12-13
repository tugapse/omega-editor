# TextureSlot (`src/editor/inspectors/texture-slot/texture-slot.ts`)

This component acts as a Unity-style texture field within the editor, allowing users to select a texture from the project assets or from textures rendered by scene cameras.

## Look here to
- How to trigger the texture selection modal/dropdown?
- Where is the logic to load textures from the active project assets?
- How to handle dropping an asset file onto the texture slot?
- How to display the correct name for an asset URI instead of its ID?
- How to ensure camera-rendered textures are available for selection?

## Not here
- The definition of `Texture`, `Camera`, or `DraggedAsset`: defined in [editor/scene/texture-refs.ts](/editor/scene/texture-refs.md).
- The mechanism for listing assets by project ID: handled by [app/api/services/asset.service.ts](/app/api/services/asset.service.md).
- The mechanism for loading preview URLs: handled by [editor/services/editor-resource-loader.service.ts](/editor/services/editor-resource-loader.service.md).

## How it works
### Initializing and Displaying State
1. The component initializes by calling `loadAssetNames()` to preload asset names based on the active project.
2. The `activeUri` is determined by prioritizing `textureUri` input over `texture?.textureUri`.
3. The `displayName` is derived from `activeUri`, checking `TextureSlot.assetNames()` for a human-readable name if the URI starts with `asset://`.
4. The `previewUrl` is generated using `resourceLoader.previewUrl()` based on whether the slot is empty (`MISSING_TEXTURE_URI`).

### Opening the Selector
1. Calling `toggle()` sets `isOpen` to true, clears the `search` input, and triggers `loadProjectTextures()` and optionally `loadCameraTextures()`.
2. `loadProjectTextures()` fetches all assets for the active project via `assetService.listAssets()` and populates `projectTextures`.
3. `loadCameraTextures()` inspects `editorService.scene?.objects` to find all `Camera` instances with a `targetTexture` and populates `cameraTextures`.

### Asset Dropping
1. `onDragOver()` and `onDragLeave()` manage the `isDragOver` state, checking for `OMEGA_ASSET_DRAG_TYPE`.
2. `onDrop()` parses the dropped data, validates it using `isTextureAsset()`, remembers the asset name via `TextureSlot.rememberNames()`, and calls `choose()` with the resulting texture choice.

## Changing it
### Modifying Project Asset Loading
1. Update the logic within `loadProjectTextures()` if the asset filtering criteria need to change (e.g., adding file type checks).
2. Ensure that any changes to asset identification or naming conventions are reflected in [app/api/services/asset.service.ts](/app/api/services/asset.service.md) or [editor/scene/texture-refs.ts](/editor/scene/texture-refs.md).

### Changing Camera Texture Source
1. Modify `loadCameraTextures()` if the source of camera objects changes (e.g., if cameras are now stored elsewhere).
2. If the rendering mechanism changes, update the URI generation logic used in `renderTextureUri` within [editor/scene/texture-refs.ts](/editor/scene/texture-refs.md).

## Contracts & pitfalls
- The component relies on `editorState.activeProject()` returning a valid project object when `loadAssetNames()` is called.
- `TextureSlot.assetNames` is a static cache; if the active project changes, `loadAssetNames()` must be called to refresh the map.
- Dropped assets must conform to the structure expected by `isTextureAsset()` in [editor/scene/texture-refs.ts](/editor/scene/texture-refs.md).
- The `textureSelected` output emits `null` if the user explicitly selects "None" or if no valid choice is made.

## Configuration
No configuration.
