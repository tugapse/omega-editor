# terrain-layer-textures.spec (`editor/scene/terrain-layer-textures.spec.ts`)

This file contains unit tests verifying the logic within `needsEditorTextureLoader` regarding which texture URIs require editor synchronization.

## Look here to
- verify if a specific asset URI requires editor texture loading
- test the behavior of `needsEditorTextureLoader` with built-in textures
- check if external or unknown URIs are correctly excluded from editor loading checks

## Not here
- The implementation details of `needsEditorTextureLoader` itself (it is tested here).
- The definition of `BuiltinTextures` (it is imported from `omega-game-engine`).

## How it works
### Testing editor texture identification
1. The test suite calls `needsEditorTextureLoader` with various inputs:
    - `asset://1234-5678` returns `true`.
    - `BuiltinTextures.white` returns `true`.
    - `builtin://unknown`, `https://example.com/tex.png`, `undefined`, and `''` all return `false`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- `needsEditorTextureLoader` must return `true` only for URIs matching the `asset://` scheme or known built-in texture constants.
- URIs starting with `builtin://` (unless explicitly defined as a built-in) or external HTTP/HTTPS URIs must result in `false`.

## Configuration
No configuration.
