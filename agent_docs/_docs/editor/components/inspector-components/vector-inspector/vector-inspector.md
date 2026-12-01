## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **VectorInspector** | [editor/components/inspector-components/vector-inspector/vector-inspector.ts](/editor/components/inspector-components/vector-inspector/vector-inspector.ts) |

This component is responsible for providing a user interface to inspect and modify vector data (Vector4, Vector3, or Vector2) within the editor environment. It manages the display of the vector's components, allowing users to interact with the values either through a visual gizmo or through dedicated input fields.

It functions as a specialized UI component within the editor's inspection panel architecture. It consumes vector data via `@Input()` and emits changes back to the parent system via the `@Output() vectorChanged` event, integrating tightly with other UI elements like [TextInputInspector](/editor/components/inspector-components/text-input-inspector/text-input-inspector.md) and [EditorVectorGizmoComponent](/editor/components/inspector-components/vector-inspector/component/vector-gizmo.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `VectorInspector` | Class | Manages the display and modification of a vector input. |
| `vectorKeys` | Input | An array of strings defining the keys associated with the vector components (e.g., ['x', 'y', 'z', 'w']). |
| `vector` | Input | The vector data (Vector4, Vector3, or Vector2) being inspected and modified. |
| `label` | Input | A string used as the title or label for the inspector panel. |
| `scale` | Input | A numeric value used to scale the vector representation, typically for gizmo visualization. |
| `vectorChanged` | Output | Emits the modified vector data whenever a change occurs in the inspector. |
| `onGizmoChanged` | Method | Handles changes originating from the vector gizmo, updating the internal vector state and emitting the change. |
| `onVectorChanged` | Method | Handles changes from text input fields, ensuring values are correctly parsed, rounded to three decimal places, and emitted. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains internal state flags (`isGizmoMode`, `showGizmo`, `collapsed`) to control its UI presentation. It implements two primary handlers: `onGizmoChanged` updates the vector components directly based on index and value from the gizmo event, while `onVectorChanged` parses string inputs, applies fixed-point rounding (`toFixed(3)`), and updates the vector. In both cases, the resulting vector is emitted via `vectorChanged`.
- **Side Effects:** Mutates the internal `this.vector` object when user input is received and emits events to notify parent components of state changes.
- **Error Handling:** Both `onGizmoChanged` and `onVectorChanged` include checks to prevent processing if the received `$event.value` is an instance of `Event`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [TextInputInspector](/editor/components/inspector-components/text-input-inspector/text-input-inspector.md), [EditorVectorGizmoComponent](/editor/components/inspector-components/vector-inspector/component/vector-gizmo.md), [Icon](/src/app/components/icon/icon.md), [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), `omega-game-engine`