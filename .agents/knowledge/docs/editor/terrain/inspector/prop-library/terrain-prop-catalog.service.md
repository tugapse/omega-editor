# TerrainPropCatalogService (`src/editor/terrain/inspector/prop-library/terrain-prop-catalog.service.ts`)

This service manages and exposes a catalog of baked terrain props available in a project, categorized by their type.

## Look here to
- How to update the list of available terrain props when project files change?
- Where is the logic that determines if a prop is valid for the catalog?
- How to retrieve all props belonging to a specific `PropCategory`?
- How to find the human-readable label for a given baked asset URI?
- What triggers the reading of prop categories from source files?

## Not here
- The definition of `PropCategory`: found in [editor/props/prop-types.md](/editor/props/prop-types.md).
- The definition of `PropChoice` used in `CatalogProp`: found in [editor/terrain/inspector/prop-library/prop-library.utils.md](/editor/terrain/inspector/prop-library/prop-library.utils.md).
- The mechanism for fetching raw text content: handled by `AssetService` ([app/api/services/asset.service.md](/app/api/services/asset.service.md)).

## How it works
### Initializing Category Reading
1. The constructor runs an `effect` that observes changes in `AssetsExplorerService.files()`.
2. If a `projectId` is available, it filters for `.prop` files that are not deleted.
3. It calls `readCategories` with the project ID and a list of file IDs/SHAs.
### Reading Prop Categories
1. `readCategories` filters the input files to find those whose category is not yet in `this.categories`.
2. For each new file, it sets a temporary null entry in `this.categories`.
3. It concurrently fetches the text content for all pending files using `AssetService.getTextAssetContent`.
4. It parses the content using `PropDocumentFile.read` to extract the category.
5. It updates `this.categories` with the found category, or ignores the file if reading fails.
6. Finally, it increments `this.version`.
### Calculating the Prop Catalog
1. The `props` computed signal recalculates whenever `this.version()` changes or `this.explorer.files()` changes.
2. It iterates over all files provided by `AssetsExplorerService.files()`.
3. It filters for files ending in `.prop` that are not deleted.
4. It checks if a corresponding baked file exists using `PropDocumentFile.bakedName(f.name)`.
5. It checks if a category has been read for the file's ID/SHA combination.
6. If both baked file and category exist, it constructs a `CatalogProp` and adds it to the output array.
7. The resulting array is sorted by the prop label.

## Changing it
### Modifying how props are filtered in the catalog
1. Modify the filtering logic inside the `props` computed signal to include or exclude specific file types or states.
2. Ensure any changes to file path expectations are reflected in the logic that checks for `.prop` suffix or baked file existence.
3. No other files must change unless the definition of `.prop` files changes.
### Changing category reading trigger
1. Modify the `effect` block in the constructor to change the dependency observed (e.g., observing `projectId` directly instead of relying on `files()`).
2. If changing the trigger, ensure the logic inside `readCategories` handles the new input structure.

## Contracts & pitfalls
- The `props` computed signal relies on `AssetsExplorerService.files()` containing all relevant files, including those that might have been deleted.
- `readCategories` assumes that if `PropDocumentFile.read` throws an error, the file should be silently ignored ("Not a prop this editor reads").
- The `props` calculation relies on the existence of a baked file (`.prop.bin`) corresponding to the source `.prop` file.
- The `version` signal is incremented only after all category reads for a batch are complete.

## Configuration
No configuration.
