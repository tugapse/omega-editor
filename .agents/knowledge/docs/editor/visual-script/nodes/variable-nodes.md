# Variable Nodes (`src/editor/visual-script/nodes/variable-nodes.ts`)

This file defines the structure and execution logic for nodes that interact with script variables within a visual scripting graph.

## Look here to
- How to change the generated field name for a script variable when it is exposed or private.
- How to modify the behavior of the 'var.get' node when retrieving a variable's value.
- How to alter the execution logic of the 'var.set' node to modify a variable.
- Where to define or change the available variable nodes in the visual scripting system.

## Not here
- The definition of `ScriptVariable` or `VisualScriptGraph` (see `../model/vs-types`).
- The definition of `VsNodeDef` (see `./vs-node-definition`).
- The logic for validating variable names (`isValidIdentifier`).

## How it works
### Defining Variable Nodes
1. The constant `VARIABLE_NODES` holds an array of node definitions (`VsNodeDef[]`), containing 'var.get' and 'var.set'.
2. Each node definition uses `specialize(node, graph)` to dynamically adjust node labels and ports based on the associated `ScriptVariable`.
3. The 'var.get' node executes by calling `findVariable` on the context, checking for validity, and returning a string representation of the variable access (`this.${variableFieldName(v)}`).
4. The 'var.set' node executes by calling `findVariable`, checking for validity, generating the assignment line (`this.${variableFieldName(v)} = ${ctx.input('value')};`), setting the output, and emitting an execution signal (`ctx.emitExec('exec')`).

### Finding a Variable
1. The `findVariable` function attempts to locate a `ScriptVariable` by ID from the node's input, falling back to the first variable in the graph's variable list if no ID is specified.

## Changing it
### Changing Variable Field Naming Convention
1. Modify the `variableFieldName` function in `src/editor/visual-script/nodes/variable-nodes.ts`.
2. Adjust the logic to change whether the variable name is prefixed with an underscore (`_`) based on the `variable.exposed` flag.

### Modifying 'var.get' Output Value
1. Edit the `eval` method within the 'var.get' definition in `src/editor/visual-script/nodes/variable-nodes.ts`.
2. Change the return value from ` { value: \`this.${variableFieldName(v)}\` }` to the desired expression or value.

### Altering 'var.set' Execution Logic
1. Modify the `exec` method within the 'var.set' definition in `src/editor/visual-script/nodes/variable-nodes.ts`.
2. Change the line generation logic from `ctx.line(\`${field} = ${ctx.input('value')};\`);` to implement a different assignment or side effect.

## Contracts & pitfalls
- The `findVariable` function assumes that if a node's 'variable' setting is empty, it should default to `graph.variables[0]`.
- The 'var.get' node fails by calling `ctx.problem('missing_variable')` if the variable is not found or if its name is not a valid identifier.
- The 'var.set' node fails by calling `ctx.problem('missing_variable')` if the variable is not found or if its name is not a valid identifier.
- The execution relies on the context (`ctx`) providing the necessary `graph` and `node` objects to correctly resolve variable state.

## Configuration
No configuration.
