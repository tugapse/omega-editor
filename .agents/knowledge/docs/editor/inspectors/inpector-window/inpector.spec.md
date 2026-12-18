# Inpector.spec.ts (editor/inspectors/inpector-window/inpector.spec.ts)

This file contains the unit tests for the `EditorInpector` component, ensuring its basic instantiation and functionality are correct within an Angular testing environment.

## Look here to
- verify that the `EditorInpector` component initializes correctly
- check the setup process for the `EditorInpector` component using `TestBed`
- confirm that the component instance is truthy after setup

## Not here
- logic for the `EditorInpector` component itself: see [editor/inspectors/inpector-window/inpector.md](/editor/inspectors/inpector-window/inpector.md)
- details on the provided test dependencies: see [testing/test-providers.md](/testing/test-providers.md)

## How it works
### Component Initialization Flow
1. `beforeEach` executes: `TestBed.configureTestingModule` is called, importing `EditorInpector` and providing `testProviders`.
2. `compileComponents` runs to compile the testing module.
3. `TestBed.createComponent(EditorInpector)` creates the component fixture.
4. `fixture.detectChanges()` triggers change detection on the component.
5. The `it('should create')` test asserts that `component` is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on `testProviders` from [testing/test-providers.md](/testing/test-providers.md) being correctly configured for the test environment.
- The test assumes that `EditorInpector` can be successfully instantiated by Angular's testing harness.

## Configuration
No configuration.
