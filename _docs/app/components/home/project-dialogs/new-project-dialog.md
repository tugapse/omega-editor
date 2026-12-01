## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **NewProjectDialog** | [app/components/home/project-dialogs/new-project-dialog.ts](/app/components/home/project-dialogs/new-project-dialog.ts) |

This component is responsible for providing a user interface dialog that allows a user to define and create a new project within the application. It manages the input state for the project's name, optional description, and selection of a starting template. The dialog handles the submission process, including validation and asynchronous creation via the `HomeService`.

Architecturally, `NewProjectDialog` functions as a presentation layer component, utilizing state management via Angular signals. It interacts heavily with the application's state management layer, specifically relying on [HomeService](/app/components/home/home.service.md) to perform the actual persistence logic, and outputs results via the `created` and `closed` outputs.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `initialTemplate` | Input Signal | Receives the template string that was selected prior to the dialog opening, used to pre-fill the template selection. |
| `created` | Output Event | Emits an object containing the newly created `ProjectResponse` and a boolean indicating if the editor should open immediately. |
| `closed` | Output Event | Emits a void signal when the dialog is closed by the user. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by loading available templates via `HomeService.loadTemplates()`. Upon submission, it first validates the project name using `projectNameError`. If valid, it sets a busy state, calls `HomeService.create()` with the current form data, and emits the result. If creation fails, it captures and sets an API error message.
- **Side Effects:** Interacts with the network via `HomeService.create()`. It also manipulates the DOM by focusing the name input element in `ngAfterViewInit`.
- **Error Handling:** Catches errors during the `this.home.create()` call, mapping the error to a user-friendly message using `errorMessage` before setting the `apiError` signal.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/forms`
- **Internal:** [ProjectResponse](/api/models/omega-api.models.md), [HomeService](/app/components/home/home.service.md), [TemplateCard](/app/components/home/template-card.md)