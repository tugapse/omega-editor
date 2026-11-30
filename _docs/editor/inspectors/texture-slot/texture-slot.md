## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TextureSlot** | [editor/inspectors/texture-slot/texture-slot.ts](/editor/inspectors/texture-slot/texture-slot.ts) |

This component provides a UI element designed to represent a texture slot, similar to a field in a Unity editor. Its primary responsibility is to allow users to select a texture, either by picking from the project's assets, choosing a built-in texture, or by dragging and dropping an asset from the Asset Explorer. It manages the display of the selected texture's thumbnail and name.

Architecturally, `TextureSlot` functions as a specialized UI component within the editor interface. It relies heavily on services like [AssetService](/src/app/api/services/asset.service.md) and [EditorStateService](/src/editor/services/editor-state.service.md) to fetch available assets and manage the current project context. It communicates selection changes via its `textureSelected` output event.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `label` | Input | The display label for the texture slot (default: 'Texture'). |
| `texture` | Input | The currently selected `Texture` object, which can be `null` or `undefined`. |
| `textureSelected` | Output | Emits a `TextureChoice` or `null` when a texture is chosen or cleared. |
| `isOpen` | Signal | Boolean state indicating if the texture selection dropdown/overlay is open. |
| `isDragOver` | Signal | Boolean state indicating if a drag operation is currently over the component. |
| `isLoading` | Signal | Boolean state indicating if texture assets are currently being loaded. |
| `search` | Signal | String used to filter the list of available textures. |
| `projectTextures` | Signal | Array of `TextureChoice` representing textures available in the current project. |
| `cameraTextures` | Signal | Array of `TextureChoice` representing textures rendered by scene cameras. |
| `isEmpty` | Getter | Returns `true` if the texture is null or if its display name is 'None'. |
| `previewUrl` | Getter | Returns the URL for the thumbnail preview of the current texture, or the missing texture placeholder. |
| `displayName` | Getter | Returns the human-readable name of the texture, resolving asset IDs if possible. |
| `filtered(list: TextureChoice[])` | Method | Filters a provided list of `TextureChoice` objects based on the current `search` signal. |
| `toggle(event: MouseEvent)` | Method | Opens or closes the texture selection interface and initiates texture loading. |
| `choose(choice: TextureChoice | null, event?: MouseEvent)` | Method | Closes the selection interface and emits the chosen texture via `textureSelected`. |
| `onDragOver(event: DragEvent)` | HostListener | Handles the `dragover` event to enable dropping assets. |
| `onDragLeave()` | HostListener | Handles the `dragleave` event to reset the drag-over state. |
| `onDrop(event: DragEvent)` | HostListener | Handles the `drop` event, parsing the dropped asset and selecting it if it is a texture. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages the state of the texture selection UI using signals (`isOpen`, `search`, etc.). It loads project textures via `AssetService.listAssets` when the selection is toggled, and it populates camera textures by inspecting the scene objects via `EditorService.scene`. It maintains a static cache (`assetNames`) to map asset IDs to human-readable filenames for display purposes across the application session.
- **Side Effects:** The code interacts with the network via `AssetService` when loading project assets. It mutates static state (`TextureSlot.assetNames`, `TextureSlot.namesProjectId`) to cache asset names for performance. It also reads the current scene state from `EditorService`.
- **Error Handling:** The `loadProjectTextures` method handles API errors from `AssetService.listAssets` by simply setting `isLoading` to `false`, preventing the UI from hanging indefinitely. The `onDrop` handler includes a warning (`console.warn`) if the dropped asset is not recognized as a texture.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [AssetService](/src/app/api/services/asset.service.md), [EditorStateService](/src/editor/services/editor-state.service.md), [EditorResourceLoader](/src/editor/services/editor-resource-loader.service.md), [EditorService](/src/editor/services/editor.service.md), [BUILTIN_TEXTURES](/src/editor/scene/texture-refs.ts), [DraggedAsset](/src/editor/scene/texture-refs.ts), [isTextureAsset](/src/editor/scene/texture-refs.ts), [MISSING_TEXTURE_URI](/src/editor/scene/texture-refs.ts), [OMEGA_ASSET_DRAG_TYPE](/src/editor/scene/texture-refs.ts), [TextureChoice](/src/editor/scene/texture-refs.ts), [textureDisplayName](/src/editor/scene/texture-refs.ts), [toAssetUri](/src/editor/scene/texture-refs.ts)