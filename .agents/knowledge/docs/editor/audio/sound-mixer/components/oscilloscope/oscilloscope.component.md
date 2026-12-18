# OscilloscopeComponent (`src/editor/audio/sound-mixer/components/oscilloscope/oscilloscope.component.ts`)

This component visualizes real-time audio input by drawing the waveform onto an HTML Canvas, subscribing to audio data via an injected `AudioService`.

## Look here to
- How to ensure the canvas correctly resizes when its parent container changes size?
- Where is the `AnalyserNode` retrieved from if the `AudioService` engine is not directly available?
- How to modify the colors used for the oscilloscope drawing (background/stroke)?
- What triggers the start and stop of the real-time audio drawing loop?

## Not here
- The definition of the `AudioService` or its engine access: ([editor/audio/audio.service.md](/editor/audio/audio.service.md)).
- Internationalization strings used for the label: ([i18n/i18n.md](/i18n/i18n.md)).
- The main application entry point: ([main.md](/main.md)).

## How it works
### Initialization and Setup
1. `ngAfterViewInit` is called: `initAnalyser()` is executed to obtain the `AnalyserNode` from the `AudioService`.
2. `resizeCanvas()` is called to set initial canvas dimensions based on the parent element.
3. A `ResizeObserver` is initialized and attached to the canvas's parent element to trigger `resizeCanvas()` on layout changes.
4. `start()` is called to begin the continuous drawing loop.

### Real-time Drawing Loop
1. `start()` initiates the loop by calling `draw()` via `requestAnimationFrame`.
2. `draw()` retrieves the canvas context and reads CSS variables (`--canvas-bg`, `--canvas-stroke`) for styling.
3. It retrieves time-domain audio data into a `Uint8Array` using `this.analyser.getByteTimeDomainData(dataArray)`.
4. The canvas is cleared using the background color.
5. A center reference line is drawn across the canvas height.
6. The waveform is drawn by iterating over `dataArray`, mapping the normalized amplitude (`v`) to a vertical position (`y`), and drawing lines between points across the canvas width.
7. `draw()` recursively calls `requestAnimationFrame(draw)` to continue the visualization.

## Changing it
### Adjusting the waveform drawing logic
1. Modify the calculation within the `for` loop inside the `draw` function to change how the amplitude (`v`) is mapped to the vertical position (`y`).
2. Adjust the `sliceWidth` calculation if the relationship between `bufferLength` and canvas width needs modification.
3. Ensure the canvas dimensions are correctly set in `resizeCanvas()` if the aspect ratio logic needs to change.

### Changing the audio data source
1. Modify `initAnalyser()` to prioritize a different method of obtaining the `AnalyserNode` if the current fallback logic is insufficient.
2. If the `AudioService` structure changes, update the type assertion `(this.audioService as any).engine` in `initAnalyser()`.

## Contracts & pitfalls
- The component relies on the parent element having defined CSS variables `--canvas-bg` and `--canvas-stroke` for custom styling; otherwise, hardcoded defaults are used.
- The `AnalyserNode` must be successfully initialized in `ngAfterViewInit` for the drawing loop to function.
- The `ResizeObserver` must be available in the environment (`typeof ResizeObserver !== 'undefined'`) for dynamic resizing to work.
- The drawing loop relies on `requestAnimationFrame` being available in the browser environment.

## Configuration
No configuration.
