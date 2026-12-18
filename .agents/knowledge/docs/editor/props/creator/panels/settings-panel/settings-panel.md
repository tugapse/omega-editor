# SettingsPanel (`editor/props/creator/panels/settings-panel/settings-panel.ts`)

This component manages and emits changes for all configurable properties of a PropDocument, including variants, seed, collision type, levels of detail (LOD), and shadows.

## Look here to
- How to change the maximum allowed variants or levels of detail?
- Where to modify the available collision kinds ('none', 'trunk', 'sphere')?
- How to trigger a randomization of the prop's properties?
- What logic controls whether the prop is treated as 'generated' (i.e., not a 'model')?
- How to update a specific distance value within the LOD configuration?

## Not here
- The definition of `PropDocument` or `PropCollisionKind`: see [editor/props/prop-types.md](/editor/props/prop-types.md).
- The implementation details of the `InpectorTogglePanel`: see [editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md](/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md).
- The constants `MAX_LEVELS` and `MAX_VARIANTS`: see [editor/props/bake/prop-bake.md](/editor/props/bake/prop-bake.md).

## How it works
### Initializing and Detecting Prop Type
1. The component receives a `PropDocument` via the `prop` input.
2. The `generated()` method checks `this.prop().generator` to determine if the prop is a generated shape (i.e., not a 'model').

### Handling Property Changes
1. User interaction (e.g., input change, select change) triggers a setter method (`setVariants`, `setSeed`, etc.).
2. The setter validates the input (e.g., checking for finite numbers, non-negative values).
3. If valid, the setter emits a partial update object via the `changed` output, containing the modified property slice (e.g., `{ variants: v }`).
4. The `randomize` output can be triggered externally to initiate randomization.

### Setting Levels of Detail (LOD)
1. `setLevels` takes a target level count, ensuring the `distances` array is padded if necessary, and emits the updated LOD structure.
2. `setDistance` allows direct modification of a specific distance index in the LOD, ensuring the value is positive before emitting the change.

## Changing it
### Adjusting LOD Padding Logic
1. Modify the logic inside `setLevels` to change how default distances are calculated when the required level count exceeds the current distances array length (currently uses `(distances[distances.length - 1] ?? 20) * 2`).
2. Ensure the `distances.slice(0, levels - 1)` correctly trims the array to the desired size.

### Changing Collision Kind Options
1. Modify the `collisions` array declaration in `SettingsPanel` to include or exclude specific `PropCollisionKind` values.
2. Update the `collisionLabel` method if the display names for the kinds need modification (though this relies on `tr` utility).

## Contracts & pitfalls
- The `prop` input must always be provided (`input.required<PropDocument>()`).
- Setter methods rely on the input `PropDocument` having a valid structure for the properties they modify (e.g., `collision` must exist for `setCollision`).
- `setLevels` assumes that if `distances` is empty, the default padding starts from 20.
- The `changed` output emits only partial updates (`Partial<PropDocument>`); consumers must handle merging these changes into the main document state.

## Configuration
No configuration.
