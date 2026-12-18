# sound-settings-reader.spec.ts (`src/runtime/sound-settings-reader.spec.ts`)

This file contains unit tests verifying the behavior of `SoundSettingsReader` and its interaction with `GameSound` and `Sound` from the omega-game-engine.

## Look here to
- verify how `SoundSettingsReader.read()` handles partial or null input settings
- test the fallback logic when provided settings conflict with defaults
- confirm that settings read by `SoundSettingsReader` correctly apply to `Sound` and `GameSound`
- check the interaction between `GameSound.start()` and the settings provided

## Not here
- The implementation details of `SoundSettingsReader` itself (see [runtime/sound-settings-reader.md](/src/runtime/sound-settings-reader.md)).
- The definition of `DEFAULT_SOUND_SETTINGS` (see [runtime/sound-settings-reader.md](/src/runtime/sound-settings-reader.md)).
- The implementation of `GameSound.apply()` or `GameSound.start()` (see [runtime/game-sound.md](/src/runtime/game-sound.md)).

## How it works
### Testing default and partial settings fallback
1. `afterEach` hook runs, calling `GameSound.apply(DEFAULT_SOUND_SETTINGS)` to reset state.
2. `SoundSettingsReader.read(null)` is called, expecting `DEFAULT_SOUND_SETTINGS`.
3. `SoundSettingsReader.read({...})` is called with partial settings, expecting a merged result where unknown/invalid values are clamped or defaulted (e.g., `maxVoices: 12.4` becomes `12`).
4. `SoundSettingsReader.read({ maxVoices: 0 })` is called, expecting a specific clamped result (`maxVoices: 1`).

### Testing integration with game engine components
1. `SoundSettingsReader.read({...})` is called to get settings.
2. `GameSound.apply(settings)` is called to apply settings to the global sound state.
3. `Sound.getVolume('music')` is asserted against the read setting.
4. `GameSound.start(new Scene(), settings)` is called, and the returned object's `maxVoices` is asserted against the read setting.

## Changing it
### Adjusting default fallback behavior
1. Modify the expected output in the `it('keeps what is right and falls back on the rest', ...)` test case.
2. If the logic in `SoundSettingsReader` needs changing, refer to [runtime/sound-settings-reader.md](/src/runtime/sound-settings-reader.md).

## Contracts & pitfalls
- The `afterEach` hook ensures that `GameSound` is reset to `DEFAULT_SOUND_SETTINGS` before every test.
- The test asserts specific clamping behavior (e.g., `maxVoices: 12.4` becomes `12`, `maxVoices: 0` becomes `1`), which must be maintained in `SoundSettingsReader`.

## Configuration
No configuration.
