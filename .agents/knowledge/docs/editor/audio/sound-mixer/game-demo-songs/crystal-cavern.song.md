# CrystalCavernSong (`src/editor/audio/sound-mixer/game-demo-songs/crystal-cavern.song.ts`)

This file defines the static method `build` to generate the complete musical data structure (`GameDemoResult`) for the "Crystal Cavern" atmospheric RPG exploration theme.

## Look here to
- How to modify the BPM or the overall structure of the song data.
- Where to adjust the specific notes, pitches, or durations for the Bell Chime melody (Track 0).
- How to change the rhythmic pattern for the Kick, Tom, and Closed Hi-Hat pulse (Track 4).
- What presets are required to build this song (e.g., `kit.bell`, `kit.subBass`).

## Not here
- The definition of `SynthNote` or `SynthPreset` structures ([editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md)).
- The main entry point for loading or playing songs ([main.md](/main.md)).

## How it works
### Building the Crystal Cavern Song Data
1. The static method `CrystalCavernSong.build` is called, accepting a `kit` object containing required `SynthPreset`s.
2. It calculates `secPerBeat` based on a fixed `bpm` of 112.
3. It iterates through predefined arrays (`bellMelody`, `pads`, `sparkles`, `bassLine`) and calls `pushPitch` for each entry, generating notes for Tracks 0, 1, 2, and 3.
4. It then loops from beat 8 to 31, conditionally adding Kick, Tom, or Closed Hat notes to Track 4 based on `beat % 4`.
5. Finally, it returns the resulting `{ bpm, notes }` object as a `GameDemoResult`.

### Generating a Single Pitch Note
1. The helper function `pushPitch` takes beat, length, pitch, track index, and source preset.
2. It calculates `startTime` and `duration` in seconds based on the beat and BPM.
3. It creates a `SynthNote` object, assigning a unique ID (`game-cv-seqId++`) and setting the frequency using `SongPitch.hz(pitch)`.

## Changing it
### Adjusting the Bell Chime Melody
1. Modify the `bellMelody` array by changing the beat (`b`), duration (`l`), or pitch (`p`) tuples.
2. Ensure the new notes fit within the expected 32-beat structure if loop continuity is required.
3. If the melody needs to use a different sound, update the `kit.bell` preset passed into `build`.

### Altering the Pulse Rhythm (Track 4)
1. Modify the loop condition (`for (let beat = 8; beat < 32; beat++)`) if the pulse needs to start or end at a different point.
2. Change the modulo checks (`beat % 4 === 0` or `beat % 4 === 2`) to alter which instrument (Kick, Tom, Hat) plays on specific beats.
3. Adjust the hardcoded durations (e.g., `0.25` for kick, `0.05` for hat) within the loop logic.

## Contracts & pitfalls
- The song relies on a fixed `bpm` of 112; changing this requires updating `secPerBeat` calculation and potentially all note timings.
- The `pushPitch` function enforces a minimum duration of 0.06 seconds for notes.
- Track 4's pulse logic is hardcoded to run between beats 8 and 31.
- The song structure assumes the `kit` object contains all required presets (`kick`, `closedHat`, `tom`, `subBass`, `bell`, `pad`, `organ`, `coin`).

## Configuration
No configuration.
