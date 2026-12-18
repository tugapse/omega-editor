# Foliage Painter Spec (`src/editor/props/textures/foliage-painter.spec.ts`)

This file contains unit tests defining the expected behavior and contracts for foliage generation logic, specifically how leaf shapes and arrangements are rendered into textures.

## Look here to
- verify the coverage percentage (`cover` function) for all defined leaf forms and layouts.
- test how foliage coverage changes when increasing leaf count, length, or width.
- check the structural integrity of leaf outlines using `LeafOutline.reach`.
- confirm that foliage drawing respects the `onClumps` setting and does not alter base leaf shapes.
- ensure that default foliage settings are correctly applied when reading or creating a `PropDocumentFile`.

## Not here
- The actual implementation of texture drawing is found in `TreeTexture` ([./tree-texture.md]).
- The definitions of leaf shapes and layouts are in `../prop-types` ([./prop-types.md]).
- The structure for default properties is defined in `../prop-defaults` ([./prop-defaults.md]).

## How it works
### Testing Foliage Coverage
1. Iterate through every `form` in `LEAF_FORMS` and every `layout` in `LEAF_LAYOUTS`.
2. Call `cover({ form, layout })` to generate a coverage ratio.
3. Assert that the resulting coverage `c` is greater than 0.01 and less than 0.97 for the specific combination.

### Testing Coverage Scaling
1. Establish a baseline coverage by calling `cover({ count: 10 })`.
2. Assert that coverage increases when `count` is increased to 40.
3. Assert that coverage increases when `length` is set to 0.5.
4. Assert that coverage increases when `width` is set to 2.
5. Assert that coverage decreases when `teeth` is set to 1 compared to the baseline.

### Testing Leaf Outline Geometry
1. Iterate through every `form` in `LEAF_FORMS`.
2. Assert that `LeafOutline.reach(form, 0, 0, 0)` is 0.
3. Assert that `LeafOutline.reach(form, 0, 3, 0)` is greater than 1.
4. Assert that `LeafOutline.reach(form, 1.1, 0, 0)` is `Infinity`.

### Testing Clump Drawing Logic
1. Create a texture pixel array using `TreeTexture.draw` with a specific foliage setting (`make`).
2. Assert that calling `make({ form: 'maple' })` yields the same pixels as calling `make({})`.
3. Assert that calling `make({ onClumps: true })` yields different pixels than `make({})`.
4. Assert that `cover({ onClumps: true }, 'clumps')` returns 1.

### Testing Document File Persistence and Defaults
1. Create a default document using `PropDefaults.create('tree')`.
2. For every preset in `FOLIAGE_PRESETS`, modify the recipe's foliage to include `onClumps: true`.
3. Assert that reading and writing the document via `PropDocumentFile.read(PropDocumentFile.write(doc))` results in the original document structure.
4. Assert that creating a document from an empty recipe results in `DEFAULT_FOLIAGE`.
5. Assert that when an odd recipe is provided (e.g., `count: 1e9`), the resulting foliage merges defaults with the provided values, specifically setting `count` to 80 and `lift` to -90.

## Changing it
### Adjusting Coverage Thresholds
1. Modify the hardcoded thresholds (0.01 and 0.97) within the `cover` function or the corresponding `it` block.
2. If changing the expected range, ensure the test suite reflects the new acceptable boundaries.

### Modifying Default Foliage Behavior
1. Change the values within `DEFAULT_FOLIAGE` in `../prop-types`.
2. Update the expectation in the test case that checks for default application to match the new defaults.

## Contracts & pitfalls
- The `cover` function relies on the fixed dimensions (64x128) used in `TreeTexture.draw` to calculate the final ratio (division by 4096).
- The test case for document persistence assumes that the `(doc.recipe as any).foliage = { ...foliage, onClumps: true };` operation correctly mutates the recipe object for testing purposes.
- The test case for odd recipes relies on specific hardcoded fallback values (e.g., `count: 80`, `lift: -90`) being present in the system when merging defaults.

## Configuration
No configuration.
