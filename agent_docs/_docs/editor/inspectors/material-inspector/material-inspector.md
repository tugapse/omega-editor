## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| MaterialInspector | [src/editor/inspectors/material-inspector/material-inspector.ts](/src/editor/inspectors/material-inspector/material-inspector.ts) |

This component is responsible for providing a detailed, interactive inspection panel specifically for `ColorMaterial` assets within the editor environment. It manages the display of material properties, allowing users to view and modify parameters like color, numbers, and texture assignments associated with a material instance.

It functions as a specialized UI component within the editor's inspection system, extending the base functionality of [ObjectInspector](/src/editor/inspectors/object-inspector/object-inspector.md). It integrates various specialized inspectors, such as [TextureInspector](/src/editor/inspectors/texture-inspector/texture-inspector.md), to handle complex asset types like textures correctly.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `MaterialInspector` | Class | Extends ObjectInspector. Manages the display and modification of a `ColorMaterial` instance. |
| `material` | Input | Setter for the `material` property. Updates the internal state and triggers property loading when a new `ColorMaterial` is assigned. |
| `textureKeys` | Property | An array holding the keys corresponding to texture properties found in the material. |
| `textureOf` | Method | Retrieves the `Texture` object associated with a given texture key from the material. |
| `onTextureSelected` | Method | Handles the selection of a texture for a specific material slot, acquiring the resource handle and updating the material state. |
| `onDefaultChanged` | Method | Updates a primitive property (color, number, boolean) of the material based on input from a property view. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by setting the `_selectedObject` to represent the material. The `loadProperties` method dynamically inspects the `ColorMaterial` object, filtering properties to determine which ones are valid for display. It specifically gathers texture keys by checking both the material's saved JSON structure and the properties identified as 'texture' types. Texture assignment is managed via a static `WeakMap` (`held`) to track and release previously acquired `ResourceHandle`s.
- **Side Effects:** Interacts with the `Resources` service to acquire and release texture resources, which involves asynchronous operations. It also calls `this.updateScene()` upon texture selection, implying interaction with the scene graph.
- **Error Handling:** Catches errors during texture loading (`onTextureSelected`) and logs them to the console using `console.error`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [InpectorTogglePanel](/src/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [DefaultInspector](/src/editor/inspectors/default-inspector/default-inspector.md), [ObjectInspector](/src/editor/inspectors/object-inspector/object-inspector.md), [TextureInspector](/src/editor/inspectors/texture-inspector/texture-inspector.md), [TextureSlot](/src/editor/texture-slot/texture-slot.md), `@editor/scene/texture-refs`