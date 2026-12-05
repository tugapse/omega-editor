## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SoundMixerPlaybackService | [editor/components/sound-mixer/sound-mixer.service.ts](/editor/components/sound-mixer/sound-mixer.service.ts) |

This component is responsible for managing the playback, sequencing, and rendering of musical patterns within the application. It abstracts the complex interactions with the underlying audio engine, allowing users to trigger, pause, seek, and export sequences of synthesized notes. Its primary responsibility is translating abstract musical data (like `SynthNote` arrays) into tangible, time-based audio events.

It functions as a core service layer within the application architecture. It relies heavily on the `AudioService` [editor/services/audio.service.md] to provide the necessary low-level audio primitives (Engine, Cache, Clock, Factory) and manages the state of playback, which is exposed via Angular Signals for consumption by UI components.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `sequence` | Signal<SynthNote[]> | Exposes the current sequence of notes being played. |
| `isPlaying` | Signal<boolean> | Indicates whether the playback is currently active. |
| `isPaused` | Signal<boolean> | Indicates whether the playback is currently paused. |
| `isExporting` | Signal<boolean> | Indicates whether the audio export process is running. |
| `playbackTime` | Signal<number> | The current playback time in seconds. |
| `totalDuration` | Computed<number> | Calculates the maximum duration of the current sequence. |
| `previewPreset(preset: SynthPreset)` | Function | Initializes audio context and triggers a single note preview based on a provided `SynthPreset`. |
| `playSequence(onFrameUpdate: (time: number) => void)` | Function | Starts playback of the current sequence, setting up the sequencer clock and animation loop. |
| `pauseSequence()` | Function | Pauses the current playback, updating the `playbackTime` based on elapsed time. |
| `stopSequence()` | Function | Halts playback, resets the playback time, and cleans up active audio nodes. |
| `seekTo(time: number, onFrameUpdate: (time: number) => void)` | Function | Jumps playback to a specified time, optionally resuming playback if it was active. |
| `exportWav()` | Function | Renders the entire sequence offline into an AudioBuffer and triggers a download as a WAV file. |
| `loadDemoSong(type: string, presets: SynthPreset[], targetDuration: number)` | Function | Loads a predefined musical pattern (e.g., 'techno', 'synthwave') into the sequence based on the provided type. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service manages two primary modes: real-time playback via `SequencerClock` and offline rendering via `OfflineAudioContext`. Real-time playback maps sequence notes to specific steps in the clock, triggering voices based on the calculated step time. The `exportWav` method constructs a comprehensive audio graph (including compressor, reverb, and delay) using an offline context to render the entire sequence buffer before converting it to a WAV Blob.
- **Side Effects:** Interacts with the network (implicitly via browser APIs like `URL.createObjectURL` for file download), reads/writes to the filesystem (via browser download mechanism), and mutates external/global state (by controlling the `SequencerClock` and manipulating active audio nodes).
- **Error Handling:** The `previewPreset` and `exportWav` methods utilize `try...catch` blocks to gracefully handle potential errors during audio node disconnection or rendering failures, ensuring the service state remains consistent.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [editor/models/synth.types.md](/editor/models/synth.types.md), [editor/services/audio.service.md](/editor/services/audio.service.md)
