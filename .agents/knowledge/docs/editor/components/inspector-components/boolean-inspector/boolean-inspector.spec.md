# BooleanInspectorSpec (`editor/components/inspector-components/boolean-inspector/boolean-inspector.spec.ts`)

This file contains unit tests for the `BooleanInspector` component to verify its basic instantiation and functionality.

## Look here to
- verify the basic creation of the `BooleanInspector` component
- ensure the `BooleanInspector` component initializes correctly during testing setup

## Not here
- component rendering logic: This is a test file, not the component implementation.
- data binding or interaction logic: Specific behavior tests are not present here.

## How it works
### Test Suite Execution
1. `beforeEach`: Configures the testing module using `TestBed.configureTestingModule` including `BooleanInspector`.
2. Compiles components.
3. Creates a `BooleanInspector` fixture and component instance.
4. Triggers change detection (`fixture.detectChanges()`).
5. `it('should create')`: Asserts that the created `component` instance is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on Angular's testing module setup succeeding.
- The test only verifies existence (`toBeTruthy()`) and does not test component inputs or outputs.

## Configuration
No configuration.
