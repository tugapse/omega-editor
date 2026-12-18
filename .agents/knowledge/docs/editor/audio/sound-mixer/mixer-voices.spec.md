# mixer-voices.spec.ts (`src/editor/audio/sound-mixer/mixer-voices.spec.ts`)

This file contains unit tests verifying the envelope timing calculations implemented in `MixerVoices` for different types of musical notes.

## Look here to
- verify the non-overlapping attack/sustain/release bounds for normal notes
- check how envelope inversion is handled for ultra-short arpeggio notes
- confirm that percussion noise hits use a faster attack envelope than standard synth notes

## Not here
- The implementation details of `MixerVoices.envelopeTiming` itself (it is tested here).

## How it works
### Testing envelope timing for normal notes
1. Call `MixerVoices.envelopeTiming(1.0, 0.5, false)` to generate an envelope environment (`env`).
2. Assert that `env.attackEnd` is greater than 1.0.
3. Assert that `env.sustainEnd` is greater than or equal to `env.attackEnd`.
4. Assert that `env.noteEnd` is close to 1.5.
5. Assert that `env.stopTime` is greater than `env.noteEnd`.

### Testing envelope inversion prevention for short arpeggios
1. Call `MixerVoices.envelopeTiming(2.0, 0.02, false)` to generate an envelope environment (`env`).
2. Assert that `env.attackEnd` is greater than 2.0.
3. Assert that `env.sustainEnd` is greater than or equal to `env.attackEnd`.
4. Assert that `env.noteEnd` is greater than `env.sustainEnd`.
5. Assert that `env.stopTime` is greater than `env.noteEnd`.

### Testing faster attack for percussion noise
1. Call `MixerVoices.envelopeTiming(0, 0.15, true)` to get `noiseEnv` (percussion).
2. Call `MixerVoices.envelopeTiming(0, 0.15, false)` to get `synthEnv` (standard synth).
3. Assert that `noiseEnv.attackEnd` is less than `synthEnv.attackEnd`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The tests rely on specific numerical outcomes for `envelopeTiming` based on input parameters (e.g., `(1.0, 0.5, false)` yielding specific bounds).
- The boolean parameter in `envelopeTiming` controls whether the note is treated as percussion noise (`true`) or standard synth (`false`), which dictates the attack envelope behavior.

## Configuration
No configuration.
