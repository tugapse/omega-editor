## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TextureInspector** | [src/editor/inspectors/texture-inspector/texture-inspector.ts](/src/editor/inspectors/texture-inspector/texture-inspector.ts) |

This component is responsible for providing a detailed, interactive inspection panel specifically for `Texture` assets within the editor environment. It exposes properties and controls necessary for users to view, modify, and manage the parameters of a selected texture object, such as filtering modes and wrapping settings.

It functions as a specialized UI component that extends the base functionality of [ObjectInspector](/src/editor/inspectors/object-inspector/object-inspector.md). It integrates various sub-inspectors like [DefaultInspector](/src/editor/inspectors/default-inspector/default-inspector.md) and [EnumInspector](/src/editor/inspectors/enum-inspector/enum-inspector.md) to handle different types of texture properties, fitting into the editor's overall property editing architecture.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TextureInspector` | Class | Extends ObjectInspector to provide texture-specific inspection capabilities. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by setting up internal enumerations for texture modes (`minFilter`, `magFilter`, `wrapS`, `wrapT`) using `convertEnumToObject`. It exposes a `previewUrl` getter that utilizes `EditorResourceLoader` to generate a displayable URL for the texture. The `onDefaultChanged` method updates the texture property directly, triggering a texture rebuild if an enum property is modified. The `onTextureEnumChange` method handles specific texture parameter updates (filter or wrap) by calling setter methods on the texture object and subsequently requesting a canvas resize via `editorService`.
- **Side Effects:** Interacts with the editor state by calling `this.texture.rebuild()` and `this.editorService.requestCanvasResize()`. It uses `EditorResourceLoader` to fetch preview URLs.
- **Error Handling:** The `onDefaultChanged` method includes a guard clause to ignore events that are instances of `Event`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [EditorResourceLoader](/src/editor/services/editor-resource-loader.service.md), [InpectorTogglePanel](/src/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md), [ObjectInspector](/src/editor/inspectors/object-inspector/object-inspector.md), [DefaultInspector](/src/editor/inspectors/default-inspector/default-inspector.md), [EnumInspector](/src/editor/inspectors/enum-inspector/enum-inspector.md), [DropdownItem](/src/app/components/dropdown/dropdown.md)