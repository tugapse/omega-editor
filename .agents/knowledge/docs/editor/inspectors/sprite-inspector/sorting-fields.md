# Sorting Fields (`editor/inspectors/sprite-inspector/sorting-fields.ts`)

This file defines the standard sorting layer and order fields used by 2D renderers within the editor inspector.

## Look here to
- Define a new sorting layer option for sprites.
- Change the default order value for sprites.
- Modify the hint text shown for the sorting layer field.
- Add a new sorting parameter beyond layer and order.

## Not here
- The definition of `SortingLayers` itself, which comes from `omega-game-engine`.
- The implementation details of `choice` or `amount` functions, which are imported from `../settings/setting-fields`.

## How it works
### Defining Sorting Fields
1. The constant `SORTING_FIELDS` is initialized as a `readonly SettingField[]`.
2. It contains two entries: one using `choice` to select a `sorting_layer` from `SortingLayers.names`, and one using `amount` to set the `order_in_layer` as a numerical value.

## Changing it
### Adding a new sorting field
1. Import necessary types/functions if the new field type requires them.
2. Add a new entry to the `SORTING_FIELDS` array, using `choice` or `amount` as appropriate, defining its key, default value, and hints.

## Contracts & pitfalls
- Layer names must match the exact names provided in `SortingLayers.names` from `omega-game-engine`.
- The `order_in_layer` field expects a numerical value, defaulting to 1.

## Configuration
No configuration.
