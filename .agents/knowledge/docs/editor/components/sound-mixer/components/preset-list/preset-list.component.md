## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PresetListComponent | [editor/components/sound-mixer/components/preset-list/preset-list.component.ts](/editor/components/sound-mixer/components/preset-list/preset-list.component.ts) |

This component is responsible for rendering a list of available synthesizer presets to the user interface. It displays key information for each preset, such as its name, waveform, frequency, and color classification, providing interactive elements for user actions like adding a new preset, editing an existing one, or previewing its sound.

It functions as a presentation layer component within the sound mixer module. It consumes an array of `SynthPreset` objects via an input and emits events (`add`, `edit`, `preview`, `dragStart`) to notify parent components about user interactions, integrating it as a data display and interaction hub for preset management.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `presets()` | Input | Required input providing the array of `SynthPreset` objects to be displayed. |
| `add()` | Output | Emits an event when the user clicks the "+ Add" button. |
| `edit()` | Output | Emits the `SynthPreset` object when the user clicks the edit action button. |
| `preview()` | Output | Emits the `SynthPreset` object when the user clicks the preview action button. |
| `dragStart()` | Output | Emits an event containing the drag event and the associated `SynthPreset` when dragging starts. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component iterates over the `presets` input array using an Angular `@for` loop to render individual preset items. Each item is configured to handle drag-and-drop events and click events, which trigger the respective output events.
- **Side Effects:** None. The component is purely declarative, rendering UI based on input data and emitting events.
- **Error Handling:** None explicitly implemented; relies on Angular's change detection and input validation.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [editor/models/synth.types.ts](/editor/models/synth.types.md)
