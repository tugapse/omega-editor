## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ProjectPage | /app/components/home/project-page/project-page.ts |

This component is responsible for managing and displaying all aspects of a single project within the application. Its primary responsibility includes displaying project metadata (name, description), listing and managing associated scenes, and providing user interfaces for editing, duplicating, archiving, and deleting the project itself. It handles the state management for these various entities, including loading scenes asynchronously.

Architecturally, `ProjectPage` acts as a primary view controller for the project entity. It consumes data and services from various layers, such as `HomeService` for persistence operations, `AssetService` for fetching asset details, and `ConfirmationService` for user confirmations. It integrates several sub-components like [ProjectThumb](/app/components/home/project-page/project-thumb.md) and [Picture](/app/components/home/picture.md) to render the UI based on the project and its scenes.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ProjectPage` | Class | Manages the state and interactions for a single project instance. |
| `projectMenu()` | Function | Returns an array of `HomeMenuItem` objects defining actions available on the project level. |
| `sceneMenu(scene: AssetResponse)` | Function | Returns an array of `HomeMenuItem` objects defining actions available on a specific scene. |
| `formatBytes` | Function | Exposes the `formatBytes` utility function for byte size formatting. |
| `relativeTime` | Function | Exposes the `relativeTime` utility function for time display. |
| `sceneDisplayName` | Function | Exposes the `sceneDisplayName` utility function for scene naming. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component utilizes Angular Signals (`signal`, `computed`) to manage reactive state for project and scene data. It employs an `effect` hook to automatically reload scenes when the bound project ID changes. Scene loading is managed via `loadScenes()`, which fetches scene data using `HomeService.listScenes()`. Editing logic for name and description involves setting temporary state, followed by asynchronous calls to `HomeService.update()` upon commitment. Scene manipulation (create, rename, trash) is handled via dedicated asynchronous methods that interact with `HomeService` and manage a `busyScene` state to prevent concurrent modifications.
- **Side Effects:** The component interacts with the network via `HomeService` and `AssetService` (e.g., `loadScenes`, `assets.getThumbnail`). It reads and writes to external state managed by services like `ConfirmationService` and `HomeService`. It also manipulates the DOM directly using `document.querySelector` in methods like `startEditName()` and `focusSceneInput()`.
- **Error Handling:** Errors during scene loading are caught, logged to the console, and presented to the user via `errorMessage` and `scenesError` signal. Commit operations (name, description, scene edits) check for validation errors (`projectNameError`, `sceneNameError`) and notify the user via `HomeService.notify()`. Scene deletion uses `ConfirmationService` to prompt the user before proceeding.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`, `@angular/common`, `@angular/forms`, `@angular/router`.
- **Internal:** [HomeService](/app/components/home/home.service.md), [ConfirmationService](/app/components/home/confirmation.service.md), [AssetService](/app/api/services/asset.service.md), [HomeMenu](/app/components/home/project-dialogs/home-menu.md), [ProjectThumb](/app/components/home/project-thumb.md), [Picture](/app/components/home/picture.md), [editor/components/asset-explorer/assets-explorer.service.md](/editor/components/asset-explorer/assets-explorer.service.md), [editor/components/asset-explorer/asset-paths.md](/editor/components/asset-explorer/asset-paths.md).
