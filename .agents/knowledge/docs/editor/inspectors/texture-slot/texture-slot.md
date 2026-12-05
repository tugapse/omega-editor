## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TextureSlot | [editor/inspectors/texture-slot/texture-slot.ts](/editor/inspectors/texture-slot/texture-slot.ts) |

This component provides a user interface element, styled like a Unity texture field, designed to allow users to select or assign a texture to a slot. Its primary responsibility is to manage the display of the currently selected texture—showing a thumbnail and name—and to facilitate the selection process, which can occur via clicking an open dialog or by dragging an asset from the Asset Explorer.

Architecturally, `TextureSlot` functions as a specialized UI component within the editor interface. It relies heavily on several services to fulfill its role: it queries the [EditorStateService](/editor/services/editor-state.service.md) for the active project context, uses the [AssetService](/app/api/services/asset.service.md) to list available assets, and utilizes the [EditorResourceLoader](/editor/services/editor-resource-loader.service.md) to generate preview URLs.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TextureSlot` | Class | Manages the texture selection UI and state. |
| `label` | Input | The display label for the texture slot field. |
| `texture` | Input | The currently assigned `Texture` object, or null/undefined. |
| `textureSelected` | Output | Emits the chosen `TextureChoice` or `null` when selection is finalized. |
| `isEmpty` | Getter | Returns true if no texture URI is present or if the displayed name is 'None'. |
| `previewUrl` | Getter | Returns the URL for the thumbnail preview of the current texture, or the missing texture placeholder. |
| `displayName` | Getter | Returns a user-friendly name for the texture, resolving asset IDs to filenames if possible. |
| `filtered` | Method | Filters a provided list of `TextureChoice` objects based on the current search input. |
| `toggle` | Method | Opens or closes the texture selection dialog, triggering texture loading. |
| `choose` | Method | Closes the dialog and emits the selected texture choice. |
| `onDragOver` | Method | Handles the drag-over event to indicate an asset drop target. |
| `onDragLeave` | Method | Handles the drag-leave event to clear the drag-over visual state. |
| `onDrop` | Method | Handles the asset drop event, parsing the asset and selecting it if it is a texture. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains internal state for the open/closed status of the selection dialog, the current search query, and lists of available textures (project and camera-rendered). It uses static methods (`rememberNames`) to cache asset names across instances for efficient display. Texture loading is initiated when the dialog is toggled, fetching assets from the active project via [AssetService](/app/api/services/asset.service.md).
- **Side Effects:** The component interacts with the network via `AssetService.listAssets` to fetch asset data. It also interacts with the DOM/browser events via `@HostListener` for closing the dialog and handling drag-and-drop operations.
- **Error Handling:** The `loadProjectTextures` method handles errors during asset listing by simply setting `isLoading` to false, preventing the component from freezing on failure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [EditorService](/editor/services/editor.service.md), [AssetService](/app/api/services/asset.service.md), [EditorStateService](/editor/services/editor-state.service.md), [EditorResourceLoader](/editor/services/editor-resource-loader.service.md), [editor/scene/texture-refs.ts](/editor/scene/texture-refs.md)
