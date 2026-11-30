## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ShaderInspector** | [editor/inspectors/shader-inspector/shader-inspector.ts](/editor/inspectors/shader-inspector/shader-inspector.ts) |

The `ShaderInspector` component is responsible for providing a detailed, interactive inspection panel specifically for `Shader` assets within the editor environment. It manages the state of a selected shader, allowing users to view and modify its properties, including selecting specific shader source files (fragment and vertex).

This component extends `ObjectInspector` and integrates several other UI and engine components, such as [MaterialInspector](/editor/inspectors/material-inspector/material-inspector.md), [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), and [DropdownComponent](/src/app/components/dropdown/dropdown.md). It acts as a specialized view layer for shader data, translating engine properties into editable UI elements.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ShaderInspector` | Class | Extends `ObjectInspector`. Manages the display and interaction with a `Shader` object. |
| `shader` | Getter/Setter | Provides read/write access to the internal `Shader` instance (`this._shader`). Setting this triggers property loading and populates source file dropdowns. |
| `selectedFrag` | Getter | Returns the `DropdownItem` corresponding to the currently selected fragment shader URI from `this._shaderFraList`. |
| `selectedVert` | Getter | Returns the `DropdownItem` corresponding to the currently selected vertex shader URI from `this._shaderVertList`. |
| `onDefaultChanged` | Method | Handles changes to properties displayed by the default inspector, updating the corresponding property on the `Shader` instance. |
| `onShaderSelected` | Method | Updates the `fragUri` or `vertexUri` of the `Shader` based on the selection from a dropdown, and triggers a shader recompilation. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by extending `ObjectInspector` and overriding the constructor to deny editing of `fragUri` and `vertexUri`. When the `shader` input is set, it populates two lists (`_shaderFraList` and `_shaderVertList`) by iterating over keys found in `ShaderSources.frag` and `ShaderSources.vertex`, filtering out specific tool/function paths and ignored keys. The `loadProperties` method then dynamically builds the property view based on the shader object's keys.
- **Side Effects:** The component mutates the internal state (`this._shader`, `this._properties`). The `onShaderSelected` method calls `this._shader.recompile()`, which represents an interaction with the engine's compilation pipeline.
- **Error Handling:** The `loadProperties` method checks if `this._selectedObject?.property` exists; if not, it sets `this._properties` to an empty array, preventing runtime errors when no object is selected.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [omega-game-engine](/omega-game-engine), [DefaultInspector](/editor/inspectors/default-inspector/default-inspector.md), [MaterialInspector](/editor/inspectors/material-inspector/material-inspector.md), [ObjectInspector](/editor/object-inspector/object-inspector.md), [DropdownComponent](/src/app/components/dropdown/dropdown.md)