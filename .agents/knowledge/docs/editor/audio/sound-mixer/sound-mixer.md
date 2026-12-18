# SoundMixerComponent (`src/editor/audio/sound-mixer/sound-mixer.ts`)

This component manages the entire sound mixing interface, orchestrating interactions between the timeline, preset management, sound design tools, and playback controls.

## Look here to
- How do I trigger playback and ensure the playhead is visible on the timeline?
- Where is the logic to save the current sequence as a WAV asset to the project?
- How can I open the sound designer panel to edit a specific timeline note's preset?
- What are the keyboard shortcuts implemented for selection, copy, paste, and playback control?
- How is the project state loaded from a local JSON file?
- Where is the default preset structure defined for the sound designer?

## Not here
- The definition of `MixerProjectData`, `SoundPatternPreset`, `SynthNote`, or `SynthPreset` structures are in `./synth.types`.
- The core state management logic for notes and presets resides in `SoundMixerStateService` ([./sound-mixer-state.service.md]).
- The actual audio rendering and playback sequencing is handled by `SoundMixerPlaybackService` ([./sound-mixer.service.md]).

## How it works
### Initialization Flow
1. `ngAfterViewInit` calls `this.playback.loadDemoSong('chiptune_quest', this.state.presets())` to initialize playback with demo data.
2. `ngOnDestroy` calls `this.playback.stopSequence()` to halt playback upon component destruction.

### Playback Control Flow
1. `triggerPlay` calls `this.playback.playSequence((t) => this.timeline?.ensurePlayheadVisible(t))` to start playback, ensuring the playhead is visible at time `t`.
2. `onSeek` calls `this.playback.seekTo(time, (t) => this.timeline?.ensurePlayheadVisible(t))` to move the playback position, ensuring the playhead is visible at time `t`.
3. `onBpmChange` calls `this.state.setBpm(newBpm)` to update the BPM, and if the ratio is not 1, calls `this.playback.rescaleForBpm(ratio, (t) => this.timeline?.ensurePlayheadVisible(t))` to adjust the sequence timing.

### Sound Designer Editing Flow
1. To open for a new preset, `openDesigner` sets `editingPresetId` and `designerDraft` (using `getDefaultPreset` if no preset is provided), then sets `isDesignerOpen` to true.
2. To open for a timeline note, `openDesignerForTimelineNote` sets `editingTimelineNoteId` and `designerDraft` based on the note, then sets `isDesignerOpen` to true.
3. `savePreset` checks `editingTimelineNoteId()`: if set, it calls `this.state.updateNote(noteId, draft)`; otherwise, it calls `this.state.savePreset(draft, this.editingPresetId())`. Finally, it calls `closeDesigner()`.

### Pattern Creation Flow
1. `openPatternNamePrompt` checks for selected notes, sets `isNamingPattern` to true, and populates `patternNameDraft`.
2. `confirmSavePattern` calls `this.state.createPatternFromSelection(this.patternNameDraft())`, sets `isNamingPattern` to false, and shows a success toast if creation succeeded.

### Project Export/Import Flow
1. `saveWavToProject` checks for an active project ID and `isSavingAsset` status. It calls `this.playback.renderWavBlob()`, creates a `File` object, and uses `this.assetService.uploadAsset` to save the blob.
2. `saveProjectJson` calls `this.state.toProjectData()` to get the data, creates a `Blob`, and uses `this.downloads.save` to trigger a download.
3. `loadProjectJson` reads the file text, parses it, calls `this.playback.stopSequence()`, and then calls `this.state.loadProjectData(parsed)`.

## Changing it
### Modifying Keyboard Shortcut Behavior
1. Update the logic within `onKeyDown` to check for new key combinations or target elements.
2. Ensure that checks for `this.isDesignerOpen()` and `this.isNamingPattern()` correctly gate the new behavior.
3. If the shortcut interacts with state, ensure `this.state` methods (like `copySelection` or `duplicateSelection`) are correctly called.

### Changing the Default Preset Structure
1. Modify the return object within `getDefaultPreset()`.
2. Update the corresponding types in `./synth.types` if new fields are added or removed.
3. Ensure that any component consuming `designerDraft` (like the Sound Designer) is prepared for the new structure.

### Altering Project Persistence Format
1. Modify the data structure returned by `this.state.toProjectData()` in `SoundMixerStateService`.
2. Update the parsing logic in `loadProjectJson` to handle the new structure when calling `JSON.parse(text)`.
3. Update the `MixerProjectData` definition in `./synth.types` to match the expected structure.

## Contracts & pitfalls
- `onKeyDown` ignores keyboard events if `isDesignerOpen()` or `isNamingPattern()` is true, meaning global shortcuts are disabled during those modes.
- `pasteClipboard` relies on `this.playback.playbackTime()` being accurate; if it is 0, it falls back to the end time of the selected notes.
- `saveWavToProject` requires an active project ID from `this.editorState.activeProject()`.
- `clearTimeline` requires user confirmation via `ConfirmationService` before calling `this.state.clearSequence()`.
- `onBpmChange` must handle the ratio calculation correctly; if the ratio is 1, no rescaling occurs.

## Configuration
No configuration.
