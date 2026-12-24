# AssetCompanions (`src/editor/assets/explorer/asset-companions.ts`)

This file defines the logic for mapping editor-specific asset files (like `.shadergraph`) to their corresponding engine-side companion files (like `.shader.json`).

## Look here to
- determine the expected engine file name given an editor file name and extension.
- find all engine companion files associated with a list of editor assets.
- identify which files in a list are engine companions of other files in the same list.
- understand how the file path is normalized for internal lookups.

## Not here
- The definition of asset extensions: handled by `AssetPaths` ([./asset-paths.md](/editor/assets/explorer/asset-paths.md)).
- The specific structure of `CompanionFile` beyond its usage here.

## How it works
### Mapping Editor to Engine File Names
1. `AssetCompanions.nameFor(name)` takes an editor file `name`.
2. It uses `AssetPaths.extension(name)` to find the extension.
3. It looks up the corresponding transformation rule in `RULES` based on the lowercase extension.
4. If a rule exists, it applies the transformation (e.g., replacing `.shadergraph$` with `.shader.json`) to return the engine file name; otherwise, it returns `null`.

### Filtering Engine Companions from a List
1. `AssetCompanions.of(sources, files)` takes a list of `sources` (editor files) and a list of `files` (potential engine files).
2. It iterates through `sources`, uses `AssetCompanions.nameFor` to find the expected companion name for each source.
3. It generates a `Set` of expected keys using `AssetCompanions.key` for all found companions.
4. It filters the input `files` list, keeping only those whose keys are present in the generated `Set`.

### Identifying Hidden Engine Files
1. `AssetCompanions.hidden(files)` takes a list of `files` (assumed to be editor files).
2. It calls `AssetCompanions.of(files, files)` to find all companion files within that list.
3. It maps the resulting companion files to their `id` and returns them as a `Set<string>`.

## Changing it
### Changing the naming convention for a file type
1. Modify the `RULES` object in `AssetCompanions` to include a new entry or alter an existing one.
2. Ensure the new rule correctly transforms the editor file name to the desired engine file name.

## Contracts & pitfalls
- The `RULES` object dictates the exact mapping; changing it alters the relationship between editor and engine assets.
- `AssetCompanions.key` normalizes paths to lowercase, which must be consistent across all file operations relying on this key.
- `AssetCompanions.of` assumes that the input `files` list contains files that might match the expected companion names derived from `sources`.

## Configuration
No configuration.
