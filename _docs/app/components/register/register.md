## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| RegisterComponent | [app/components/register/register.ts](/app/components/register/register.ts) |

This component is responsible for handling the user registration process within the application. It manages the form state, validates user input against predefined business rules (username length, password complexity, etc.), and orchestrates the submission of registration data to the backend API.

It functions as a primary UI component, integrating form handling via `ReactiveFormsModule` and routing via `RouterModule`. It relies on the `AuthService` to communicate with the authentication endpoints, managing the asynchronous state of submission and displaying success or error messages to the user.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `USERNAME_PATTERN` | Constant | Regular expression defining valid characters for usernames. |
| `USERNAME_MIN` | Constant | Minimum required length for a username. |
| `USERNAME_MAX` | Constant | Maximum allowed length for a username. |
| `PASSWORD_MIN` | Constant | Minimum required length for a password. |
| `PASSWORD_MAX` | Constant | Maximum allowed length for a password. |
| `RegisterComponent` | Class | The main component managing the registration UI and logic. |
| `showError(field: string): boolean` | Method | Determines if a specific form field should display an error message based on validation status and user interaction. |
| `register()` | Method | Executes the registration workflow: validates the form, calls the authentication service, and handles the resulting success or error states. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes a `FormGroup` using `FormBuilder` with specific validators for username, email, and password. The `register` method first checks for form validity and submission status. Upon success, it calls `authService.register()`. If successful, it sets a success signal and schedules a redirect to `/login` after 2 seconds. If an error occurs, it calls `extractErrors` to parse the HTTP error response into user-friendly strings.
- **Side Effects:** Interacts with the network via `AuthService.register()` (HTTP calls), mutates internal state using Angular `signal`s (`registerError`, `registerSuccess`, `submitting`), and triggers navigation via `Router`.
- **Error Handling:** Implements a robust `extractErrors` method to handle various API error structures (e.g., ASP.NET validation objects, simple detail/message strings) and provides a fallback for network unavailability (HTTP status 0).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/forms`, `@angular/common/http`, `@angular/router`
- **Internal:** [AuthService](/app/components/register/../../api/services/auth.service.md)