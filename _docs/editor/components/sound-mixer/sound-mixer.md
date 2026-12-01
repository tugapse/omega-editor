## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **SoundMixerComponent** | [src/editor/components/sound-mixer/sound-mixer.ts](/src/editor/components/sound-mixer/sound-mixer.ts) |

This component serves as the primary user interface for the sound design and sequencing aspect of the editor. Its main responsibility is to provide a visual timeline where users can arrange, edit, and manipulate musical notes (SynthNote) and presets (SynthPreset). It manages the interaction between the visual representation (timeline, playhead) and the underlying playback logic handled by [SoundMixerPlaybackService](/src/editor/components/sound-mixer/sound-mixer.service.md).

Architecturally, this component acts as a complex view controller. It orchestrates the display of tracks, presets, and the timeline ruler, utilizing state management via Angular signals. It delegates core playback control to [SoundMixerPlaybackService](/src/editor/components/sound-mixer/sound-mixer.service.md) and integrates specialized sub-components like [PresetListComponent](/src/editor/components/sound-mixer/components/preset-list/preset-list.component.md), [OscilloscopeComponent](/src/editor/components/sound-mixer/components/oscilloscope/oscilloscope.component.md), and [SoundDesignerComponent](/src/editor/components/sound-mixer/sound-designer/sound-designer.component.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `pixelsPerSecond` | Signal | Read-only signal controlling the horizontal scaling factor of the timeline view. |
| `trackHeight` | Readonly Property | Defines the fixed vertical height allocated for a single audio track. |
| `rulerHeight` | Readonly Property | Defines the fixed vertical height allocated for the time ruler/grid. |
| `trackHeaderWidth` | Readonly Property | Defines the fixed horizontal width reserved for track identifiers. |
| `numTracks` | Readonly Property | The total number of audio tracks available in the mixer. |
| `snapResolution` | Readonly Property | The granularity (in seconds) to which note start times are snapped during drag/drop operations. |
| `tracks` | Readonly Property | An array representing the configured tracks in the mixer. |
| `trackFrequencies` | Readonly Property | An array mapping track indices to specific base frequencies (Hz). |
| `presetColors` | Readonly Property | An array of CSS class strings used for visual differentiation of presets. |
| `presets` | Signal | A signal holding the current collection of available `SynthPreset` objects. |
| `isDesignerOpen` | Signal | Boolean state indicating whether the sound designer modal/panel is currently active. |
| `editingPresetId` | Signal | Holds the ID of the preset currently being edited in the designer. |
| `editingTimelineNoteId` | Signal | Holds the ID of the note currently being edited in the designer. |
| `designerDraft` | Signal | Holds the `SynthPreset` object currently being modified within the designer interface. |
| `dragIndicator` | Signal | Holds the calculated position and dimensions of a dragged element during interaction. |
| `timelineWidth` | Computed | Calculates the total required width of the timeline container based on playback duration and scaling. |
| `rulerTicks` | Computed | Generates an array representing the time markers (in seconds) for the timeline ruler. |
| `gridPattern` | Function | Returns a CSS string defining the visual pattern for the timeline grid. |
| `updateZoom` | Function | Updates the `pixelsPerSecond` signal based on user input from a zoom control element. |
| `getDefaultPreset` | Function | Creates a default, randomized `SynthPreset` object for new creation. |
| `openDesigner` | Function | Opens the sound designer, either starting a new preset or loading an existing one. |
| `openDesignerForTimelineNote` | Function | Opens the sound designer specifically to edit an existing `SynthNote` on the timeline. |
| `closeDesigner` | Function | Closes the sound designer interface and resets editing states. |
| `savePreset` | Function | Persists changes made in the designer, either updating an existing preset, creating a new one, or modifying a timeline note. |
| `onDragStartPreset` | Function | Registers the start of a drag operation originating from a preset, setting the drag payload to 'new'. |
| `onDragStartExistingNote` | Function | Registers the start of a drag operation originating from an existing timeline note, setting the drag payload to 'existing'. |
| `onDragOver` | Function | Handles mouse movement over the timeline area, calculating potential drop coordinates and updating the visual drag indicator. |
| `onDragLeave` | Function | Clears the visual drag indicator when the mouse leaves the timeline area. |
| `onDrop` | Function | Executes the logic when an element is dropped onto the timeline, creating or modifying a `SynthNote` in the playback sequence. |
| `onRulerClick` | Function | Triggers a seek operation on the playback service when the user clicks on the time ruler. |
| `triggerPlay` | Function | Initiates the playback of the sequence managed by the service. |
| `removeNote` | Function | Removes a specific `SynthNote` from the playback sequence based on its ID. |
| `clearTimeline` | Function | Prompts the user and clears all notes from the playback sequence. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages complex state transitions related to editing (designer open/closed, preset vs. note editing). Timeline interaction relies heavily on coordinate translation: converting screen pixel coordinates (via `onDragOver`/`onDrop`) into time values using `pixelsPerSecond` and `snapResolution`. When dropping, it calculates the target track based on vertical position and applies frequency mapping from `trackFrequencies`. Saving logic differentiates between creating a new preset, updating an existing preset, or modifying a specific timeline note within the sequence.
- **Side Effects:** Interacts with external state via [SoundMixerPlaybackService](/src/editor/components/sound-mixer/sound-mixer.service.md) by calling `loadDemoSong`, `stopSequence`, `playSequence`, `seekTo`, and updating the internal `sequence`. It also interacts with the DOM via `@ViewChild` references (`playheadRef`, `timelineRef`) to control visual elements like the playhead position and scrolling.
- **Error Handling:** The `clearTimeline` method uses a standard `confirm` dialog for user confirmation before clearing the sequence. Drag/drop handlers include checks (`if (!this.dragPayload || !this.timelineRef) return;`) to prevent runtime errors if the necessary references are not yet initialized.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [SynthPreset](/src/editor/components/sound-mixer/models/synth.types.md), [SynthNote](/src/editor/components/sound-mixer/models/synth.types.md), [PresetListComponent](/src/editor/components/sound-mixer/components/preset-list/preset-list.component.md), [OscilloscopeComponent](/src/editor/components/sound-mixer/components/oscilloscope/oscilloscope.component.md), [SoundDesignerComponent](/src/editor/components/sound-mixer/sound-designer/sound-designer.component.md), [Icon](/src/app/components/icon/icon.md), [SoundMixerPlaybackService](/src/editor/components/sound-mixer/sound-mixer.service.md)