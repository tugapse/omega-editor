## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SynthPreset, SynthNote | [src/editor/models/synth.types.ts](/src/editor/models/synth.types.ts) |

This component defines the structural contracts for musical synthesis parameters and individual note events within the application. It establishes two core interfaces: `SynthPreset`, which encapsulates all the configurable parameters of a synthesizer sound, and `SynthNote`, which extends this preset to include temporal and positional data for playback.

These interfaces serve as the foundational data model for the sound engine and sequencing logic. They dictate the expected shape of data passed between the UI layer, the state management system, and the actual audio processing components, ensuring type safety across the application's audio domain.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SynthPreset` | Interface | Defines the immutable parameters for a synthesizer sound, including waveform, modulation depths, and mixing ratios. |
| `SynthNote` | Interface | Extends `SynthPreset` by adding `id`, `startTime`, and `trackIndex` to define a specific instance of a sound event in time. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None