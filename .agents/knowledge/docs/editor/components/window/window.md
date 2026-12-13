# AssetExplorerWindow (`editor/components/window/window.ts`)

This component renders a draggable and configurable window container for displaying child components within the editor interface.

## Look here to
- How to pass dynamic content and inputs to the window's body?
- Where is the logic to focus or close a specific window instance?
- How to control the visual state (maximized, active) of a window?
- What determines the stacking order (zIndex) of a window?

## Not here
- The definition of the window's behavior when clicked: handled by `onWindowClick` calling `WindowService.focus`.
- The implementation details of the movable behavior: provided by `MovableDirective` ([editor/directives/moveable.directive.md](/editor/directives/moveable.directive.md)).
- The mechanism for managing window state across the application: handled by `WindowService` ([editor/services/window.service.ts](/editor/services/window.service.ts)).

## How it works
### Rendering the Window
1. The component receives configuration via `@Input()` properties (`windowId`, `windowtitle`, `childComponentType`, etc.).
2. It renders its template (`./window.html`), which utilizes `NgComponentOutlet` to display the `childComponentType` and applies the `MovableDirective`.
3. The `onWindowClick` lifecycle hook captures a `mousedown` event, calling `windowService.focus(this.windowId)` to bring the window to the front.
4. The `closeWindow` method calls `windowService.close(this.windowId)` to dismiss the window.

## Changing it
### Changing the Window's Appearance/Behavior
1. Modify the `@Input()` properties (`windowtitle`, `windowIconName`, `windowFooter`) to change the visual presentation of the window shell.
2. If the window needs to interact with the global state (e.g., changing its state), ensure the `windowService` ([editor/services/window.service.ts](/editor/services/window.service.ts)) is updated or that the component's inputs reflect the new state.
3. If the window needs to handle custom events, implement logic within the component or attach listeners in the template, potentially interacting with `WindowService`.

## Contracts & pitfalls
- The `windowId` input must be a unique string identifier for the window to be managed correctly by `WindowService`.
- The `childComponentType` input must resolve to a valid Angular component type for `NgComponentOutlet` to function.
- The component relies on `WindowService` to manage focus and closing; external logic must respect the `windowId` contract when calling these service methods.

## Configuration
No configuration.
