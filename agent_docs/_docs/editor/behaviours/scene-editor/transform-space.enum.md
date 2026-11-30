## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TransformSpace | [src/editor/behaviours/scene-editor/transform-space.enum.ts](/src/editor/behaviours/scene-editor/transform-space.enum.ts) |

This component defines a set of named constants to specify the coordinate system context for transformations within the scene editor. It establishes a clear, enumerated way to distinguish between local and world coordinate spaces.

This enum serves as a fundamental data type within the scene editor's transformation logic. It is used by various systems that need to interpret whether a given transformation (like rotation or translation) should be applied relative to an object's own coordinate system or relative to the global scene coordinates, interfacing with components like [TransformComponent](/path/to/transform-component.md) if it existed.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| TransformSpace | Enum | Defines the available coordinate spaces: `Local` and `World`. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None