# TreeGrower (`src/editor/props/generators/tree/tree-grower.ts`)

This file contains the `TreeGrower` class, which is responsible for calculating the geometric skeleton (branches and leaves) of a tree based on a provided `TreeRecipe` and a random seed.

## Look here to
- How to modify the trunk generation parameters (e.g., `TRUNK_SEGMENTS`, `node.radiusCurve`).
- Where to adjust the branching logic, such as controlling the number of branches generated from a parent (`node.count`, `MAX_BRANCHES`).
- How to change the physical properties of the generated tree, like wind sway or gravity influence during branch growth.
- Where to find the logic for placing leaves onto existing branches (`TreeGrower.leaves`).

## Not here
- The definition or structure of the input tree recipe (`TreeRecipe`, `TreeTrunkNode`, `TreeBranchNode`, `TreeLeafNode`), which is defined in `../../prop-types`.
- The mathematical utilities used for vector operations, such as `Vec` or `V3`, which are imported from `./vec`.
- The specific curve functions used for radius modulation, which are imported from `./tree-curves`.

## How it works
### Growing the full tree skeleton
1. The `TreeGrower.grow` method initializes the random number generator using the provided `seed`.
2. It checks if the first node in `recipe.nodes` is a 'trunk' node; if not, it returns an empty skeleton.
3. It calls `TreeGrower.trunk` to generate the initial trunk branch.
4. It iterates through the remaining nodes in `recipe.nodes` (starting from index 1).
5. If the node is 'branch', it calls `TreeGrower.branches`, passing the current set of branches (`current`) as parents, and updates `current` with the newly grown branches.
6. If the node is 'leaf', it calls `TreeGrower.leaves`, passing the current set of branches (`current`) as parents, and accumulates the results in the `leaves` array.
7. The loop breaks early if `current` becomes empty.
8. Finally, it returns the combined `branches` and `leaves` in a `TreeSkeleton`.

### Calculating a point on a branch
1. `TreeGrower.branchAt` takes a `TreeBranch` and a parameter `t` (0 to 1).
2. It calculates the index `i` and fractional part `k` corresponding to `t` across the branch's points.
3. It interpolates the position (`at`), radius, wind, and direction (`along`) between point `i` and point `i+1` using linear interpolation (`Vec.lerp`).

### Generating the trunk
1. `TreeGrower.trunk` iterates from $i=0$ to `TRUNK_SEGMENTS`.
2. In each step, it calculates the point `p`, radius, and wind based on the node's properties and the iteration step $t$.
3. The direction `dir` is updated by incorporating jitter and attraction towards the global up vector, while also being influenced by the node's `upAttraction`.
4. The final branch is returned with calculated `flare` properties.

### Generating branches
1. `TreeGrower.branches` iterates over all `parents` branches provided.
2. For each parent, it calculates the number of new branches to generate (`count`) based on the parent's length relative to the longest parent.
3. For each potential new branch, it determines a starting point `t` on the parent branch.
4. It calculates the initial direction (`dir`) by combining the parent's tangent (`base.along`) with a side vector, then tilting it using `angle`.
5. It calculates the new branch's length using `TreeCurves.at` based on the node's curve.
6. It then iterates over the new branch's segments, updating the direction by applying jitter and a downward gravity force, ensuring the direction does not point too far into the ground.

### Generating leaves
1. `TreeGrower.leaves` iterates over all `parents` branches provided.
2. For each parent, it calculates the number of leaves to spawn (`count`) based on the parent's length.
3. For each leaf, it determines a placement parameter `t` on the parent branch.
4. It uses `TreeGrower.branchAt` to find the base location and direction.
5. It creates a `TreeLeaf` by adding a small randomized offset to the base position and setting its properties.

## Changing it
### Adjusting trunk segment density
1. Change the value of `TRUNK_SEGMENTS` constant.
2. If the change affects visual quality, verify the behavior of `TreeCurves.at(node.radiusCurve, t)` within `TreeGrower.trunk`.

### Altering branching distribution
1. Modify the `node.count` logic within `TreeGrower.branches` to change how many branches spawn from a parent.
2. If you want to limit total branches, adjust `MAX_BRANCHES` or the check `out.length < room` in `TreeGrower.branches`.

### Changing gravity influence on branches
1. Modify the gravity application within the segment loop of `TreeGrower.branches`: change `[0, -node.gravity * 0.25, 0]` or the subsequent checks involving `dir[1]`.

## Contracts & pitfalls
- The trunk generation relies on `recipe.nodes[0]` existing and having `kind: 'trunk'`; otherwise, an empty skeleton is returned.
- Branch generation relies on `parent.length` being non-zero to calculate spawn counts; the code handles this by using `1e-6` as a fallback for `longest`.
- The branch segment calculation uses `Math.min(Math.max(t, 0), 1)` in `TreeGrower.branchAt` to clamp `t` between 0 and 1.
- The trunk generation uses `TreeCurves.at` for radius modulation; ensure the curve provided in `TreeTrunkNode` is appropriate for the desired shape.
- The branch generation applies a gravity bias (`[0, -node.gravity * 0.25, 0]`) which is a hardcoded influence; modifying this affects the overall bending behavior.

## Configuration
No configuration.
