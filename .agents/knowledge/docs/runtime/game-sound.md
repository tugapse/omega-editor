# GameSound (`src/runtime/game-sound.ts`)

This file manages global and scene-specific audio settings, controlling volume, active sound sources, and handling browser visibility state for sound playback.

## Look here to
- How do I initialize the audio context for a scene before it starts running?
- Where do I set the initial global volumes for named sounds?
- How can I check if a scene has any sound emitters configured to play immediately?
- How should I implement pausing/resuming audio when the browser tab loses focus?

## Not here
- Specific sound clip definitions or URIs: These are likely managed within scene objects or other configuration files.
- Detailed logic for `AudioEmitterBehaviour`: The structure and behavior of emitters are defined in `omega-game-engine`.

## How it works
### Initializing Scene Audio
1. Call `GameSound.start(scene, settings)`: This retrieves or creates a `SceneAudio` instance associated with the `scene`.
2. The instance's `maxVoices` is set using the provided `settings`.
3. If the `audio` instance's parent is not the `scene`, it is added to the scene via `scene.addBehaviour(audio)`.
4. The resulting `SceneAudio` object is returned.

### Applying Global Sound Volumes
1. Call `GameSound.apply(settings)`: This iterates over the predefined list of sound names (`SOUND_VOLUMES`).
2. For each name, `Sound.setVolume(name, settings[name])` is called to set the global volume for that sound.

### Setting Active Scene Audio
1. Call `GameSound.hear(scene)`: This tells the underlying sound system to focus on the given scene by calling `Sound.setScene(SceneAudio.of(scene))`.

### Checking for Start Sounds
1. Call `GameSound.soundsOnStart(scene)`: This checks if any active object in the scene has an active `AudioEmitterBehaviour` that is configured to play on start and has defined clips.

### Managing Browser Visibility
1. Call `GameSound.silenceWhenHidden()`: This sets up a `visibilitychange` event listener on `document`.
2. The callback toggles `Sound.hold('hidden')` if the document is hidden, or `Sound.release('hidden')` if it is visible.
3. It returns a cleanup function that removes the listener and ensures `Sound.release('hidden')` is called.

## Changing it
### Modifying Scene Audio Initialization
1. Modify `GameSound.start()`: Adjust the logic for how `SceneAudio` is created or how `maxVoices` is set.
2. If changing behavior, ensure the calling code respects the return value (`SceneAudio`) and the side effect of adding the behaviour to the scene.

### Changing Global Volume Application
1. Modify `GameSound.apply()`: Change the iteration logic or the specific sound names referenced in `SOUND_VOLUMES` (which is imported from `./sound-settings-reader`).
2. Ensure `SoundSettings` structure matches the expected keys in `SOUND_VOLUMES`.

## Contracts & pitfalls
- `GameSound.start()` must be called before the scene initializes to correctly attach the audio behaviour.
- `GameSound.apply()` must be called once per game lifecycle, not per scene, as it sets global volumes.
- `GameSound.silenceWhenHidden()` relies on the browser's `document.hidden` property and the existence of `Sound.hold`/`Sound.release` methods on the global `Sound` object.
- The `soundsOnStart` check relies on objects having active `AudioEmitterBehaviour` instances with defined clips.

## Configuration
No configuration.
