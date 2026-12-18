# InspectorMapData (`editor/inspectors/inpector-data.ts`)

This class holds configuration data defining how an inspector panel should behave for a specific element, including which properties to display and which to ignore.

## Look here to
- define which properties are displayed in the inspector for a specific element type
- specify keys that should be ignored or blocked during element inspection
- set the target class name that this inspector configuration applies to

## Not here
- The logic for rendering the inspector panel itself
- The mechanism for loading or applying this configuration data

## How it works
Definitions only: no runtime flow. This file defines the structure of `InspectorMapData`, which contains arrays for `blckedKeys` and `properties`, and a string for `targetClassName`.

## Changing it
### Modifying blocked keys
1. Update the `blckedKeys` array within an instance of `InspectorMapData` to include new property names to ignore.

### Changing target element type
1. Update the `targetClassName` string in an instance of `InspectorMapData` to match a different class name.

### Altering displayed properties
1. Modify the `properties` array in an instance of `InspectorMapData` by adding or removing objects defining `{ key: string, inpectorType: string }`.

## Contracts & pitfalls
- The `targetClassName` must accurately reflect the class name this configuration is intended for.
- The structure of objects within the `properties` array must maintain the `{ key: string, inpectorType: string }` shape for correct rendering.

## Configuration
No configuration.
