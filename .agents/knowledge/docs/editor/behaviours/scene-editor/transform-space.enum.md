## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TransformSpace | [editor/behaviours/scene-editor/transform-space.enum.ts](/editor/behaviours/scene-editor/transform-space.enum.ts) |

This component defines a set of enumerated constants to specify the coordinate system context for transformations. It provides a clear, type-safe way to distinguish between local and world-space operations within the editor environment.

This enum serves as a fundamental data type used throughout the scene editing logic. It dictates how spatial data (like position or rotation) should be interpreted relative to the object itself versus the global scene coordinates, interfacing with components like those found in [editor/behaviours/scene-editor/transform-space.enum.md](/editor/behaviours/scene-editor/transform-space.enum.md) for consistent state management.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| TransformSpace | Enum | Defines available coordinate spaces: Local and World. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None
