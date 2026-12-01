## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| IProject | [src/editor/interfaces/project.interface.ts](/src/editor/interfaces/project.interface.ts) |

This interface defines the structural contract for a project object within the editor system. It specifies the essential metadata required to identify and manage a project, including a unique identifier, the associated scene file, and an optional display name.

This component serves as a foundational data model definition. It dictates the expected shape of project data passed between various parts of the application, ensuring consistency when interacting with services like [ProjectManager](/path/to/project_manager.md) or when loading configuration via [ConfigService](/path/to/config_service.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| IProject | Interface | Defines the structure for a project object, requiring an `id` (string) and `scene` (string), and optionally accepting a `name` (string) and `config` (any). |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None