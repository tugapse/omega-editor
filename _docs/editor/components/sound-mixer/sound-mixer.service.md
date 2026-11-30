## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **SoundMixerPlaybackService** | [editor/components/sound-mixer/sound-mixer.service.ts](/editor/components/sound-mixer/sound-mixer.service.ts) |

This service is responsible for managing the playback, sequencing, and rendering of musical notes within the application. It abstracts the complex interaction with the underlying audio engine, allowing users to trigger single notes (via `previewPreset`) or play entire structured sequences defined by `SynthNote[]`. Its primary role is to translate abstract musical data into real-time or offline audio events using the `omega-game-engine`.

Architecturally, `SoundMixerPlaybackService` acts as a core playback controller. It utilizes dependencies like [AudioService](/editor/services/audio.service.md) to access the audio context and engine components. It exposes playback state via Angular signals, allowing UI components to react to changes in playback status, while also providing methods to load pre-defined musical patterns via `loadDemoSong`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SoundMixerPlaybackService` | Class | Manages audio playback state, sequencing, and rendering. |
| `sequence` | Signal | Exposes the current array of `SynthNote[]` being played. |
| `isPlaying` | Signal | Boolean indicating if playback is currently running. |
| `isPaused` | Signal | Boolean indicating if playback is paused. |
| `isExporting` | Signal | Boolean indicating if audio is currently being rendered for export. |
| `playbackTime` | Signal | Current playback time in seconds. |
| `totalDuration` | Computed | Calculates the maximum duration based on the notes in the sequence. |
| `previewPreset` | Method | Triggers a single sound event based on a `SynthPreset` for immediate preview. |
| `playSequence` | Method | Starts playback of the current sequence, initiating the audio clock and playhead animation. |
| `pauseSequence` | Method | Pauses the current sequence, updating the playback time based on elapsed audio time. |
| `stopSequence` | Method | Halts all playback, resets the state, and cleans up active audio nodes. |
| `seekTo` | Method | Jumps the playback position to a specified time, optionally resuming playback. |
| `exportWav` | Method | Renders the entire sequence offline into a WAV file and triggers a download. |
| `loadDemoSong` | Method | Populates the internal sequence with a pre-defined musical pattern based on a provided genre type. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service manages two primary modes: real-time playback (using `SequencerClock` and `requestAnimationFrame` for the playhead) and offline rendering (using `OfflineAudioContext` for `exportWav`). Playback timing is synchronized between the audio clock and the visual playhead. The `loadDemoSong` method constructs complex musical patterns by looping base sequences derived from genre definitions.
- **Side Effects:** The code interacts heavily with external state and APIs: it initializes and uses the `AudioService`'s audio engine, manipulates the browser's `requestAnimationFrame` loop, and triggers file downloads via `URL.createObjectURL` during export.
- **Error Handling:** `try...catch` blocks are used in `previewPreset` and `exportWav` to gracefully handle potential audio node disconnection errors or rendering failures.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [AudioService](/editor/services/audio.service.md), [SynthNote](/editor/models/synth.types.md), [SynthPreset](/editor/models/synth.types.md)