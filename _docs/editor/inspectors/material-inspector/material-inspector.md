## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| MaterialInspector | /editor/inspectors/material-inspector/material-inspector.ts |

This component is responsible for providing a dedicated inspector panel for editing `ColorMaterial` assets within the editor environment. It manages the display and modification of material properties, including standard parameters and complex texture assignments. Its primary function is to bridge the gap between the editor's UI controls and the underlying `ColorMaterial` data structure.

As a specialized extension of [ObjectInspector](/editor/inspectors/object-inspector/object-inspector.md), the `MaterialInspector` serves as a specialized UI component within the editor's inspection system. It utilizes other specialized inspectors, such as [TextureInspector](/editor/inspectors/texture-inspector/texture-inspector.md), to handle specific property types, ensuring a cohesive and context-aware editing experience for material resources.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| MaterialInspector | Class | Extends ObjectInspector. Manages the display and editing of a `ColorMaterial` instance. |
| onTextureSelected | Method | Handles the selection of a texture for a specific material slot, acquiring the resource and updating the material. |
| onDefaultChanged | Method | Updates a material property value when a change is detected from a standard inspector element. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by accepting a `ColorMaterial` via the `material` input. It overrides `loadProperties` to dynamically inspect the material's keys, separating texture properties from standard properties. It maintains a static `WeakMap` (`held`) to track and manage resource handles for textures assigned to specific materials, preventing memory leaks. Texture selection involves asynchronously acquiring a resource handle via `Resources.for` and updating the material instance.
- **Side Effects:** Mutates the internal state of the `_material` object when properties are changed via `onDefaultChanged` or `onTextureSelected`. It interacts with the editor's resource management system (`Resources.for`) to acquire and release texture handles. It calls `this.updateScene()` upon texture selection.
- **Error Handling:** Catches errors during texture loading (`onTextureSelected`) and logs them to the console using `console.error`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [DefaultInspector](/editor/inspectors/default-inspector/default-inspector.md), [ObjectInspector](/editor/inspectors/object-inspector/object-inspector.md), [TextureInspector](/editor/inspectors/texture-inspector/texture-inspector.md), [TextureSlot](/editor/texture-slot/texture-slot.md), `@editor/scene/texture-refs`