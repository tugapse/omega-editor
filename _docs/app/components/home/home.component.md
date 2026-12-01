## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| HomeComponent | [app/components/home/home.component.ts](/app/components/home/home.component.ts) |

This component serves as the central hub for project management within the application, responsible for displaying a list of available projects or navigating to a specific project's detail view based on the URL parameters. Its primary responsibility is to coordinate the display of projects, handle navigation between the list view and individual project pages, and manage user interactions related to project creation and deletion.

Architecturally, `HomeComponent` acts as a primary view controller, orchestrating data fetching and state management via the injected [HomeService](/app/components/home/home.service.md). It integrates various sub-components such as [UserBarComponent](/app/components/user-bar/user-bar.component.md), [ProjectsPage](/app/components/home/projects-page/projects-page.md), and [ProjectPage](/app/components/project-page/project-page.md), while also managing dialog interactions via [NewProjectDialog](/app/components/home/project-dialogs/new-project-dialog.md) and [DeleteProjectDialog](/app/components/home/project-dialogs/delete-project-dialog.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `onCreated(event: { project: ProjectResponse; openEditor: boolean }): void` | Method | Handles the creation event, either opening the project in the editor or navigating to its dedicated page. |
| `onDeleted(): void` | Method | Handles the deletion event, navigating the user back to the main project list if a project ID is currently active. |
| `onKey(event: KeyboardEvent): void` | Method | A host listener that intercepts the '/' key press globally, focusing the search input if the dialog is open and the focus is not within an input element. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by subscribing to changes in the `ActivatedRoute`'s `paramMap` to set the `projectId` signal, which drives the computed `project` and `notFound` signals. It calls `this.home.load()` upon initialization to fetch initial project data. Event handlers (`onCreated`, `onDeleted`) manage the state of the dialogs and subsequent navigation.
- **Side Effects:** Interacts with the network via `this.home.load()` (implied data fetching). It mutates global state by calling `window.scrollTo?.({ top: 0 })` upon route parameter change. It also uses `@HostListener` to capture global keyboard events.
- **Error Handling:** The `notFound` computed signal checks for the presence of a `projectId` while ensuring `home.loading()` and `home.loadError()` are false, providing a mechanism to detect when a requested project ID does not correspond to existing data.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/router`
- **Internal:** [HomeService](/app/components/home/home.service.md), [ProjectResponse](/../../api/models/omega-api.models.md), [UserBarComponent](/app/components/user-bar/user-bar.component.md), [ProjectsPage](/app/components/home/projects-page/projects-page.md), [ProjectPage](/app/components/project-page/project-page.md), [NewProjectDialog](/app/components/home/project-dialogs/new-project-dialog.md), [DeleteProjectDialog](/app/components/home/project-dialogs/delete-project-dialog.md)