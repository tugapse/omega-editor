# TextInputInspectorSpec (`editor/inspectors/controls/text-input-inspector/text-input-inspector.spec.ts`)

This file contains unit tests for the `TextInputInspector` component, verifying its basic initialization within an Angular testing environment.

## Look here to
- verify that the `TextInputInspector` component instance is successfully created
- test the setup process for the `TextInputInspector` component
- ensure the component initializes correctly using `TestBed`

## Not here
- component rendering logic: Handled by the component itself, not the spec file.
- application-wide configuration: Handled by environment files like [environment.md](/environment.md).

## How it works
### Component Initialization Test
1. `beforeEach` runs: `TestBed.configureTestingModule` is called, importing `TextInputInspector`.
2. `compileComponents` is executed to prepare the testing module.
3. `TestBed.createComponent(TextInputInspector)` creates the component fixture.
4. `fixture.detectChanges()` triggers initial change detection.
5. The `it('should create', ...)` block asserts that `component` is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on Angular's `TestBed` successfully compiling the `TextInputInspector` module.
- The test only verifies existence (`toBeTruthy()`) and does not test specific input binding or rendering behavior.

## Configuration
No configuration.
