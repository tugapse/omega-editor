## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **SynthPreset** | [src/editor/models/synth.types.ts](/src/editor/models/synth.types.ts) |
| **SynthNote** | [src/editor/models/synth.types.ts](/src/editor/models/synth.types.ts) |

This component defines the core data structures for synthesizing musical sounds and representing individual notes within a musical sequence. The `SynthPreset` interface encapsulates all the parameters required to define a specific sound profile, such as waveform, frequency, and various mixing levels for effects like reverb and distortion. The `SynthNote` interface extends this, adding temporal and positional data necessary for sequencing.

These types serve as the foundational data model for the sound generation subsystem. They are used throughout the application to manage the state of musical events, allowing other components, such as the sequencer or the audio engine, to read and interpret the parameters of generated sounds before playback.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SynthPreset` | Interface | Defines the immutable properties of a synthesizer sound profile, including waveform, frequency, and effect mix levels. |
| `SynthNote` | Interface | Extends `SynthPreset` by adding timing (`startTime`) and track identification (`trackIndex`) necessary for scheduling a sound event. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None