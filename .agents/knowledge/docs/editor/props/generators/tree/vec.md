# Vec (`editor/props/generators/tree/vec.ts`)

This file provides static methods for performing standard vector mathematics operations on 3D vectors represented as plain tuples (`V3`).

## Look here to
- Implement vector addition, subtraction, or scaling operations.
- Calculate the dot product or cross product between two vectors.
- Find the magnitude or normalize a 3D vector.
- Generate an orthonormal basis given a direction vector `t`.
- Apply rotation to a vector `v` around an axis `k` using Rodrigues' formula.

## Not here
- Vector definitions or type declarations: These rely on `V3` imported from `./tree-math`.
- Higher-level geometric transformations: These methods are pure mathematical utilities.

## How it works
### Vector Arithmetic
1. `Vec.add(a, b)`: Computes the element-wise sum of two input vectors `a` and `b`.
2. `Vec.sub(a, b)`: Computes the element-wise difference of two input vectors `a` and `b`.
3. `Vec.scale(a, k)`: Multiplies each component of vector `a` by the scalar `k`.
4. `Vec.dot(a, b)`: Calculates the scalar dot product of vectors `a` and `b`.
5. `Vec.cross(a, b)`: Computes the cross product of vectors `a` and `b`.
6. `Vec.magnitude(a)`: Calculates the Euclidean length of vector `a` using `Math.hypot`.
7. `Vec.normalize(a)`: Calculates the magnitude of `a`; if it is zero, it defaults to 1 to prevent division by zero, then divides each component of `a` by this magnitude.
8. `Vec.lerp(a, b, t)`: Linearly interpolates between vector `a` and vector `b` using the factor `t`.

### Basis Generation
1. `Vec.basis(t)`: Determines an "up" vector based on whether `t[1]` is close to 1 or -1 (using a threshold of 0.95). It then calculates a perpendicular vector `u` using `Vec.cross(up, t)` and normalizes it. It returns `[u, Vec.cross(t, u)]`.

### Rotation
1. `Vec.rotate(v, k, angle)`: Implements Rodrigues' rotation formula. It calculates cosine (`c`) and sine (`s`) of the `angle`. It then combines scaled versions of `v`, `Vec.cross(k, v)`, and `k` based on the dot product of `k` and `v` to yield the rotated vector.

## Changing it
### Modifying vector addition/subtraction
1. Modify the implementation inside `Vec.add` or `Vec.sub` to change how components are combined.
2. Ensure the input vectors adhere to the `V3` tuple structure as defined in `./tree-math`.

### Changing the normalization fallback
1. Modify the `|| 1` fallback within `Vec.normalize(a)`.
2. If the fallback needs to change, ensure this change does not break downstream logic relying on a non-zero magnitude for normalization.

## Contracts & pitfalls
- All input vectors (`a`, `b`, `t`, `v`, `k`) must conform to the `V3` tuple structure (three numeric elements).
- `Vec.normalize(a)` handles zero-magnitude vectors by using a fallback of 1; this behavior must be accounted for if subsequent operations rely on the resulting vector having a magnitude of 1.
- `Vec.basis(t)` relies on the threshold `0.95` to decide the initial `up` vector; changing this threshold alters the behavior when `t` is nearly vertical.

## Configuration
No configuration.
