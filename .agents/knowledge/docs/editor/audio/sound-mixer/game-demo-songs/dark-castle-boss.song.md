# DarkCastleBossSong (`editor/audio/sound-mixer/game-demo-songs/dark-castle-boss.song.ts`)

This file defines the complete musical structure, note data, and sound configuration for the "Dark Castle Boss" theme, generating a `GameDemoResult` based on provided synthesizer presets.

## Look here to
- find the exact note timings and pitches for the "Dark Castle Boss" theme
- modify the sound design parameters (waveform, cutoff, mix) for the lead, organ, pluck, bass, or percussion tracks
- change the BPM or the overall structure (Intro, Main Theme, Climax) of the song
- adjust the specific MIDI notes or rhythmic patterns used in the arpeggios or bass lines

## Not here
- The definition of `SynthPreset` or `SynthNote`: see [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).
- The translation keys used for track names: see [i18n/i18n.md](/i18n/i18n.md).
- The main entry point for song playback: see [main.md](/main.md).

## How it works
### Building the Song Data
1. The `DarkCastleBossSong.build` static method is called with five required `SynthPreset` arguments (kick, snare, pluck, bass, pad).
2. It calculates constants like `bpm` (144) and `secPerBeat`.
3. It initializes an empty `notes` array and a sequence ID counter (`seqId`).
4. It processes four distinct tracks using `pushMelodic`:
    a. **Track 0 (Lead):** The `lead` array of `MelodicHit`s is passed to `pushMelodic` using the `pluck` preset, applying specific overrides for lead sound characteristics (e.g., `waveform: 'sawtooth'`, `cutoff: 5200`).
    b. **Track 1 (Organ):** The `organ` array is passed to `pushMelodic` using the `pad` preset, applying organ-specific overrides (e.g., `reverbMix: 0.55`, `lfoRate: 5`).
    c. **Track 2 (Arpeggios):** `arpHits` are constructed by iterating over predefined chord patterns for intro and main theme sections, then passed to `pushMelodic` using the `pluck` preset with arpeggiator-like settings.
    d. **Track 3 (Bass):** `bassHits` are constructed by combining initial creeping notes with subsequent galloping octave patterns, then passed to `pushMelodic` using the `bass` preset.
5. Track 4 (Percussion) is handled separately by `pushDrum` calls, which directly push drum events (kick/snare) into the main `notes` array, bypassing `pushMelodic`.
6. The method returns the final `GameDemoResult` containing the calculated `bpm` and the populated `notes` array.

## Changing it
### Adjusting Lead Sound Characteristics
1. Locate the call to `pushMelodic` for Track 0 (Lead).
2. Modify the object passed as the second argument to change parameters like `waveform`, `cutoff`, or `distortionMix`.
3. Ensure the `PRESET_COLORS[0]` index is correct if the color class needs updating.

### Modifying the Main Theme Riff
1. Locate the `lead` array definition.
2. Edit the `beat` and `len` values of the hits within the "MAIN THEME A" or "MAIN THEME B" sections.
3. If the rhythm changes significantly, review the `secPerBeat` calculation to ensure timing remains accurate relative to the BPM.

### Altering Bass Gallop Pattern
1. Locate the `gallopBars` array definition for Track 3.
2. Change the `low` and `high` string pitch values for the defined bars.
3. If the bass pattern needs to extend beyond beat 32, update the logic in the `gallopBars` definition and potentially the percussion loop boundaries.

## Contracts & pitfalls
- The song structure relies on the `MelodicHit` objects having valid `pitch` strings that `SongPitch.hz()` can resolve.
- The percussion track relies on the `kick` and `snare` presets being correctly configured for their respective roles (e.g., kick having a low fundamental frequency).
- The loop closure is explicitly designed to resolve cleanly back to beat 0; altering the final notes (beats 30-32) without adjusting the start of the next loop segment may cause audible discontinuity.
- The `pushMelodic` function uses `Math.max(0.06, ...)` for duration; any intended note shorter than 0.06 seconds will be clamped to 0.06 seconds.

## Configuration
No configuration.
