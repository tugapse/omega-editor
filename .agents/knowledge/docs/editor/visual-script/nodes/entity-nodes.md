# Entity Nodes (`src/editor/visual-script/nodes/entity-nodes.ts`)

This file defines the collection of nodes available in the 'entity' category for the visual scripting system, providing various methods to query, modify, and manipulate game entities within the scene context.

## Look here to
- Implement a new entity operation, like getting a specific component or adding a new property.
- Change the default behavior when an entity input is not explicitly linked (e.g., in `targetExpr`).
- Modify how entity references are resolved when using `entity.find_by_name`.
- Alter the execution logic for setting an entity's parent (`entity.set_parent`).
- Add a new entity node type to the 'entity' category.

## Not here
- The definition of a node structure (`VsNodeDef`) is in `./vs-node-definition`.
- The context object (`VsEmitContext`) and its methods are imported from `./vs-node-definition`.
- The overall visual script execution flow is managed elsewhere.

## How it works
### Entity Self Reference
The `entity.self` node evaluates to return the entity associated with the node's parent context (`this.parent`).

### Entity Finding and Querying
- `entity.find_by_name`: Takes a string name input and generates code to find an entity by that name within the scene.
- `entity.get_parent`: Uses `targetExpr(ctx)` to determine the current entity context, then generates code to access its parent entity.
- `entity.get_children`: Generates code to map and filter the children of the current entity's transform to return a list of parent entities.
- `entity.get_child`: Generates code to access a specific child entity by index from the current entity's transform.
- `entity.find_child`: Generates code to find a child entity by name from the current entity.
- `entity.get_descendants`: Generates code to call the `descendants()` method on the current entity's transform.
- `entity.get_name`: Generates code to retrieve the name property of the current entity.
- `entity.get_tag`: Generates code to retrieve the tag property of the current entity.
- `entity.get_active`: Generates code to check the boolean status of the current entity's active property.
- `entity.is_valid`: Generates code to check if the entity exists and is not destroyed.

### Entity Modification and Execution
- `entity.set_parent`: Executes code to set the parent of the entity specified in the input, using the provided parent entity expression.
- `entity.set_name`: Executes code to set the name property of the entity specified in the input.
- `entity.set_tag`: Executes code to set the tag property of the entity specified in the input.
- `entity.set_active`: Executes code to set the active property of the entity specified in the input.
- `entity.set_shown`: Executes code to set the shown property of the entity specified in the input.
- `entity.clone`: Executes code to clone the entity, add the clone to the scene, and output the clone entity.
- `entity.destroy`: Executes code to remove the entity from the scene tree.

## Changing it
### Adding a new entity query node
1. Define a new node object conforming to `VsNodeDef` within the `ENTITY_NODES` array.
2. Implement the `eval` or `exec` function to generate the desired entity interaction code.
3. Ensure the node's `category` is set to `'entity'`.

### Modifying entity reference resolution
1. Locate the `targetExpr` function.
2. Change the conditional logic inside `targetExpr` to alter the default entity resolution when `ctx.linked('entity')` is false.

## Contracts & pitfalls
- `targetExpr(ctx)` assumes that if no entity is linked, the parent entity (`this.parent`) is a valid context for entity operations.
- Execution nodes (`exec` functions) rely on the context (`ctx`) being available to emit execution commands (`ctx.emitExec('exec')`).
- Entity modification nodes (e.g., `entity.set_name`) must handle null/undefined entity references gracefully, as demonstrated by checks like `if (${e})`.
- The `entity.clone` node assumes `this.scene` exists and has an `addEntity` method.

## Configuration
No configuration.
