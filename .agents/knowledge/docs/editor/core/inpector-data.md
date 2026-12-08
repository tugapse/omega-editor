## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| InspectorMapData | [src/editor/core/inpector-data.ts](/src/editor/core/inpector-data.ts) |

This component defines the `InspectorMapData` class, which serves as a structured container for metadata related to inspecting an object or component within the editor environment. It holds specific configuration details such as which keys are blocked from inspection, the target class name, and a list of properties that need to be displayed and inspected.

This class acts as a data model within the editor's inspection system. It is used by higher-level components, such as the main inspection controller, to determine how data should be presented and manipulated when viewing an instance of a specific class.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `InspectorMapData` | Class | Container for inspection metadata, including blocked keys, target class name, and property definitions. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The class initializes with default empty arrays and strings to hold inspection configuration data.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.
