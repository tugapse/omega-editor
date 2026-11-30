## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PresetListComponent | [editor/components/sound-mixer/components/preset-list/preset-list.component.ts](/editor/components/sound-mixer/components/preset-list/preset-list.component.ts) |

This component is responsible for rendering a list of available synthesizer presets to the user. It displays essential information for each preset, such as its name, waveform, and frequency, and provides interactive elements for user actions like previewing, editing, and adding new presets.

It functions as a primary UI component within the sound mixer section of the editor. It consumes an array of `SynthPreset` data via an input and emits events (`add`, `edit`, `preview`, `dragStart`) to notify parent components about user interactions or state changes related to the presets.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `presets()` | Input | Required input providing the array of `SynthPreset` objects to be displayed. |
| `add()` | Output | Emits an event when the user clicks the "+ Add" button. |
| `edit()` | Output | Emits the selected `SynthPreset` when the user clicks the edit action button. |
| `preview()` | Output | Emits the selected `SynthPreset` when the user clicks the preview action button. |
| `dragStart()` | Output | Emits an event containing the drag event and the associated `SynthPreset` when a preset item is dragged. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component iterates over the `presets()` input using an `@for` loop to render individual `preset-item` divs. It binds event listeners to these items to trigger the component's output events (`dragStart`, `preview`, `edit`). The template uses Angular's structural directives and property binding to display preset metadata.
- **Side Effects:** None. The component is purely declarative, emitting events based on user interaction rather than performing external operations.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [SynthPreset](/editor/models/synth.types.md)