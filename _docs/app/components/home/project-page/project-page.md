## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ProjectPage** | [app/components/home/project-page/project-page.ts](/app/components/home/project-page/project-page.ts) |

This component is responsible for managing the entire view and state associated with a single project within the application. It handles the display of project metadata, the listing and management of its constituent scenes, and provides the user interface hooks for editing project details (name, description) and scene properties (renaming, starting, deleting).

It acts as a primary controller and view model for the project entity. It orchestrates interactions with various services, such as [HomeService](/app/components/home/home.service.md) for persistence and [AssetService](/app/api/services/asset.service.md) for fetching asset data, ensuring that the UI state accurately reflects the project's current status and data.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `project` | Input | Required input providing the `ProjectResponse` object for the current project being viewed. |
| `scenes` | Signal | Read-only signal holding an array of `AssetResponse` objects representing the project's scenes. |
| `scenesLoading` | Signal | Boolean signal indicating if the scene list is currently being loaded. |
| `scenesError` | Signal | Signal holding an error message string if scene loading fails. |
| `editingName` | Signal | Boolean signal indicating if the project name is currently in edit mode. |
| `nameText` | Signal | Signal holding the current text value for the project name during editing. |
| `nameError` | Computed | Computed signal that evaluates validation errors for the project name based on current text and project context. |
| `editingDescription` | Signal | Boolean signal indicating if the project description is currently in edit mode. |
| `descriptionText` | Signal | Signal holding the current text value for the project description during editing. |
| `sceneEdit` | Signal | Signal holding the ID of the scene currently being renamed, or 'new' if a new scene is being created. |
| `sceneText` | Signal | Signal holding the text input value for scene renaming or creation. |
| `sceneError` | Computed | Computed signal that evaluates validation errors for the scene name based on current text and other scene filenames. |
| `busyScene` | Signal | Signal holding the ID of the scene currently undergoing an asynchronous operation (e.g., renaming, duplicating). |
| `menu` | Signal | Signal holding the context menu state, specifying the kind ('project' or 'scene') and associated data. |
| `lastSceneId` | Computed | Computed signal returning the ID of the last scene defined in the project. |
| `startSceneId` | Computed | Computed signal returning the ID of the scene set as the starting scene. |
| `archived` | Computed | Computed signal determining if the project is currently archived. |
| `sortedScenes` | Computed | Computed signal returning the scenes sorted according to specific criteria (last scene, updated date, filename). |
| `projectMenu()` | Method | Returns an array of `HomeMenuItem` objects defining the context menu options for the entire project. |
| `sceneMenu(scene: AssetResponse)` | Method | Returns an array of `HomeMenuItem` objects defining the context menu options for a specific scene. |
| `formatBytes` | Method | Exposes the `formatBytes` utility function for formatting file sizes. |
| `relativeTime` | Method | Exposes the `relativeTime` utility function for displaying time differences. |
| `sceneDisplayName` | Method | Exposes the `sceneDisplayName` utility function for deriving a display name from a filename. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by setting up an `effect` that watches for changes in the `project` input. When the project ID changes, it resets editing states and calls `loadScenes()` to fetch the current scene list. Scene management involves state transitions (e.g., `sceneEdit` from `null` to a scene ID) which trigger UI focus and validation checks. Persistence operations (renaming, duplicating, archiving) are handled asynchronously by calling methods on the injected [HomeService](/app/components/home/home.service.md).
- **Side Effects:** The code interacts heavily with external systems: it calls `this.home.listScenes()`, `this.home.update()`, `this.home.duplicate()`, and `this.home.trashScene()` which imply network I/O or state persistence. It also manipulates the DOM directly using `document.querySelector` within `setTimeout` calls to manage focus during editing.
- **Error Handling:** Errors during scene loading are caught, logged to the console, and surfaced to the user via `this.scenesError` and the `errorMessage` utility. Persistence operations use `try...catch` blocks to handle failures from the `HomeService`, notifying the user via `this.home.fail()` or `this.home.notify()`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`, `@angular/common`, `@angular/forms`, `@angular/router`.
- **Internal:** [HomeService](/app/components/home/home.service.md), [ConfirmationService](/app/services/confirmation.service.md), [AssetService](/app/api/services/asset.service.md), [HomeMenu](/app/components/home/project-dialogs/home-menu.md), [ProjectThumb](/app/components/home/project-thumb.md), [Picture](/app/components/picture.md).