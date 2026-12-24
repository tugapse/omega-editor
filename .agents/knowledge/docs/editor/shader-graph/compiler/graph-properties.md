# GraphProperties (`editor/shader-graph/compiler/graph-properties.ts`)

This file manages the mapping between symbolic property names used in a shader graph and the actual uniform names required by the underlying GLSL shader.

## Look here to
- How to generate a unique, safe uniform name from a property name?
- How to calculate the default value for a property based on its type and provided value?
- How to register a new property in the graph and get its corresponding GLSL uniform name?
- What is the structure of the `PropertyTable` used to track all graph properties?

## Not here
- The definition of `GraphProperty` or `GraphPropertyType`: These are imported from `omega-game-engine`.
- The definition of `NodeValue` or `PortType`: These are imported from `../model/graph-types`.
- The specific GLSL type mapping: `glslType` is imported from `../model/port-types`.

## How it works
### Creating a uniform name
1. Call `uniformName(name, taken)` to generate a GLSL uniform name.
2. The function sanitizes the input `name` to create a base string (e.g., "Tint Color" $\rightarrow$ "p\_tint\_color").
3. It iteratively checks the `taken` set to ensure the generated name is unique, appending `_2`, `_3`, etc., if necessary.

### Registering a property in PropertyTable
1. Call `PropertyTable.use(name, kind, value)` to register a property.
2. The method checks `this.byName` to see if the `name` is already registered. If so, it returns the existing uniform or `null` if the type conflicts.
3. If new, `uniformName` is called to generate a unique uniform name, which is added to `this.uniforms`.
4. A new `GraphProperty` object is created, storing the name, uniform, type, and the result of `propertyDefault`.
5. The new property is stored in `this.byName`, and the uniform name is returned.

### Listing properties
1. Call `PropertyTable.list()` to retrieve all registered `GraphProperty` objects in the order they were first used.
2. Call `PropertyTable.declarations()` to generate an array of GLSL uniform declaration strings based on the types in `this.list()`.

## Changing it
### Changing uniform naming convention
1. Modify the logic inside `uniformName(name, taken)` to alter how the base string is generated or how collisions are handled.
2. Verify that `PropertyTable.use` correctly handles the returned uniform name when registering a property.

### Adjusting default value calculation
1. Modify `propertyDefault(kind, value)` to change how default values are derived for a specific `PortType` or 'color'.
2. Ensure that `PropertyTable.use` correctly passes the `kind` and `value` when calling this function.

## Contracts & pitfalls
- `PropertyTable.use` relies on `uniformName` to guarantee uniqueness; if `uniformName` fails to produce a unique name, subsequent calls might overwrite or conflict.
- The `PropertyTable` assumes that if a name is already present, the `kind` provided in the second call must match the existing property's type, otherwise, it returns `null`.
- `propertyDefault` assumes that if `value` is an array, it has at least `size` elements, otherwise, it defaults to 0 or 1 based on `kind`.

## Configuration
No configuration.
