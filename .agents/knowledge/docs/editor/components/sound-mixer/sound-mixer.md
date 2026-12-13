# SoundMixerComponent (`src/editor/components/sound-mixer/sound-mixer.ts`)

This component manages the entire sound mixing interface, coordinating playback, preset management, timeline editing, and asset persistence for the musical editor.

## Look here to
- How to trigger playback or seek to a specific time in the sequence.
- Where to modify the logic for keyboard shortcuts like Ctrl+C or Spacebar actions.
- How to initiate the Sound Designer workflow for a specific preset or timeline note.
- Where the logic resides for saving the current sequence as a WAV asset or JSON project file.
- How to handle drag-and-drop operations for presets or patterns into the mixer.

## Not here
- The definition of the core musical data structures like `MixerProjectData` or `SynthPreset` (see `../../models/synth.types`).
- The specific implementation details of asset uploading (see [app/api/services/asset.service.md](/app/api/services/asset.service.md)).
- The state management logic for notes and patterns (see [editor/services/editor-state.service.md](/editor/services/editor-state.service.md)).

## How it works
### Initializing the Mixer
1. `ngAfterViewInit`: Calls `this.playback.loadDemoSong('chiptune_quest', this.state.presets())` to load a default demo song using the current state's presets.
2. `ngOnDestroy`: Calls `this.playback.stopSequence()` to halt playback when the component is destroyed.

### User Interaction Flow (Keyboard Shortcuts)
1. `onKeyDown`: Listens for global keydown events.
2. Checks if the designer or pattern naming mode is active; if so, it exits early.
3. If the key is 'Space', it checks `this.playback.isPlaying()`: if true and not paused, it calls `this.playback.pauseSequence()`; otherwise, it calls `this.triggerPlay()`.
4. For other shortcuts (Ctrl+C, Ctrl+V, Ctrl+D, Ctrl+A, Ctrl+Z/Y), it delegates actions to `this.state` or calls `this.state.removeSelectedNotes()` if the key is Delete/Backspace.

### Playback Control Flow
1. `triggerPlay`: Calls `this.playback.playSequence()`, passing a callback to ensure the playhead is visible on the timeline component (`this.timeline?.ensurePlayheadVisible(t)`).
2. `onSeek(time)`: Calls `this.playback.seekTo(time)`, also ensuring the playhead is visible via the timeline component.
3. `onBpmChange(newBpm)`: Calls `this.state.setBpm(newBpm)` to get a ratio; if the ratio is not 1, it calls `this.playback.rescaleForBpm()`, ensuring the playhead is visible.

### Saving WAV Asset Flow
1. `saveWavToProject()`: Checks for an active project ID and if saving is not already in progress (`!this.isSavingAsset()`).
2. It calls `this.playback.renderWavBlob()` to get the audio data.
3. If a blob exists, it creates a `File` object and calls `this.assetService.uploadAsset()` using the project ID.
4. It handles success by showing a toast notification or failure by logging and showing an error toast.

### Loading JSON Project Flow
1. `loadProjectJson(file)`: Reads the input `File` as text.
2. It parses the JSON text into `Partial<MixerProjectData>`.
3. It calls `this.playback.stopSequence()` to halt any current playback.
4. It updates the state via `this.state.loadProjectData(parsed)` and shows a success toast.

## Changing it
### Modifying Keyboard Shortcut Behavior
1. Locate `onKeyDown` in `SoundMixerComponent`.
2. Adjust the conditional logic for specific keys (e.g., changing the action for Ctrl+D).
3. If the action relies on state changes, ensure the necessary methods in [editor/services/editor-state.service.md](/editor/services/editor-state.service.md) are available or updated.

### Changing the Default Preset Generation
1. Modify the `getDefaultPreset()` method.
2. Update the structure of the returned `SynthPreset` object to reflect new required fields.
3. Ensure that any dependent components (like those consuming `this.presetColors`) are compatible with the new structure.

### Implementing a New Project Save Format
1. Modify `saveProjectJson()` to include new data fields in the object passed to `JSON.stringify`.
2. Update the corresponding loading logic in `loadProjectJson()` to correctly parse and handle the new fields when calling `this.state.loadProjectData()`.

## Contracts & pitfalls
- The component relies heavily on `this.editorState.activeProject()?.id` being present when `saveWavToProject()` is called; otherwise, it silently exits.
- The `onBpmChange` flow assumes that `this.state.setBpm(newBpm)` returns a ratio of 1 if no change occurred, which dictates whether `this.playback.rescaleForBpm` is called.
- The `savePreset` method has branching logic based on `this.editingTimelineNoteId()`: if it is set, it calls `this.state.updateNote()`; otherwise, it calls `this.state.savePreset()`. This distinction must be maintained.
- `loadProjectJson` relies on the input file being valid JSON matching `Partial<MixerProjectData>`; invalid input results in a toast error but does not halt the application.

## Configuration
No configuration.
