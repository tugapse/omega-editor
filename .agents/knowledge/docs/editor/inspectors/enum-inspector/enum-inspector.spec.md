# EnumInspectorSpec (`editor/inspectors/enum-inspector/enum-inspector.spec.ts`)

This file contains the unit tests for verifying the correct initialization and availability of the `EnumInspector` component.

## Look here to
- verify that the `EnumInspector` component instance is created successfully
- test the setup process for the `EnumInspector` component in a testing environment
- ensure the `EnumInspector` module is correctly imported into the testing module

## Not here
- implementation details of `EnumInspector`: see [editor/inspectors/enum-inspector/enum-inspector.md](/editor/inspectors/enum-inspector/enum-inspector.md)
- application-wide configuration settings: see [environment.md](/environment.md)

## How it works
### Test Setup
1. `beforeEach` runs: `TestBed.configureTestingModule` is called, importing `EnumInspector`.
2. `compileComponents` is executed to prepare the testing environment.
3. `TestBed.createComponent(EnumInspector)` creates the component fixture.
4. `fixture.detectChanges()` triggers initial change detection.

### Component Creation Test
1. The `it('should create')` block asserts that the `component` instance returned by the fixture is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on Angular's testing module (`TestBed`) being correctly configured to load `EnumInspector`.
- The test assumes that `EnumInspector` can be successfully instantiated without external dependencies failing during setup.

## Configuration
No configuration.
