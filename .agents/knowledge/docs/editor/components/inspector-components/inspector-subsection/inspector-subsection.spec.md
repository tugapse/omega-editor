# InspectorSubsection.spec.ts (`editor/components/inspector-components/inspector-subsection/inspector-subsection.spec.ts`)

This file contains unit tests for the `InspectorSubsection` component, verifying its rendering and event emission behavior.

## Look here to
- verify that `InspectorSubsection` initializes correctly
- test the emission of `foldedChange` when the header button is clicked
- confirm the presence of the dirty indicator when the `dirty` input is true

## Not here
- The implementation details of `InspectorSubsection` itself (see [editor/components/inspector-components/inspector-subsection/inspector-subsection.md](/editor/components/inspector-components/inspector-subsection/inspector-subsection.md)).

## How it works
### Component Initialization
1. `TestBed.configureTestingModule` is called to set up the testing module, importing `InspectorSubsection`.
2. `TestBed.createComponent` creates the component instance (`fixture`).
3. The component instance (`component`) is manually set with `component.title = 'Section'`.
4. `fixture.detectChanges()` triggers the component's change detection cycle.
5. The `it('should create', ...)` test asserts that the component instance is truthy.

### Toggling Folded State
1. A spy is placed on `component.foldedChange.emit`.
2. The element with class `.sub-head` is located on the rendered fixture.
3. The element is programmatically clicked (`btn.click()`).
4. The test asserts that `component.foldedChange.emit` was called with `true`.

### Dirty Indicator Display
1. The input property `dirty` is set to `true` on the component reference (`fixture.componentRef.setInput('dirty', true)`).
2. `fixture.detectChanges()` updates the view based on the new input.
3. The test asserts that an element with class `.dot` is present in the rendered HTML.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on the existence of a DOM element with class `.sub-head` to trigger the fold state change.
- The test assumes that setting the `dirty` input to `true` correctly renders the `.dot` element.

## Configuration
No configuration.
