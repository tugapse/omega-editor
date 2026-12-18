# HeightBand (`src/editor/terrain/relief/layers/height-band.ts`)

This file defines the structure and logic for height bands, which determine how a shape affects terrain based on ground height in metres.

## Look here to
- How to calculate the weight of a height band given a ground height?
- How to safely create a new `HeightBand` by modifying an existing one?
- How to parse a `HeightBand` from raw JSON data?
- What is the maximum allowed fade value for a height band?

## Not here
- The definition of `ShapeNoise` used for smoothstep calculations ([./shape-noise.ts](/src/editor/terrain/relief/layers/shape-noise.md)).
- The overall terrain rendering pipeline that consumes these bands.

## How it works
### Calculating Band Weight
1. `HeightBands.weight` receives a `band` and a `ground` height.
2. It ensures `from` and `to` are ordered correctly if both are non-null.
3. It calculates `above` using `ShapeNoise.smoothstep` if `from` is set, otherwise `above` is 1.
4. It calculates `below` using `ShapeNoise.smoothstep` if `to` is set, otherwise `below` is 1.
5. The final weight is the product of `above` and `below`.

### Creating a New Band
1. `HeightBands.with` takes an existing `band` and a `change` object.
2. It creates a new band, defaulting `fade` to `DEFAULT_FADE` if not provided in `change`.
3. It returns the new band unless both `from` and `to` are null, in which case it returns `undefined`.

### Reading from Raw Data
1. `HeightBands.read` attempts to parse `raw` data into a `HeightBand`.
2. It uses a helper `limit` to convert numeric values to numbers or `null`.
3. It sets `fade` using `DEFAULT_FADE` as a fallback, clamping the result between 0 and `MAX_HEIGHT_FADE`.
4. It calls `HeightBands.with` to finalize the band, returning `undefined` if the resulting band has no limits.

## Changing it
### Adjusting Default Fade
1. Modify `DEFAULT_FADE` constant.
2. Update `HeightBands.read` if the default value needs to be different when parsing JSON.

### Changing Fade Clamping Limits
1. Modify `MAX_HEIGHT_FADE` constant.
2. Ensure `HeightBands.read` respects the new upper bound when parsing input.

## Contracts & pitfalls
- `HeightBands.weight` assumes that if `from` and `to` are both null, the resulting weight calculation will correctly yield 1 if the logic for `above` and `below` is followed (i.e., `1 * 1`).
- `HeightBands.with` returns `undefined` if the resulting band has no limits (`from` and `to` are both null), which downstream consumers must handle.
- `HeightBands.read` sanitizes input by coercing non-finite numbers to `null` and clamping `fade` between 0 and `MAX_HEIGHT_FADE`.

## Configuration
No configuration.
