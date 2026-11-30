## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **HomeComponent** | [app/components/home/home.component.ts](/app/components/home/home.component.ts) |

This component serves as the primary landing page for the application, responsible for displaying a list of existing projects and providing functionality to create new ones. Its core responsibility is managing the state related to project selection, viewing details, and initiating project creation workflows.

Architecturally, `HomeComponent` acts as a high-level UI controller. It orchestrates interactions between various services, such as [ProjectService](/api/services/project.service.md) for data fetching and [EditorService](/editor/services/editor.service.md) for managing the active editor state. It integrates several child components like [BackgroundVisualizationComponent](/app/components/background-visualization/background-visualization.component.md) and [UserBarComponent](/app/components/user-bar/user-bar.component.md) to form the complete application shell.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `selectProject(project: ProjectResponse)` | Method | Sets the currently selected project instance, often triggering editor initialization via `editorService.gameEngine`. |
| `openNewProjectModal()` | Method | Opens the modal interface for creating a new project and fetches available project templates via [ProjectService](/api/services/project.service.md). |
| `closeModal()` | Method | Resets the state of the new project creation modal. |
| `createProject()` | Method | Validates input and calls [ProjectService](/api/services/project.service.md) to create a new project based on provided name and template. |
| `handleProjectUpdate(updatedProjectData: ProjectResponse)` | Method | Submits updates for an existing project via [ProjectService](/api/services/project.service.md) and synchronizes the local state upon success. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by loading all available projects via `loadProjects()`. It uses `ActivatedRoute` to determine if a specific project ID is present in the URL and sets `selectedProject` accordingly. Project creation involves constructing a `CreateProjectRequest` payload and subscribing to the service call. Updates are handled by finding the project index and replacing the object in the local `projects` array if the update is successful.
- **Side Effects:** The code interacts heavily with the network via `ProjectService` methods (`listProjects`, `listTemplates`, `createProject`, `updateProject`). It also interacts with external state managed by `LoadingService` (showing/hiding loading indicators) and `EditorService`.
- **Error Handling:** Network errors during project loading, creation, and updating are caught. Errors during creation are captured and stored in `createError`, while other errors are logged to the console.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/forms`, `@angular/router`
- **Internal:** [ProjectService](/api/services/project.service.md), [LoadingService](/src/app/services/loading.service.md), [EditorService](/editor/services/editor.service.md), [BackgroundVisualizationComponent](/app/components/background-visualization/background-visualization.component.md), [UserBarComponent](/app/components/user-bar/user-bar.component.md), [ProjectDetails](/app/components/project-details/project-details.md), [SceneList](/app/components/scene-list/scene-list.md), [DashboardWelcome](/app/components/dashboard-welcome/dashboard-welcome.md), [Icon](/app/components/icon/icon.md)