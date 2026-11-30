## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| InspectorMapData | [src/editor/core/inpector-data.ts](/src/editor/core/inpector-data.ts) |

This component defines the `InspectorMapData` class, which serves as a structured container for metadata related to inspecting or configuring elements within the editor environment. It encapsulates configuration details such as which keys are blocked, the target class name being inspected, and a list of specific properties to track.

This data structure functions as a core data model within the editor's inspection subsystem. It is used to pass configuration context between different parts of the application, likely between the UI layer and the core logic responsible for data binding or property visualization, potentially interacting with components like [InspectorService](/path/to/inspector-service.md) if one existed.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `InspectorMapData` | Class | Holds the configuration state for an inspector, including blocked keys, target class name, and a list of tracked properties. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The class defines the structure for holding inspection metadata. It initializes `blckedKeys` as an empty array, `targetClassName` as an empty string, and `properties` as an empty array of objects containing `key` and `inpectorType`.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.