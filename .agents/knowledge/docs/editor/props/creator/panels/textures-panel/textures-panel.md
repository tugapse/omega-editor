# TexturesPanel (`src/editor/props/creator/panels/textures-panel/textures-panel.ts`)

This component manages and displays the texture assignments (albedo and normal maps) for different parts of a prop, allowing users to modify these textures via the editor panel.

## Look here to
- How to change the default texture applied when a prop has no specific textures.
- Where to modify the logic that determines which texture parts are displayed in the panel.
- How to update the prop's material when a texture size is selected.
- How to implement a new texture property (like roughness) for a prop part.
- Where to hook into the texture change event emitted by the panel.

## Not here
- The definition of texture references: found in [editor/assets/texture-refs.md].
- The implementation of the texture slot UI element: found in [editor/inspectors/texture-slot/texture-slot.md].
- The core definitions of `PropMaterial` and `TexturePart`: found in [editor/props/prop-types.md].
- The logic for calculating texture repeats: found in [editor/props/textures/texture-composer.md].

## How it works
### Rendering Texture Parts
1. The component calculates the displayed texture parts using `protected readonly rows` based on the input `material` and `parts`.
2. If the material has an albedo for the whole prop (`WHOLE_PART`), only `WHOLE` is returned.
3. Otherwise, it uses the input `parts`, deduplicates them, and conditionally appends `WHOLE` if `fromModel` is true and parts exist.
4. The component renders these parts, allowing interaction via `TextureSlot` and `RangeFillDirective`.

### Updating Texture Properties
1. When a user interacts with a texture choice, `protected setImage` is called, which updates the material part's texture URI and calls `this.put`.
2. When a numeric input changes, `protected setNumber` updates the corresponding part's strength or repeat value and calls `this.put`.
3. When a checkbox changes, `protected setFlip` updates the flipGreen property and calls `this.put`.
4. When a size is selected, `protected setSize` emits the change via `this.changed`.

### Storing and Emitting Changes
1. The private method `private put` takes a `TexturePart` and a `PartTextures` value.
2. It determines if the part should be kept (`keep`) based on whether it has an albedo or if it's not `WHOLE_PART` and has a normal map.
3. It emits the new state via `this.changed.emit`, updating the material parts map accordingly.

## Changing it
### Modifying the Whole Prop Texture Logic
1. Adjust the condition within `protected readonly rows` to change when `WHOLE` is prioritized over individual parts.
2. If changing the default behavior, ensure the input `parts` structure is still compatible with the new flow.

### Changing how a Part is Kept or Dropped
1. Modify the logic inside `private put` to alter the `keep` condition.
2. If changing the condition, verify that the emitted `PropMaterial` in `this.changed.emit` reflects the desired state change for the consumer.

## Contracts & pitfalls
- The component relies on `material().parts` containing entries for all `TexturePart` IDs it references.
- The `private put` method dictates that a part is removed from the material if it has neither an albedo nor a normal map (unless it is `WHOLE_PART`).
- Changes to `this.material()` must be propagated via the `changed` output; direct mutation of the input material is not reflected externally.
- `protected setImage` relies on `TextureChoice` having a `uri` property when provided.

## Configuration
No configuration.
