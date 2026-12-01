## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **VectorInspector** | [editor/components/inspector-components/vector-inspector/vector-inspector.ts](/editor/components/inspector-components/vector-inspector/vector-inspector.ts) |

This component is responsible for providing a user interface mechanism to inspect and modify vector data (Vector4, Vector3, or Vector2) within the editor environment. It encapsulates the logic for displaying vector components, allowing users to interact with them either through a graphical gizmo or direct input fields.

It functions as a specialized UI component within the editor's inspector panel, integrating various sub-components like [TextInputInspector](/editor/components/inspector-components/text-input-inspector/text-input-inspector.md), [EditorVectorGizmoComponent](/editor/components/inspector-components/vector-gizmo/vector-gizmo.md), and [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md). It manages the state of the vector being inspected and emits changes back to the parent system.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `VectorInspector` | Class | Manages the display and modification of a vector input. Accepts `vectorKeys` (string array), `vector` (Vector4/3/2), `label` (string), and `scale` (number) as inputs. Emits `vectorChanged` upon modification. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component maintains internal state for gizmo mode (`isGizmoMode`) and visibility (`showGizmo`, `collapsed`). It handles two primary input handlers: `onGizmoChanged`, which updates the vector component based on an event index and value, and `onVectorChanged`, which updates the vector component based on index and value, ensuring the value is fixed to three decimal places.
- **Side Effects:** Emits events (`vectorChanged`) to notify external systems when the internal `this.vector` state is mutated.
- **Error Handling:** Both `onGizmoChanged` and `onVectorChanged` include checks to immediately return if the provided `value` is an instance of `Event`, preventing unexpected behavior from DOM event objects.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [TextInputInspector](/editor/components/inspector-components/text-input-inspector/text-input-inspector.md), [EditorVectorGizmoComponent](/editor/components/inspector-components/vector-gizmo/vector-gizmo.md), [Icon](/src/app/components/icon/icon.md), [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), `omega-game-engine`