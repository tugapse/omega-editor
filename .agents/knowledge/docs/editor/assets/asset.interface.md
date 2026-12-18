# IAsset (`editor/assets/asset.interface.ts`)

This interface defines the required structure for representing any asset, such as files or folders, within the editor's project system.

## Look here to
- What properties must an asset have to be recognized by the editor?
- How should I represent a folder versus a file in the project structure?
- Where is the unique identifier and project association stored for an asset?

## Not here
- Logic for reading or writing assets to disk: this is a structural definition.
- Specific implementations of asset types: this only defines the contract.

## How it works
Definitions only: no runtime flow. This file defines the `IAsset` interface, which mandates properties like `id`, `name`, `virtualPath`, `type`, `projectId`, and optionally `children` for folder representation.

## Changing it
### Changing asset types
1. Modify the union type in `IAsset.type` to include new asset types.
2. Update any consuming code that relies on the 'file' | 'folder' distinction to handle the new type.

## Contracts & pitfalls
- `type` must be one of 'file', 'folder', or a custom string type.
- `children` array is only valid if `type` is 'folder'.
- `id`, `name`, and `projectId` must be present for all assets.

## Configuration
No configuration.
