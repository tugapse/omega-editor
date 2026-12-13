# IAsset (`editor/interfaces/asset.interface.ts`)

This interface defines the structure for representing a single asset within the editor's file system view, capable of representing files, folders, or other custom types.

## Look here to
- What properties must an asset object possess when passed between editor components?
- How should I model a custom asset type that is not 'file' or 'folder'?
- What is the required structure for an asset that contains sub-assets?

## Not here
- Logic for reading or writing assets to disk: handled elsewhere.
- Specific implementations of asset types: defined by concrete classes implementing this interface.

## How it works
Definitions only: no runtime flow. This file defines the contract for an asset object structure.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- `type` must be one of 'file', 'folder', or a string representing a custom type.
- `children` is optional and, if present, must be an array of objects conforming to `IAsset`.

## Configuration
No configuration.
