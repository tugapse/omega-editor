# FrameList (`editor/inspectors/sprite-animator-inspector/frame-list.ts`)

This file provides static utility methods for parsing and formatting lists of animation frame numbers represented as comma-separated text strings, supporting both single numbers and ranges.

## Look here to
- How to parse a string like "0-3, 6, 4" into an array of frame numbers.
- How to convert an array of frame numbers into a compact, human-readable string format.
- What the maximum allowed number of frames is before parsing fails.

## Not here
- Logic for sprite animation playback or rendering.
- Definitions of sprite animation properties outside of frame lists.

## How it works
### Parsing frame list from text
1. `FrameList.parse(text)` splits the input `text` by commas, semicolons, or whitespace.
2. For each resulting part, it attempts to match a pattern of one or more digits, optionally followed by a hyphen and more digits (`/^(\d+)(?:-(\d+))?$/`).
3. If the pattern does not match, the function immediately returns `null`.
4. If a match occurs, it determines the start (`a`), end (`b`), and step direction (1 or -1).
5. It iterates from `a` to `b` using the determined step, pushing each frame number into the output array (`out`).
6. During iteration, it checks if `out.length` exceeds `FrameList.MAX` (1024); if so, it returns `null`.
7. If the loop completes, it returns the `out` array if it contains elements, otherwise it returns `null`.

### Formatting frame list to text
1. `FrameList.format(frames)` iterates through the input `frames` array.
2. It checks if the current frame and the next frame form a continuous sequence of three or more frames (`j - i >= 2`).
3. If a sequence of three or more is found, it adds a range string (e.g., "0-3") to the `parts` array.
4. Otherwise, it adds each individual frame number as a string to the `parts` array.
5. It advances the index (`i`) past the processed sequence.
6. Finally, it joins all elements in `parts` with ", ".

## Changing it
### Adjusting the maximum frame count
1. Modify the `FrameList.MAX` static readonly property.
2. Verify that the check inside `FrameList.parse` correctly uses this new limit.

### Changing parsing delimiters
1. Modify the regular expression used in `text.split(/[,;\s]+/)` within `FrameList.parse` to include new delimiters.

## Contracts & pitfalls
- `FrameList.parse` returns `null` if any segment of the input text does not match the expected number or range pattern.
- `FrameList.parse` returns `null` if the resulting frame list exceeds 1024 frames (`FrameList.MAX`).
- `FrameList.format` assumes the input `frames` array is sorted for correct range detection.
- The parsing logic handles both ascending (step=1) and descending (step=-1) ranges.

## Configuration
No configuration.
