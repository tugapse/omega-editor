# Asset Types (`editor/models/asset-types.ts`)

This file defines the enumeration `EngineAssetType`, which categorizes different types of assets managed by the engine.

## Look here to
- Add a new type of asset to the engine's asset system
- Determine the valid types of assets supported by the editor
- Check if a specific asset type is recognized by the system

## Not here
- Logic for loading or saving assets (handled elsewhere)
- Definitions of asset properties or metadata

## How it works
Definitions only: no runtime flow. This file defines the `EngineAssetType` enum containing static string identifiers for asset categories: `Texture`, `Material`, `Audio`, `Scene`, `MeshData`, `Font`, and `Shader`.

## Changing it
### Adding a new asset type
1. Add a new member to the `EngineAssetType` enum in `editor/models/asset-types.ts`.
2. Update any consuming code that relies on a fixed list of asset types to recognize the new value.

## Contracts & pitfalls
- Any code consuming this enum must use the exact string values defined here (e.g., 'texture', 'material').
- Adding a new type requires updating all downstream systems that validate or process asset types.

## Configuration
No configuration.
