## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| GizmoMode | [src/editor/behaviours/scene-editor/gizmo-mode.enum.ts](/src/editor/behaviours/scene-editor/gizmo-mode.enum.ts) |

This component defines a set of discrete modes that control the behavior of a gizmo interface within the scene editor. It enumerates the fundamental transformation operations—translation, rotation, and scaling—that a user can select to manipulate objects in the 3D scene.

This enum serves as a type definition, providing a constrained set of valid states for the gizmo controller. It is integral to the scene editor's interaction layer, dictating which specific manipulation logic (e.g., applying a translation matrix vs. a rotation quaternion) is executed when the user interacts with the gizmo component.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| GizmoMode | Enum | Defines the available modes for gizmo interaction: 'translate', 'rotate', and 'scale'. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None