# Inpector.spec.ts (`editor/inspectors/inpector-window/inpector.spec.ts`)

This file contains unit tests for the `EditorInpector` component, ensuring its basic instantiation and functionality are correct within an Angular testing environment.

## Look here to
- verify the basic instantiation of the `EditorInpector` component
- test the setup process using `TestBed.configureTestingModule`
- check if the component correctly initializes after running `fixture.detectChanges()`

## Not here
- The implementation details of `EditorInpector`: see [editor/inspectors/inpector-window/inpector.md](/editor/inspectors/inpector-window/inpector.md).
- The definitions of test providers: see [testing/test-providers.md](/testing/test-providers.md).

## How it works
### Component Initialization Test
1. `TestBed.configureTestingModule` is called, importing `EditorInpector` and providing services from `testProviders`.
2. `compileComponents()` runs to prepare the testing module.
3. `TestBed.createComponent(EditorInpector)` creates the component instance and fixture.
4. `fixture.detectChanges()` triggers the component's lifecycle hooks.
5. The `it('should create', ...)` block asserts that the resulting `component` instance is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on `testProviders` correctly supplying all necessary dependencies for `EditorInpector` to initialize without errors.
- The test assumes the Angular testing environment (`TestBed`) is correctly configured and available.

## Configuration
No configuration.
