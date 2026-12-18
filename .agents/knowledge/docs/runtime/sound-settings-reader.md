# SoundSettingsReader (`src/runtime/sound-settings-reader.ts`)

This file defines the structure and logic for reading and validating sound configuration settings from a provided JSON object.

## Look here to
- How do I read sound settings from a JSON input object?
- What are the default values for sound settings if the input is missing data?
- Where are the valid ranges (limits) for `master`, `sfx`, `music`, `synth`, and `maxVoices` defined?
- How is the input validated to ensure settings are finite numbers?

## Not here
- The actual file paths (`Build/sound.json` or `game.json`) where these settings are stored are not handled here.
- The specific implementation of `Sound.setVolume` is not present; only the volume names (`SOUND_VOLUMES`) are exposed.

## How it works
### Reading Sound Settings
1. The `SoundSettingsReader.read` method receives an input `value`.
2. It initializes `settings` using `DEFAULT_SOUND_SETTINGS`.
3. It iterates over every key defined in `settings` (i.e., `master`, `sfx`, `music`, `synth`, `maxVoices`).
4. For each key, it checks if the corresponding value in the input JSON (`json[key]`) is a finite number. If not, it skips to the next key.
5. If valid, it retrieves the `[min, max]` limits for that key from `SOUND_LIMITS`.
6. It calculates the final setting value by clamping the input: `Math.min(max, Math.max(min, ...))`. Special rounding is applied only if the key is `'maxVoices'`.
7. The resulting `settings` object is returned.

## Changing it
### Adjusting Default Sound Settings
1. Modify the `DEFAULT_SOUND_SETTINGS` constant to change the baseline values for sound parameters.
2. If the change requires a specific volume name to be used elsewhere, ensure it is listed in `SOUND_VOLUMES`.

### Changing Valid Sound Ranges
1. Update the `SOUND_LIMITS` record to alter the minimum or maximum allowed values for any setting key.
2. If changing the limits affects how `maxVoices` is handled, ensure the conditional logic within `SoundSettingsReader.read` is correct for rounding.

## Contracts & pitfalls
- Input validation relies on `typeof given !== 'number' || !Number.isFinite(given)` to skip invalid entries; non-numeric inputs are silently ignored, falling back to defaults.
- `maxVoices` is specifically rounded (`Math.round(given)`) during validation, while other settings are used directly.
- The function assumes the input `value` can be coerced into a `Record<string, unknown>` if it is not an object.

## Configuration
No configuration.
