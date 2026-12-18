# DefaultInspectorSpec (`editor/inspectors/default-inspector/default-inspector.spec.ts`)

This file contains unit tests for the `DefaultInspector` component, verifying its initialization and its behavior when handling a `NumberRange` input type.

## Look here to
- verify that the `DefaultInspector` component initializes correctly
- test how the `DefaultInspector` component handles a `NumberRange` value when the slider input changes
- check the expected output when the `component.change` observable emits a value after user interaction

## Not here
- The implementation details of `DefaultInspector` itself (see [editor/inspectors/default-inspector/default-inspector.md](/editor/inspectors/default-inspector/default-inspector.md)).
- The definition of `NumberRange` (see `omega-game-engine`).

## How it works
### Testing component creation
1. `beforeEach` configures the testing module to include `DefaultInspector`.
2. `TestBed.createComponent(DefaultInspector)` creates the component instance.
3. `fixture.detectChanges()` triggers initial rendering.
4. The `it('should create')` test asserts that the resulting `component` instance is truthy.

### Testing NumberRange interaction
1. A `NumberRange` instance is created with specific limits (1, 0, 10, 0.5).
2. The component's `item` property is set to include this range under a 'range' type.
3. `fixture.detectChanges()` updates the view.
4. The component's `change` observable is subscribed to capture emitted values.
5. The DOM element corresponding to the range slider is queried.
6. The slider's value is programmatically set to '4' and an 'input' event is dispatched.
7. The test asserts that the emitted value matches the original `range` object and that `component.item.value` and `range.value` are updated correctly.

## Changing it
### Modifying NumberRange testing behavior
1. Adjust the initial parameters passed to `new NumberRange(...)` in the test case.
2. Update the expected values in `expect([slider.min, slider.max, slider.step])` if the range definition changes.
3. Modify the value set on the slider (`slider.value = '4'`) and assert against the new expected state.

## Contracts & pitfalls
- The test assumes that the DOM element for the range slider can be found using `input[type=range]`.
- The test relies on `fixture.changeDetectorRef.markForCheck()` being called before the interaction simulation to ensure state updates are captured correctly.

## Configuration
No configuration.
