## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TextureSlot** | [src/editor/inspectors/texture-slot/texture-slot.ts](/src/editor/inspectors/texture-slot/texture-slot.ts) |

This component implements a Unity-style texture field UI element, allowing users to select or drop a texture asset into a designated slot. Its primary responsibility is to manage the display of a texture thumbnail, its name, and to handle the logic for opening a texture selection modal, fetching available textures from the project or scene, and emitting the final chosen texture.

It functions as a specialized UI component within the editor interface, relying heavily on injected services like [AssetService](/src/app/api/services/asset.service.md), [EditorStateService](/src/editor/services/editor-state.service.md), and [EditorResourceLoader](/src/editor/services/editor-resource-loader.service.md) to retrieve and manage asset data. It integrates drag-and-drop functionality to allow assets from the Asset Explorer to be dropped directly onto the slot.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TextureSlot` | Class | Manages the texture selection UI, state, and interaction logic for a texture slot. |
| `textureSelected` | EventEmitter | Emits the chosen `TextureChoice` or `null` when the user confirms a selection. |
| `isEmpty` | Getter | Returns `true` if the current texture slot has no URI or if the display name is 'None'. |
| `previewUrl` | Getter | Returns the URL for the texture thumbnail, using a missing texture placeholder if the slot is empty. |
| `displayName` | Getter | Returns the human-readable name of the texture, resolving asset IDs to filenames if available. |
| `filtered(list: TextureChoice[])` | Method | Filters a provided list of `TextureChoice` objects based on the current search term. |
| `toggle(event: MouseEvent)` | Method | Opens the texture selection modal, resets the search, and triggers loading of project and camera textures. |
| `choose(choice: TextureChoice | null, event?: MouseEvent)` | Method | Closes the selection modal and emits the selected texture choice. |
| `onDragOver(event: DragEvent)` | Method | Handles the drag-over event, preventing default behavior and setting the `isDragOver` state. |
| `onDragLeave()` | Method | Sets the `isDragOver` state to false when the drag leaves the component area. |
| `onDrop(event: DragEvent)` | Method | Handles the drop event, parses the dropped asset, validates it as a texture, and selects it. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages state via Angular signals (`isOpen`, `isDragOver`, `isLoading`, `search`, etc.). Texture loading is initiated via `toggle()`, which calls `loadProjectTextures()` (fetching assets from the active project via [AssetService](/src/app/api/services/asset.service.md)) and `loadCameraTextures()` (inspecting scene objects for `Camera` components with `targetTexture`). Asset names are cached statically using `TextureSlot.assetNames` to display friendly names instead of raw URIs.
- **Side Effects:** The component interacts with the network via `AssetService.listAssets()` to fetch project assets and uses `EditorResourceLoader.previewUrl()` to generate preview URLs. It mutates static state (`TextureSlot.assetNames`, `TextureSlot.namesProjectId`) to cache asset names across component instances for the current project.
- **Error Handling:** `loadProjectTextures` handles API errors by setting `isLoading` to false. `onDrop` includes a check using `isTextureAsset(asset)` and logs a warning if the dropped asset is not an image.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [AssetService](/src/app/api/services/asset.service.md), [EditorStateService](/src/editor/services/editor-state.service.md), [EditorResourceLoader](/src/editor/services/editor-resource-loader.service.md), [EditorService](/src/editor/services/editor.service.md), [BUILTIN_TEXTURES](/src/editor/scene/texture-refs.md), [DraggedAsset](/src/editor/scene/texture-refs.md), [isTextureAsset](/src/editor/scene/texture-refs.md), [MISSING_TEXTURE_URI](/src/editor/scene/texture-refs.md), [OMEGA_ASSET_DRAG_TYPE](/src/editor/scene/texture-refs.md), [TextureChoice](/src/editor/scene/texture-refs.md), [textureDisplayName](/src/editor/scene/texture-refs.md), [toAssetUri](/src/editor/scene/texture-refs.md)