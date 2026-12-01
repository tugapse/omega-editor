## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ShaderInspector | [src/editor/inspectors/shader-inspector/shader-inspector.ts](/src/editor/inspectors/shader-inspector/shader-inspector.ts) |

The `ShaderInspector` component is responsible for providing a dedicated UI panel to inspect and modify properties of a `Shader` object within the editor environment. It manages the selection of specific shader source files (fragment and vertex) from predefined lists and exposes the shader's properties for editing via the `ObjectInspector` framework.

This component extends `ObjectInspector` to specialize its inspection logic for shader assets. It integrates several other UI components, such as [MaterialInspector](/src/editor/inspectors/material-inspector/material-inspector.md), [InpectorTogglePanel](/src/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), and [DropdownComponent](/src/app/components/dropdown/dropdown.md), to present the shader's data model to the user within the editor's property panel.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ShaderInspector` | Class | Extends `ObjectInspector`. Manages shader properties, handles shader selection, and populates property views based on the bound `Shader` object. |
| `shader` | Getter/Setter | Provides read/write access to the bound `Shader` instance. Setting this triggers property loading and source list population. |
| `selectedFrag` | Getter | Returns the `DropdownItem` corresponding to the currently selected fragment shader URI from the internal list. |
| `selectedVert` | Getter | Returns the `DropdownItem` corresponding to the currently selected vertex shader URI from the internal list. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by overriding `loadProperties` to display properties of the bound `Shader`. The `shader` setter is crucial; when a new `Shader` is assigned, it populates internal lists (`_shaderFraList`, `_shaderVertList`) by iterating over keys in `ShaderSources.frag` and `ShaderSources.vertex`, filtering out specific ignored keys and paths. It maintains references to the selected fragment and vertex URIs. The `onShaderSelected` method updates the shader object with the selected URI and calls `this._shader.recompile()`.
- **Side Effects:** Mutates the internal state of the `Shader` object when `onDefaultChanged` or `onShaderSelected` methods are called, effectively modifying the shader asset. It also calls `this._shader.recompile()`, which implies an external compilation process is triggered.
- **Error Handling:** The `loadProperties` method includes a check (`if (!this._selectedObject?.property)`) to gracefully handle cases where the bound property is null or undefined, setting `this._properties` to an empty array.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [InpectorTogglePanel](/src/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [omega-game-engine](/omega-game-engine), [DefaultInspector](/src/editor/inspectors/default-inspector/default-inspector.md), [MaterialInspector](/src/editor/inspectors/material-inspector/material-inspector.md), [ObjectInspector](/src/editor/object-inspector/object-inspector.md), [DropdownComponent](/src/app/components/dropdown/dropdown.md)