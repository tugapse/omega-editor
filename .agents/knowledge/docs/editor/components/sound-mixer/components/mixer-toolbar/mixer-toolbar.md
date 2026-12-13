# MixerToolbarComponent (`src/editor/components/sound-mixer/components/mixer-toolbar/mixer-toolbar.ts`)

This component renders the user interface toolbar for controlling the sound mixer, handling playback controls, BPM, snapping, and asset loading.

## Look here to
- How to trigger a project save or load operation from the toolbar?
- Where is the logic for clamping BPM values between 40 and 240?
- How to update the global snap subdivision setting from the toolbar?
- Which services are responsible for managing the current sound mixer state and playback?
- How to format timecode for display in the toolbar?

## Not here
- The definition of `SnapSubdivision`: found in [editor/models/synth.types.md](/editor/models/synth.types.md).
- The internationalization utility functions: found in [i18n/i18n.md](/i18n/i18n.md).
- The implementation details of sound mixer state management: found in `SoundMixerStateService`.
- The implementation details of playback control: found in `SoundMixerPlaybackService`.

## How it works
### Initialization and State Injection
1. The component initializes by injecting `SoundMixerStateService` (to access `snapSubdivision`, `pixelsPerSecond`, `masterVolume`) and `SoundMixerPlaybackService` (for playback control).
2. It uses `ChangeDetectionStrategy.OnPush` for efficient rendering.

### Handling BPM Input
1. `onBpmInput` validates input against the range [40, 240] before emitting the value via `bpmChange`.
2. `onBpmChange` reads the input, clamps the value to [40, 240] and rounds it, updates the input field, and emits the clamped value via `bpmChange`.

### Handling Snap Subdivision
1. `onSnapChange` reads the selected value from the HTML `<select>` element and uses `this.state.snapSubdivision.set()` to update the state service.

### Handling Zoom and Volume Changes
1. `onZoomInput` reads the input value and sets it on `this.state.pixelsPerSecond`.
2. `onMasterInput` reads the input value and sets it on `this.state.masterVolume`.

### Loading Project File
1. `onProjectFileSelected` reads the selected file from the input element, clears the input value, and emits the `File` object via `loadProjectFile`.

## Changing it
### Modifying BPM Range Constraints
1. Update the validation logic within `onBpmInput` and `onBpmChange` to reflect the new minimum and maximum BPM values.
2. If the range change affects UI defaults, update the template bindings in `./mixer-toolbar.html`.

### Changing State Update Mechanism
1. If the state service method for updating BPM changes, update the call site in `onBpmChange` to use the new service method signature.
2. If the state service for volume changes, update the call site in `onMasterInput` to use the new service method signature.

## Contracts & pitfalls
- The component relies on `SoundMixerStateService` and `SoundMixerPlaybackService` being correctly initialized and available via injection.
- BPM input validation strictly enforces the range [40, 240] in both input handlers.
- The `onSnapChange` handler assumes the selected value from the HTML `<select>` corresponds directly to a valid `SnapSubdivision` type.
- `onProjectFileSelected` explicitly clears the input element's value (`input.value = '';`) after emitting the file, which is necessary for re-selecting the same file.

## Configuration
No configuration.
