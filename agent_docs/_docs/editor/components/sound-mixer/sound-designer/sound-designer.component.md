## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **SoundDesignerComponent** | [editor/components/sound-mixer/sound-designer/sound-designer.component.ts](/editor/components/sound-mixer/sound-designer/sound-designer.component.ts) |

This component serves as the user interface for designing and configuring a sound preset. It provides a comprehensive modal view where users can adjust various parameters of a synthesizer, including waveform, frequency, filter cutoff, envelope timing (duration, glideTime), and effects mixing (Pan, Distortion, Reverb, Delay, Chorus).

Architecturally, this component acts as a presentation layer for the `SynthPreset` data model. It receives the initial preset via an `@Input` and manages its state locally using a `signal`. It exposes `@Output` events (`save`, `close`, `preview`) to communicate the finalized or current preset data back up to parent components or the main application logic.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `preset` | Input | The initial `SynthPreset` object loaded into the designer. Required. |
| `title` | Input | The title displayed for the sound designer modal. Required. |
| `isEditingTimelineNote` | Input | Boolean flag indicating if the designer is being used in the context of editing a timeline note. |
| `isEditingPreset` | Input | Boolean flag indicating if the designer is being used for editing an existing preset. |
| `presetColors` | Input | An array of strings representing available track colors for selection. |
| `save` | Output | Emits the finalized `SynthPreset` when the user clicks "Save". |
| `close` | Output | Emits an empty event when the user closes the designer modal. |
| `preview` | Output | Emits the current `SynthPreset` draft when the user previews the sound. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes a reactive `designerDraft` signal using the input `preset`. It implements `OnChanges` to synchronize the internal draft with external changes to the `preset` input. User interactions (input changes, button clicks) trigger methods (`updateDraft`, `updateDraftNumber`, `updateDraftValue`) that update the `designerDraft` signal immutably. The template uses Angular's `@for` loop to render controls based on the `presetColors` input.
- **Side Effects:** None. The component manages internal state via signals and emits events to notify external systems; it does not directly interact with the network or filesystem.
- **Error Handling:** No explicit error handling mechanisms (try/catch blocks) are present in the provided code.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`
- **Internal:** [SynthPreset](/editor/models/synth.types.md)