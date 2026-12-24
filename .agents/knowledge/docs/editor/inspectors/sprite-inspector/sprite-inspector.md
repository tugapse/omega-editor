# SpriteInspector (`editor/inspectors/sprite-inspector/sprite-inspector.ts`)

This component provides the UI inspector panel for a `SpriteRendererBehaviour`, allowing configuration of its texture, size, and sorting properties.

## Look here to
- How to pass a `SpriteRendererBehaviour` instance into the inspector component?
- Where is the texture URI set for the sprite renderer?
- How are the configuration sections for the sprite inspector defined?
- What is the current display format for the sprite's size?

## Not here
- The definition of `SpriteRendererBehaviour`: See `omega-game-engine`.
- The structure of texture references: See [editor/assets/texture-refs.md](/editor/assets/texture-refs.md).
- The implementation of the behaviour panel UI: See [editor/inspectors/behaviour-panel/behaviour-panel.md](/editor/inspectors/behaviour-panel/behaviour-panel.md).

## How it works
### Initializing the Inspector
1. The `SpriteInspector` component receives a `SpriteRendererBehaviour` instance via the `@Input() sprite`.
2. The `set sprite` setter executes, creating a `BehaviourTarget` wrapping the provided sprite and assigning it to `this.target`.

### Setting the Texture Image
1. The `setImage` method is called with a `TextureChoice` or `null`.
2. It extracts the `uri` from the choice (or defaults to an empty string if `null`).
3. It calls `this.target.set('textureUri', ...)` to update the behaviour's texture URI.

## Changing it
### Modifying the displayed size format
1. Update the logic within the `protected get size()` getter in `SpriteInspector`.
2. Ensure the resulting string format matches expectations for downstream UI consumption.

## Contracts & pitfalls
- The `sprite` input must be provided (`required: true`).
- The `this.target` must be initialized via the `sprite` input setter before any other method relying on `this.target` is called.
- The `setImage` method relies on `TextureChoice` having a `uri` property.

## Configuration
No configuration.
