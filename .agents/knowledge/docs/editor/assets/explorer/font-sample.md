# FontSample (`src/editor/assets/explorer/font-sample.ts`)

This file provides a static utility class, `FontSample`, responsible for rendering visual samples of a given font file into a PNG image URL for display.

## Look here to
- how to generate a displayable URL from a font file blob
- what parameters control the size and content of the font sample image
- how to ensure the font is properly registered and unregistered during drawing
- what the internal logic is for scaling text to fit within a defined area

## Not here
- Font loading mechanisms outside of the `FontSample.draw` method.
- The definition or usage of `Blob` or `FontFace` objects themselves.

## How it works
### Drawing a Font Sample
1. `FontSample.draw` is called with a `Blob` (the font file) and a `size` (image dimension).
2. A unique font family name (`omega-sample-N`) is generated, and a `FontFace` object is created using the font's `arrayBuffer()`.
3. The font is loaded into the document's font registry via `document.fonts.add(await face.load())`.
4. A canvas is created, sized by the input `size`.
5. The context is configured, and `FontSample.line` is called twice to draw specific text samples ('Ag' and 'áçõ 123').
6. The canvas content is converted to a `Blob` (PNG format).
7. An object URL is created from the resulting `Blob` and returned.
8. In the `finally` block, `document.fonts.delete(face)` ensures the font is removed from the registry.

### Scaling Text within a Line
1. `FontSample.line` receives the context, font family, text, and dimensions.
2. It initially sets the font size using the provided `height`.
3. It measures the text width (`wide`) against a maximum room size (`room = size * 0.9`).
4. If the text width exceeds the room, the font size is recalculated proportionally to fit the room width.
5. The text is drawn centered on the canvas.

## Changing it
### Modifying the sample text content
1. Update the string literals within `FontSample.draw` for the two calls to `FontSample.line`.
2. If the text changes, ensure the expected visual representation matches the new text.

### Changing the sample image size
1. Modify the `size` parameter passed to `FontSample.draw`.
2. Adjust the hardcoded scaling factors (e.g., `size * 0.5`, `size * 0.86`) within `FontSample.draw` if the visual proportions need to change relative to the new size.

## Contracts & pitfalls
- The `draw` method relies on the environment having a functional `document` object and Web Font API support.
- The font is registered globally via `document.fonts.add()`; failure to execute the `finally` block will leave the font registered.
- The `line` method assumes `size` is positive; zero or negative sizes will lead to incorrect canvas dimensions or scaling.
- The returned URL is transient and must be revoked by the caller.

## Configuration
No configuration.
