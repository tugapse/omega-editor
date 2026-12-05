## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TextureInspector | [editor/inspectors/texture-inspector/texture-inspector.ts](/editor/inspectors/texture-inspector/texture-inspector.ts) |

This component is responsible for providing a dedicated user interface panel within the editor environment to inspect and modify the properties of a selected `Texture` asset. It encapsulates the logic necessary to bind UI controls to the texture's underlying properties, such as filtering modes and wrapping modes.

It functions as a specialized inspector component, inheriting from [ObjectInspector](/editor/inspectors/object-inspector/object-inspector.md). It integrates various sub-components like [InpectorTogglePanel](/editor/inspectors/texture-inspector/inpector-toggle-panel/inpector-toggle-panel.md), [ObjectInspector](/editor/inspectors/object-inspector/object-inspector.md), and [EnumInspector](/editor/inspectors/enum-inspector/enum-inspector.md) to render the specific controls required for texture manipulation.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `texture` | Getter | Returns the `Texture` object associated with the currently selected object property. |
| `previewUrl` | Getter | Generates a usable URL for displaying the texture preview using the `EditorResourceLoader`. |
| `onDefaultChanged` | Method | Handles changes from default property inspectors, updating the texture property and triggering a rebuild if the property is an enum. |
| `onTextureEnumChange` | Method | Handles changes specifically related to texture wrapping or filtering modes, updating the texture parameters and requesting a canvas resize. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by mapping texture enums (`TextureFilterMode`, `TextureWrapMode`) into internal enum structures. It overrides property handling to specifically manage texture properties, ensuring that changes to enum-based properties trigger a texture rebuild. The `previewUrl` getter utilizes the injected `EditorResourceLoader` to resolve asset URIs into displayable URLs.
- **Side Effects:** Interacts with the network/resource system via `EditorResourceLoader` to generate preview URLs. It also calls `this.editorService.requestCanvasResize()` in `onTextureEnumChange`, implying interaction with a global editor service state.
- **Error Handling:** The `onDefaultChanged` method includes a guard clause to ignore events that are instances of `Event`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [editor/services/editor-resource-loader.service.ts](/editor/services/editor-resource-loader.service.ts), [editor/inspectors/object-inspector/object-inspector.md](/editor/inspectors/object-inspector/object-inspector.md), [editor/inspectors/texture-inspector/inpector-toggle-panel/inpector-toggle-panel.md](/editor/inspectors/texture-inspector/inpector-toggle-panel/inpector-toggle-panel.md), [editor/inspectors/enum-inspector/enum-inspector.md](/editor/inspectors/enum-inspector/enum-inspector.md), [app/components/dropdown/dropdown.md](/app/components/dropdown/dropdown.md)
