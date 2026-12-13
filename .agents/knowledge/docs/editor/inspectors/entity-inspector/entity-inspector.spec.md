# EntityInspectorSpec (`editor/inspectors/entity-inspector/entity-inspector.spec.ts`)

This file contains unit tests for the `EntityInspector` component, ensuring it initializes correctly within an Angular testing environment.

## Look here to
- verify the basic instantiation of the `EntityInspector` component
- test the setup process using `TestBed` and `testProviders`
- confirm that the component instance is truthy after component creation

## Not here
- The implementation details of `EntityInspector` itself (see [editor/inspectors/entity-inspector/entity-inspector.md](/editor/inspectors/entity-inspector/entity-inspector.md)).
- The contents or structure of the provided test dependencies (see [testing/test-providers.md](/testing/test-providers.md)).

## How it works
### Component Initialization Test
1. `TestBed.configureTestingModule` is called, importing `EntityInspector` and providing `testProviders`.
2. `compileComponents()` is executed to prepare the testing module.
3. `TestBed.createComponent(EntityInspector)` creates the component fixture.
4. `fixture.detectChanges()` triggers change detection on the component.
5. The `it('should create', ...)` block asserts that the resulting `component` instance is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on `testProviders` being correctly configured to support the `EntityInspector` component.
- The test assumes Angular's `TestBed` setup successfully compiles the component.

## Configuration
No configuration.
