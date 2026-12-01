## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SceneList | [app/components/scene-list/scene-list.ts](/app/components/scene-list/scene-list.ts) |

This component is responsible for displaying a list of existing scenes associated with a specific project and providing functionality to create new scenes. It manages the state of the scene list, handles the retrieval of scene data from the backend, and orchestrates the creation workflow when a user initiates a new scene.

Architecturally, `SceneList` functions as a presentation and controller component within the UI layer. It consumes project context via the `project` input and utilizes the [AssetService](/app/api/services/asset.service.md) to interact with the backend API for listing and uploading assets. It integrates with the [Router](/angular/router.md) to navigate users to the editor upon selection.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `project` | Input | The `ProjectResponse` object representing the current project context. |
| `navigateToEditor(scene: AssetResponse)` | Method | Navigates the user to the editor view for the specified scene ID within the current project. |
| `openNewSceneModal()` | Method | Sets the internal state to open the modal interface for creating a new scene. |
| `closeModal()` | Method | Resets the modal open state and clears the pending new scene name. |
| `createScene()` | Method | Validates input, constructs a default scene object, serializes it, and uploads the new scene asset to the backend. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by subscribing to changes in the `project` input. When the project is available, it calls `loadScenes()` to fetch all assets of type `EngineAssetType.Scene` for that project ID. Scene creation involves generating a default scene object using `createDefaultScene`, converting it to a JSON file, and then using `assetService.uploadAsset` to persist it.
- **Side Effects:** The code interacts with the network via `assetService.listAssets` and `assetService.uploadAsset`. It also mutates internal state (`isModalOpen`, `scenes`, `newSceneName`) and uses `console.error`/`console.log` for logging.
- **Error Handling:** Scene loading errors are caught, logging the error and setting `this.scenes` to an empty array. Scene creation errors are caught, logging the error, and noting a FIXME for an info popup.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/forms`, `@angular/router`
- **Internal:** [AssetService](/app/api/services/asset.service.md), [ProjectResponse](/app/api/models/omega-api.models.md), [AssetResponse](/app/api/models/omega-api.models.md), [Icon](/app/components/icon/icon.md), [EngineAssetType](/app/models/asset-types.md)