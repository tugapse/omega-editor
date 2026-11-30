## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| IProject | [src/editor/interfaces/project.interface.ts](/src/editor/interfaces/project.interface.ts) |

This interface defines the structural contract for a project object within the editor system. It specifies the essential metadata required to identify and manage a project, including a unique identifier, the associated scene file, and an optional name.

This component serves as a foundational data model definition. It dictates the shape of project data that various services, such as the [ProjectManager](/path/to/project_manager.md) or the [SceneLoader](/path/to/scene_loader.md), must adhere to when interacting with project state.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| IProject | Interface | Defines the structure for a project object, requiring `id` (string) and `scene` (string), and optionally allowing `name` (string) and `config` (any). |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None