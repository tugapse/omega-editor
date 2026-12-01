## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **routes** | [src/app/app.routes.ts](/src/app/app.routes.ts) |

This file defines the routing configuration for the Angular application, mapping specific URL paths to corresponding components. Its primary responsibility is to act as the central navigation map, determining which UI component should be displayed based on the current browser URL.

This configuration serves as the application's primary routing controller. It dictates the flow between different views, such as the login screen, the main dashboard, or the specialized code editing interfaces. It utilizes guards, such as [authGuard](/src/guards/auth.guard.md), to enforce access control on protected routes like `/home` and `/code/:project`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `routes` | Routes | An array defining the application's navigation structure, including paths, components, and activation guards. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The file constructs an array of route objects. It defines specific paths for authentication flows (`/login`, `/register`), protected areas requiring authentication (`/home`, `/code/:project`, `/editor/:project/:scene`), and implements catch-all routing for redirection (`/` redirects to `/home`) and handling unknown paths (`**` redirects to `NotFoundComponent`).
- **Side Effects:** None. This file is purely declarative configuration data.
- **Error Handling:** The wildcard route (`**`) provides a global fallback mechanism, ensuring that any unhandled URL path is directed to the [NotFoundComponent](/src/components/not-found/not-found.component.md).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** [Routes](/@angular/router.md), [authGuard](/src/guards/auth.guard.md), [Editor](/src/editor/editor.md), [LoginComponent](/src/components/login/login.component.md), [RegisterComponent](/src/components/register/register.component.md), [HomeComponent](/src/components/home/home.component.md), [NotFoundComponent](/src/components/not-found/not-found.component.md), [CodeWorkspaceComponent](/src/code-editor/editor/code-editor.component.md)