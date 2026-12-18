# AssetExplorerWindow (`src/editor/shell/window/window.ts`)

This component renders a draggable and configurable window instance within the editor interface, managing its display and interaction via the `WindowService`.

## Look here to
- How to change the window's focus state when a user clicks it?
- Where to implement logic to prevent closing a window if unsaved changes exist?
- How to pass custom data or properties to the component rendered inside the window body?
- What inputs control the window's visual state, such as being maximized or its stacking order?

## Not here
- The logic for managing window focus or closing state: handled by [WindowService](/editor/shell/window/window.service.md).
- The definition of the icon used on the window bar: defined in [Icon](/app/components/icon/icon.md).
- The implementation details of dragging the window: handled by [MovableDirective](/editor/shared/directives/moveable.directive.md).
- Internationalization strings: managed by [i18n/i18n.ts](/i18n/i18n.md).

## How it works
### Window Interaction Flow
1. A user clicks the window element, triggering the `@HostListener('mousedown')` event.
2. `onWindowClick()` calls `this.windowService.focus(this.windowId)` to bring the window to the foreground.
### Window Closing Flow
1. The `closeWindow()` method is called.
2. It checks the `componentInstance` of the rendered child component via `NgComponentOutlet`.
3. If the child has a `canClose()` method and it returns `false`, the closing action is blocked.
4. Otherwise, `this.windowService.close(this.windowId)` is called to close the window.

## Changing it
### Modifying Window Appearance/State
1. Update the `@Input()` properties (`windowtitle`, `isMaximized`, `zIndex`) to control visual presentation.
2. Ensure the corresponding CSS/SCSS in `./window.scss` reflects the new state logic.
### Changing Window Content
1. Update the `@Input()` `childComponentType` to specify the new component to render.
2. Provide necessary data via the `@Input()` `childInputs` object.
3. If the new child component needs to signal closure, ensure it implements the `canClose(): boolean` contract.

## Contracts & pitfalls
- The child component rendered via `NgComponentOutlet` must either not implement `canClose()` or implement it such that its return value correctly reflects whether the window can be closed (e.g., returning `true` if safe to close).
- The `windowId` input must be a unique string identifier used consistently with the [WindowService](/editor/shell/window/window.service.md).
- The component relies on `ChangeDetectionStrategy.Eager` for immediate updates based on input changes.

## Configuration
No configuration.
