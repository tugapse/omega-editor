## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TransformSpace | [editor/behaviours/scene-editor/transform-space.enum.ts](/editor/behaviours/scene-editor/transform-space.enum.ts) |

This component defines a set of named constants representing coordinate system spaces relevant to scene manipulation. It establishes a clear, enumerated way to distinguish between local and world coordinate systems when performing transformations.

This enum serves as a fundamental data type within the scene editing subsystem, likely used by transformation logic or rendering pipelines to correctly interpret spatial data. It acts as a core configuration constant, rather than a complex service or controller, fitting into the data model layer of the editor.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TransformSpace` | Enum | Defines the available coordinate spaces: `Local` and `World`. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None