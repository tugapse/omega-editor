# NeonCyberChaseSong (`src/editor/audio/sound-mixer/game-demo-songs/neon-cyber-chase.song.ts`)

This file defines the static method `build` which constructs the complete musical data structure (`GameDemoResult`) for the "Neon Cyber Chase" demo song, specifying notes, timing, and instrument assignments.

## Look here to
- How to modify the 32-beat structure of the "Neon Cyber Chase" song.
- Change the BPM (currently 132) or the musical key/tempo of the demo.
- Adjust the specific note sequences for the 8-Bit Lead track (Track 0).
- Modify the timing or pitch of the Organ Brass stabs (Track 1).
- Change the drum patterns (Kick, Snare, Hi-Hats) in Track 2 and Track 4.

## Not here
- The definition of `SynthNote` or `SynthPreset`: See [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).
- The main application entry point: See [main.md](/main.md).

## How it works
### Building the Song Data
1. The `NeonCyberChaseSong.build` method initializes constants like `bpm` (132) and `secPerBeat`.
2. It iterates through predefined arrays (`leadHits`, `brassChords`, `bassBars`) to populate the `notes` array using helper functions.
3. `pushPitch` is called for melodic/harmonic events (Lead, Organ, Bass), calculating `startTime` and `duration` based on beat time and BPM.
4. `pushHit` is called for transient events (Drums, Impacts), using the provided duration directly.
5. A loop runs from beat 0 to 31 to generate the Hi-Hat and Snare patterns (Track 2).
6. Finally, the method returns the constructed `GameDemoResult` containing the `bpm` and the `notes` array.

### Generating Drum Patterns
1. The main loop iterates 32 times (beats 0 through 31).
2. Inside the loop, `pushHit` is called for the closed hi-hat on every beat.
3. Conditional logic checks if `beat >= 8` and `beat % 4 === 3` to trigger the open hi-hat.
4. A separate loop generates the Kick and Snare patterns based on beat parity and timing offsets.

## Changing it
### Adjusting the Lead Melody
1. Modify the `leadHits` array by changing the beat time (`[b, l, p]`) or the pitch string (`p`).
2. Ensure the new sequence fits within the 32-beat structure if timing is critical.
3. No other files need modification as this is a hardcoded sequence definition.

### Changing Drum Frequencies/Sounds
1. Update the `kit` object passed to `build` with different `SynthPreset` objects for `kick`, `snare`, etc.
2. If you want to change the *pattern*, modify the logic within the loops that call `pushHit` (e.g., changing the condition `beat % 2 === 0` in Track 4).

## Contracts & pitfalls
- The song structure is rigidly defined over 32 beats at 132 BPM. Altering this requires recalculating all timing offsets.
- The `pushPitch` function clamps the minimum duration to 0.05 seconds.
- The `kit` object must contain all nine specified `SynthPreset` types; failure to provide them will cause runtime errors during note creation.
- The drum pattern logic relies on beat indices (0-31) and specific offsets (e.g., `beat + 0.5`).

## Configuration
No configuration.
