## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SoundDesignerComponent | [editor/components/sound-mixer/sound-designer/sound-designer.component.ts](/editor/components/sound-mixer/sound-designer/sound-designer.component.ts) |

This component provides a user interface for designing and tweaking synthesizer presets. It allows users to modify various parameters such as waveform, frequency, filter cutoff, modulation effects (like distortion, reverb, delay), and LFO settings, all within a modal-like structure. Its primary responsibility is to capture these user inputs and manage the state of the draft preset.

Architecturally, this component acts as a specialized configuration panel or editor service. It consumes a base `SynthPreset` via an `@Input` and emits the finalized or previewed `SynthPreset` via `@Output` events (`save` and `preview`). It relies on the data structure defined in [SynthPreset](/editor/models/synth.types.md) to maintain its internal draft state.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SoundDesignerComponent` | Class | Manages the state and UI for editing a synthesizer preset. |
| `preset` | Input | The initial `SynthPreset` object to be edited. Required. |
| `title` | Input | The title displayed in the designer modal. Required. |
| `isEditingTimelineNote` | Input | Boolean flag indicating if the designer is being used for a timeline note. |
| `isEditingPreset` | Input | Boolean flag indicating if the designer is being used for a standalone preset edit. |
| `presetColors` | Input | An array of color strings used for visual selection in the color palette. |
| `save` | Output | Emits the finalized `SynthPreset` when the user clicks save. |
| `close` | Output | Emits an event when the user closes the designer modal. |
| `preview` | Output | Emits the current draft `SynthPreset` when the user previews the sound. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component utilizes Angular Signals (`designerDraft`) to maintain a mutable copy of the input `SynthPreset`. It implements `OnChanges` to synchronize the internal draft state whenever the input `preset` changes. User interactions update this draft state via `updateDraft` (for string inputs) or `updateDraftNumber` (for range inputs), which internally call `updateDraftValue` to merge the new value into the signal state.
- **Side Effects:** None. The component manages state internally and emits events; it does not directly interact with the network, filesystem, or external global state outside of its event emissions.
- **Error Handling:** The component relies on Angular's input binding mechanisms for initial state handling. Input validation is implicitly handled by the type safety of `SynthPreset`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`
- **Internal:** [SynthPreset](/editor/models/synth.types.md)
