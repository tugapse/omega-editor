## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **SoundDesignerComponent** | [editor/components/sound-mixer/sound-designer/sound-designer.component.ts](/editor/components/sound-mixer/sound-designer/sound-designer.component.ts) |

This component provides a comprehensive, interactive user interface for designing and configuring a synthesizer sound. It allows users to adjust various parameters—such as waveform, frequency, filter cutoff, envelope settings (duration, glideTime), and effects (distortion, reverb, delay, chorus)—via sliders and segmented controls. Its primary responsibility is to manage the draft state of a `SynthPreset` as the user manipulates the controls.

Architecturally, `SoundDesignerComponent` functions as a specialized UI component within the sound mixing section of the editor. It consumes a `SynthPreset` via an `@Input` and emits the finalized or previewed `SynthPreset` via `@Output` events (`save` and `preview`). It relies on Angular's signal API (`designerDraft`) to manage the mutable state derived from the input preset.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `preset` | Input | The initial `SynthPreset` data object passed into the component. |
| `title` | Input | A string used to display the title of the sound designer modal. |
| `isEditingTimelineNote` | Input | Boolean flag indicating if the designer is being used for a timeline note context. |
| `isEditingPreset` | Input | Boolean flag indicating if the designer is being used for editing an existing preset. |
| `presetColors` | Input | An array of strings representing available color classes for track selection. |
| `save` | Output | Emits the final `SynthPreset` when the user clicks the Save button. |
| `close` | Output | Emits an event with no payload when the user closes the designer. |
| `preview` | Output | Emits the current `SynthPreset` draft when the user clicks Preview Sound. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes its internal state using `designerDraft` signal, which is seeded from the input `preset`. It implements `OnChanges` to synchronize the internal draft state whenever the input `preset` changes. User interactions (input changes on text fields or sliders) call `updateDraft` or `updateDraftNumber`, which ultimately use `designerDraft.update()` to immutably merge the new value into the current `SynthPreset` draft. The template uses Angular's `@for` loop to render waveform options and color palette buttons based on the `presetColors` input.
- **Side Effects:** The component emits events (`save`, `close`, `preview`) which signal parent components to perform external actions (saving data, closing modals, or previewing audio).
- **Error Handling:** No explicit exception handling logic is present in the component methods; input validation relies on the type safety provided by `SynthPreset` and the constraints set on HTML input elements (e.g., `min`, `max`).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`
- **Internal:** [SynthPreset](/editor/models/synth.types.md)