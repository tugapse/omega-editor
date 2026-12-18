# Song Definition (`src/editor/audio/sound-mixer/game-demo-songs/song.ts`)

This file defines the data structures for representing melodic hits and the final resulting structure of a game demo song.

## Look here to
- What structure defines a single melodic event within a song?
- How is the final output of a generated game demo song structured?
- Where is the definition for a single melodic hit located?

## Not here
- The definition of `SynthNote` itself is in [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).

## How it works
Definitions only: no runtime flow. This file defines two interfaces: `MelodicHit` which describes a single note event by its beat, length, and pitch, and `GameDemoResult` which encapsulates the song's BPM and an array of `SynthNote`s.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- `MelodicHit.beat` must be an index in quarter-note beats relative to the song's BPM.
- `MelodicHit.len` must be specified in beats.
- `GameDemoResult.notes` must contain an array of `SynthNote` objects as defined in [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).

## Configuration
No configuration.
