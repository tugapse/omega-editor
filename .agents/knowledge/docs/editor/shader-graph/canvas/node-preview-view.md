# NodePreviewView (`src/editor/shader-graph/canvas/node-preview-view.ts`)

This component renders a canvas element to display the visual preview of a shader graph node, managing its lifecycle hooks for drawing updates.

## Look here to
- How to hook up a canvas element to a specific node ID for preview rendering
- Where to find the canvas dimensions used for rendering previews
- How to ensure the preview drawing is cleaned up when the component is destroyed
- What the possible states ('empty', 'error') are for a node preview
- How to inject and use the `NodePreviews` service

## Not here
- The definition of the `NodePreviews` service ([../preview/node-previews.md]).
- The internationalization strings used for status messages ([../shader-graph.i18n.ts]).
- The constant defining the preview size ([./node-layout.ts]).

## How it works
### Initializing Canvas Preview
1. The component initializes by reading the required `nodeId` input and injecting `NodePreviews`.
2. In `ngAfterViewInit`, the `previews.attach(this.nodeId(), this.canvas().nativeElement)` method is called to link the canvas element to the preview system for the given node ID.
3. The component uses a `computed` signal, `state()`, which retrieves the current state for the `nodeId` from `previews.states()`, defaulting to 'empty' if not found.
4. In `ngOnDestroy`, the `previews.detach(this.nodeId())` method is called to clean up the preview subscription for that node.

## Changing it
### Changing the Canvas Size
1. Modify the `PREVIEW_SIZE` constant in [./node-layout.ts].
2. Update the `protected readonly pixels` calculation in `NodePreviewView` if the device pixel ratio logic needs adjustment.
3. Update the template bindings (`[width]`, `[height]`, `[style.width.px]`, `[style.height.px]`) if the size representation changes.

## Contracts & pitfalls
- The `nodeId` input must be provided; otherwise, the component will fail to initialize correctly.
- The `canvas` element must be present in the template for `viewChild` to succeed.
- The component relies on `NodePreviews` correctly implementing `attach` and `detach` for the given `nodeId`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning manual change detection might be required if signals are not updated correctly by `NodePreviews`.

## Configuration
No configuration.
