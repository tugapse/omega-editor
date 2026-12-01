## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ProjectsPage | /app/components/home/projects-page/projects-page.ts |

This component serves as the central hub for managing and displaying a collection of user projects. Its primary responsibility is to provide a comprehensive interface where users can view, search, sort, and interact with their projects, including options for editing, duplicating, archiving, and deleting. It manages the state related to project selection, renaming, and context menu interactions.

Architecturally, `ProjectsPage` functions as a high-level UI controller within the application's home view. It heavily relies on the [HomeService](/app/components/home/home.service.md) for data fetching and state mutation, utilizes utility functions from [../home-utils](/app/components/home-utils.md) for data transformation (like sorting and time calculation), and integrates various presentation components such as [ProjectThumb](/app/components/project-thumb.md) and [TemplateCard](/app/components/template-card.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `menuItems(project: ProjectResponse): HomeMenuItem[]` | Method | Generates the array of available menu actions for a given project, including options like 'Open in editor', 'Rename', and 'Archive'. |
| `sceneName(fileName: string | null | undefined): string` | Method | Determines the display name for a scene based on the provided file name, defaulting to 'Last scene'. |
| `summary(project: ProjectResponse): string` | Method | Generates a summary string for a project, incorporating file size formatting via `formatBytes`. |
| `activity(project: ProjectResponse): string` | Method | Calculates and returns a human-readable string describing the project's last activity, distinguishing between opening and modification times. |
| `open(project: ProjectResponse): void` | Method | Opens the specified project, provided the user is not currently in a renaming state. |
| `openMenu(project: ProjectResponse, event: MouseEvent): void` | Method | Handles the event to display the context menu for a project at the cursor's position. |
| `onMenuPick(id: string): void` | Method | Executes the action corresponding to the selected menu item ID on the currently selected project. |
| `act(id: string, project: ProjectResponse): void` | Method | Executes a specific action (`id`) on the given project, routing calls to the appropriate methods on the [HomeService](/app/components/home/home.service.md). |
| `onCardKey(project: ProjectResponse, event: KeyboardEvent): void` | Method | Handles keyboard events on a project card, allowing for selection via Enter, renaming via F2, or deletion via Delete. |
| `startRename(project: ProjectResponse): void` | Method | Initiates the renaming process for a project by setting the renaming state and focusing the input field. |
| `commitRename(project: ProjectResponse): Promise<void>` | Method | Attempts to finalize the renaming of a project after validation, updating the project name via the [HomeService](/app/components/home/home.service.md). |
| `cancelRename(): void` | Method | Clears the renaming state, aborting any ongoing rename operation. |
| `onImportPicked(event: Event): void` | Method | Handles the file selection event when a user imports a zip file via a file input element. |
| `onDragEnter(event: DragEvent): void` | Method | Tracks the entry of a file drag operation onto the component area, setting the dropping state to true. |
| `onDragOver(event: DragEvent): void` | Method | Prevents default browser behavior during a drag operation to allow dropping. |
| `onDragLeave(): void` | Method | Decrements the drag depth counter, setting the dropping state to false when the drag leaves the area. |
| `onDrop(event: DragEvent): void` | Method | Handles the drop event, importing the dropped zip file via the [HomeService](/app/components/home/home.service.md). |
| `newProject(template?: string): void` | Method | Triggers the dialog to create a new project, optionally specifying a template. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages several reactive states using Angular Signals (`menu`, `renaming`, `renameText`, `dropping`). Project interaction (opening, renaming, deleting) is orchestrated by calling methods on the injected `HomeService`. Renaming involves setting a state, focusing a DOM element, and then asynchronously committing the change after validation against `projectNameError`. Drag-and-drop functionality uses a `dragDepth` counter to manage the state of the `dropping` signal.
- **Side Effects:** The code interacts with the DOM (e.g., `document.querySelector` in `startRename`), triggers network/service calls via `this.home` (e.g., `this.home.openProjectPage`, `this.home.update`), and manipulates the browser's drag-and-drop events.
- **Error Handling:** The `renameError` computed signal checks for naming conflicts using `projectNameError`. If a conflict exists during `commitRename`, the `HomeService` is notified of the error. The `act` method handles specific actions by routing them to the service or showing a delete dialog.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/forms`
- **Internal:** [ProjectResponse](/app/api/models/omega-api.models.md), [HomeService](/app/components/home/home.service.md), [../home-utils](/app/components/home-utils.md), [HomeMenu](/app/components/project-dialogs/home-menu.md), [ProjectThumb](/app/components/project-thumb.md), [TemplateCard](/app/components/template-card.md)