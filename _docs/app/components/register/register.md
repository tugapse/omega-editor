## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **RegisterComponent** | [app/components/register/register.ts](/app/components/register/register.ts) |

This component is responsible for handling the user registration workflow within the application. It manages the presentation and validation of user input—username, email, and password—to allow a new user to create an account. It enforces specific business rules regarding username length, pattern, and password complexity before attempting to submit the data.

Architecturally, `RegisterComponent` functions as a primary UI component responsible for user interaction. It utilizes reactive forms (`ReactiveFormsModule`) to manage state and interacts with the backend via the [AuthService](/api/services/auth.service.md) to persist the registration data. It manages its own local state for tracking submission status and displaying errors.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `USERNAME_PATTERN` | Constant | Regular expression defining valid characters for a username. |
| `USERNAME_MIN` | Constant | Minimum allowed length for a username. |
| `USERNAME_MAX` | Constant | Maximum allowed length for a username. |
| `PASSWORD_MIN` | Constant | Minimum allowed length for a password. |
| `PASSWORD_MAX` | Constant | Maximum allowed length for a password. |
| `RegisterComponent` | Class | The main component managing the registration form and submission logic. |
| `showError(field: string): boolean` | Method | Determines if a specific form field is invalid and has been interacted with by the user. |
| `register()` | Method | Executes the registration process by calling the authentication service with the form data. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes a `FormGroup` with built-in Angular validators (required, minLength, maxLength, pattern) for username, email, and password. The `register()` method first checks for form validity and submission status. Upon successful validation, it calls `authService.register()`. If successful, it sets a success signal and redirects after a delay; if an error occurs, it calls `extractErrors` to parse the HTTP response body into user-friendly messages.
- **Side Effects:** Interacts with the network via `AuthService.register()` to communicate with the backend API. It also mutates the application state via Angular Signals (`registerError`, `registerSuccess`, `submitting`) and triggers navigation using `Router`.
- **Error Handling:** The `extractErrors` private method handles various API error structures: HTTP status 0 (network unreachable), structured errors from the API body (`body.errors`), or simple string messages (`body.detail` or `body.message`). It provides a fallback message if the error format is unrecognized.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/forms`, `@angular/common/http`, `@angular/router`
- **Internal:** [AuthService](/api/services/auth.service.md)