# ObjectInspector.spec.ts (editor/inspectors/object-inspector/object-inspector.spec.ts)

This file contains unit tests for the `ObjectInspector` component, verifying its basic initialization and structure within an Angular testing environment.

## Look here to
- verify that the `ObjectInspector` component initializes successfully
- see how `TestBed` is configured for testing `ObjectInspector`
- understand the setup process using `testProviders`

## Not here
- the implementation details of the `ObjectInspector` component itself (see [editor/inspectors/object-inspector/object-inspector.md](/editor/inspectors/object-inspector/object-inspector.md))
- the contents of the provided test providers ([testing/test-providers.md](/testing/test-providers.md))

## How it works
### Component Initialization Test
1. `beforeEach` runs: `TestBed.configureTestingModule` is called, importing `ObjectInspector` and providing `testProviders`.
2. `compileComponents` is executed to build the testing module.
3. `TestBed.createComponent(ObjectInspector)` creates the component fixture.
4. `fixture.componentInstance` retrieves the component instance, and `fixture.detectChanges()` triggers initial change detection.
5. The `it('should create')` test asserts that the resulting `component` instance is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on `testProviders` from [testing/test-providers.md](/testing/test-providers.md) being correctly configured for the test environment.
- The test assumes that importing `ObjectInspector` into `TestBed.configureTestingModule` is sufficient for component setup.

## Configuration
No configuration.
