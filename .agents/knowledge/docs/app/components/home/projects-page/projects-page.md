## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ProjectsPage | /app/components/home/projects-page/projects-page.ts |

This component serves as the central hub for managing and displaying a collection of user projects. Its primary responsibility is to provide a comprehensive interface where users can view, search, sort, and interact with their projects, including actions like opening, renaming, archiving, and deleting. It manages the state related to project selection, renaming workflows, and drag-and-drop imports.

Architecturally, `ProjectsPage` functions as a primary view controller within the application's home section. It heavily relies on the `HomeService` ([HomeService](/app/components/home/home.service.md) - *Note: Assuming HomeService path based on usage, though not explicitly in manifest, it is treated as an internal dependency*), which handles the underlying business logic for project manipulation. It integrates various sub-components like [ProjectThumb](/app/components/home/project-thumb/project-thumb.md) and [TemplateCard](/app/components/home/template-card/template-card.md) to render the project list.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| ProjectsPage | Class | Manages the state and presentation logic for the project listing page. |
| menuItems | Function | Generates an array of menu items associated with a specific project, including actions like 'Open in editor' or 'Archive'. |
| sceneName | Function | Determines the display name for a scene based on its file name, defaulting to 'Last scene'. |
| summary | Function | Generates a concise summary string for a given project using project data and byte formatting. |
| activity | Function | Calculates and returns a human-readable string describing the last activity (opened or modified) of a project. |
| open | Function | Initiates the process of opening a specific project, provided renaming is not in progress. |
| openMenu | Function | Displays the context menu for a project at the specified mouse coordinates. |
| onMenuPick | Function | Executes the action associated with a selected menu item ID on a project. |
| act | Function | Executes a specific action (e.g., 'editor', 'delete') on a project based on the provided ID. |
| onCardKey | Function | Handles keyboard events on a project card, supporting Enter to open, F2 to rename, and Delete to delete. |
| startRename | Function | Initiates the renaming workflow for a project by setting the renaming state and focusing the input field. |
| commitRename | Function | Finalizes the renaming process, validating the new name and updating the project if changes are valid. |
| cancelRename | Function | Clears the renaming state, canceling any ongoing rename operation. |
| onImportPicked | Function | Handles the selection of a zip file via an input element, triggering the import process. |
| onDragEnter | Function | Registers the start of a drag operation containing files, setting the dropping state to true. |
| onDragOver | Function | Prevents default browser behavior during a drag operation over the component area. |
| onDragLeave | Function | Decrements the drag depth counter, setting the dropping state to false when the drag leaves the area. |
| onDrop | Function | Handles the drop event, importing the file(s) dropped onto the component area. |
| newProject | Function | Triggers the dialog to create a new project, optionally specifying a template. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages several reactive signals (`menu`, `renaming`, `renameText`) to control UI state. It uses computed signals to derive validation errors (`renameError`). Core functionality involves dispatching actions via `HomeService` methods (`openProjectPage`, `openInEditor`, `exportZip`, etc.) based on user interaction (menu clicks, keyboard events, drag/drop). The renaming workflow involves setting state, programmatically focusing an input element, and asynchronously committing the change via `home.update()`.
- **Side Effects:** Interacts with the network via `HomeService` calls (e.g., `home.openProjectPage`, `home.update`). Reads/writes to the filesystem indirectly through `HomeService` methods like `home.importZip`. Mutates external state via `HomeService` notifications (`home.notify`). It also interacts with the DOM directly in `startRename` to focus an input element.
- **Error Handling:** The `renameError` computed signal checks for naming conflicts using `projectNameError` before allowing the commit. The `commitRename` method checks for this error and notifies the user via `home.notify` if a conflict exists.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `FormsModule` (Angular Forms), `@angular/core` (Angular Core).
- **Internal:** [ProjectResponse](/app/components/home/api/models/omega-api.models.md), [HomeService](/app/components/home/home.service.md), [HomeMenu](/app/components/home/project-dialogs/home-menu.md), [ProjectThumb](/app/components/home/project-thumb/project-thumb.md), [TemplateCard](/app/components/home/template-card/template-card.md), [asset-paths](/editor/components/asset-explorer/asset-paths.md).
