## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SynthPreset & SynthNote | [editor/models/synth.types.ts](/editor/models/synth.types.ts) |

This component defines the core data structures used to represent synthesizer presets and individual notes within the application's state. It establishes the schema for all parameters required to configure a sound synthesis patch, such as waveform, frequency, and various modulation effects.

These interfaces serve as the foundational data model for sound generation and playback within the system. They are consumed by components responsible for managing sound events, such as those found in [editor/models/synth.types.md](/editor/models/synth.types.md), ensuring type safety across the application's audio pipeline.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SynthPreset` | Interface | Defines the complete set of parameters for a synthesizer patch, including waveform, frequency, and effect mixes. |
| `SynthNote` | Interface | Extends `SynthPreset` by adding temporal and positional data necessary to schedule and track a specific note event. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None
