# InspectorMapData (`editor/core/inpector-data.ts`)

This class defines the structure for holding metadata about properties inspected within an editor component.

## Look here to
- define a new property type for inspection
- add a new key that should be blocked during inspection
- modify the structure of properties tracked for an inspector
- initialize or read the `InspectorMapData` structure

## Not here
No relevant external dependencies or flows are referenced in this file.

## How it works
Definitions only: no runtime flow. This file defines the `InspectorMapData` class structure which holds arrays of blocked keys, a target class name, and an array of property definitions.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- `properties` must maintain the structure `{ key: string, inpectorType: string }`.
- `blckedKeys` is an array intended to hold strings.

## Configuration
No configuration.
