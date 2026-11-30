## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| OscilloscopeComponent | [editor/components/sound-mixer/components/oscilloscope/oscilloscope.component.ts](/editor/components/sound-mixer/components/oscilloscope/oscilloscope.component.ts) |

This component is responsible for visualizing real-time audio data captured from the application's audio engine. It renders a waveform plot onto an HTML `<canvas>` element, providing a visual representation of the frequency domain data provided by the underlying audio processing system.

As a UI component, it integrates with the audio pipeline by injecting and utilizing the [AudioService](/editor/services/audio.service.md) to access the necessary `AnalyserNode`. It manages its lifecycle to ensure the visualization loop starts upon view initialization and cleans up resources upon destruction, fitting into the presentation layer of the sound mixing module.

## 2. Public API & Interfaces
This file contains no public exports.

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes an `AnalyserNode` via the `AudioService`. It sets up a continuous animation loop using `requestAnimationFrame`. In each frame, it retrieves the time-domain data from the analyser, clears the canvas, and then iterates through the data array to draw connected line segments representing the amplitude over time. Canvas dimensions are dynamically adjusted on resize.
- **Side Effects:** Interacts with the global `window` object to register and deregister a `resize` event listener. It also utilizes `requestAnimationFrame` to drive the rendering loop.
- **Error Handling:** Includes checks to ensure `this.canvasRef` and `this.analyser` are available before starting the drawing loop. It checks if `canvas.getContext('2d')` is available before proceeding with drawing.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `window` (DOM API), `requestAnimationFrame` (Browser API).
- **Internal:** [AudioService](/editor/services/audio.service.md)