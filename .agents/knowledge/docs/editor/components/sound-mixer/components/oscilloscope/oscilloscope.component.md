# OscilloscopeComponent (`editor/components/sound-mixer/components/oscilloscope/oscilloscope.component.ts`)

This component is responsible for visually rendering a real-time audio waveform using an HTML Canvas element, driven by data from the `AudioService`.

## Look here to
- change the canvas dimensions based on the parent element size
- modify the drawing logic for the waveform visualization
- alter the colors used for the oscilloscope canvas background or stroke
- change how the `AnalyserNode` is retrieved from the `AudioService`
- stop or start the real-time drawing loop
- adjust the scaling factor applied to the audio data (`v = dataArray[i] / 128.0`)

## Not here
- The definition of the `AudioService` or its methods ([editor/services/audio.service.md](/editor/services/audio.service.md)).
- The internationalization strings used for the label ([i18n/i18n.md](/i18n/i18n.md)).
- The main application entry point ([main.md](/main.md)).

## How it works
### Initialization and Setup
1. `ngAfterViewInit` is called, which triggers `initAnalyser()` to obtain the `AnalyserNode` from the `AudioService`.
2. `resizeCanvas()` is called to set the canvas dimensions to match its parent element's client size.
3. A `ResizeObserver` is initialized and attached to the canvas's parent element to automatically call `resizeCanvas()` on layout changes.
4. `start()` is called to begin the rendering loop.

### Real-time Drawing Loop
1. `start()` retrieves the canvas context and determines the background and stroke colors from CSS variables (`--canvas-bg` and `--canvas-stroke`).
2. It initializes a `Uint8Array` buffer based on the `analyser`'s `frequencyBinCount`.
3. The recursive `draw` function is initiated via `requestAnimationFrame(draw)`.
4. Inside `draw`, the canvas is cleared with the background color.
5. A subtle horizontal center reference line is drawn.
6. `this.analyser.getByteTimeDomainData(dataArray)` fetches the current audio data.
7. The waveform is drawn by iterating through `dataArray`, calculating the vertical position (`y`) based on the normalized value (`v`), and drawing lines connecting the points across the canvas width.
8. The loop continues until `ngOnDestroy` is called.

## Changing it
### Modifying Canvas Sizing Behavior
1. Update `resizeCanvas()` to use different sizing logic (e.g., fixed dimensions instead of parent client size).
2. If changing logic, ensure `ngAfterViewInit` still calls `resizeCanvas()` and that the `ResizeObserver` is correctly set up or removed in `ngOnDestroy`.

### Changing Audio Data Retrieval
1. Modify `initAnalyser()` to check for different properties or methods on `this.audioService` to retrieve the `AnalyserNode`.
2. If changing the retrieval method, ensure the fallback logic (`typeof this.audioService.getAnalyserNode === 'function'`) is updated or removed.

## Contracts & pitfalls
- The component relies on the `AudioService` exposing either an `engine` object with a `getAnalyser()` method or a `getAnalyserNode()` function.
- The drawing logic assumes the canvas element and its parent element exist during `ngAfterViewInit`.
- The waveform drawing relies on the `AnalyserNode` being present; if `this.analyser` is null, the drawing loop will execute but render only the background and center line.
- CSS variables `--canvas-bg` and `--canvas-stroke` are used as fallbacks for color definitions.

## Configuration
No configuration.
