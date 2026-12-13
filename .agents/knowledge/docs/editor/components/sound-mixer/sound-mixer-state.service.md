# SoundMixerStateService (`src/editor/components/sound-mixer/sound-mixer-state.service.ts`)

This service manages the entire state of the Sound Mixer, including tracks, musical notes, presets, tempo, and history for undo/redo operations.

## Look here to
- How to change the default BPM range or the minimum/maximum history size?
- Where is the logic to rescale all notes when `setBpm` is called?
- How to implement a new state change that needs to be tracked in the undo/redo history?
- What are the constraints on note selection when using `selectInRange`?
- How to ensure tracks are created when pasting a pattern that requires more tracks?

## Not here
- The structure and definition of `MixerTrack`, `SynthPreset`, `SynthNote`, etc., are defined in [editor/models/synth.types.md](/editor/models/synth.types.md).
- The mechanism for generating unique IDs is handled by [app/random-id.md](/app/random-id.md).
- Internationalization strings are managed via [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initializing State
1. `createDefaultTracks(5)` is called to generate the initial array of `MixerTrack` objects.
2. `createDefaultPresets()` is called to populate the initial `SynthPreset[]`.
3. The `SoundMixerStateService` is instantiated, setting initial signals for `bpm` (120), `loop` (false), `masterVolume` (0.85), and `snapSubdivision` (4).

### Rescaling Notes on BPM Change
1. `setBpm(rawBpm)` is called with a raw BPM value.
2. The raw BPM is validated and clamped to the range [40, 240], resulting in `nextBpm`.
3. If `nextBpm` differs from the current BPM, a `ratio` (`prevBpm / nextBpm`) is calculated.
4. `this.bpm.set(nextBpm)` updates the tempo.
5. If the sequence is not empty, `this.sequence.update` maps over all notes, adjusting `startTime` and `duration` by the `ratio` (with precision rounding), ensuring temporal alignment to the new grid.

### Adding a Note from Preset
1. `addNoteFromPreset` is called with a `SynthPreset`, `startTime`, and `trackIndex`.
2. `this.pushHistory()` is executed to save the current state before modification.
3. The `trackIndex` is clamped to the valid range of existing tracks.
4. A new `SynthNote` is created, assigned a random ID, and added to the sequence.
5. `this.selectSingle(note.id)` is called to select the newly created note.

### Copying and Pasting Selection
1. `copySelection` is called on selected notes.
2. The notes are transformed into `ClipboardNote[]` by calculating `offsetTime` and `trackOffset` relative to the minimum time/track of the selection.
3. `this.clipboard.set(items)` stores the data.
4. `pasteAt(targetTime, targetTrack)` is called.
5. The service ensures the track count is sufficient using `ensureTrackCount`.
6. New `SynthNote` instances are created using the clipboard data, applying the `snapTime` function to the target time plus the item's offset time.
7. The new notes are added to the sequence, and selection is set to the new notes.

## Changing it
### Adjusting Tempo Limits and History Size
1. Modify the constant `MAX_HISTORY` at the top of the file to change the maximum number of states stored in `undoStack`.
2. Modify the constant `MIN_DURATION` to change the minimum allowed duration for notes when snapping.
3. If you need to change the BPM range, modify the clamping logic inside `setBpm` (e.g., changing `Math.max(40, ...)` or `Math.min(240, ...)`).

### Implementing a Custom State Update that Requires History Tracking
1. Identify the state change (e.g., a new method to change track properties).
2. Call `this.pushHistory()` immediately before modifying the relevant signal (`this.tracks.update(...)` or `this.sequence.update(...)`).
3. Ensure the modification is atomic (e.g., using `.update()` on the signal).

### Modifying Note Movement Logic
1. To change how notes are moved, modify `moveNotes`.
2. Adjust the clamping logic for `clampedDeltaTime` and `clampedDeltaTrack` to alter how relative spacing is preserved during movement.
3. Ensure that the resulting `startTime` and `trackIndex` are passed through `this.snapTime()` and `Math.max(0, ...)` respectively.

## Contracts & pitfalls
- `setBpm` relies on `rawBpm` being finite; otherwise, it returns 1, resulting in no state change.
- `snapTime` and `snapDuration` enforce minimum values (`MIN_DURATION`) and grid alignment based on `snapSeconds`, which is derived from `bpm` and `snapSubdivision`.
- `undo()` and `redo()` rely on `this.snapshot()` correctly capturing the state of `tracks` and `sequence` at that moment.
- `loadProjectData` assumes that if `data.tracks` is present, it contains valid `MixerTrack` structures, and it overwrites the current track list entirely.
- `copySelection` calculates offsets relative to the minimum time/track of the selection; if the selection is empty, it returns `false`.

## Configuration
No configuration.
