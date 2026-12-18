# EngineAssetType (`editor/assets/asset-type.ts`)

This file defines the enumeration that categorizes all supported asset types used within the engine.

## Look here to
- Add a new type of asset to the engine's supported list
- Determine which asset type corresponds to a specific file extension or data structure
- Find the canonical string identifier for a known asset type

## Not here
- Logic for loading or processing assets (see asset loaders)
- Configuration settings for asset pipeline behavior

## How it works
Definitions only: no runtime flow. This file defines the `EngineAssetType` enum containing static string identifiers for asset categories.

## Changing it
### Adding a new asset type
1. Add a new member to the `EngineAssetType` enum (e.g., `NewType = 'newtype'`).
2. Update any consuming code that relies on exhaustive checks against this enum.

## Contracts & pitfalls
- Any code consuming this enum must use one of the defined string values exactly as written.
- Adding a new type requires updating all downstream systems that rely on this enumeration for routing or handling.

## Configuration
No configuration.
