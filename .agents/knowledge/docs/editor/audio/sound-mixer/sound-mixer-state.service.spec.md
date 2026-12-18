# SoundMixerStateServiceSpec (`editor/audio/sound-mixer/sound-mixer-state.service.spec.ts`)

This file contains the unit tests for `SoundMixerStateService`, verifying its state management logic for notes, patterns, audio visibility, and BPM scaling.

## Look here to
- verify how `addNoteFromPreset` handles frequency and selection upon note creation
- test the logic for selecting a range of notes and subsequently moving them while preserving offsets
- check the full lifecycle of copy, paste, and duplication operations, including undo/redo functionality
- confirm that creating a compound pattern from a selection correctly structures the pattern data
- validate that placing a pattern automatically creates necessary tracks if they do not exist
- ensure that `isTrackAudible` correctly evaluates visibility based on mute and solo states
- confirm that `setBpm` correctly rescales note start times and durations proportionally

## Not here
- The actual implementation of `SoundMixerStateService` itself (see [editor/audio/sound-mixer/sound-mixer-state.service.md](/editor/audio/sound-mixer/sound-mixer-state.service.md)).
- The primary application entry point logic ([main.md](/main.md)).

## How it works
### Test Suite Initialization
1. `beforeEach` runs to instantiate a fresh `SoundMixerStateService` instance for each test.

### Test: adds notes preserving preset frequency and selects them
1. Retrieve a preset from `state.presets()`.
2. Call `state.addNoteFromPreset(kick, 0.5, 0)` to create a note.
3. Assert that the note's frequency matches the preset's frequency and its `presetId` matches the preset's ID.
4. Assert that `state.isSelected(note.id)` returns true.

### Test: selects multiple notes in a marquee range and moves them preserving offsets
1. Create two notes, `n1` and `n2`, using presets.
2. Call `state.selectInRange(0.2, 1.2, 0, 2)` to select the notes.
3. Call `state.moveNotes(base, 0.5, 1)` using a map containing initial note positions.
4. Assert that the updated notes in `state.sequence()` reflect the correct time and track index offsets.

### Test: copies, pastes, and duplicates selected notes with undo/redo
1. Create two notes, `n1` and `n2`, and set them as the selection using `state.setSelection()`.
2. Call `state.copySelection()` and assert it returns true.
3. Call `state.pasteAt(2.0, 1)` and assert the returned array contains two notes at the expected start times and track indices.
4. Call `state.undo()` and assert the sequence length reverts to 2.
5. Call `state.redo()` and assert the sequence length returns to 4.

### Test: creates a compound pattern preset from selection and expands it on drop
1. Create two notes, `n1` and `n2`, and set them as the selection.
2. Call `state.createPatternFromSelection('Groove A')` to generate a pattern object.
3. Assert the pattern is truthy and contains two notes with expected `offsetTime` and `trackOffset`.
4. Call `state.placePattern(pattern!, 4.0, 4)` to drop the pattern.
5. Assert the placed notes have the correct start time and track index.
6. Assert that `state.tracks().length` is greater than or equal to 7.

### Test: evaluates mute and solo audibility accurately
1. Assert initial audibility for track 0 is true.
2. Call `state.toggleMute(0)` and assert track 0 is no longer audible.
3. Call `state.toggleMute(0)` again and assert track 0 is audible.
4. Call `state.toggleSolo(1)` and assert track 1 is audible, even if other tracks are muted.

### Test: rescales note start times and durations proportionally when BPM changes
1. Set the BPM to 120 using `state.bpm.set(120)`.
2. Create a note `n` with a specific duration.
3. Call `state.setBpm(240)` and capture the returned ratio.
4. Assert the returned ratio is close to 0.5.
5. Assert the BPM is updated to 240.
6. Assert the updated note's `startTime` and `duration` are scaled correctly (e.g., duration is halved).

## Changing it
### Modifying Note Creation Logic
1. Modify the logic within `state.addNoteFromPreset` (in the service implementation) if the default selection behavior needs to change.
2. Update the corresponding test case to reflect the new selection state assertion.

### Changing Pattern Placement Track Creation
1. Adjust the track creation threshold or logic within `state.placePattern` (in the service implementation).
2. Update the assertion in the test case to verify the new minimum track count or track creation behavior.

## Contracts & pitfalls
- The tests assume that `state.presets()` returns an array containing at least two elements for tests involving multiple presets.
- The `moveNotes` operation relies on the input `base` map containing accurate initial `startTime` and `trackIndex` for all selected notes.
- The `undo`/`redo` functionality relies on the internal state history being correctly managed by the service.
- The BPM scaling logic is highly sensitive to the ratio calculation; ensure the `setBpm` implementation correctly handles the ratio derivation.

## Configuration
No configuration.
