# fresh-id (`src/editor/shader-graph/model/fresh-id.ts`)

This file provides a utility function to generate a unique identifier string based on a given prefix and a set of already used IDs.

## Look here to
- generate a new unique ID for a shader graph element
- find the next available ID given a prefix and a list of used IDs
- determine how ID generation handles collisions

## Not here
- The definition or usage of the `prefix` string beyond its role in ID construction.
- The mechanism for tracking or providing the `taken` set of IDs.

## How it works
### Generating a fresh ID
1. The function `freshId` takes a `prefix` string and an iterable `taken` set of strings.
2. It converts the `taken` iterable into a `Set` named `used` for efficient lookup.
3. It enters an infinite loop, incrementing a counter `n` starting from 1.
4. In each iteration, it checks if the constructed ID (`${prefix}${n}`) exists in the `used` set.
5. If the ID is not found in `used`, the function returns that ID immediately, exiting the loop.

## Changing it
### Changing the starting number for ID generation
1. Modify the initialization of the loop counter `n` within `freshId` to start at a different integer.
2. Ensure any downstream consumers expecting the ID format are compatible with the new starting number.

## Contracts & pitfalls
- The function assumes that the input `taken` iterable contains strings that conform to the expected `${prefix}${number}` format for collision checking to be effective.
- The function guarantees that the returned ID is unique relative to the provided `taken` set.

## Configuration
No configuration.
