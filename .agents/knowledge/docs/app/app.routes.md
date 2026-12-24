# Application Routing Configuration (`src/app/app.routes.ts`)

This file defines the complete URL routing structure for the Omega Editor application, mapping paths to specific components and applying necessary authentication and lifecycle guards.

## Look here to
- determine the path for the main code workspace component
- see which routes require authentication via `authGuard`
- find the redirect path for the root URL ('')
- check the guard applied to the `CodeWorkspaceComponent`
- locate the component responsible for handling unknown URLs (`**`)

## Not here
- details on the `authGuard` logic: see [guards/auth.guard.md](/guards/auth.guard.md).
- implementation of the `CodeWorkspaceComponent`: see [code-editor/editor/code-editor.component.md](/code-editor/editor/code-editor.component.md).
- logic for leaving the code window: see [code-editor/code-window.guard.md](/code-editor/code-window.guard.md).
- definition of `CODE_ROUTE` or `EDITOR_ROUTE`: see [src/app/routing/editor-reuse.strategy.md](/src/app/routing/editor-reuse.strategy.md).

## How it works
### Initial Load Flow
1. The application attempts to match the current URL against the defined routes.
2. If the path is empty (''), it redirects to 'home' (`redirectTo: 'home', pathMatch: 'full'`).
3. If no path matches, it loads `NotFoundComponent` (`path: '**'`).
4. If the path is 'login', it loads `LoginComponent`.
5. If the path is 'register', it loads `RegisterComponent`.
6. If the path is 'oauth/authorize', it loads `OAuthAuthorizeComponent`.
7. If the path is 'home' or 'home/:project', it loads `HomeComponent` only if `authGuard` permits activation.
8. If the path matches `CODE_ROUTE`, it loads `CodeWorkspaceComponent` only if both `authGuard` and `codeWindowGuard` permit activation, and the `canDeactivate` hook allows leaving.
9. If the path matches `EDITOR_ROUTE`, it loads `Editor` only if `authGuard` permits activation.

## Changing it
### Adding a new protected route
1. Define the new path and component in `src/app/app.routes.ts`.
2. If authentication is required, add `canActivate: [authGuard]` to the route definition.
3. If the route requires specific lifecycle checks, add appropriate guards/hooks.

### Modifying the default landing page
1. Change the `redirectTo` target in the root path entry (`path: ''`) within `src/app/app.routes.ts`.

## Contracts & pitfalls
- Routes using `canActivate: [authGuard]` require the user to be authenticated according to the logic in [guards/auth.guard.md](/guards/auth.guard.md).
- The `CodeWorkspaceComponent` route enforces a strict exit contract via `canDeactivate: [(code: CodeWorkspaceComponent) => code.canLeave()]`. If `canLeave()` returns false, the user cannot navigate away.
- The root path redirects to 'home' only when `pathMatch: 'full'` is used.

## Configuration
No configuration.
