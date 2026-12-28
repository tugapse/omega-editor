# freshId (`editor/node-graph/model/fresh-id.ts`)

This file provides a utility function to generate a unique identifier string based on a given prefix and a set of already used IDs.

## Look here to
- generate a new unique ID for a node graph element
- ensure generated IDs do not conflict with existing IDs
- find the logic for generating sequential, unique identifiers

## Not here
- The definition or usage of the `prefix` string itself
- The mechanism that provides the `taken` iterable of existing IDs

## How it works
### Generating a fresh ID
1. The function `freshId` takes a `prefix` and an iterable `taken`.
2. It converts `taken` into a `Set` named `used` for efficient lookups.
3. It iterates starting from `n = 1` indefinitely.
4. In each iteration, it checks if the string `${prefix}${n}` exists in the `used` set.
5. If the ID is not found in `used`, the function returns `${prefix}${n}` and terminates.

## Changing it
### Changing the starting number for IDs
1. Modify the initialization of the loop counter `n` inside `freshId` from `let n = 1;` to a different starting integer.
2. Verify that all calling contexts correctly handle the new starting sequence.

## Contracts & pitfalls
- The function assumes that the `taken` iterable contains strings formatted exactly as `${prefix}${number}`.
- The function guarantees uniqueness relative to the provided `taken` set, but if the input `taken` set is incomplete (missing some used IDs), collisions are possible.
- The loop is infinite (`for (let n = 1; ; n++)`) and relies on the input `taken` set eventually not containing the generated ID.

## Configuration
No configuration.
