# SoundMixerStateService (`src/editor/audio/sound-mixer/sound-mixer-state.service.ts`)

This service acts as the central, reactive state store for the Sound Mixer component, managing all timeline data, track configurations, presets, and history for undo/redo.

## Look here to
- How do I change the BPM and ensure all existing notes scale correctly?
- Where is the logic to snap a time value to the current grid subdivision?
- How can I implement a new feature that modifies the timeline sequence or tracks?
- What are the methods for copying and pasting notes while maintaining relative offsets?
- How is the state serialized for saving or deserialized when loading a project?

## Not here
- The structure and definitions of `MixerTrack`, `SynthNote`, or `SoundPatternPreset` are defined in [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).
- The underlying ID generation mechanism is provided by [app/random-id.md](/app/random-id.md).
- Internationalization strings are managed via [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Timeline State Management
1. The service initializes core state signals: `bpm`, `loop`, `masterVolume`, `snapSubdivision`, and `pixelsPerSecond`.
2. It initializes collections: `tracks` (from `MixerDefaults.tracks(5)`), `presets` (from `MixerDefaults.presets()`), `patterns`, `sequence`, and `clipboard`.
3. Computed properties derive values like `beatDuration` (based on `bpm`) and `snapSeconds` (based on `snapSubdivision`).
4. `snapTime(rawTime)` and `snapDuration(rawDuration)` calculate grid-aligned values using the current `snapSeconds`.
5. `setBpm(rawBpm)` updates `bpm` and then iterates over `sequence` to proportionally rescale `startTime` and `duration` using a calculated ratio.

### Undo/Redo Flow
1. Any state-modifying action (e.g., `addNoteFromPreset`, `removeNote`) calls `pushHistory()`.
2. `pushHistory()` takes a deep copy of the current state (`snapshot()`) and pushes it onto `undoStack`, clearing `redoStack`.
3. `undo()` pops the last state from `undoStack`, pushes the *current* state onto `redoStack`, and then sets the service state (`tracks`, `sequence`) to the popped snapshot.
4. `redo()` reverses the process, popping from `redoStack` and applying that state.

### Note Manipulation Flow
1. To add a note, `addNoteFromPreset` calls `pushHistory()`, creates a new `SynthNote` using `RandomId.create()`, updates `sequence`, and calls `selectSingle()`.
2. To modify a note's parameters, `updateNote` calls `pushHistory()`, finds the note by `id`, and updates its properties within `sequence`.
3. To move notes, `moveNotes` requires a `baseNotes` map, calculates clamped deltas based on the group's min/max bounds, and then maps over `sequence` to apply the time/track shifts using `snapTime`.

### Copy/Paste Flow
1. `copySelection()` identifies selected notes, calculates the bounding box (minTime, minTrack), and transforms them into `ClipboardNote` objects with relative `offsetTime` and `trackOffset`.
2. `pasteAt(targetTime, targetTrack)` retrieves items from `clipboard`, ensures sufficient tracks via `ensureTrackCount()`, calculates absolute positions using `snapTime`, and appends the new notes to `sequence`.

## Changing it
### Changing Grid Snapping Logic
1. Modify the calculation within `snapSeconds` to change how `snapSubdivision` affects the time step.
2. If the snapping behavior needs to change for zero subdivision, adjust the fallback logic in `snapTime` and `snapDuration`.

### Modifying BPM Scaling Behavior
1. Update the bounds check (`Math.max(40, Math.min(240, ...))`) inside `setBpm` if the acceptable BPM range needs adjustment.
2. If the time scaling factor calculation needs to change, modify the ratio calculation within `setBpm`.

### Implementing a New State Persistence Feature
1. Add a new signal property to `SoundMixerStateService` to hold the new state data.
2. Implement a corresponding getter/setter method that reads/writes this new data to/from `toProjectData()` and `loadProjectData()`.
3. Ensure that any method that modifies this new state calls `pushHistory()` if it should be undoable.

## Contracts & pitfalls
- State modification methods (`addNoteFromPreset`, `removeNote`, etc.) must be called to trigger history tracking; direct signal manipulation bypasses undo/redo.
- `setBpm` automatically rescales all existing notes; if this automatic scaling is undesirable for a specific use case, the logic must be bypassed or overridden.
- `snapTime` and `snapDuration` rely on `snapSeconds()` being correctly calculated; if `snapSubdivision` is 0, the fallback logic applies, which is not always a true grid snap.
- `moveNotes` clamps deltas based on the bounding box of the selected notes to preserve relative spacing; this clamping behavior is critical for predictable movement.
- `loadProjectData` overwrites the entire state; calling it without proper validation can lead to inconsistent state if partial data is provided.

## Configuration
No configuration.
