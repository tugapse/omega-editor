# MixerVoiceEngine (`src/editor/components/sound-mixer/mixer-voice-engine.ts`)

This file manages the lifecycle of individual synthesized voices, handling the creation, routing, and clean teardown of Web Audio nodes for sound generation.

## Look here to
- How to calculate click-free attack, sustain, and release times for a note.
- How to trigger a new voice with specific parameters like reverb or distortion sends.
- Where the logic for generating white noise buffers resides.
- How to implement a smooth fade-out when stopping a voice early.

## Not here
- The definition of `SynthPreset` structure: see [editor/models/synth.types.md](/editor/models/synth.types.md).
- The definition of the `BaseAudioContext` interface.

## How it works
### Triggering a Managed Voice
1. `triggerManagedVoice` is called with audio context, destination, and note parameters.
2. `computeEnvelopeTiming` calculates `EnvelopeTiming` based on `note.duration` and `note.waveform`.
3. Core nodes (gain, filter, panner) are created and connected, applying initial settings based on `note` properties (e.g., `note.cutoff`, `note.pan`).
4. Gain envelope is scheduled to ramp up to `peakVolume` at `env.attackEnd` and ramp down to 0 at `env.noteEnd`.
5. Conditional FX sends (reverb, delay, distortion) are created and connected to the main signal path if `note.reverbMix`, `note.delayMix`, or `note.distortionMix` are greater than zero.
6. If `note.waveform` is 'noise', a looping buffer source is created, connected to the envelope gain, and started/stopped.
7. If not noise, an oscillator is created; frequency is set, potentially using `note.glideTime` if `options.prevFrequency` is provided.
8. If LFO parameters are present, an LFO oscillator and gain node are created, modulating the oscillator's frequency.
9. The source (noise or oscillator) is connected to the envelope gain.
10. The resulting `ActiveVoice` object is returned, which encapsulates the `dispose` and `fadeOutAndStop` methods.
### Voice Cleanup
1. When the source node emits `onended`, the `dispose` method is called on the returned voice.
2. `dispose` iterates over all tracked `ownedNodes` (including FX sends) and calls `disconnect()` on each.

## Changing it
### Modifying Envelope Timing Calculation
1. Adjust the constants within `computeEnvelopeTiming` (e.g., `0.015`, `0.004`, `0.06`) to change the default attack/release profiles.
2. If the noise vs. non-noise timing needs different base durations, modify the logic inside `computeEnvelopeTiming`.

### Changing Distortion Curve Generation
1. Modify the formula within `getDistortionCurve` to alter the shape of the wave shaper curve based on `amount`.
2. Change the sampling resolution (`samples = 1024`) if higher fidelity or lower memory usage is required.

## Contracts & pitfalls
- `ActiveVoice.fadeOutAndStop` relies on `audioCtx.currentTime` being accurate for smooth fading; external timing jitter may cause clicks.
- `triggerManagedVoice` assumes that if `note.reverbMix > 0`, the `reverbBus` provided is a valid `AudioNode` capable of receiving input.
- The voice cleanup relies on the `source.onended` event firing correctly; manual disposal via `voice.dispose()` must be called if the note is interrupted before completion.
- `getDistortionCurve` caches curves based on `Math.round(amount * 100)`; identical distortion amounts will reuse the same curve array.

## Configuration
No configuration.
