# Material Nodes (`editor/visual-script/nodes/material-nodes.ts`)

This file defines the set of available visual script nodes for manipulating material properties, including setting color, setting shader properties, and interacting with shader globals.

## Look here to
- How do I change the logic for setting the material color on an entity?
- Where is the definition for the 'material.set_shader_property' node located?
- How do I add a new node type for material manipulation?
- What is the default value used for the color input in 'material.set_color'?

## Not here
- The definition of `VsEmitContext` or `VsNodeDef`: found in `./vs-node-definition`.
- The implementation details of `MeshRendererBehaviour` or `ShaderGlobals`: these are external dependencies used within the node execution logic.

## How it works
### Executing 'material.set_color'
1. The `exec` function is called with a `VsEmitContext`.
2. `targetExpr(ctx)` determines the target entity context, defaulting to `this.parent` if no entity is linked.
3. The material (`m`) and color (`c`) variables are initialized using the entity context and the input color value.
4. If the material has a color property, the R, G, B, and A components are set based on the input color array.
5. `ctx.emitExec('exec')` signals completion.

### Executing 'material.set_shader_property'
1. The `exec` function is called with a `VsEmitContext`.
2. The material (`m`) and input value (`v`) are initialized using the entity context and the 'value' input.
3. If the material has a `values` property, the specified property is set in the material's values array, ensuring the input value is an array if it wasn't already.
4. `ctx.emitExec('exec')` signals completion.

### Executing 'material.set_shader_global'
1. The `exec` function is called with a `VsEmitContext`.
2. `ShaderGlobals.set()` is called using the 'name' and 'value' inputs to modify a global shader variable.
3. `ctx.emitExec('exec')` signals completion.

### Evaluating 'material.get_shader_global'
1. The `eval` function is called with a `VsEmitContext`.
2. It returns an object containing the string expression `ShaderGlobals.get(<name>)` which will be evaluated later.

## Changing it
### Modifying the entity target for material operations
1. Modify the `targetExpr` function to change the default target when `ctx.linked('entity')` is false.
2. Update the logic within the `exec` functions of `material.set_color` and `material.set_shader_property` if the target entity context changes.

### Changing the default color for 'material.set_color'
1. Update the `default` array in the inputs definition for the `material.set_color` node to reflect the new default color.

## Contracts & pitfalls
- The `exec` functions rely on the existence of `MeshRendererBehaviour` on the target entity to access `.shader` and `.material`.
- The `material.set_shader_property` assumes that if the input 'value' is not an array, it can be safely wrapped into an array containing a `Number()` conversion.
- The `material.get_shader_global` returns a string expression, meaning the actual retrieval logic is deferred to the execution context.

## Configuration
No configuration.
