# AudioInspectorSpec (`editor/inspectors/audio-inspector/audio-inspector.spec.ts`)

This file contains unit tests for the `AudioInspector` component, `FilterList` component, and utility functions related to audio inspection, including `DistanceCurve`.

## Look here to
- verify how `AudioInspector` handles emitter properties like `spatial` and `clips`
- test the logic in `AudioInspector` regarding when one `AudioListenerBehaviour` detects another
- check the functionality of `FilterList` for moving, removing, and applying presets to filters
- confirm that `FilterFields` correctly handles typed values for audio filters, especially when input is non-numeric
- see how custom filters like `TremoloFilter` are registered and displayed in `FilterList`
- understand the expected output format of `DistanceCurve.curve` for different curve types

## Not here
- The implementation details of `AudioInspector` itself (see `./audio-inspector.ts`).
- The definition of `AudioEmitterBehaviour` or `AudioListenerBehaviour` (see `omega-game-engine`).
- The implementation of `FilterFields` or `FilterList` (see `./filter-list/filter-fields.ts` or `./filter-list/filter-list.ts`).
- The definition of `Scene` or `SceneEntity` (see `omega-game-engine`).

## How it works
### Testing AudioInspector component behavior
1. Instantiate `AudioInspector` using `show(behaviour)` with an `AudioEmitterBehaviour`.
2. Assert that the `editor-distance-curve` element is present when `emitter.spatial` is non-zero.
3. Modify `emitter.spatial` to 0 and set `emitter.clips`, then call `fixture.detectChanges()`.
4. Assert that `editor-distance-curve` is null and the count of elements with class `.clip` is 1.

### Testing AudioListener interaction
1. Create a `Scene` and populate it with multiple `AudioListenerBehaviour` instances.
2. Call `show()` for the first listener and assert `otherListener` is null.
3. Call `show()` for the second listener and assert `otherListener` is the name of the first listener.
4. Set `listeners[0].active = false` and call `show()` for the second listener again, asserting `otherListener` is null.

### Testing FilterList operations
1. Create two `LowPassFilter` instances, `a` and `b`.
2. Initialize `FilterList` with `a` and `b` using `listOf()`.
3. Call `list.move(0, 1)` and assert the filter order is `[b, a]`.
4. Call `list.remove(b)` and assert the filter order is `[a]`.
5. Simulate an event on a `<select>` element and call `list.usePreset()`, asserting the filter classes match a predefined sequence.

### Testing FilterFields value typing
1. Create a `LowPassFilter` instance and extract its frequency field using `FilterFields.of(filter)`.
2. Simulate an input element with a large string value ('999999') and call `list.type()`.
3. Assert that `filter.frequency` is clamped to 20000.
4. Simulate an empty input and call `list.type()`, asserting `filter.frequency` remains 20000 and the input value is '20000'.

### Testing FilterList registration of custom filters
1. Register `TremoloFilter` using `ObjectInstanciator.addDependency`.
2. Call `listOf()` and assert that 'Slow Tremolo' is in the available filter labels.
3. Assert that `FilterFields.of(new TremoloFilter())` returns the correct structure for its fields.

### Testing DistanceCurve calculation
1. Call `DistanceCurve.curve(1, 20, 'linear')` and split the result.
2. Assert the first point is '0.0,0.0'.
3. Assert the last point is '200.0,48.0'.

## Changing it
### Modifying how `AudioInspector` reacts to emitter properties
1. Locate the test case `it('edits an emitter, and hides what does not count')`.
2. Adjust the input conditions (`emitter.spatial`, `emitter.clips`) to test a different state transition.
3. Ensure the assertions correctly reflect the expected DOM changes based on the current implementation logic.

### Adjusting `FilterList` preset application
1. Locate the test case `it('moves, removes, and replaces with a preset')`.
2. Modify the simulated event on the `<select>` element to trigger a different preset application logic.
3. Update the expected filter class array in the assertion to match the new preset.

## Contracts & pitfalls
- `AudioInspector` relies on the presence of specific custom elements (`editor-distance-curve`) in the DOM to render features.
- `FilterList` assumes that `FilterFields.of(filter)` correctly maps all properties of an `AudioFilter` instance to UI fields.
- The `list.type()` function in `FilterList` enforces clamping/typing on input values, even if the input string is invalid, defaulting to a specific value (e.g., 20000 for frequency).
- `DistanceCurve.curve` output format is strictly space-separated pairs of "X.X,Y.Y".

## Configuration
No configuration.
