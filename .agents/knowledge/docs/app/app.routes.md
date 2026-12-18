# Application Routing Configuration (`app/app.routes.ts`)

This file defines the complete URL mapping structure for the application, directing specific paths to the appropriate Angular components while enforcing authentication checks for protected routes.

## Look here to
- change the default landing page when the URL is empty
- add a new protected route that requires authentication
- modify the path structure for accessing a specific project's code editor
- see which components are protected by the `authGuard`
- update the component shown for an unknown URL (`**`)

## Not here
- the logic for checking authentication: handled by [guards/auth.guard.ts](/guards/auth.guard.ts)
- the implementation details of the `Editor` component: found in [editor/editor.md](/editor/editor.md)
- the implementation of the `CodeWorkspaceComponent`: found in [code-editor/editor/code-editor.component.md](/code-editor/editor/code-editor.component.md)

## How it works
### Initial Route Resolution
1. The router checks for an exact match against the defined paths.
2. If the path is `login`, `register`, or `oauth/authorize`, the corresponding component is loaded directly.
3. If the path matches `home` or `home/:project`, the `authGuard` is executed before loading `HomeComponent`.
4. If the path matches `code/:project` or `editor/:project/:scene`, the `authGuard` is executed before loading `CodeWorkspaceComponent` or `Editor`, respectively.
5. If the path is empty (`''`), the router redirects to `home` using `redirectTo: 'home'`.
6. If no other path matches, the router loads `NotFoundComponent` via the wildcard path (`**`).

## Changing it
### Adding a new protected route
1. Define the new path object in the `routes` array.
2. Assign the target component to the `component` property.
3. Add `canActivate: [authGuard]` to the route object to enforce authentication.

### Changing the default redirect
1. Modify the route object where `path: ''` to point to a different path string in `redirectTo`.

## Contracts & pitfalls
- All routes requiring user access must include `canActivate: [authGuard]`.
- The wildcard route `**` must be the last entry in the `routes` array to function correctly as a fallback.
- The empty path `''` is explicitly set to redirect to `home` with `pathMatch: 'full'`.

## Configuration
No configuration.
