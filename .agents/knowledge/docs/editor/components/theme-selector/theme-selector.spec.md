# ThemeSelectorSpec (`editor/components/theme-selector/theme-selector.spec.ts`)

This file contains unit tests for the `ThemeSelector` component using Angular's testing utilities.

## Look here to
- verify that the `ThemeSelector` component initializes correctly
- check the basic instantiation of the `ThemeSelector` component instance

## Not here
- The implementation details of `ThemeSelector` itself (see [editor/components/theme-selector/theme-selector.md](/editor/components/theme-selector/theme-selector.md)).

## How it works
### Testing ThemeSelector Initialization
1. `TestBed.configureTestingModule` is called to set up the testing module, importing `ThemeSelector`.
2. `TestBed.compileComponents()` compiles the necessary components.
3. `TestBed.createComponent(ThemeSelector)` creates the component fixture.
4. `fixture.detectChanges()` triggers change detection.
5. The `it('should create', ...)` block asserts that the `component` instance is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on Angular's `TestBed` setup succeeding for the component to be considered "created."

## Configuration
No configuration.
