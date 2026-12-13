# Toggle Spec (`app/components/toggle/toggle.spec.ts`)

This file contains unit tests for the `Toggle` component to verify its basic instantiation.

## Look here to
- verify that the `Toggle` component initializes correctly
- test the basic setup and component creation lifecycle for `Toggle`

## Not here
- component rendering logic: handled by the `Toggle` component itself.
- interaction testing: this file only checks creation, not user events.

## How it works
### Component Initialization Test
1. `TestBed.configureTestingModule` is called, importing `Toggle`.
2. `TestBed.compileComponents()` compiles the testing module.
3. `TestBed.createComponent(Toggle)` creates the component instance and fixture.
4. `fixture.detectChanges()` triggers change detection.
5. The `it('should create', ...)` block asserts that the `component` instance is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on Angular's `TestBed` setup being correctly configured to load `Toggle`.
- The test only verifies existence (`toBeTruthy()`), not internal state or behavior.

## Configuration
No configuration.
