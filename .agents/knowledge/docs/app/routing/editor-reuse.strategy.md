# EditorReuseStrategy (`src/app/routing/editor-reuse.strategy.ts`)

This file implements a custom `BaseRouteReuseStrategy` to keep the scene editor component alive when navigating from it to the code editor for the same project, allowing the scene to resume with unsaved changes upon return.

## Look here to
- How to configure the router to use `EditorReuseStrategy` for route handling.
- Where to find the constants `EDITOR_ROUTE` and `CODE_ROUTE`.
- How to implement the `Parkable` interface on a component to signal it has been parked.
- How to check if the current navigation target matches the project stored in the strategy.
- How to manually destroy a parked editor handle when navigating away from the associated project.

## Not here
- The definition of `BaseRouteReuseStrategy` or `DetachedRouteHandle`.
- The logic for component lifecycle management outside of the `onParked` hook.
- The definition of the `Router` itself, only its usage is present.

## How it works
### Parking the Scene Editor
1. The router calls `shouldDetach(route)`: This returns true only if the route path matches `EDITOR_ROUTE` and the project ID in the route matches the project ID derived from the current navigation's final URL via `EditorReuseStrategy.codeProjectOf`.
2. If `shouldDetach` is true, `store(route, handle)` is called: The `parked` state is set to hold the project, scene, and the `handle`. If a `handle` exists, the component instance's `onParked()` method is called, and `follow()` is executed to monitor navigation.

### Attaching/Retrieving the Scene Editor
1. The router calls `shouldAttach(route)`: This returns true if `this.parked` is set, the route path is `EDITOR_ROUTE`, and both the project and scene parameters match the stored `parked` state.
2. If `shouldAttach` is true, `retrieve(route)` returns the stored `parked!.handle`.

### Monitoring Navigation and Destroying
1. When `store` is called and `handle` is present, `follow()` subscribes to `this.router.events`.
2. Inside the subscription, if a `NavigationEnd` event occurs and the project derived from the new URL (`codeProjectOf`) does not match `this.parked.project`, the `parked` state is cleared, and `destroyDetachedRouteHandle(handle)` is called.

## Changing it
### Modifying the Project Matching Logic
1. Adjust `EditorReuseStrategy.codeProjectOf(url)` if the structure of the URL segments for the code editor changes.
2. Update the condition in `shouldDetach` if the route path check needs to be more granular than just `EDITOR_ROUTE`.
3. Update the logic in `follow()` if the criteria for determining when to destroy the parked editor changes.

## Contracts & pitfalls
- The component being parked must implement the `Parkable` interface and expose an `onParked()` method on its instance.
- `shouldDetach` relies on `this.router.currentNavigation()?.finalUrl` being correctly populated when the condition is checked.
- The `follow()` subscription must be managed correctly; if the strategy instance is destroyed while subscribed, memory leaks may occur (though the current implementation relies on the router's lifecycle).
- The `parked` state is only valid for the specific project/scene combination stored; accessing it without checking parameters will yield incorrect results.

## Configuration
No configuration.
