## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **PresetListComponent** | [src/editor/components/sound-mixer/components/preset-list/preset-list.component.ts](/src/editor/components/sound-mixer/components/preset-list/preset-list.component.ts) |

This component is responsible for rendering a list of available synthesizer presets to the user. It displays essential information for each preset, such as its name, waveform, and frequency, and provides interactive controls for user actions like adding a new preset, editing an existing one, or previewing its sound.

Architecturally, `PresetListComponent` functions as a presentation layer UI component within the sound mixer module. It consumes an array of `SynthPreset` objects via an input binding and emits events (`add`, `edit`, `preview`, `dragStart`) to notify parent components of user interactions, allowing higher-level logic to handle state changes or sound playback.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `presets()` | Input | Required input providing the array of `SynthPreset` objects to be displayed. |
| `add()` | Output | Emits an event when the user triggers the "Add" action. |
| `edit()` | Output | Emits the selected `SynthPreset` when the user clicks the edit button. |
| `preview()` | Output | Emits the selected `SynthPreset` when the user clicks the preview button. |
| `dragStart()` | Output | Emits an event containing the drag event and the associated `SynthPreset` when dragging starts. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component iterates over the `presets()` input array using an `@for` loop to render individual `preset-item` elements. Event binding handles user interactions: clicking an item triggers `preview`, clicking the edit button triggers `edit`, and dragging starts triggers `dragStart`.
- **Side Effects:** None. The component is purely declarative, handling UI rendering and emitting events based on user input.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [SynthPreset](/src/editor/models/synth.types.md)