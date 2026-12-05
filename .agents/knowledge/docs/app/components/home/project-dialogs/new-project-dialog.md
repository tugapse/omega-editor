## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| NewProjectDialog | /app/components/home/project-dialogs/new-project-dialog.ts |

This component is responsible for providing a user interface dialog that allows a user to define and create a new project within the application. It manages the input fields for the project's name, optional description, and selection of a starting template. Its primary function is to gather this configuration data and initiate the project creation process via a service layer.

It acts as a presentation component within the application's home view architecture. It relies on the [HomeService](/app/components/home/home.service.md) to handle the business logic of project creation and template loading, and it communicates its outcome (success or cancellation) via emitted events to its parent container.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `initialTemplate` | Input | The template string to pre-select when the dialog is instantiated, useful for empty-state workflows. |
| `created` | Output | Emits an object containing the newly created `ProjectResponse` and a boolean indicating if the editor should open immediately. |
| `closed` | Output | Emits a void signal when the dialog is explicitly closed by the user. |
| `name()` | Signal | Getter for the user-entered project name. |
| `description()` | Signal | Getter for the user-entered project description. |
| `template()` | Signal | Getter for the selected project template. |
| `openEditor()` | Signal | Getter indicating whether the newly created project should automatically open in the editor. |
| `busy()` | Signal | Getter indicating if an asynchronous operation (like creation) is currently in progress. |
| `apiError()` | Signal | Getter holding any error message received during the API submission process. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by loading available templates via `HomeService.loadTemplates()`. When `submit()` is called, it validates the name using `projectNameError`. If valid, it calls `HomeService.create()` with the current state of the name, template, and description. Upon success, it emits the `created` event; otherwise, it captures and sets an API error.
- **Side Effects:** Interacts with the network via `HomeService.create()`. It also manipulates the DOM by focusing the name input element in `ngAfterViewInit`.
- **Error Handling:** It catches errors during the `this.home.create()` call and maps them to a user-friendly message using `errorMessage` from [editor/components/asset-explorer/assets-explorer.service.md], setting this message in the `apiError` signal.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:**
- [app/components/home/home.service.ts](/app/components/home/home.service.ts)
- [editor/components/asset-explorer/assets-explorer.service.ts](/editor/components/asset-explorer/assets-explorer.service.md)
