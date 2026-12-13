# DefaultInspectorSpec (`editor/inspectors/default-inspector/default-inspector.spec.ts`)

This file contains unit tests for the `DefaultInspector` component, ensuring it initializes correctly within an Angular testing environment.

## Look here to
- verify that the `DefaultInspector` component successfully creates instances
- test the basic setup and initialization of the `DefaultInspector` component
- check if the component passes the fundamental "should create" assertion

## Not here
- implementation details of `DefaultInspector`: see [editor/inspectors/default-inspector/default-inspector.md](/editor/inspectors/default-inspector/default-inspector.md)
- Angular testing setup configuration: handled by `@angular/core/testing`

## How it works
### Component Initialization Test
1. `TestBed.configureTestingModule` is called, importing `DefaultInspector`.
2. `TestBed.compileComponents` compiles the module.
3. `TestBed.createComponent(DefaultInspector)` creates the component fixture.
4. `fixture.detectChanges()` triggers change detection.
5. The `it('should create', ...)` block asserts that `component` is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on the successful compilation of `DefaultInspector` via `TestBed.configureTestingModule`.
- The test assumes the existence of the `DefaultInspector` class/component.

## Configuration
No configuration.
