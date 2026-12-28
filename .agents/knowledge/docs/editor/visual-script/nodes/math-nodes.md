# Math Nodes (`src/editor/visual-script/nodes/math-nodes.ts`)

This file defines the complete set of available mathematical nodes for the visual scripting system, providing factory functions and a constant array of node definitions.

## Look here to
- How do I add a new binary operation node (like division or multiplication)?
- Where is the definition for the `math.clamp` node located?
- How can I modify the default input values for the `math.mul` node?
- What are the available mathematical functions (e.g., `Math.sin`, `Math.abs`) exposed as nodes?
- How is the `math.lerp` node implemented?

## Not here
- The definition of `VsNodeDef`: found in [./vs-node-definition.md](/editor/visual-script/nodes/vs-node-definition.md).
- The execution context object (`ctx`): assumed to be available during node evaluation.

## How it works
### Defining Binary Math Nodes
1. Call `binaryMath` with the desired `type`, `labelKey`, and operator (`op`).
2. The function returns a `VsNodeDef` object configured with two number inputs (`a` and `b`) and one number output (`out`).
3. The `eval` function constructs a string expression using the provided operator (e.g., `(a + b)`).

### Defining Unary Math Nodes
1. Call `unaryMath` with the desired `type`, `labelKey`, and function name (`fn`).
2. The function returns a `VsNodeDef` object configured with one number input (`x`) and one number output (`out`).
3. The `eval` function constructs a string expression using the provided function name (e.g., `Math.abs(x)`).

### Defining Specific Math Nodes (Min, Max, Clamp, Lerp, Random)
1. Directly define the node object within the `MATH_NODES` array, specifying `type`, `category: 'math'`, and `labelKey`.
2. Configure inputs and outputs as required for the specific operation.
3. Implement the `eval` function to return the resulting expression string, using `ctx.input()` to access input values.

## Changing it
### Adding a new binary math operation
1. Call `binaryMath` using the new operation symbol and desired labels.
2. Add the returned `VsNodeDef` to the `MATH_NODES` array.
3. Ensure the new node's `type` and `labelKey` are unique within the math category.

### Adding a new unary math function
1. Call `unaryMath` specifying the new function name (`fn`).
2. Add the returned `VsNodeDef` to the `MATH_NODES` array.

### Modifying the `math.lerp` calculation
1. Locate the `math.lerp` definition in `MATH_NODES`.
2. Update the logic within its `eval` function to change how `a`, `b`, and `t` are combined.

## Contracts & pitfalls
- The `eval` function for every node must return an object containing an `out` key whose value is a string representing the mathematical expression.
- Binary math nodes default to `defaultB = 0` unless explicitly overridden (e.g., `math.mul` defaults to 1).
- The `math.random` node relies on the global `Math.random()` function being available in the execution context.
- Input types are strictly defined as `'number'`.

## Configuration
No configuration.
