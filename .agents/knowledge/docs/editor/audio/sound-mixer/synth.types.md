# Synth Types (`src/editor/audio/sound-mixer/synth.types.ts`)

This file defines all core data structures for the Omega Editor's synthesis engine, including presets, notes, mixer tracks, and the overall project state.

## Look here to
- What structure defines a single sound preset, including its waveform and effect mixes?
- How is the complete state of the musical project represented, including tracks and sequences?
- What is the difference between a `SynthNote` and a `PatternPresetNote`?
- Where are the definitions for mixer tracks and their properties located?
- What types are used for snapping note subdivisions?

## Not here
- The runtime logic for applying these presets or sequencing notes is not in this file.
- The main entry point for the application is in [main.md](/main.md).

## How it works
Definitions only: no runtime flow. This file defines several interfaces (`SynthPreset`, `SynthNote`, `MixerTrack`, `SoundPatternPreset`, `ClipboardNote`, `MixerProjectData`) and types (`PresetCategory`, `SnapSubdivision`) that structure the data used throughout the audio editor.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- `SynthPreset` relies on `OscillatorType` being defined elsewhere for the `waveform` property.
- `SynthNote` extends `SynthPreset` and must correctly reference `presetId` if preset edits need to remain synced.
- `MixerProjectData` uses a fixed `version: 1` for schema tracking.

## Configuration
No configuration.
