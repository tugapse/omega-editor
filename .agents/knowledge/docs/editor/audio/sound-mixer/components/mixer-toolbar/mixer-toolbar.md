# MixerToolbarComponent (`src/editor/audio/sound-mixer/components/mixer-toolbar/mixer-toolbar.ts`)

This component manages the user interface controls for the sound mixer, exposing events for playback, tempo, snapping, and asset management.

## Look here to
- How to trigger playback, pause, or stop the sound mixer via the toolbar.
- Where to modify the BPM input validation logic (range 40-240).
- How to update the snap subdivision setting using `onSnapChange`.
- Which services (`SoundMixerStateService`, `SoundMixerPlaybackService`) are injected and used.
- How to handle file selection for loading a project using `onProjectFileSelected`.
- Where the `hasActiveProject` and `isSavingAsset` inputs are consumed.

## Not here
- The definition of `SnapSubdivision`: found in [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).
- The implementation details of state management: handled by `SoundMixerStateService`.
- The implementation details of playback control: handled by `SoundMixerPlaybackService`.

## How it works
### Initialization and Input Handling
1. The component initializes by injecting `SoundMixerStateService` (state) and `SoundMixerPlaybackService` (playback).
2. It observes `@Input() hasActiveProject` and `@Input() isSavingAsset` to determine UI state.
3. User interactions trigger `@Output()` events (e.g., `play`, `bpmChange`, `saveProject`).
4. `onBpmInput` validates BPM input (must be finite and between 40 and 240) before emitting `bpmChange`.
5. `onBpmChange` clamps BPM input between 40 and 240, updates the input field, and emits `bpmChange`.
6. `onSnapChange` reads the selected value from the HTMLSelectElement and calls `this.state.snapSubdivision.set()` to update the state.
7. `onZoomInput` reads the input value and calls `this.state.pixelsPerSecond.set()` to update the state.
8. `onMasterInput` reads the input value and calls `this.state.masterVolume.set()` to update the state.
9. `onProjectFileSelected` reads the selected file from the input, clears the input value, and emits the `File` object via `loadProjectFile`.

### Timecode Formatting
1. `formatTimecode(seconds)` calculates minutes, seconds, and centiseconds from total seconds.
2. It returns the formatted string in MM:SS.cc format.

## Changing it
### Adjusting BPM Validation Range
1. Modify the bounds check within `onBpmInput` to change the minimum or maximum BPM allowed.
2. If changing the range, ensure related UI components consuming `bpmChange` are aware of the new constraints.
3. No other files appear to require modification based on this component's logic.

### Modifying State Updates
1. To change how volume or snapping updates the state, modify the corresponding handler (`onMasterInput` or `onSnapChange`).
2. Ensure the input type matches the expected type in `SoundMixerStateService` (e.g., `Number` for volume, `SnapSubdivision` for snapping).

## Contracts & pitfalls
- The component relies on `SoundMixerStateService` and `SoundMixerPlaybackService` being correctly initialized and available via injection.
- `onBpmInput` strictly enforces that BPM values must be finite numbers between 40 and 240; invalid inputs are silently ignored.
- `onBpmChange` enforces clamping (40-240) and updates the input element's value synchronously before emitting.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be propagated via `@Input()` changes or event emissions to trigger UI updates.

## Configuration
No configuration.
