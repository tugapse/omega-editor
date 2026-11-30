## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TextureInspector** | [src/editor/inspectors/texture-inspector/texture-inspector.ts](/src/editor/inspectors/texture-inspector/texture-inspector.ts) |

This component is responsible for providing a detailed, interactive inspection panel specifically for `Texture` assets within the editor environment. It allows users to view, modify, and manage various properties of a selected texture, such as filtering modes, wrapping modes, and texture parameters, through a structured UI.

It functions as a specialized UI component within the editor's inspection system. It extends [ObjectInspector](/src/editor/inspectors/object-inspector/object-inspector.md) and utilizes various specialized inspectors like [DefaultInspector](/src/editor/inspectors/default-inspector/default-inspector.md) and [EnumInspector](/src/editor/inspectors/enum-inspector/enum-inspector.md) to handle different data types presented by the texture object.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TextureInspector` | Class | Extends ObjectInspector. Manages the display and modification of texture properties. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by setting up internal mappings for texture enums (`TextureFilterMode`, `TextureWrapMode`). It exposes `texture` and `previewUrl` getters to access the underlying texture data and its preview URL, respectively. The `onDefaultChanged` method handles general property updates, triggering a texture rebuild if an enum property is modified. The `onTextureEnumChange` method specifically handles changes to filter or wrap modes, applying the new values and subsequently requesting a canvas resize via `editorService.requestCanvasResize()`.
- **Side Effects:** Mutates the state of the selected `Texture` object via methods like `texture.setMagFilter()`, `texture.setMinFilter()`, etc. It also calls `this.editorService.requestCanvasResize()`, which implies interaction with a global editor service state.
- **Error Handling:** The `onDefaultChanged` method includes a guard clause to ignore events that are instances of `Event`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [EditorResourceLoader](/src/editor/services/editor-resource-loader.service.md), [InpectorTogglePanel](/src/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md), [ObjectInspector](/src/editor/inspectors/object-inspector/object-inspector.md), [DefaultInspector](/src/editor/inspectors/default-inspector/default-inspector.md), [EnumInspector](/src/editor/inspectors/enum-inspector/enum-inspector.md), [DropdownItem](/src/app/components/dropdown/dropdown.md)