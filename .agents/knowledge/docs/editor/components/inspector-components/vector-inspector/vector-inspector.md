## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **VectorInspector** | [editor/components/inspector-components/vector-inspector/vector-inspector.ts](/editor/components/inspector-components/vector-inspector/vector-inspector.ts) |

This component is responsible for providing a user interface to inspect and modify vector data (Vector4, Vector3, or Vector2) within the editor environment. It encapsulates the logic for displaying vector components, allowing users to interact with the values either through dedicated input fields or via a visual gizmo.

It serves as a specialized component within the editor's inspection panel architecture. It consumes vector data via `@Input()` properties and emits changes through the `vectorChanged` `@Output()`, integrating with the broader editor state management system, potentially interacting with components like [editor/components/inpector-toggle-panel/inpector-toggle-panel.md](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md) for structural control.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `VectorInspector` | Class | Manages the display and modification of a vector input. |
| `vectorKeys` | Input | An array of strings defining the keys associated with the vector components (e.g., ['x', 'y', 'z', 'w']). |
| `vector` | Input | The vector data to be inspected and modified (Vector4, Vector3, or Vector2). |
| `label` | Input | A string used as the title or label for the inspector component. |
| `scale` | Input | A numerical scaling factor applied to the vector display. |
| `vectorChanged` | Output | Emits the updated vector data whenever a change occurs. |
| `onGizmoChanged` | Method | Handles changes originating from the vector gizmo, updating the internal vector state and emitting changes. |
| `onVectorChanged` | Method | Handles changes from standard input fields, ensuring values are rounded to three decimal places before updating the vector state and emitting changes. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages three internal states: `isGizmoMode`, `showGizmo`, and `collapsed`. It processes input changes via `onGizmoChanged` and `onVectorChanged`. Both handlers ensure that input values are not raw `Event` objects. `onVectorChanged` specifically performs type coercion and rounding (`toFixed(3)`) on the input value before updating the underlying vector structure.
- **Side Effects:** Emits events (`vectorChanged`) which signal external systems to update the application state.
- **Error Handling:** Both `onGizmoChanged` and `onVectorChanged` include checks (`if ($event.value instanceof Event) return;`) to prevent processing invalid event objects.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [editor/components/inspector-components/vector-inspector/vector-inspector.ts](/editor/components/inspector-components/vector-inspector/vector-inspector.ts), [editor/components/inpector-toggle-panel/inpector-toggle-panel.ts](/editor/components/inpector-toggle-panel/inpector-toggle-panel.ts), [app/components/icon/icon.ts](/app/components/icon/icon.ts)
