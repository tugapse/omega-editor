# MixerDefaults (`src/editor/audio/sound-mixer/mixer-defaults.ts`)

This file defines the static defaults for sound presets and mixer tracks used when initializing a new sound mixer instance.

## Look here to
- find the list of all predefined sound presets available in the system
- determine the default number of tracks created when initializing the mixer
- see which specific parameters define the default 'Deep Kick' preset
- understand how the default track names are localized
- check the default settings for the 'Pad Chord' preset

## Not here
- The structure of a `SynthPreset` or `MixerTrack`: defined in [editor/audio/sound-mixer/synth.types.md](/editor/audio/sound-mixer/synth.types.md).
- How internationalization is handled: managed by [i18n/i18n.md](/i18n/i18n.md).
- The color mapping for presets: referenced from './sound-mixer-state.service'.

## How it works
### Generating default presets
1. `MixerDefaults.presets()` is called to retrieve a hardcoded array of `SynthPreset` objects.
2. Each preset is constructed with specific values for parameters like `waveform`, `frequency`, `duration`, and mixing levels (`reverbMix`, `distortionMix`).
3. The `colorClass` for each preset is sourced from `PRESET_COLORS` imported from `./sound-mixer-state.service`.

### Generating default tracks
1. `MixerDefaults.tracks(count)` is called, accepting an optional `count` (defaulting to 5).
2. It iterates `count` times, creating a `MixerTrack` for each iteration.
3. Each track is assigned a unique ID (`track-1`, `track-2`, etc.) and a localized name using `tr('track.default_name', { value1: i + 1 })`.
4. All tracks are initialized with `muted: false`, `solo: false`, and `volume: 1`.

## Changing it
### Adding a new default sound preset
1. Add a new object conforming to `SynthPreset` structure into the array returned by `MixerDefaults.presets()`.
2. Ensure the new preset has a unique `id` and a valid `category`.
3. Assign a `colorClass` using an index from `PRESET_COLORS` in `./sound-mixer-state.service`.

### Changing the default track count
1. Modify the default argument in the signature of `MixerDefaults.tracks(count = 5)`.

## Contracts & pitfalls
- The `SynthPreset` objects rely on the existence of specific indices in `PRESET_COLORS` (e.g., `PRESET_COLORS[0]` through `PRESET_COLORS[7]`).
- The `MixerDefaults.tracks()` function assumes the localization key `'track.default_name'` exists and accepts a `value1` parameter.
- The presets are hardcoded arrays; modifying them requires direct code changes here.

## Configuration
No configuration.
