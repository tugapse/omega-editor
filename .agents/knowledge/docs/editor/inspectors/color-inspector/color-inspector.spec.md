# ColorInspector (`editor/inspectors/color-inspector/color-inspector.spec.ts`)

This file contains unit tests for the `ColorInspector` component to verify its basic instantiation and functionality within an Angular testing environment.

## Look here to
- verify that the `ColorInspector` component initializes correctly
- test the basic setup of the `ColorInspector` component instance
- ensure the Angular testing module configuration is correct for `ColorInspector`

## Not here
- Logic for how `ColorInspector` interacts with the DOM or application state (this is a test file)
- Implementation details of the `ColorInspector` component itself (see [editor/inspectors/color-inspector/color-inspector.md](/editor/inspectors/color-inspector/color-inspector.md))

## How it works
### Testing ColorInspector instantiation
1. `TestBed.configureTestingModule` is called, importing `ColorInspector`.
2. `compileComponents` is executed to prepare the testing environment.
3. `TestBed.createComponent(ColorInspector)` creates the component fixture.
4. `fixture.componentInstance` retrieves the component instance.
5. `fixture.detectChanges()` triggers change detection.
6. The `it('should create', ...)` block asserts that `component` is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on Angular's `TestBed` setup being correct for the component to instantiate.
- The test only verifies existence (`toBeTruthy()`); deeper behavioral testing requires modifying the test assertions.

## Configuration
No configuration.
