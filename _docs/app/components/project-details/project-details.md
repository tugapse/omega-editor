## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ProjectDetails** | [app/components/project-details/project-details.ts](/app/components/project-details/project-details.ts) |

This component is responsible for displaying the details of a specific project and managing the workflow for editing that project. Its primary function is to provide a user interface where project data can be viewed, and to facilitate navigation into the editor environment, either by opening the most recent scene or by creating a default scene if none exists.

Architecturally, `ProjectDetails` acts as a presentation component that consumes project data via an `@Input` (`project: ProjectResponse`). It utilizes injected services, specifically `AssetService`, to interact with backend assets (like scenes) and uses `Router` for navigation. It manages the state of editing by creating a local copy of the input project to prevent direct mutation of the source data.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ProjectDetails` | Class | Manages project display and editor navigation. Implements `OnChanges` to react to input changes. |
| `project` | Input | The `ProjectResponse` object passed into the component, required for operation. |
| `save` | Output | An `EventEmitter` that emits the modified `ProjectResponse` when the user saves changes. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by copying the input `project` into `editableProject` upon receiving changes (`ngOnChanges`). The `goToEditor` method checks for existing scenes for the project ID. If scenes exist, it lists them via `AssetService` and navigates to the most recently updated scene. If no scenes are found, it calls `createDefaultScene` to generate and upload a new "Main Scene" before navigating to it.
- **Side Effects:** Interacts with the network via `AssetService` (calling `listAssets` and `uploadAsset`) and modifies the application state by navigating using `Router`.
- **Error Handling:** Catches errors during scene listing and scene creation, logging them to the console and ensuring the `openingEditor` flag is reset upon failure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`, `@angular/forms`, `@angular/router`
- **Internal:** [AssetService](/app/components/project-details/../../api/services/asset.service.ts), [EngineAssetType](/app/components/project-details/../../models/asset-types.ts), [ProjectResponse](/app/components/project-details/../../api/models/omega-api.models.ts), [createDefaultScene](/app/components/project-details/../../editor/scene/default-scene.ts)