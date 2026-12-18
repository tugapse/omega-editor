# FoliagePainter (`src/editor/props/textures/foliage-painter.ts`)

This file is responsible for calculating and drawing the visual representation of foliage (leaves and twigs) onto a texture tile based on a tree recipe.

## Look here to
- How to draw leaves in a "fan" pattern using `FoliagePainter.fan`.
- Where to find the logic for drawing leaves scattered around a twig using `FoliagePainter.scattered`.
- How to implement the full coverage leaf drawing using `FoliagePainter.cover`.
- How to draw the stem/twig component using `FoliagePainter.stem`.
- Where to adjust the leaf shape influence based on `f.form` within `FoliagePainter.draw`.

## Not here
- The definition of `Foliage` or `TreeRecipe`: found in `../prop-types`.
- The specific texture pixel manipulation functions: found in `./texture-noise` and `./texture-color`.
- The definition of leaf outline shapes: found in `./leaf-outline`.

## How it works
### Drawing a twig structure
1. `FoliagePainter.twig` is called, taking a `Tile`, `TreeRecipe`, and `seed`.
2. It determines the `origin` based on `recipe.foliage.layout` ('fan' or `TWIG_TOP`).
3. If `recipe.foliage.twig > 0`, `FoliagePainter.stem` is called to draw the stem.
4. Based on `recipe.foliage.layout`, one of three methods is called to generate `leaves`: `FoliagePainter.pairs`, `FoliagePainter.fan`, or `FoliagePainter.scattered`.
5. Finally, `FoliagePainter.draw` renders the generated `leaves` onto the `tile`.

### Covering a tile with leaves
1. `FoliagePainter.cover` is called, taking a `Tile`, `TreeRecipe`, and `seed`.
2. It iterates `f.count * 5` times to generate an array of `Leaf` objects.
3. For each iteration, leaf coordinates and properties are calculated using `TextureNoise.hash` and `FoliagePainter.shade`.
4. `FoliagePainter.draw` renders these generated leaves onto the tile, using `wrap=true`.

### Rendering a single leaf
1. `FoliagePainter.draw` iterates over the provided `leaves`.
2. For each leaf, it calculates the color using `recipe.leafColor` and `recipe.leafColor2` modulated by `leaf.tone` and `leaf.light`.
3. It determines the drawing area (`reach`) based on the leaf's geometry (`half` and `wide`) and the foliage form (`f.form`).
4. It iterates over a bounding box defined by `reach` and calls `FoliagePainter.put` for each texel, applying light modulation based on `LeafOutline.reach` and vein/rib checks.

## Changing it
### Adjusting leaf placement for 'pairs' layout
1. Modify the logic inside `FoliagePainter.pairs` to change how `t` (the row progression) is calculated.
2. If changing the positioning, ensure the corresponding `FoliagePainter.leafFrom` call correctly uses the new `y` coordinate logic.
3. Verify that the `last` flag correctly handles odd counts in the loop condition.

### Modifying leaf shape influence based on form
1. Locate `FoliagePainter.draw` and target the line calculating `edge = LeafOutline.reach(f.form, k, w, f.teeth)`.
2. If changing the influence of `f.form`, you may need to adjust how `k` and `w` are derived from `leaf.angle` in `FoliagePainter.draw`.
3. Ensure that the logic for `ribs > 0` correctly handles the `f.form !== 'needle'` check.

## Contracts & pitfalls
- The `Leaf` structure must contain `x`, `y`, `half`, `angle`, `tone`, and `light` for `FoliagePainter.draw` to function correctly.
- `FoliagePainter.keepIn` clamps coordinates between 0.01 and 0.99, meaning leaves generated outside this range will be clipped to the tile boundaries.
- `FoliagePainter.draw` uses `MARGIN` (2) to skip drawing near the tile edges unless `wrap` is true.
- The calculation of `wide` in `FoliagePainter.draw` relies on `FORM_WIDTH[f.form]`, so any change to `f.form` must be accompanied by a corresponding update to `FORM_WIDTH`.

## Configuration
No configuration.
