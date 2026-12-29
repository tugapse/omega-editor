# Cubemap Side Names (`editor/cubemap/side-names.ts`)

This file provides utility functions to map a `CubemapSide` identifier to its human-readable name and determine which cubemap side a given world direction corresponds to.

## Look here to
- get the string name for a specific `CubemapSide` ID
- determine which `CubemapSideInfo` a world direction vector points towards
- find the world axis associated with a `CubemapSide`

## Not here
- The definition of `CubemapSide` or `CubemapSideInfo` (defined in `omega-game-engine`)
- The internationalization strings used for naming (handled by `./cubemap.i18n`)

## How it works
### Determining side name
1. `sideName(id)` takes a `CubemapSide` ID.
2. It searches `CUBEMAP_SIDES` to find the entry matching the ID.
3. It extracts the world axis from that entry.
4. It constructs and returns a string combining the translated side name (`tr(\`side.${id}\`)`) and the axis (with '-' replaced by '−').

### Determining side towards
1. `sideTowards(direction)` takes a 3-element direction vector.
2. It iterates over all entries in `CUBEMAP_SIDES` using `reduce`.
3. For each side, it calculates a scalar projection (`along`) of the side's `forward` vector onto the input `direction` vector.
4. It returns the `CubemapSideInfo` corresponding to the side that yields the highest projection value.

## Changing it
### Altering the naming convention for a side
1. Modify the logic within `sideName(id)` if the axis representation needs to change.
2. Ensure the `CUBEMAP_SIDES` constant in `omega-game-engine` remains consistent with expected side IDs.

## Contracts & pitfalls
- The `CUBEMAP_SIDES` array must contain an entry for every `CubemapSide` ID passed to `sideName`, otherwise `find` will return `undefined` and cause a runtime error.
- `sideTowards` assumes the input `direction` is a valid 3-element array (`readonly number[]`).
- The projection calculation relies on the `forward` vectors in `CUBEMAP_SIDES` being correctly oriented relative to the world axes.

## Configuration
No configuration.
