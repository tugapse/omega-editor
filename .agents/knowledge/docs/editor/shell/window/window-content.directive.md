# WindowContentDirective (`src/editor/shell/window/window-content.directive.ts`)

This directive attaches to an HTML element to manage the visibility and positioning of a window's content via the `WindowContents` service.

## Look here to
- How to trigger the display of content for a specific window ID on an element?
- Where is the lifecycle hook for hiding content when the element is removed?
- How to pass the unique window identifier to the content management service?

## Not here
- The definition of the `WindowContents` service itself ([./window-contents.service.md](/editor/shell/window/window-contents.service.md)).
- The specific HTML structure where this directive should be applied.

## How it works
### Initializing Content Display
1. The directive is initialized, injecting `ElementRef` (the host element) and `WindowContents`.
2. During `ngOnChanges`, the directive calls `this.contents.show(this.windowContent(), this.host)`, passing the required window ID and the host element to make the content visible.
### Cleanup on Destruction
1. During `ngOnDestroy`, the directive calls `this.contents.leave(this.host)`, signaling the content service to remove or hide the content associated with the host element.

## Changing it
### Modifying Content Visibility Logic
1. Update the logic within `ngOnChanges` if the visibility trigger needs to change from a simple presence check.
2. Ensure the `WindowContents` service is updated if the `show` method signature changes.
3. Verify that the host element (`this.host`) correctly represents the target DOM node for positioning.

## Contracts & pitfalls
- The `windowContent` input must be provided and required for the directive to function correctly.
- The content must be present on the page when the view starts for `ngOnChanges` to correctly read theme and size.
- The host element must be the correct DOM node for the `WindowContents` service to attach content to.

## Configuration
No configuration.
