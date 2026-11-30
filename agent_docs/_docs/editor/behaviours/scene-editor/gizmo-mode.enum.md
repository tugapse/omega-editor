## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| GizmoMode | [src/editor/behaviours/scene-editor/gizmo-mode.enum.ts](/src/editor/behaviours/scene-editor/gizmo-mode.enum.ts) |

This component defines a set of discrete modes that control the behavior of a scene editor gizmo. It enumerates the specific transformation types—translation, rotation, and scaling—that the user can select to manipulate objects within the editor viewport.

This enum serves as a fundamental data type within the scene editing subsystem. It dictates the operational context for gizmo interactions, allowing the editor logic to switch its manipulation routines based on the selected mode, likely interacting with components like [SceneEditor](/editor/behaviours/scene-editor/scene-editor.md) or related transformation handlers.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| GizmoMode | Enum | Defines the available modes for scene gizmo interaction: 'translate', 'rotate', and 'scale'. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None