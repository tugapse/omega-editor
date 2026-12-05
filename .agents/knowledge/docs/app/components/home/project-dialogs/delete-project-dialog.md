## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| DeleteProjectDialog | /app/components/home/project-dialogs/delete-project-dialog.ts |

This component is responsible for presenting a confirmation dialog to the user before permanently deleting a project. It enforces a strict confirmation mechanism by requiring the user to type the exact name of the project to proceed, ensuring accidental deletions are prevented.

It functions as a presentation layer component within the application's home view, utilizing the [HomeService](/app/components/home/home.service.md) to execute the actual deletion request against the backend. It emits events upon successful deletion or when the dialog is closed.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `project` | Input | Required input providing the `ProjectResponse` object for the project to be deleted. |
| `deleted` | Output | Emitted when the project deletion process is successfully completed. |
| `closed` | Output | Emitted when the dialog is closed by the user (e.g., clicking cancel or closing the modal). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages the state of the deletion process using signals (`typed` and `busy`). The `matches()` method compares the user's typed input against the project name. The `confirm()` method calls `this.home.remove(this.project())` after validation, setting the `busy` state during the asynchronous operation.
- **Side Effects:** Interacts with the network via `this.home.remove()`. It also manipulates the DOM focus upon initialization using `setTimeout` and `ElementRef`.
- **Error Handling:** The `confirm()` method checks `!this.matches() || this.busy()` to prevent execution if validation fails or if an operation is already in progress.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/forms`
- **Internal:** [HomeService](/app/components/home/home.service.md)
