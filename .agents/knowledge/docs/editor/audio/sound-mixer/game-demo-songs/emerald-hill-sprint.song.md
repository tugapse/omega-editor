# EmeraldHillSprintSong (`src/editor/audio/sound-mixer/game-demo-songs/emerald-hill-sprint.song.ts`)

This file defines the concrete musical data structure for the "Emerald Hill Sprint" theme, constructing a `GameDemoResult` by sequencing notes and hits based on provided synth presets.

## Look here to
- Modify the tempo (BPM) of the "Emerald Hill Sprint" track.
- Change the specific musical notes or rhythms in the lead melody (Track 0).
- Adjust the timing or sequence of the drum hits (Track 4) or bassline (Track 3).
- Swap out specific instrument sounds by providing different `SynthPreset` objects in the `kit` parameter.

## Not here
- The definition of `SynthPreset` or `SynthNote`: see [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).
- The overall application entry point or song loading logic: see [main.md](/main.md).

## How it works
### Building the Song Data
1. The `EmeraldHillSprintSong.build` method is called, receiving a `kit` object containing all necessary `SynthPreset`s.
2. Constants `bpm` (148) and `secPerBeat` are calculated.
3. The song data is constructed by iterating over predefined arrays (`lead`, `chords`, `arpChords`, `bassBars`).
4. For each musical event, helper functions (`pushPitch` or `pushHit`) are called, which calculate precise `startTime` and `duration` in seconds based on the beat time and BPM.
5. `pushPitch` converts scientific pitch notation (e.g., 'C5') into frequency using `SongPitch.hz()`.
6. All generated note events are collected into the `notes` array.
7. Finally, the method returns a `GameDemoResult` containing the `bpm` and the compiled `notes` array.

## Changing it
### Altering the Lead Melody
1. Modify the `lead` array within `EmeraldHillSprintSong.build` by changing the pitch string (e.g., 'C5') or duration/beat time values.
2. Ensure the new notes are still compatible with the `kit.lead8` preset provided.
3. If the overall structure changes significantly, review the `pushPitch` logic to ensure timing calculations remain correct.

### Adjusting Drum Groove
1. Modify the loop controlling Track 4 within `EmeraldHillSprintSong.build`.
2. Change the logic inside the loop (e.g., `beat % 2 === 1`) to alter snare/kick placement.
3. Adjust the duration values passed to `pushHit` to change the perceived attack/decay of the drums.

## Contracts & pitfalls
- The `kit` object *must* contain all specified presets (`kick`, `snare`, `closedHat`, etc.); failure to provide these will cause runtime errors during note creation.
- The `pushPitch` function relies on `SongPitch.hz(pitch)` correctly interpreting standard scientific pitch notation.
- The bassline logic uses a conditional length (`lenBeats = start < 8 ? 4 : 2`) which dictates the rhythm structure; changing this boundary condition requires careful review of the musical intent.

## Configuration
No configuration.
