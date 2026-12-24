# CodeNavigation (`editor/core/code-navigation.service.ts`)

This service manages navigation to the dedicated code editor view for the currently active project.

## Look here to
- trigger navigation to the code editor for the active project
- check if the code editor window is already focused before navigating
- determine the URL structure for navigating to a project's code view
- find out how the active project is retrieved for navigation

## Not here
- The definition of `CODE_WINDOW_KIND`: found in [code-editor/code-window.guard.md](/code-editor/code-window.guard.md)
- How the active project is determined: handled by [editor/core/editor-state.service.ts](/editor/core/editor-state.service.md)
- The mechanism for focusing existing windows: handled by [editor/shell/window/window.service.ts](/editor/shell/window/window.service.md)

## How it works
### Navigating to Code Editor
1. Call `open()`.
2. Check if a window of kind `CODE_WINDOW_KIND` is already focused using `this.windows.focusKind(CODE_WINDOW_KIND)`. If true, exit.
3. Retrieve the `activeProject` from `this.state.activeProject()`. If null, exit.
4. Navigate using `this.router.navigate(['/code', project.id], { queryParams: project.scene ? { scene: project.scene } : {} })`, including the scene ID in query parameters if present.

## Changing it
### Changing the target route path
1. Modify the array passed to `this.router.navigate` within `open()` to change the base path (e.g., from `['/code', project.id]` to something else).
2. Ensure any consuming components or guards are updated to expect the new route structure.

## Contracts & pitfalls
- The service assumes `EditorStateService.activeProject()` returns a non-null project object when navigation is desired.
- Navigation relies on the `Router` being correctly configured to handle the `/code/:id` route.
- If the project has a `scene` property, it must be correctly populated on the project object for the URL query parameter to be set.

## Configuration
No configuration.
