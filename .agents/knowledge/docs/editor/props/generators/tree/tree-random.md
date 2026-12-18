# TreeRandom (`editor/props/generators/tree/tree-random.ts`)

This file provides a static utility class, `TreeRandom`, for generating deterministic, seeded random number sequences used in tree structure generation.

## Look here to
- how to generate a reproducible random sequence for a tree structure
- implement a specific seed to ensure the same tree is generated repeatedly
- find the implementation of the mulberry32 seeded random number generator

## Not here
- logic for traversing or manipulating the generated tree structure
- configuration settings for tree generation parameters

## How it works
### Generating a seeded random function
1. Call `TreeRandom.seeded(seed)` with an integer `seed`.
2. The function initializes internal state `a` based on the seed using XOR operations.
3. It returns an anonymous function that, when called, updates `a` using specific arithmetic operations (`a = (a + 0x6d2b79f5) | 0;`), calculates a pseudo-random value `t` using bitwise operations and `Math.imul`, and finally normalizes `t` to return a float between 0 and 1.

## Changing it
### Changing the seeding algorithm
1. Modify the initial state calculation within `TreeRandom.seeded(seed)` to use a different seed derivation method.
2. Update the internal state update logic within the returned function to use a different pseudo-random number generator algorithm.

## Contracts & pitfalls
- The returned function must be called sequentially to generate a new random number each time.
- The internal state `a` is mutated on every call to the returned function, ensuring sequence dependency.

## Configuration
No configuration.
