## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| GizmoMode | [editor/behaviours/scene-editor/gizmo-mode.enum.ts](/editor/behaviours/scene-editor/gizmo-mode.enum.ts) |

This component defines a set of discrete modes available for interactive manipulation within a scene editor environment. It enumerates the fundamental geometric transformations that a user can select to apply to an object in the 3D space.

This enum serves as a configuration constant, providing a strongly typed mechanism for other parts of the scene editor, such as the gizmo controller logic, to determine the intended operation. It is a foundational data type utilized by components like [SceneEditorController](/editor/behaviours/scene-editor/scene-editor.md) to manage user interaction states.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| GizmoMode | Enum | Defines the available transformation modes: Translate, Rotate, and Scale. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None
