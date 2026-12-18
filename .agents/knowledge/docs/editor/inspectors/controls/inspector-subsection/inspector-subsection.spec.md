# InspectorSubsection.spec.ts (`editor/inspectors/controls/inspector-subsection/inspector-subsection.spec.ts`)

This file contains unit tests verifying the initialization, state toggling, and dirty indicator display of the `InspectorSubsection` component.

## Look here to
- verify that the `InspectorSubsection` component initializes correctly
- test the behavior when the header element is clicked to toggle the folded state
- confirm that the dirty indicator appears when the `dirty` input is true

## Not here
- The actual implementation logic of `InspectorSubsection`: see [inspector-subsection](/editor/inspectors/controls/inspector-subsection/inspector-subsection.md).
- How the `foldedChange` event is consumed by parent components.

## How it works
### Component Initialization
1. `TestBed.configureTestingModule` is called to set up the testing module, importing `InspectorSubsection`.
2. `TestBed.createComponent` creates the component instance.
3. The component's `title` property is set to 'Section'.
4. `fixture.detectChanges()` triggers the initial rendering cycle.

### Toggling Folded State
1. A spy is placed on `component.foldedChange.emit`.
2. The element with class `.sub-head` is found and clicked.
3. The spy is asserted to have been called with `true`.

### Displaying Dirty Indicator
1. The `dirty` input property is set to `true` via `fixture.componentRef.setInput`.
2. `fixture.detectChanges()` updates the view.
3. The element with class `.dot` is asserted to exist in the rendered HTML.

## Changing it
### Modifying component initialization setup
1. Update the `TestBed.configureTestingModule` imports if new dependencies are required for testing.
2. Adjust the setup logic in `beforeEach` if initial properties like `component.title` need to be different for tests.

## Contracts & pitfalls
- The tests assume the presence of a DOM element with class `.sub-head` for header interaction.
- The tests rely on the `foldedChange` event being correctly emitted by the component instance.

## Configuration
No configuration.
