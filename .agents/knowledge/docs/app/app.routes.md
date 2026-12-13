# App Routes (`src/app/app.routes.ts`)

This file defines the application's routing configuration, mapping specific URL paths to corresponding Angular components and enforcing authentication guards where necessary.

## Look here to
- change the path for the login screen
- add a new protected route that requires authentication
- modify the default redirect path when the application loads
- change which component handles the catch-all 404 page
- adjust the route structure for accessing a specific project's code editor

## Not here
- authentication logic: handled by [guards/auth.guard.ts](/guards/auth.guard.md)
- the implementation details of the Editor component: found in [editor/editor.md](/editor/editor.md)
- the CodeWorkspaceComponent implementation: found in [code-editor/editor/code-editor.component.md](/code-editor/editor/code-editor.component.md)

## How it works
### Initial Load Flow
1. The router checks for an exact match for the current path.
2. If the path is empty (`''`), it redirects to 'home' using `redirectTo: 'home', pathMatch: 'full'`.
3. If no match is found, the route falls through to the wildcard path (`'**'`), loading `NotFoundComponent`.

### Protected Route Flow (e.g., '/home' or '/code/:project')
1. The router matches the path (e.g., `/home`).
2. The `canActivate: [authGuard]` is triggered.
3. If `authGuard` permits activation, the corresponding component (`HomeComponent` or `CodeWorkspaceComponent`) is loaded.
4. If `authGuard` denies activation, the route is blocked.

## Changing it
### Adding a new protected route
1. Define the new path and component in the `routes` array.
2. Add `canActivate: [authGuard]` to the new route object.
3. Ensure the component being linked is correctly imported.

### Changing the default landing page
1. Modify the route object where `path: ''` to point to the desired component path.
2. Update `redirectTo` and `pathMatch` as necessary.

## Contracts & pitfalls
- All routes requiring user access must include `canActivate: [authGuard]`.
- The wildcard route (`'**'`) must be the last entry in the `routes` array to function as a fallback.
- The `pathMatch: 'full'` on the root redirect ensures only an exact match triggers the redirect.

## Configuration
No configuration.
