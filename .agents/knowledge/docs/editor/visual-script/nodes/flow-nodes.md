# Flow Nodes (`src/editor/visual-script/nodes/flow-nodes.ts`)

This file defines a collection of predefined flow control nodes (`FLOW_NODES`) used within the visual scripting system, implementing logic for branching, sequencing, looping, and timing.

## Look here to
- Implement a conditional execution path using the `flow.branch` node.
- Add a new type of flow control node to the available options.
- Modify the iteration logic for the `flow.for` loop, specifically changing default start/end values.
- Change how the `flow.cooldown` node manages its internal state based on elapsed time.
- Introduce a new node that calculates the total elapsed time since the script started.

## Not here
- The definition of a node structure: provided by `VsNodeDef` in `./vs-node-definition`.
- The execution context (`ctx`) methods like `ctx.line()` or `ctx.emitExec()`.

## How it works
### Flow Node Definition
1. The `FLOW_NODES` array is initialized, containing several node definitions.
2. Each node definition specifies its `type`, `category`, `labelKey`, and input/output ports.
3. For nodes with execution logic (e.g., `flow.branch`, `flow.for`), the `exec(ctx)` function runs, which uses `ctx` methods to generate code based on input conditions or parameters.
4. Nodes like `flow.elapsed_time` use an `eval(ctx)` function to calculate and return a value based on accumulated state (`this._elapsedTime`).

### Flow.Branch Execution
1. The `exec(ctx)` function reads the boolean value from the `condition` input.
2. It generates code to execute the 'true' path (`ctx.emitExec('true')`) if the condition is true, or the 'false' path (`ctx.emitExec('false')`) otherwise.

### Flow.For Execution
1. The `exec(ctx)` function reads `start` and `end` inputs.
2. It initializes a fresh variable (`idx`) and sets the `index` output.
3. It generates a `for` loop structure, executes the `body` output, and finally emits the `done` output.

### Flow.ForEach Execution
1. The `exec(ctx)` function initializes fresh variables for the list, index, and item.
2. It checks if the input `list` is an array.
3. If it is an array, it generates a standard `for` loop, sets the `item` and `index` outputs for each iteration, executes the `body` output, and finally emits the `done` output.

### Flow.Once Execution
1. The `exec(ctx)` function checks a private flag (`_once_${ctx.node.id}`).
2. If the flag is false, it sets the flag to true and emits the `out` output; otherwise, it does nothing.

### Flow.Cooldown Execution
1. The `exec(ctx)` function initializes a private cooldown timer field.
2. It adds an update line that decrements the timer based on `elapsed`.
3. It checks if the timer is zero or less; if so, it resets the timer using the `duration` input and emits `ready`; otherwise, it emits `waiting`.

### Flow.Delay Execution
1. The `exec(ctx)` function initializes a timer and a callback field.
2. It adds an update line that decrements the timer based on `elapsed`.
3. It sets the timer using the `seconds` input and defines a callback that emits `after` when the timer reaches zero.

## Changing it
### Modifying the `flow.branch` condition logic
1. Update the `exec(ctx)` function within the `flow.branch` definition.
2. Change how `ctx.input('condition')` is interpreted or how the resulting code is generated.
3. Ensure the input port definition for `condition` still matches the expected type (`boolean`).

### Changing the `flow.for` loop bounds
1. Modify the default values in the `inputs` array for `flow.for` (e.g., changing `[0]` to `[1]`).
2. If the logic needs to change, update the `ctx.line()` calls inside the `exec(ctx)` function.

### Adjusting `flow.cooldown` behavior
1. Modify the `ctx.addUpdateLine()` call in `flow.cooldown` to change how `elapsed` affects the cooldown timer.
2. Adjust the logic within the `if/else` block in `exec(ctx)` if the transition between `ready` and `waiting` needs alteration.

## Contracts & pitfalls
- The `flow.cooldown` node relies on the execution context providing an `elapsed` variable in its update cycle.
- The `flow.delay` node relies on the execution context providing an `elapsed` variable for its update line.
- The `flow.for_each` node assumes the input `list` can be reliably checked using `Array.isArray()`.
- The `flow.once` node relies on `ctx.node.id` being available and unique for correct state tracking across executions.

## Configuration
No configuration.
