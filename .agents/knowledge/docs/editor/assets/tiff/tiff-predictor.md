# TiffPredictor (`editor/assets/tiff/tiff-predictor.ts`)

This file provides static methods to correct specific byte ordering errors found in big-endian TIFF samples where horizontal differences were incorrectly summed as little-endian words.

## Look here to
- How do I fix 16-bit big-endian samples that were summed as little-endian words?
- Where is the `TiffPredictor.undo` logic implemented for TIFF data?
- What is the byte swapping mechanism used within the TIFF predictor?

## Not here
- General TIFF file structure parsing: This class only handles sample correction.
- Image loading or saving routines: This is a utility for correcting already loaded sample data.

## How it works
### Undoing TIFF predictor
1. The `TiffPredictor.undo` method iterates over the `samples` array row by row, then over blocks within each row.
2. For each channel (`c`), it iterates through pixels (`x`) within the current block.
3. Inside the pixel loop, it calculates the `sum` by calling `TiffPredictor.swap` on the sample value.
4. It then calculates the new `value` by adding the swapped difference (`(sum - lastSum) & 0xffff`) to the running `value`, ensuring the result remains 16-bit.
5. `lastSum` is updated to the current `sum`, and the corrected `value` is written back into `samples[start + x]`.
The `TiffPredictor.swap` method performs a byte swap on a 16-bit word.

## Changing it
### Adjusting the block iteration logic
1. Modify the loop bounds in `TiffPredictor.undo` if the definition of a "block" needs to change.
2. Ensure that any changes to `blockWidth` are reflected in the calling code that provides the input parameters to `TiffPredictor.undo`.

## Contracts & pitfalls
- The `undo` method modifies the input `samples` array in place.
- The logic relies on the assumption that the data corruption involves horizontal differences being summed as little-endian words.
- The `swap` function assumes standard 16-bit word representation for byte swapping.

## Configuration
No configuration.
