## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **SoundMixerComponent** | [editor/components/sound-mixer/sound-mixer.ts](/editor/components/sound-mixer/sound-mixer.ts) |

This component serves as the primary user interface for the audio sequencing and sound design workflow within the editor. Its main responsibility is to manage the visual representation of musical tracks, allow users to manipulate sound parameters via a designer interface, and handle the timeline interaction, including playback control and note placement via drag-and-drop.

Architecturally, `SoundMixerComponent` acts as a high-level UI controller that orchestrates interactions between several specialized parts of the application. It utilizes the state management provided by `SoundMixerPlaybackService` to control playback, integrates visual elements from [PresetListComponent](/editor/components/preset-list/preset-list.component.md), [OscilloscopeComponent](/editor/components/oscilloscope/oscilloscope.component.md), and [SoundDesignerComponent](/editor/components/sound-designer/sound-designer.component.md), while managing its own internal state for track definitions and presets.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SoundMixerComponent` | Class | Manages the state and rendering of the sound mixer interface. |
| `pixelsPerSecond` | Signal | Read-only signal controlling the time-to-pixel mapping for the timeline view. |
| `tracks` | Property | Array representing the defined audio tracks in the mixer. |
| `trackFrequencies` | Property | Array mapping track indices to specific base frequencies (Hz). |
| `presets` | Signal | Holds the collection of available `SynthPreset` objects. |
| `isDesignerOpen` | Signal | Boolean state indicating if the sound designer modal is active. |
| `editingPresetId` | Signal | Stores the ID of the preset currently being edited. |
| `editingTimelineNoteId` | Signal | Stores the ID of the note currently being edited on the timeline. |
| `designerDraft` | Signal | Holds the current draft of a preset or note being edited. |
| `dragIndicator` | Signal | Stores the positional data for the element being dragged on the timeline. |
| `updateZoom(event: Event)` | Method | Updates the `pixelsPerSecond` signal based on a user input event, typically from a zoom control. |
| `openDesigner(preset?: SynthPreset)` | Method | Opens the sound designer, either starting a new preset or loading an existing one. |
| `openDesignerForTimelineNote(note: SynthNote)` | Method | Opens the sound designer pre-populated with the parameters of a specific timeline note. |
| `closeDesigner()` | Method | Closes the sound designer interface and resets editing states. |
| `savePreset(draft: SynthPreset)` | Method | Persists the changes from the designer draft, either updating an existing preset/note or creating a new one. |
| `onDragStartPreset(event: DragEvent, preset: SynthPreset)` | Method | Initiates a drag operation for creating a new note from a preset. |
| `onDragStartExistingNote(event: DragEvent, note: SynthNote)` | Method | Initiates a drag operation for moving an existing note on the timeline. |
| `onDragOver(event: DragEvent)` | Method | Handles the drag-over event on the timeline, calculating the target position and updating the drag indicator. |
| `onDragLeave()` | Method | Clears the drag indicator when the drag leaves the timeline area. |
| `onDrop(event: DragEvent)` | Method | Finalizes the drag operation, creating or moving a note based on the payload. |
| `onRulerClick(event: MouseEvent)` | Method | Allows users to click on the timeline ruler to seek to a specific time point. |
| `triggerPlay()` | Method | Initiates the playback of the sequence managed by the playback service. |
| `removeNote(id: string)` | Method | Removes a specific note from the playback sequence. |
| `clearTimeline()` | Method | Clears all notes from the sequence after user confirmation. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages complex state transitions related to editing (preset vs. timeline note) and interaction (drag/drop, playback). Timeline rendering is driven by computed signals (`timelineWidth`, `rulerTicks`) which depend on the `pixelsPerSecond` signal and the duration of the longest sequence item. Drag-and-drop logic calculates snapped time and target track index based on mouse coordinates relative to the timeline container. Saving logic differentiates between creating a new preset, updating an existing preset, or updating a specific note within the sequence.
- **Side Effects:** The component interacts heavily with external state via `SoundMixerPlaybackService` by calling `loadDemoSong`, `stopSequence`, `playSequence`, `seekTo`, and updating the internal `playback.sequence`. It also uses `crypto.randomUUID()` to generate unique IDs for new notes and presets.
- **Error Handling:** The `clearTimeline()` method includes a confirmation dialog (`confirm('Clear all notes?')`) to prevent accidental data loss before calling `playback.sequence.set([])`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [SoundMixerPlaybackService](/editor/components/sound-mixer/sound-mixer.service.md), [PresetListComponent](/editor/components/preset-list/preset-list.component.md), [OscilloscopeComponent](/editor/components/oscilloscope/oscilloscope.component.md), [SoundDesignerComponent](/editor/components/sound-designer/sound-designer.component.md), [Icon](/src/app/components/icon/icon.md)