# MixerVoices (`src/editor/audio/sound-mixer/mixer-voices.ts`)

This file manages the lifecycle and triggering of individual, click-free audio voices within the sound mixer, handling envelope shaping, synthesis, and effects routing.

## Look here to
- How to calculate the precise attack, sustain, and release times for a note given its duration.
- Where to trigger a new, managed audio voice using a synthesizer preset.
- How to ensure that all connected Web Audio nodes for a voice are properly disconnected and cleaned up.
- What parameters control the frequency glide between successive notes.

## Not here
- The definition of `SynthPreset` structure: see [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).
- The implementation of the underlying audio context or node creation: these are assumed external dependencies (`BaseAudioContext`, `AudioNode`).
- The specific logic for generating white noise buffers: this is handled internally via `whiteNoise`.

## How it works
### Triggering a new voice
1. `MixerVoices.trigger` is called with context, destination, and note parameters.
2. `MixerVoices.envelopeTiming` calculates `EnvelopeTiming` based on `startTime`, `rawDuration`, and `isNoise`.
3. Core nodes (`envelopeGain`, `filter`, `panner`) are created and connected to the `destination`.
4. Envelope gain is ramped using `linearRampToValueAtTime` based on the calculated timing.
5. Parallel FX sends (reverb, delay, distortion) are conditionally created and connected to the main signal path.
6. A sound source (`noise` or `osc`) is created:
    - If `isNoise`, `MixerVoices.whiteNoise` provides a buffer, and the noise source is scheduled.
    - If not noise, an `osc` is created; frequency is set, potentially ramped using `prevFrequency` if `note.glideTime > 0`. LFO is optionally created and connected to the oscillator's frequency.
7. The source is connected to `envelopeGain`.
8. The resulting `ActiveVoice` object is returned, which encapsulates the `dispose` and `fadeOutAndStop` methods.
### Voice cleanup
1. When the source ends (`source.onended`), the `dispose` function is called.
2. `dispose` iterates over all `ownedNodes` (including FX sends) and calls `node.disconnect()` on each.

## Changing it
### Adjusting envelope timing for different sound types
1. Modify the logic within `MixerVoices.envelopeTiming` to alter the default values for `attack`, `release`, or the minimum duration check (`Math.max(0.015, rawDuration)`).
2. If the change affects how noise is treated differently from oscillators, ensure the `isNoise` flag logic remains consistent in `MixerVoices.trigger`.

### Modifying FX send behavior
1. Locate the conditional blocks for `note.reverbMix`, `note.delayMix`, and `note.distortionMix` inside `MixerVoices.trigger`.
2. Adjust the gain scaling factors (e.g., `note.reverbMix * 0.5 * sendScale`) or the connection points to the respective buses.
3. If a new FX type is added, ensure it is tracked in `ownedNodes` for proper cleanup.

## Contracts & pitfalls
- The `ActiveVoice` contract requires that `fadeOutAndStop` must be called before `dispose` if a smooth fade is desired, as `fadeOutAndStop` modifies the gain envelope.
- The `trigger` method relies on `ctx.currentTime` being accurate for scheduling; scheduling relative to `startTime` must be handled carefully if `startTime` is in the past.
- The `ownedNodes` array must accurately track *every* node created for a voice (including FX sends) to prevent audio leaks upon disposal.
- `MixerVoices.whiteNoise` uses a `WeakMap` keyed by `BaseAudioContext`; if the context object is reused or garbage collected unexpectedly, buffer reuse may fail.

## Configuration
No configuration.
