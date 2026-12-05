## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ShaderInspector | /editor/inspectors/shader-inspector/shader-inspector.ts |

This component is responsible for providing a dedicated inspection interface for `Shader` objects within the editor environment. It manages the display and modification of shader properties, specifically handling the selection and application of fragment and vertex shader sources.

It functions as a specialized inspector, inheriting from [ObjectInspector](/editor/inspectors/object-inspector/object-inspector.md). It integrates various UI components, such as [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md) and [DropdownComponent](/app/components/dropdown/dropdown.md), to allow users to interact with the shader's configuration parameters.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ShaderInspector` | Class | Extends ObjectInspector. Manages the state and UI for inspecting a Shader object. |
| `shader` | Getter/Setter | Getter returns the current `Shader` instance. Setter accepts a `Shader` instance, initializes internal state, and populates shader source dropdown lists. |
| `selectedFrag` | Getter | Returns the `DropdownItem` corresponding to the currently selected fragment shader URI. |
| `selectedVert` | Getter | Returns the `DropdownItem` corresponding to the currently selected vertex shader URI. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `shader` setter is the primary entry point, which triggers the loading of properties via `loadProperties()`. This method iterates over the shader object's keys, filters them based on validity, and creates property view models using `super.createPropertyViewModel`. The `onShaderSelected` method updates the shader's URI based on the dropdown selection and calls `this._shader.recompile()`.
- **Side Effects:** The component interacts with external state by calling `this._shader.recompile()`, which implies a potential recompilation side effect on the engine's state.
- **Error Handling:** The `loadProperties` method checks if `this._selectedObject?.property` exists; if not, it sets `this._properties` to an empty array, providing a graceful fallback.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [ObjectInspector](/editor/inspectors/object-inspector/object-inspector.md), [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [DefaultInspector](/editor/inspectors/default-inspector/default-inspector.md), [MaterialInspector](/editor/inspectors/material-inspector/material-inspector.md), [DropdownComponent](/app/components/dropdown/dropdown.md)
