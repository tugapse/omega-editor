# SoundMixerStateServiceSpec (`editor/components/sound-mixer/sound-mixer-state.service.spec.ts`)

This file contains unit tests verifying the state management logic, note manipulation, and sequencing features of the `SoundMixerStateService`.

## Look here to
- verify how `addNoteFromPreset` preserves preset frequency and selects the note
- test the behavior of `selectInRange` and subsequent `moveNotes` operations
- confirm that `copySelection` and `pasteAt` correctly handle note duplication and track index updates
- check the functionality of `undo()` and `redo()` on the sequence history
- validate the creation and expansion of compound patterns using `createPatternFromSelection` and `placePattern`
- ensure `isTrackAudible` correctly reflects the state after toggling mute and solo
- confirm that `setBpm` correctly rescales note start times and durations proportionally

## Not here
- The implementation details of `SoundMixerStateService` itself (see [editor/components/sound-mixer/sound-mixer-state.service.md](/editor/components/sound-mixer/sound-mixer-state.service.md)).
- The definition of `SoundMixerStateService` or its internal state structure.

## How it works
### Test Suite Execution
1. `beforeEach` initializes a fresh `SoundMixerStateService` instance.
2. Each `it` block executes a specific test case against the initialized state object.
3. Assertions verify the expected state changes (e.g., note properties, sequence length, track counts) after calling methods like `addNoteFromPreset`, `selectInRange`, `moveNotes`, `copySelection`, `undo`, `setBpm`, etc.

### Adding Notes
1. Call `state.addNoteFromPreset(kick, 0.5, 0)` using a preset from `state.presets()`.
2. Assert that the returned note retains the preset's frequency and ID, and that the note is marked as selected via `state.isSelected(note.id)`.

### Moving Notes
1. Add two notes (`n1`, `n2`) using presets.
2. Call `state.selectInRange(0.2, 1.2, 0, 2)` to select notes within a time range.
3. Prepare a map containing note IDs and their original `{ startTime, trackIndex }`.
4. Call `state.moveNotes(base, 0.5, 1)` to apply the movement transformation.
5. Assert the updated `startTime` and `trackIndex` values for both notes.

### Copy/Paste/Undo/Redo
1. Add two notes (`n1`, `n2`) and call `state.setSelection([n1.id, n2.id])`.
2. Call `state.copySelection()` to mark the selection for copying.
3. Call `state.pasteAt(2.0, 1)` to insert copies, asserting the count and new positions/track indices of the pasted notes.
4. Call `state.undo()` and assert the sequence length reverts to 2.
5. Call `state.redo()` and assert the sequence length returns to 4.

### Pattern Creation and Placement
1. Add two notes (`n1`, `n2`) and call `state.setSelection([n1.id, n2.id])`.
2. Call `state.createPatternFromSelection('Groove A')` to generate a pattern object, asserting its structure.
3. Call `state.placePattern(pattern!, 4.0, 4)` to place the pattern, asserting the resulting note count and the total number of tracks in the state.

### BPM Rescaling
1. Set the initial BPM using `state.bpm.set(120)`.
2. Add a note (`n`) with a defined duration.
3. Call `state.setBpm(240)`, capturing the ratio returned.
4. Assert the returned ratio is close to 0.5.
5. Assert the note's `startTime` and `duration` in the sequence have been scaled proportionally.

## Changing it
### Modifying Note Selection Range Logic
1. Modify the time range parameters passed to `state.selectInRange()`.
2. Ensure the `base` map construction in the test remains compatible with the new selection logic.
3. Verify that `state.moveNotes` correctly processes the notes selected by the updated range.

### Adjusting Pattern Expansion Behavior
1. Change the logic within `state.createPatternFromSelection` (in the main service file) to alter how `offsetTime` or `trackOffset` are calculated.
2. Update the expected values in the test assertions for `pattern!.notes[0].offsetTime` and `pattern!.notes[1].trackOffset`.
3. If track creation logic is modified, adjust the assertion `expect(state.tracks().length).toBeGreaterThanOrEqual(7);` accordingly.

## Contracts & pitfalls
- The state relies on `state.presets()` returning a non-empty array for tests involving note creation.
- The `moveNotes` function assumes the input `base` map contains valid IDs present in the current sequence.
- The `undo`/`redo` functionality is strictly tied to the sequence history managed internally by the service.
- When placing a pattern, the service automatically creates tracks if the specified `trackIndex` exceeds the current track count, which affects the assertion `expect(state.tracks().length).toBeGreaterThanOrEqual(7);`.

## Configuration
No configuration.
