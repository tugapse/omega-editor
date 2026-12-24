# ReferenceChoices (`editor/inspectors/reference-slot/reference-choices.ts`)

This file provides static utility methods for generating and manipulating lists of selectable choices for reference fields, distinguishing between scene entities and prefabs.

## Look here to
- how to generate the list of selectable scene entities for a reference field
- how to generate the list of selectable prefabs from a list of assets
- how to check if a given asset is considered a prefab
- how to determine if a `SceneEntity` is valid for a specific `InspectorReference`
- how to filter a list of `ReferenceChoice` based on a search string
- how to get the parent hierarchy path for a `SceneEntity`

## Not here
- The definition of `InspectorReference` or `SceneEntity` (from `omega-game-engine`).
- The full list of assets (`ListedAsset` structure) is assumed to be provided externally.

## How it works
### Generating Entity Choices
1. Call `ReferenceChoices.entities(objects, reference)` with a list of `SceneEntity` objects and an `InspectorReference`.
2. The function filters `objects` using `ReferenceChoices.fits(reference, e)` to keep only valid entities.
3. Each valid entity is mapped to a `ReferenceChoice`, using `ReferenceChoices.parentsOf(e)` to determine its location (`where`).

### Generating Prefab Choices
1. Call `ReferenceChoices.prefabs(assets)` with a list of `ListedAsset` objects.
2. The function filters `assets` using `ReferenceChoices.isPrefab(a)` to keep only prefab assets.
3. Each prefab asset is mapped to a `ReferenceChoice`, using `ReferenceChoices.prefabUri(a.id)` for the value and `ReferenceChoices.folderOf(a.virtualPath ?? '')` for the location.
4. The resulting choices are sorted alphabetically by name.

### Filtering Choices
1. Call `ReferenceChoices.filter(choices, search)` with a list of `ReferenceChoice` and a search string.
2. The search string is split into lowercase words.
3. The function filters the choices, keeping only those where both the name and where fields contain every word from the search query.

## Changing it
### Modifying Entity Filtering Logic
1. Adjust the logic inside `ReferenceChoices.fits(reference, entity)` to change which entity properties are checked against the `InspectorReference`.
2. If the check relies on `entity.behaviours`, ensure the expected behaviour class names are correctly defined elsewhere.

### Changing Prefab Identification
1. Modify `ReferenceChoices.isPrefab(asset)` to include new criteria for identifying a prefab asset, potentially checking `asset.assetType` or filename extensions.

## Contracts & pitfalls
- `ReferenceChoices.fits` assumes `entity.transient` accurately reflects whether an entity should be selectable.
- `ReferenceChoices.parentsOf` relies on `t.parentEntity` existing for parent entities; if this is null, the path construction might be incomplete.
- `ReferenceChoices.folderOf` assumes standard '/' path separators for input paths.
- The `ReferenceChoice.value` must be either a `SceneEntity` (for entities) or a string URI (for prefabs).

## Configuration
No configuration.
