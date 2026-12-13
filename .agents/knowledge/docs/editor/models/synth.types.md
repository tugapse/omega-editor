# Synth Types (`src/editor/models/synth.types.ts`)

This file defines the core data structures and types used throughout the editor for representing synthesizer presets, individual notes, mixer tracks, and overall project data.

## Look here to
- define the structure for a reusable multi-sound preset (`SoundPatternPreset`)
- specify the properties of a single synthesizer sound (`SynthPreset`)
- determine the structure of the entire project state (`MixerProjectData`)
- understand how a note relates back to its source preset (`SynthNote.presetId`)
- define the possible categories for presets (`PresetCategory`)

## Not here
- Logic for loading or saving the project data structure (See external persistence layers).
- Implementation details for waveform generation (See `OscillatorType` definitions elsewhere).

## How it works
Definitions only: no runtime flow. This file defines several interfaces and types: `PresetCategory`, `SynthPreset`, `SynthNote`, `MixerTrack`, `PatternPresetNote`, `SoundPatternPreset`, `ClipboardNote`, `SnapSubdivision`, and `MixerProjectData`. These structures dictate the shape of data objects used across the editor components.

## Changing it
### Modifying SynthPreset properties
1. Update the `SynthPreset` interface in `src/editor/models/synth.types.ts`.
2. Ensure all consuming components (e.g., UI rendering logic) are updated to handle the new property.

### Adding a new PresetCategory
1. Add a new string literal to the `PresetCategory` type in `src/editor/models/synth.types.ts`.
2. Update any UI components that use `PresetCategory` for filtering or selection.

## Contracts & pitfalls
- `SynthNote.presetId` must correctly reference an existing `SynthPreset.id` if synchronization is required.
- `MixerProjectData.version` is currently fixed at `1`; changes here require comprehensive migration logic.
- `volume` in `MixerTrack` must remain within the linear range of 0 to 1.

## Configuration
No configuration.
