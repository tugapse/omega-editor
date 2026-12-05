## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SoundMixerComponent | [editor/components/sound-mixer/sound-mixer.ts](/editor/components/sound-mixer/sound-mixer.ts) |

This component serves as the primary user interface for the sound design and sequencing environment within the application. Its core responsibility is to manage the visual representation of musical tracks, allow users to create, edit, and manipulate sound events (notes) on a timeline, and provide controls for playback synchronization. It integrates various sub-components to offer a comprehensive audio editing experience.

Architecturally, `SoundMixerComponent` acts as a high-level controller and view orchestrator for the sequencing module. It utilizes the `SoundMixerPlaybackService` to handle the underlying audio state and playback logic. It aggregates specialized views like [PresetListComponent](/editor/components/sound-mixer/preset-list/preset-list.md), [OscilloscopeComponent](/editor/components/sound-mixer/oscilloscope/oscilloscope.md), and [SoundDesignerComponent](/editor/components/sound-mixer/sound-designer/sound-designer.md) to present different aspects of the sound design workflow to the user.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SoundMixerComponent` | Class | Manages the state and rendering of the sound mixer timeline, handling user interactions like dragging, clicking, and playback control. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages several reactive state variables (signals) defining track configuration, presets, and editing modes. It calculates dynamic layout properties like `timelineWidth` and `rulerTicks` based on playback speed and track dimensions. It implements complex drag-and-drop logic (`onDragOver`, `onDrop`) to map mouse coordinates to precise time and track indices, allowing notes to be placed or moved on the grid. Playback control is managed via the injected `SoundMixerPlaybackService`.
- **Side Effects:** Interacts with the DOM extensively via `@ViewChild` references (`playheadRef`, `timelineRef`) to control visual elements like the playhead position and scrolling of the timeline container. It calls methods on `SoundMixerPlaybackService` to start, stop, and seek the audio sequence, which involves external state mutation.
- **Error Handling:** The component uses `confirm()` before clearing the timeline to prevent accidental data loss. It includes checks for the existence of DOM elements (`if (!this.playheadRef) return;`) before attempting to manipulate them during playback updates.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [editor/components/sound-mixer/preset-list/preset-list.component.md](/editor/components/sound-mixer/preset-list/preset-list.component.md), [editor/components/sound-mixer/oscilloscope/oscilloscope.component.md](/editor/components/sound-mixer/oscilloscope/oscilloscope.component.md), [editor/components/sound-mixer/sound-designer/sound-designer.component.md](/editor/components/sound-mixer/sound-designer/sound-designer.component.md), [app/components/icon/icon.md](/app/components/icon/icon.md), ./sound-mixer.service.ts
