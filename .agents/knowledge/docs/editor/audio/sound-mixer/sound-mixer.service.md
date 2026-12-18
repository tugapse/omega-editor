# SoundMixerPlaybackService (`src/editor/audio/sound-mixer/sound-mixer.service.ts`)

This service manages the entire lifecycle of audio playback, including scheduling musical notes, handling polyphony, providing live previewing, and rendering the sequence to a WAV file.

## Look here to
- How to start or stop the main sequence playback loop (`playSequence`, `stopSequence`).
- Where to modify the scheduling interval or lookahead time (`SCHEDULER_INTERVAL_MS`, `LOOKAHEAD_SEC`).
- How to trigger a one-shot sound preview (`previewPreset`, `previewPattern`).
- How to generate and download the final audio output (`exportWav`).
- How to load a predefined song structure based on a genre (`loadDemoSong`).

## Not here
- The definition of musical note structures or synth parameters (`@editor/audio/sound-mixer/synth.types.md`).
- The core Web Audio API initialization and context management (`editor/audio/audio.service.md`).
- The mechanism for saving files to the user's system (`shared/file-download.service.md`).

## How it works
### Starting Playback
1. Call `playSequence(onFrameUpdate)`: Checks if the sequence is empty or already playing.
2. Initializes AudioContext via `initAudio()` and sets `isPlaying` to true.
3. Calculates `songOriginCtxTime` based on current hardware time and `playbackTime()`.
4. Sets `schedulerTimerId` to call `scheduleWindow()` every `SCHEDULER_INTERVAL_MS`.
5. Calls `animatePlayhead(onFrameUpdate)` to start the visual time tracking loop.
6. `scheduleWindow()` runs repeatedly: It calculates the `windowEndSongTime` based on `LOOKAHEAD_SEC` and schedules notes from `sequence()` whose `startTime` falls within the lookahead window, using `getTrackGain()` for volume control.
7. If looping is active, it schedules the tail of the current loop and wraps the scheduling cursor to the next loop start.

### Previewing a Single Preset
1. Call `previewPreset(preset)`: Calls `initAudio()` to get the context.
2. Triggers a single voice using `MixerVoices.trigger()` for the specified preset, scheduling it slightly in the future.
3. Calls `trackVoice(voice)` to manage the active voice count against `MAX_ACTIVE_VOICES`.

### Rendering to WAV
1. Call `exportWav(fileName)`: Calls `renderWavBlob()`.
2. `renderWavBlob()`: Sets `isExporting` to true.
3. Creates an `OfflineAudioContext` with a calculated maximum time (`totalDuration() + 2.5`).
4. Sets up audio processing chain: `offlineMaster` -> `offlineCompressor` -> `offlineReverb` -> `offlineDelay` -> `offlineMaster`.
5. Iterates over filtered notes, triggering each via `MixerVoices.trigger()` on the offline context, tracking frequencies via `lastFreqByTrack`.
6. Awaits `offlineCtx.startRendering()`.
7. Converts the resulting `AudioBuffer` to a WAV `Blob` using `audioBufferToWav()`.
8. Calls `downloads.save()` to trigger the download.

## Changing it
### Adjusting Playback Timing Parameters
1. Modify `SCHEDULER_INTERVAL_MS` or `LOOKAHEAD_SEC` constants to change how often notes are scheduled or how far ahead the scheduler looks.
2. If changing these values, verify that `scheduleWindow()` still correctly handles the loop wrap logic.

### Modifying Demo Song Generation Logic
1. Edit the `if/else if` block within `loadDemoSong` to change the note placements (e.g., changing `i * 0.5` to `i * 0.4`) for specific genres like 'techno' or 'synthwave'.
2. If changing note timings, ensure the resulting sequence length aligns with the `targetDuration` or that the loop replication logic handles the new pattern length correctly.

## Contracts & pitfalls
- The `SoundMixerStateService` is the single source of truth for `sequence` and `totalDuration`; changes to these external states will automatically update gain levels via the `effect` hook.
- Polyphony is strictly limited to `MAX_ACTIVE_VOICES` (48); exceeding this causes the oldest voice to be forcibly stopped and faded out.
- When scheduling, `lastFreqByTrack` maintains the previous note's frequency per track to ensure smooth transitions for subsequent notes on the same track.
- `initAudio()` must be called before any playback or previewing to ensure `this.engine` is populated.
- `seekTo` will automatically resume playback if the service was previously playing, otherwise it just sets the time.

## Configuration
No configuration.
