## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| OscilloscopeComponent | [src/editor/components/sound-mixer/components/oscilloscope/oscilloscope.component.ts](/src/editor/components/sound-mixer/components/oscilloscope/oscilloscope.component.ts) |

This component is responsible for visualizing real-time audio data captured from the application's audio engine. It renders a graphical representation of the time-domain audio waveform onto an HTML `<canvas>` element, allowing users to visually inspect the frequency and amplitude characteristics of the sound being processed.

Architecturally, `OscilloscopeComponent` functions as a specialized UI component within the sound mixer subsystem. It relies heavily on the `AudioService` to access the underlying `AnalyserNode` from the core audio engine, integrating the real-time data stream into the component's rendering lifecycle.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes an `AnalyserNode` via the injected `AudioService` upon view initialization. It then sets up a continuous animation loop using `requestAnimationFrame`. In each frame, it retrieves the time-domain data from the analyser, clears the canvas, and draws lines connecting data points scaled to fit the canvas dimensions, creating the waveform visualization. Canvas resizing is handled by listening to the window resize event.
- **Side Effects:** Interacts with the global `window` object to register and unregister resize event listeners. It utilizes the browser's Web Audio API (`AnalyserNode`, `requestAnimationFrame`) to process and render audio data.
- **Error Handling:** Includes checks to ensure `canvasRef`, `analyser`, and the 2D rendering context (`ctx`) are available before attempting to draw or start the animation loop.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `ElementRef`, `OnDestroy`, `AfterViewInit`, `ChangeDetectionStrategy`, `ViewChild`, `inject`, `window`, `requestAnimationFrame`, `AnalyserNode`, `Uint8Array`.
- **Internal:** [AudioService](/src/editor/services/audio.service.ts)