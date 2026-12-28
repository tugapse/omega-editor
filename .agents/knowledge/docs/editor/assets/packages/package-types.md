# PackageTypes (`editor/assets/packages/package-types.ts`)

This file provides static utility methods for summarizing and characterizing the contents of an asset package based on its constituent file types.

## Look here to
- How to generate a summary string like "Image × 3 · Material × 1" from file type counts?
- What is the most common file type within a list of `FileEntry` objects?
- How to determine the appropriate icon for a package given its file type distribution?
- How to convert a raw byte count into a human-readable size string?

## Not here
- The definition of `AssetFormat` or `AssetTypes` used for formatting and labeling.
- The structure of `FileEntry` objects, which are imported from `../explorer/asset-paths`.

## How it works
### Calculating File Type Counts
1. Input `files` (a list of `FileEntry` objects containing only the `type` property) is processed.
2. A `Map` accumulates the count for each unique file `type`.
3. The map is converted to an array, sorted descending by count, and returned as a `Record<string, number>`.

### Generating Package Summary
1. Input `types` (a record of type counts) is iterated over.
2. For each entry, `AssetTypes.label(type)` is called to get the display name, and the count is appended.
3. These formatted strings are joined by " · ".

### Determining Package Icon
1. The function checks if 'prefab' or 'scene' types exist in the input `types`.
2. If found, it uses `AssetTypes.icon` with the first existing type ('prefab' or 'scene').
3. If neither is found, it defaults to the icon associated with the most common type found in `Object.keys(types)`, or 'raw' if no types are present.

## Changing it
### Changing the summary delimiter
1. Modify the separator string in `PackageTypes.summary` from `' · '` to the desired delimiter.

### Changing icon fallback logic
1. Adjust the logic in `PackageTypes.icon` to change the default fallback icon from `'raw'` to another string if no types are present.

## Contracts & pitfalls
- The `count` method assumes the input array `files` contains objects conforming to `Pick<FileEntry, 'type'>`.
- The `summary` method relies entirely on `AssetTypes.label` providing correct, consistent labels for all types present in the input `types`.
- The `icon` method prioritizes 'prefab' and 'scene' over any other type when determining the package icon.

## Configuration
No configuration.
