# GameDemoSongs (`src/editor/audio/sound-mixer/game-demo-songs.ts`)

This file defines the available game demo songs and provides static methods to build these songs using synth presets or to musically tune existing note sequences based on a genre progression.

## Look here to
- determine if a given string ID matches one of the predefined game demo song identifiers
- generate a complete `GameDemoResult` for a specific song ID using available `SynthPreset`s
- modify how synth presets are selected when building a song (e.g., changing the `byName` logic)
- change the musical progression used when tuning legacy demo notes for a specific genre type
- alter the default genre progression used when `type` is not found in `GENRE_PROGRESSIONS`
- adjust the hardcoded frequency for 'Deep Kick' notes during tuning

## Not here
- The definition of `SynthNote` or `SynthPreset` structures ([editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md)).
- The implementation of internationalization lookups ([i18n/i18n.md](/i18n/i18n.md)).
- The specific song implementations like `KingdomQuestSong` ([./game-demo-songs/kingdom-quest.song.md](/./game-demo-songs/kingdom-quest.song.md)).

## How it works
### Building a Game Demo Song
1. `GameDemoSongs.build` is called with a `GameDemoId` and `SynthPreset[]`.
2. It uses the internal `byName` helper to find specific required synth presets (e.g., 'kick', 'snare') from the input `presets`.
3. A `switch` statement directs execution based on the `id` to the corresponding song builder (e.g., `KingdomQuestSong.build(...)`).
4. The specific song builder returns a `GameDemoResult`.

### Tuning Legacy Notes
1. `GameDemoSongs.tune` is called with a `type` string and `SynthNote[]`.
2. It retrieves the `progression` from `GENRE_PROGRESSIONS` using the `type`, falling back to `'techno'` if the type is unknown.
3. It iterates over every `note` in the input array.
4. It checks for specific overrides: if `waveform` is 'noise', the note is returned unchanged; if `name` is 'Deep Kick', the frequency is hardcoded to 52.
5. For other notes, it calculates the `bar` based on `note.startTime` and the progression length.
6. It determines the `pitch` based on whether `note.trackIndex` is 0 or 1 (using a lead scale or the chord progression) or if it falls into the standard chord progression.
7. A new `SynthNote` is returned with the frequency calculated using `SongPitch.hz(pitch)`.

## Changing it
### Adding a new Game Demo Song
1. Define a new song implementation file (e.g., `new-song.song.ts`) and export its `build` method.
2. Add the new song ID string to the `GAME_DEMO_IDS` array.
3. Add a new `case` block to `GameDemoSongs.build` mapping the new ID to the new song's `build` method.

### Modifying Genre Tuning Logic
1. Update the `GENRE_PROGRESSIONS` constant to include a new genre key and its corresponding 4x5 array of pitches.
2. If the change affects the default, update the fallback in `GameDemoSongs.tune` from `'techno'` to the new default genre key.

## Contracts & pitfalls
- The `GameDemoSongs.build` method relies on the input `presets` containing synth presets whose names contain the required keywords (e.g., 'kick', 'snare'). If a required preset is missing, the first preset in the input array is used as a fallback for that specific instrument.
- The `GameDemoSongs.tune` method assumes that the input `notes` array is ordered chronologically for correct bar calculation.
- The `GENRE_PROGRESSIONS` structure is fixed at 4 bars by 5 tracks.
- The hardcoded frequency of 52Hz for 'Deep Kick' notes in `GameDemoSongs.tune` must be respected if that specific behavior is required.

## Configuration
No configuration.
