# SoundMixerPlaybackService (`src/editor/components/sound-mixer/sound-mixer.service.ts`)

This service manages the real-time playback, scheduling, and rendering of musical sequences using an underlying audio engine, handling state synchronization for playback control.

## Look here to
- How to trigger a one-shot sound preview using a `SynthPreset`?
- Where is the logic to schedule notes for looping playback?
- How do I modify the sequence when loading a specific genre demo (e.g., 'techno', 'synthwave')?
- What controls the maximum number of simultaneous notes (`MAX_ACTIVE_VOICES`)?
- How to programmatically stop, pause, or seek the current sequence playback?
- How is the audio rendered into a WAV Blob for export?

## Not here
- The structure and definitions of `SynthNote`, `SynthPreset`, or `SoundPatternPreset` are defined in [editor/models/synth.types.md](/editor/models/synth.types.md).
- The initialization of the underlying audio engine is handled by [editor/services/audio.service.ts](/editor/services/audio.service.ts).
- The state management for sequence data and volume levels is handled by `SoundMixerStateService`.

## How it works
### Initializing Audio Context
1. `initAudio()` is called to ensure `AudioService` is initialized and the `AudioEngine` is available, returning the `AudioContext`.
2. The constructor uses an `effect` to continuously monitor `SoundMixerStateService` for changes in tracks and master volume, updating the corresponding `GainNode` targets in the audio engine.

### Previewing a Single Preset
1. `previewPreset(preset)` calls `initAudio()` to get the context.
2. `triggerManagedVoice` is called to schedule the sound on the synth bus, reverb, and delay buses.
3. `trackVoice` enforces the `MAX_ACTIVE_VOICES` limit, stopping the oldest voice if the cap is reached.

### Previewing a Pattern
1. `previewPattern(pattern)` initializes audio and sorts the notes in the pattern by `offsetTime`.
2. It iterates over sorted notes, calling `triggerManagedVoice` for each, passing the previous note's frequency (`prevFrequency`) for context.
3. `trackVoice` is called for every voice created.

### Playing a Sequence
1. `playSequence(onFrameUpdate)` checks if the sequence is empty or already playing.
2. It sets `isPlaying` to true, calculates `songOriginCtxTime` based on the current playback time, and sets `scheduledSongCursor`.
3. It starts the `setInterval` loop (`scheduleWindow`) and initiates `animatePlayhead`.
4. `scheduleWindow()` runs periodically, calculating the `horizonCtxTime` (current time + `LOOKAHEAD_SEC`).
5. It calls `schedulePass` to schedule notes whose `startTime` falls within the lookahead window, respecting the current `scheduledSongCursor`.
6. If looping is active and the window end exceeds total duration, it schedules the tail and wraps the `songOriginCtxTime` for the next loop.
7. `animatePlayhead` uses `requestAnimationFrame` to update `playbackTime` based on the hardware clock relative to `songOriginCtxTime`, stopping or looping as appropriate.

### Rendering to WAV
1. `renderWavBlob()` filters the sequence based on track audibility.
2. It creates an `OfflineAudioContext` and sets up master gain, dynamics compression, reverb, and delay effects.
3. It iterates over sorted notes, calling `triggerManagedVoice` against the offline context and effects chain.
4. `offlineCtx.startRendering()` is awaited to generate the `AudioBuffer`.
5. `audioBufferToWav` converts the buffer into a `Blob`.

## Changing it
### Modifying the Lookahead Window Size
1. Change the `LOOKAHEAD_SEC` constant at the top of the file.
2. Review `scheduleWindow()` to ensure the new lookahead time does not cause scheduling gaps or excessive buffering.

### Changing the Voice Limit
1. Adjust the `MAX_ACTIVE_VOICES` constant.
2. Verify `trackVoice()` logic to ensure the polyphony cap enforcement (deleting the oldest voice) behaves as expected with the new limit.

### Altering Demo Song Generation Logic
1. Modify the `if/else if` block within `loadDemoSong()` corresponding to the desired genre ('techno', 'synthwave', etc.).
2. Ensure that the `SynthPreset` objects used in the construction (`bass`, `pluck`, etc.) are correctly identified from the input `presets` array.
3. If changing the structure, verify that the final sequence is correctly passed through `applyMusicalTuning` before being set to `this.sequence`.

## Contracts & pitfalls
- The `SoundMixerStateService` must maintain the single source of truth for `sequence` and `totalDuration`.
- Playback relies heavily on the relationship between `songOriginCtxTime` (audio context anchor) and `playbackTime` (song time cursor). Incorrect synchronization breaks playback.
- `scheduleWindow()` relies on `this.state.isTrackAudible(note.trackIndex)` to filter notes; if this function changes its criteria, scheduling will be affected.
- When looping, the logic in `scheduleWindow()` must correctly calculate the wrap-around point to avoid scheduling artifacts at the loop boundary.
- `previewPattern` relies on `prevFreqs` to correctly pass frequency context between sequential notes within the pattern.

## Configuration
No configuration.
