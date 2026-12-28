# PlayOnOpen (`app/routing/play-on-open.ts`)

This file provides a static utility class to check if a navigation event explicitly requested that the associated editor scene be played upon opening.

## Look here to
- check if a navigation event specifically requested playing the scene on open
- determine if the current navigation is the first navigation in the session
- find the mechanism to check for the `playOnOpen` state flag in the router
- see how to trigger the `playOnOpen` state for subsequent navigation checks

## Not here
- the definition of the `Router` class itself ([@angular/router](/node_modules/@angular/router/index.d.ts)).
- the logic for actually playing the scene once `PlayOnOpen.isAsked` returns true.

## How it works
### Checking for PlayOnOpen Request
1. `PlayOnOpen.isAsked` is called, receiving a `Router` instance.
2. It retrieves the `router.currentNavigation()` and checks if `router.navigated` is false (i.e., `isFirst` is true).
3. If `navigation` is null, or if `isFirst` is true, or if `navigation.trigger` is not `'imperative'`, the function returns `false`.
4. Otherwise, it checks if `navigation.extras.state?.['playOnOpen']` strictly equals `true`, returning the result.

## Changing it
### Modifying the State Check Logic
1. Modify the condition within `PlayOnOpen.isAsked` to check for a different state key or value in `navigation.extras.state`.
2. Ensure the `Router` object passed into `PlayOnOpen.isAsked` is the correct instance managing the navigation state.

## Contracts & pitfalls
- The check relies on `router.currentNavigation()` providing the correct navigation context.
- The state flag must be set as `true` within the navigation extras, specifically under the key `'playOnOpen'`.
- The check explicitly ignores the first navigation (`!router.navigated`) and navigations not triggered imperatively (`navigation.trigger !== 'imperative'`).

## Configuration
No configuration.
