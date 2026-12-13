# GameDemoSongs (`src/editor/components/sound-mixer/game-demo-songs.ts`)

This file defines and generates several pre-composed, genre-specific musical sequences intended to serve as demonstration songs for the sound mixer component.

## Look here to
- find the list of available pre-set game demo song IDs (e.g., 'chiptune_quest')
- understand how to generate a `GameDemoResult` given a specific demo ID and a set of `SynthPreset`s
- see the specific musical notes and BPM for 'boss_castle' or 'neon_cyber_chase'
- modify the musical structure of a specific demo song, like 'green_hill_sprint'
- implement the `applyMusicalTuning` logic to replace fixed pitches with chord progressions

## Not here
- the definition of `SynthNote` or `SynthPreset`: see [editor/models/synth.types.md](/editor/models/synth.types.md)
- the internationalization functions: see [i18n/i18n.md](/i18n/i18n.md)
- the primary application entry point: see [main.md](/main.md)

## How it works
### Generating a Game Demo Song
1. `buildGameDemoSong` is called with a `GameDemoId` and an array of `SynthPreset`s.
2. It uses `byName` to locate specific required presets (e.g., 'kick', 'snare') from the provided presets array.
3. A `switch` statement routes the request to the appropriate builder function (`buildKingdomQuest`, `buildDarkCastleBoss`, etc.) based on the `id`.
4. The selected builder function constructs the song by defining specific musical events (`MelodicHit[]`) for various tracks.
5. Inside the builder, `pushMelodic` iterates over these hits, calling `hz(pitch)` to convert pitch strings to Hz, and calculates `startTime` and `duration` based on the song's BPM.
6. The function returns a `GameDemoResult` containing the song's `bpm` and the array of generated `SynthNote`s.

### Applying Musical Tuning
1. `applyMusicalTuning` receives a `type` string (matching a key in `GENRE_PROGRESSIONS`) and an array of `SynthNote`s.
2. It retrieves the corresponding `progression` from `GENRE_PROGRESSIONS`, defaulting to 'techno'.
3. It maps over the input `notes`, calculating the current bar index using `Math.floor(note.startTime / 2.0) % progression.length`.
4. It determines the target `pitch` based on the note's `trackIndex` and the current bar, either selecting a chord tone or using a fixed `leadScale`.
5. Finally, it returns a new array of `SynthNote`s with the updated `frequency` calculated via `hz(pitch)`.

## Changing it
### Modifying the 'chiptune_quest' structure
1. Locate `buildKingdomQuest`.
2. Adjust the `lead` or `harmony` arrays by changing the `beat`, `len`, or `pitch` values in the `MelodicHit` objects.
3. If the BPM needs changing, update the `bpm` constant at the top of `buildKingdomQuest`.
4. If the sound palette needs changing, modify the `overrides` object passed to `pushMelodic` for the relevant tracks.

### Adding a new Game Demo ID
1. Append a new string to the `GAME_DEMO_IDS` array.
2. Implement a new builder function (e.g., `buildNewDemoSong`) that accepts the required `SynthPreset`s.
3. Add a new `case` to the `switch` statement inside `buildGameDemoSong` that calls the new builder function.

### Changing the default progression for `applyMusicalTuning`
1. Modify the `GENRE_PROGRESSIONS` constant object.
2. If a new genre is added, ensure its progression structure matches the expected 4-bar format.
3. If the default behavior needs to change, update the fallback in `applyMusicalTuning` from `GENRE_PROGRESSIONS['techno']`.

## Contracts & pitfalls
- The `hz` function assumes pitch strings follow scientific notation (e.g., "C5") and defaults to 440Hz if the format is invalid.
- `buildGameDemoSong` relies on the input `presets` array containing presets whose names match the internal lookups (e.g., 'kick', 'snare'). If a required preset is missing, it defaults to `presets[0]`.
- `applyMusicalTuning` assumes that the `note.startTime` is sufficiently granular (at least 0.5 beat resolution) for accurate bar calculation.
- The `GENRE_PROGRESSIONS` structure is strictly 4 bars deep; adding more complex structures requires modifying the logic in `applyMusicalTuning`.

## Configuration
No configuration.
