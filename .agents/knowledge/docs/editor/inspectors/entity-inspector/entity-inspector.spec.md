# EntityInspector (`editor/inspectors/entity-inspector/entity-inspector.spec.ts`)

This file contains unit tests to verify the correct initialization and instantiation of the `EntityInspector` component within an Angular testing environment.

## Look here to
- verify that the `EntityInspector` component successfully creates an instance
- check the setup process for the `EntityInspector` in tests
- see how `testProviders` are integrated into the testing module

## Not here
- component rendering logic: The component itself is tested elsewhere.
- runtime behavior: This file only tests initialization, not component lifecycle events during use.
- application configuration: Configuration is handled by `testProviders` ([testing/test-providers.md]).

## How it works
### Component Initialization Test Flow
1. `beforeEach` runs: `TestBed.configureTestingModule` is called, importing `EntityInspector` and providing `testProviders`.
2. `compileComponents` executes, compiling the necessary components.
3. `TestBed.createComponent(EntityInspector)` creates the component fixture.
4. `fixture.detectChanges()` triggers initial change detection.
5. The `it('should create')` test asserts that the resulting `component` instance is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on `testProviders` ([testing/test-providers.md]) correctly supplying necessary dependencies for `EntityInspector`.
- The test assumes Angular's `TestBed` setup successfully compiles the component structure.

## Configuration
No configuration.
