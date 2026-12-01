## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| InspectorMapData | [src/editor/core/inpector-data.ts](/src/editor/core/inpector-data.ts) |

This component defines the `InspectorMapData` class, which serves as a structured container for metadata related to an inspector panel or data visualization context. Its primary responsibility is to hold configuration parameters necessary for rendering or processing specific data elements within the editor's inspection view.

This class functions as a data model within the editor's core architecture. It aggregates various configuration points—such as blocked keys, the target class name, and a list of properties to be displayed—allowing other parts of the system, like the rendering engine or data binding services, to access necessary context for displaying inspector information.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `InspectorMapData` | Class | A data structure holding configuration for inspector data, including blocked keys, target class name, and property definitions. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None