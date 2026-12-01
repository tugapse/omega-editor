## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **DeleteProjectDialog** | [app/components/home/project-dialogs/delete-project-dialog.ts](/app/components/home/project-dialogs/delete-project-dialog.ts) |

This component is responsible for presenting a confirmation dialog to the user before permanently deleting a project. It enforces a strict confirmation mechanism by requiring the user to type the exact name of the project into an input field, ensuring accidental deletions are prevented.

It functions as a presentation layer component within the application's UI structure. It interacts with the `HomeService` to execute the actual deletion logic, emitting events (`deleted` or `closed`) upon successful operation or cancellation, respectively.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `project()` | Input | Required input providing the `ProjectResponse` object representing the project to be deleted. |
| `deleted()` | Output | Emitted when the project deletion process completes successfully. |
| `closed()` | Output | Emitted when the dialog is closed by the user (e.g., clicking Cancel or closing the modal). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages the state of the confirmation process using signals (`typed` and `busy`). The `matches()` method compares the user's typed input against the required project name. The `confirm()` method initiates the asynchronous deletion via `HomeService.remove()`, setting the `busy` state during the network call.
- **Side Effects:** Interacts with the network via `HomeService.remove()`. It also manipulates the DOM focus upon initialization using `setTimeout` and `ElementRef`.
- **Error Handling:** The `confirm()` method checks `this.matches()` and `this.busy()` before proceeding. If `this.home.remove()` returns `false` (or fails in a way that results in `ok` being false), the `deleted` event is not emitted, effectively halting the success path.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/forms`
- **Internal:** [../../../api/models/omega-api.models](/../../../api/models/omega-api.models.md), [../home.service](/../home.service.md)