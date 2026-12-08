## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| HomeComponent | /app/components/home/home.component.ts |

This component serves as the central hub for project management within the application, responsible for displaying lists of projects and routing to individual project views based on the URL parameters. It manages the state of which project is currently being viewed, allowing users to navigate between the main project list and detailed project pages seamlessly.

It acts as a high-level controller within the application's routing structure. It orchestrates interactions between the `HomeService` for data fetching and dialog management, and delegates rendering responsibilities to specialized components like [ProjectsPage](/app/components/home/projects-page/projects-page.md) and [ProjectPage](/app/components/home/project-page/project-page.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `HomeComponent` | Class | Manages the state and lifecycle for the home/projects view. |
| `home` | Property | Injected instance of `HomeService` used to interact with project data and dialogs. |
| `projectId` | Signal | A signal holding the ID of the currently selected project, derived from the route. |
| `project` | Computed | A computed signal that returns the `ProjectResponse` object corresponding to the current `projectId`. |
| `notFound` | Computed | A computed signal that evaluates to true if a `projectId` is set but no corresponding project data is loaded or found. |
| `onCreated` | Method | Callback handler invoked when a new project is created, determining whether to open the editor or the main project page. |
| `onDeleted` | Method | Callback handler invoked after a project deletion, navigating the user back to the main project list if a project was selected. |
| `onKey` | Method | Host listener that captures global keydown events, specifically focusing the search input when the '/' key is pressed. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by subscribing to changes in the `ActivatedRoute`'s `paramMap` to set the `projectId` signal. It then calls `this.home.load()` to fetch initial project data. The `project` computed property derives the active project instance from the `projectId` signal using the injected `HomeService`.
- **Side Effects:** Interacts with the browser's `window` object (`window.scrollTo`) and manipulates the DOM via the `@HostListener` for keyboard input. It also relies on the `Router` for navigation.
- **Error Handling:** The `notFound` computed signal implicitly handles the case where a project ID exists but data loading fails or is incomplete, providing a state check for the UI.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/router`
- **Internal:** [HomeService](/app/components/home/home.service.ts), [UserBarComponent](/app/components/home/user-bar/user-bar.component.md), [ProjectsPage](/app/components/home/projects-page/projects-page.md), [ProjectPage](/app/components/home/project-page/project-page.md), [NewProjectDialog](/app/components/home/project-dialogs/new-project-dialog.md), [DeleteProjectDialog](/app/components/home/project-dialogs/delete-project-dialog.md)
