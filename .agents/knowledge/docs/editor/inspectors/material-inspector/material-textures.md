# MaterialTextures (`editor/inspectors/material-inspector/material-textures.ts`)

This class manages the association and lifecycle of textures within a `ColorMaterial` across different material slots.

## Look here to
- How to retrieve the texture currently assigned to a specific slot key on a `ColorMaterial`.
- How to load a new texture into a material slot, replacing any existing texture.
- Where to find the texture URI reference when a texture slot is empty or missing.
- How to manage the resource handles for textures associated with a specific material instance.

## Not here
- The definition of `ColorMaterial` or `ResourceHandle` (defined in `omega-game-engine`).
- The definition of `TextureChoice` or `MISSING_TEXTURE_URI` (defined in [editor/assets/texture-refs.md](/editor/assets/texture-refs.md)).

## How it works
### Retrieving a texture from a slot
1. Call `MaterialTextures.of(material, key)`.
2. Access the material object via the provided `key`.
3. Check if the value at that key is an instance of `Texture`; if so, return it, otherwise return `null`.

### Setting a texture in a slot
1. Call `MaterialTextures.set(gl, material, key, choice)`.
2. Acquire a texture handle using `Resources.for(gl).textures.acquire()` based on `choice?.uri` or `MISSING_TEXTURE_URI`.
3. Retrieve or initialize the `Map` of held textures for the `material` instance using `MaterialTextures.held`.
4. If a texture was previously held for that `key`, call `.release()` on the old handle.
5. Store the new handle in the `slots` map for the `key`.
6. Update the material object itself by setting the value at `key` to the new handle's value.

## Changing it
### Changing texture loading logic
1. Modify the URI resolution logic inside `MaterialTextures.set` to use a different source than `choice?.uri ?? MISSING_TEXTURE_URI`.
2. Ensure the new URI source is compatible with `Resources.for(gl).textures.acquire()`.
3. Verify that the material object update `(material as unknown as Record<string, unknown>)[key] = handle.value;` remains correct for the target material type.

## Contracts & pitfalls
- The `MaterialTextures.held` WeakMap relies on the `material` object reference remaining stable for its lifecycle management.
- `MaterialTextures.set` assumes that the `gl` context provided is valid for texture acquisition.
- The material object is treated as a mutable `Record<string, unknown>` to allow setting the texture handle value directly onto it.
- The texture handle must be explicitly released via `slots.get(key)?.release()` when a new texture is set for that slot.

## Configuration
No configuration.
