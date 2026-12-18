# BooleanInspector (`editor/inspectors/controls/boolean-inspector/boolean-inspector.spec.ts`)

This file contains unit tests for the `BooleanInspector` component, verifying its basic instantiation within an Angular testing environment.

## Look here to
- Verify the basic instantiation of the `BooleanInspector` component.
- Check the setup process for the `BooleanInspector` component using `TestBed`.

## Not here
- Logic for how `BooleanInspector` renders or interacts with UI elements.
- Definitions of the `BooleanInspector` component itself (see [editor/inspectors/controls/boolean-inspector/boolean-inspector.md](/editor/inspectors/controls/boolean-inspector/boolean-inspector.md)).

## How it works
### Component Initialization Test
1. `TestBed.configureTestingModule` is called, importing `BooleanInspector`.
2. `compileComponents` is executed to prepare the testing module.
3. `TestBed.createComponent(BooleanInspector)` creates the component fixture.
4. `fixture.detectChanges()` triggers Angular's change detection cycle.
5. The `it('should create')` block asserts that the `component` instance is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on the successful compilation and setup of the Angular testing module.
- The test only verifies existence (`toBeTruthy()`) and does not test input binding or output events.

## Configuration
No configuration.
