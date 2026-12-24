# SoundMixerComponent (`src/editor/audio/sound-mixer/sound-mixer.ts`)

This component manages the entire sound mixing interface, orchestrating interactions between the timeline, preset management, sound design tools, and playback controls.

## Look here to
- How do I change the default demo song loaded on startup?
- Where can I modify the keyboard shortcuts for copy, paste, or playback control?
- How is the sound designer panel initialized when editing a specific timeline note versus a standalone preset?
- What logic controls when the WAV rendering process starts and uploads the asset?
- How should I update the BPM and ensure the playback sequence rescales correctly?

## Not here
- The definition of `MixerProjectData`, `SoundPatternPreset`, `SynthNote`, or `SynthPreset` structures are in `./synth.types`.
- The actual logic for saving presets to the global state is handled by `SoundMixerStateService` ([editor/audio/sound-mixer/sound-mixer-state.service.md]).
- The low-level audio rendering and playback control is managed by `SoundMixerPlaybackService` ([editor/audio/sound-mixer/sound-mixer.service.md]).
- The UI components like `MixerTimelineComponent` are defined in `./components/mixer-timeline/mixer-timeline`.

## How it works
### Initialization and Cleanup
1. `ngAfterViewInit`: Calls `this.playback.loadDemoSong('chiptune_quest', this.state.presets())` to initialize playback with a demo song using current state presets.
2. `ngOnDestroy`: Calls `this.playback.stopSequence()` to halt any active playback.

### Playback Control Flow
1. `triggerPlay`: Calls `this.playback.playSequence()`, passing a callback to ensure `this.timeline?.ensurePlayheadVisible(t)` is executed upon sequence start.
2. `onSeek(time)`: Calls `this.playback.seekTo(time, ...)` to move playback, ensuring the playhead is visible via the callback.
3. `onBpmChange(newBpm)`: Calls `this.state.setBpm(newBpm)` to get a ratio; if the ratio is not 1, it calls `this.playback.rescaleForBpm(ratio, ...)` to adjust the sequence, ensuring the playhead is visible.

### Sound Designer Workflow
1. `openDesigner(preset?)`: Sets `isDesignerOpen` to true. If a `preset` is provided, it sets `editingPresetId` and populates `designerDraft`; otherwise, it sets `editingPresetId` to null and populates `designerDraft` with a default preset.
2. `openDesignerForTimelineNote(note)`: Sets `editingTimelineNoteId` to the note's ID, sets `editingPresetId` to null, populates `designerDraft` with the note's preset, and sets `isDesignerOpen` to true.
3. `savePreset(draft)`: Checks `editingTimelineNoteId()`. If set, it calls `this.state.updateNote(noteId, draft)`; otherwise, it calls `this.state.savePreset(draft, this.editingPresetId())`. Finally, it calls `this.closeDesigner()`.

### Asset Export Flow
1. `saveWavToProject()`: Checks for an active project ID and if `isSavingAsset` is false. Sets `isSavingAsset` to true. It calls `this.playback.renderWavBlob()` to get the audio blob. If successful, it creates a `File` object and calls `this.assetService.uploadAsset(projectId, file, ...)` using `firstValueFrom` to await completion. It handles success/error via `ToastService`.

## Changing it
### Modifying Keyboard Shortcuts
1. Locate the `onKeyDown` method.
2. Adjust the conditional logic checking `event.key` or `event.code` to implement new shortcuts.
3. Ensure that the guard clauses (`if (this.isDesignerOpen() || this.isNamingPattern()) return;`) correctly exclude the new shortcut from interfering with active designer/naming modes.

### Changing Demo Song Initialization
1. Modify the call within `ngAfterViewInit`: `this.playback.loadDemoSong('chiptune_quest', this.state.presets())`.
2. Change the string `'chiptune_quest'` to the desired demo song identifier.

### Implementing a New Preset Saving Path
1. Determine if the new save action should target a timeline note or a standalone preset.
2. If targeting a note, ensure the calling component sets `editingTimelineNoteId` correctly before calling `savePreset`.
3. If targeting a standalone preset, ensure the calling component sets `editingPresetId` correctly.
4. The logic inside `savePreset` handles the branching based on `editingTimelineNoteId()`.

## Contracts & pitfalls
- The component relies on `editorState.activeProject()?.id` being present for `saveWavToProject` to proceed; if null, saving is skipped.
- Keyboard shortcuts in `onKeyDown` are disabled if `isDesignerOpen()` or `isNamingPattern()` is true.
- `pasteClipboard` relies on `this.playback.playbackTime()` being accurate to determine the paste target time; if it is 0, it falls back to the end of the selection.
- `saveWavToProject` uses `firstValueFrom` on `assetService.uploadAsset`, meaning the component waits for the Observable to complete before setting `isSavingAsset` to false.
- `clearTimeline` requires confirmation via `ConfirmationService` before calling `this.state.clearSequence()`.

## Configuration
No configuration.
