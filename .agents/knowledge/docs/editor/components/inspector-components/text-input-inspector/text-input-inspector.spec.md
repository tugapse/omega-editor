# TextInputInspector (`editor/components/inspector-components/text-input-inspector/text-input-inspector.spec.ts`)

This file contains unit tests for the `TextInputInspector` component, verifying its basic instantiation.

## Look here to
- Verify the basic functionality of the `TextInputInspector` component.
- Ensure the `TextInputInspector` component initializes correctly during testing.

## Not here
No relevant external logic or components are tested or referenced in this file.

## How it works
### Testing component creation
1. `TestBed.configureTestingModule` is called to set up the testing module, importing `TextInputInspector`.
2. `TestBed.createComponent` creates an instance of `TextInputInspector`.
3. `fixture.detectChanges()` triggers change detection on the component.
4. The `it('should create', ...)` block asserts that the created `component` instance is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- This file only tests instantiation; it does not test component behavior, input binding, or rendering logic.

## Configuration
No configuration.
