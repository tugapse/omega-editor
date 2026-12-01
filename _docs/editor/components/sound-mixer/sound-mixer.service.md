## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **SoundMixerPlaybackService** | [editor/components/sound-mixer/sound-mixer.service.ts](/editor/components/sound-mixer/sound-mixer.service.ts) |

This component is responsible for managing the entire playback lifecycle of musical sequences within the editor. It handles the initialization of the underlying audio engine, scheduling notes based on BPM and timing, and providing reactive state signals (`sequence`, `isPlaying`, etc.) for UI synchronization. Its primary responsibility is translating abstract musical data (`SynthNote[]`) into tangible, time-accurate audio events.

As a service, it acts as the central controller for audio playback, interfacing with the low-level audio primitives provided by [AudioService](/editor/services/audio.service.md) and the engine components from `omega-game-engine`. It orchestrates playback, pausing, seeking, and high-fidelity audio rendering via export functionality.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SoundMixerPlaybackService` | Class | Manages audio sequence playback, state, and rendering. |
| `sequence` | Signal | Exposes the current sequence of `SynthNote`s. |
| `isPlaying` | Signal | Boolean indicating if playback is currently active. |
| `isPaused` | Signal | Boolean indicating if playback is paused. |
| `isExporting` | Signal | Boolean indicating if audio is being rendered to WAV. |
| `playbackTime` | Signal | The current playback time in seconds. |
| `totalDuration` | Computed | Calculates the maximum duration of the current sequence. |
| `previewPreset(preset: SynthPreset)` | Method | Initializes audio and plays a single preset sound for preview. |
| `playSequence(onFrameUpdate: (time: number) => void)` | Method | Starts playback of the current sequence, utilizing a frame update callback. |
| `pauseSequence()` | Method | Pauses playback, updating the current time based on elapsed audio time. |
| `stopSequence()` | Method | Halts playback and resets the sequence state to zero. |
| `seekTo(time: number, onFrameUpdate: (time: number) => void)` | Method | Jumps the playback head to a specified time, optionally resuming playback. |
| `exportWav()` | Method | Renders the entire sequence into an offline audio context and triggers a WAV file download. |
| `loadDemoSong(type: string, presets: SynthPreset[], targetDuration: number)` | Method | Populates the internal sequence with predefined musical patterns based on a genre type. |

## 3. Implementation Details & Side Effects
- **Core Logic:** Playback is managed by setting up a `SequencerClock` which triggers events at calculated time steps. The `playSequence` method maps sequence notes to specific time steps, and the clock callback triggers the appropriate voice generation via `VoiceFactory`. The `animatePlayhead` function uses `requestAnimationFrame` to provide a smooth visual representation of the playback time, which is synchronized with the audio engine's time. Exporting involves creating an `OfflineAudioContext` and scheduling all notes to render into a single `AudioBuffer`.
- **Side Effects:** Interacts heavily with external state via `AudioService` (which manages the audio context). It mutates internal state signals (`isPlaying`, `playbackTime`, etc.). It triggers browser-level side effects during `exportWav` by creating and clicking a temporary `<a>` element to initiate a file download.
- **Error Handling:** The `previewPreset` and `exportWav` methods use `try...catch` blocks to gracefully handle potential errors during node disconnection or audio rendering. `cleanupActivePlayback` ensures that active audio nodes are stopped and disconnected when playback is interrupted.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [AudioService](/editor/services/audio.service.md), [SynthNote](/editor/models/synth.types.md), [SynthPreset](/editor/models/synth.types.md)