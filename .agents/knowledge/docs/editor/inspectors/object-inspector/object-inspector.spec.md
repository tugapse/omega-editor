# ObjectInspector (`editor/inspectors/object-inspector/object-inspector.spec.ts`)

This file contains unit tests for the `ObjectInspector` component to verify its basic instantiation and functionality within an Angular testing environment.

## Look here to
- verify the basic instantiation of the `ObjectInspector` component
- test the setup process using `TestBed` and `testProviders`
- confirm that the component instance is truthy after component creation

## Not here
- implementation details of `ObjectInspector`: see [editor/inspectors/object-inspector/object-inspector.md](/editor/inspectors/object-inspector/object-inspector.md)
- definitions of test providers: see [testing/test-providers.md](/testing/test-providers.md)

## How it works
### Component Initialization Test
1. `TestBed.configureTestingModule` is called, importing `ObjectInspector` and providing services from `testProviders`.
2. `compileComponents()` is executed to prepare the testing module.
3. `TestBed.createComponent(ObjectInspector)` creates the component instance.
4. `fixture.detectChanges()` triggers change detection.
5. The `it('should create', ...)` block asserts that `component` is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on `testProviders` correctly supplying necessary dependencies for `ObjectInspector` to initialize without errors.

## Configuration
No configuration.
