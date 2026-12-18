# AudioEntities (`editor/scene/entities/audio-entities.ts`)

This file provides utility functions and a factory method for creating `SceneEntity` objects that are configured to play audio sounds.

## Look here to
- How to check if a given file object represents an audio asset?
- How to generate the clip name used by audio emitters from a file name?
- How to instantiate a new sound-playing entity using `AudioEntities.createEmitter`?
- Where is the URI resolution logic for audio files located?

## Not here
- The definition of `SceneEntity` or `AudioEmitterBehaviour` (see `omega-game-engine`).
- The mapping of asset IDs to URIs (see [editor/assets/texture-refs.md](/editor/assets/texture-refs.md)).

## How it works
### Creating an Audio Emitter Entity
1. Call `AudioEntities.createEmitter(name, file)` to start.
2. A new `SceneEntity` is instantiated using `SceneEntity.instanciate(name)`.
3. A new `AudioEmitterBehaviour` is created.
4. If `file` is provided, the emitter's `clips` array is populated: the clip name is derived using `AudioEntities.clipName(file.name)`, and the URI is resolved via `TextureRefs.uri(file.id)`.
5. The emitter behaviour is added to the entity using `entity.addBehaviour(emitter)`.
6. The configured `SceneEntity` is returned.

## Changing it
### Modifying Audio File Identification
1. Change the logic inside `AudioEntities.isAudioFile` to include or exclude specific file extensions or types.
2. If changing the regex, ensure it still correctly matches common audio formats.

### Altering Entity Creation Logic
1. Modify `AudioEntities.createEmitter` to accept additional parameters beyond `name` and `file`.
2. Update the internal logic to correctly initialize the `AudioEmitterBehaviour` with the new parameters.

## Contracts & pitfalls
- The `TextureRefs.uri` function must be available and correctly resolve the URI for the given `file.id`.
- `AudioEntities.clipName` assumes the file name structure is consistent for stripping extensions.
- The created entity relies on `omega-game-engine` providing valid implementations for `SceneEntity.instanciate` and `entity.addBehaviour`.

## Configuration
No configuration.
