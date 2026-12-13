# mixer-voice-engine.spec.ts (`editor/components/sound-mixer/mixer-voice-engine.spec.ts`)

This file contains unit tests verifying the timing calculations performed by `computeEnvelopeTiming` for various note types and envelope configurations.

## Look here to
- verify the calculated timing bounds (attackEnd, sustainEnd, noteEnd, stopTime) for standard notes.
- confirm that envelope inversion is correctly prevented for very short notes.
- check if percussion noise hits receive a faster attack timing compared to standard notes.

## Not here
- The implementation details of envelope timing calculation itself; this file only tests it.
- The definition or usage of the `computeEnvelopeTiming` function, which is imported from `./mixer-voice-engine`.

## How it works
### Testing normal note timing
1. Call `computeEnvelopeTiming(1.0, 0.5, false)` to generate an environment object (`env`).
2. Assert that `env.attackEnd` is greater than 1.0.
3. Assert that `env.sustainEnd` is greater than or equal to `env.attackEnd`.
4. Assert that `env.noteEnd` is close to 1.5 within 4 decimal places.
5. Assert that `env.stopTime` is greater than `env.noteEnd`.

### Testing ultra-short arpeggio notes
1. Call `computeEnvelopeTiming(2.0, 0.02, false)` to generate an environment object (`env`).
2. Assert that `env.attackEnd` is greater than 2.0.
3. Assert that `env.sustainEnd` is greater than or equal to `env.attackEnd`.
4. Assert that `env.noteEnd` is greater than `env.sustainEnd`.
5. Assert that `env.stopTime` is greater than `env.noteEnd`.

### Testing percussion noise hits
1. Call `computeEnvelopeTiming(0, 0.15, true)` to get `noiseEnv`.
2. Call `computeEnvelopeTiming(0, 0.15, false)` to get `synthEnv`.
3. Assert that `noiseEnv.attackEnd` is less than `synthEnv.attackEnd`.

## Changing it
### Adjusting expected timing values
1. Modify the input parameters passed to `computeEnvelopeTiming` within the `it` blocks.
2. Update the expected values in the `expect` assertions to match the new calculation results.

## Contracts & pitfalls
- The tests rely on the specific implementation of `computeEnvelopeTiming` in `./mixer-voice-engine` to correctly handle the boolean flag (the third argument) to distinguish between noise and standard notes.
- The test for "ultra-short arpeggio notes" assumes a specific behavior regarding envelope inversion prevention when the sustain time is very low (0.02).

## Configuration
No configuration.
