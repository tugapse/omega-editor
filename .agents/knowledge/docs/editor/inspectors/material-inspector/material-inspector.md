## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| MaterialInspector | /editor/inspectors/material-inspector/material-inspector.ts |

This component is responsible for providing a detailed, interactive inspection interface specifically for `ColorMaterial` instances within the editor environment. Its primary function is to allow developers to view, modify, and manage the properties associated with a selected material, including standard parameters and texture assignments.

It serves as a specialized inspector component, inheriting from [ObjectInspector](/editor/inspectors/material-inspector/material-inspector.md). It integrates various sub-components like [TextureInspector](/editor/inspectors/material-inspector/material-inspector.md) and [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md) to present a structured view of the material's state, fitting into the editor's property management service layer.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `material` | Input | Setter for the `ColorMaterial` instance being inspected. Triggers property loading. |
| `textureKeys` | Property | An array holding the keys corresponding to texture properties available on the material. |
| `textureOf` | Method | Retrieves the `Texture` object associated with a given texture key from the material. |
| `onTextureSelected` | Method | Asynchronously assigns a chosen texture to a material slot, managing resource handles. |
| `onDefaultChanged` | Method | Updates a specific property of the material based on a change event from a target property. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component loads properties by iterating over the keys of the bound `ColorMaterial` object, filtering for valid properties, and creating corresponding view models. It maintains a set of texture keys by checking both the material's serialized JSON and the properties identified as textures. Texture assignment involves acquiring a resource handle via `Resources.for` and managing the lifecycle of previous handles via a static `WeakMap`.
- **Side Effects:** Interacts with the network/resource system via `Resources.for` to acquire textures. It also mutates the internal state of the bound `ColorMaterial` instance when textures are selected or when `onDefaultChanged` is called.
- **Error Handling:** Catches errors during texture loading (`onTextureSelected`) and logs them using `console.error`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [DefaultInspector](/editor/inspectors/material-inspector/default-inspector/default-inspector.md), [ObjectInspector](/editor/inspectors/material-inspector/object-inspector/object-inspector.md), [TextureInspector](/editor/inspectors/material-inspector/texture-inspector/texture-inspector.md), [TextureSlot](/editor/inspectors/material-inspector/texture-slot/texture-slot.md), [editor/scene/texture-refs.ts](/editor/scene/texture-refs.md)
