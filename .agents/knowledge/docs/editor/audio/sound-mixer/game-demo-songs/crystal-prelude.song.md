# CrystalPreludeSong (`src/editor/audio/sound-mixer/game-demo-songs/crystal-prelude.song.ts`)

This file defines the static method `build` to generate the complete musical data structure (`GameDemoResult`) for the "Crystal Prelude" song, orchestrating multiple instrument tracks based on provided synth presets.

## Look here to
- change the BPM or overall timing of the "Crystal Prelude" song
- modify the specific chord progressions used in the Prelude harp arpeggio (Track 0)
- adjust the melodic notes or timing for the Heroic Overworld Theme (Track 0)
- change which synth preset is used for the Pad (Track 1) during different song sections
- alter the rhythmic pattern or timing of the Kick/Snare drum sequence (Track 4)

## Not here
- definitions for `SynthNote` or `SynthPreset`: found in [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).
- the main application entry point: see [main.md](/main.md).

## How it works
### Building the Crystal Prelude Song Data
1. The `build` method initializes constants like `bpm` (124) and `secPerBeat`.
2. It iterates through `preludeBars` (Track 0) and calls `pushPitch` for each note, using `kit.bell` as the source preset.
3. It iterates through `heroMelody` (Track 0) and calls `pushPitch` for each note, using `kit.lead8` as the source preset.
4. It iterates through `padChords` (Track 1) and calls `pushPitch`, selecting either `kit.organ` or `kit.pad` based on the beat time (`b >= 16`).
5. It iterates through `harpBars` (Track 2) and calls `pushPitch` for each note, using `kit.pluck` as the source preset.
6. It iterates through `bassNotes` (Track 3) and calls `pushPitch`, using `kit.subBass` as the source preset.
7. Track 4 handles percussion: it pushes initial tom hits, then loops from beat 16 to 39, pushing `kit.kick` for even beats and `kit.snare` for odd beats, finally adding concluding tom hits.
8. The method returns the final `{ bpm, notes }` structure wrapped in `GameDemoResult`.

## Changing it
### Adjusting Prelude Harp Arpeggio
1. Modify the `preludeBars` array structure to change the starting beat or the sequence of pitches (`string[]`) for the four bars.
2. If changing the duration or rhythm, adjust the multiplier used in `pushPitch` (currently `0.25` for step increment and `0.38` for duration).

### Changing Percussion Pattern
1. Modify the loop condition in Track 4 to change the range of beats covered by the kick/snare sequence (currently `16` to `< 40`).
2. Change the logic inside the loop to alternate between `kit.kick` and `kit.snare` based on the beat parity (`beat % 2`).

## Contracts & pitfalls
- The `build` method strictly requires a `kit` object containing all ten specified `SynthPreset` types.
- The `pushPitch` helper function relies on `SongPitch.hz(pitch)` to correctly convert scientific pitch notation strings into frequencies.
- Track 1's instrument selection (Organ vs. Pad) is strictly conditional on the beat time (`b >= 16`).
- The percussion track (Track 4) assumes a strict 40-beat structure for its main loop.

## Configuration
No configuration.
