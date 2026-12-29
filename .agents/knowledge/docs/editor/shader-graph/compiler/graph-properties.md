# Graph Properties Compiler Utilities (`src/editor/shader-graph/compiler/graph-properties.ts`)

This file provides utility functions and the `PropertyTable` class responsible for generating unique GLSL uniform names and managing the mapping between graph property names and their corresponding shader uniform declarations.

## Look here to
- how to generate a unique GLSL uniform name from a property name while avoiding collisions
- how to calculate the default value for a property based on its type and provided value
- how to register a new property in the shader graph compilation context
- what the `PropertyTable` exposes for iterating over registered properties

## Not here
- The definition of `GraphProperty`, `GraphPropertyControl`, or `GraphPropertyType` (from `omega-game-engine`).
- The definition of `NodeValue` or `PortType` (from `../model/graph-types`).
- The specific GLSL type mapping logic (from `../model/port-types`).

## How it works
### Generating a Uniform Name
1. `uniformName` takes a property `name` and a set of already `taken` uniform names.
2. It generates a base name by lowercasing and sanitizing the input name (e.g., "Tint Color" becomes "p_tint_color").
3. It checks if the base name is already in `taken`. If so, it appends `_2`, `_3`, etc., until a unique name is found.

### Creating a Property Default Value
1. `propertyDefault` checks if the property `kind` is a sampler (`isSampler`). If so, it returns the string value if available.
2. Otherwise, it determines the required size (4 for 'color', or based on `portSize(kind)`).
3. It initializes an array of that size, filling elements with the provided `value` if finite, or with a default (1 for 'color', 0 otherwise).

### Registering and Listing Properties via `PropertyTable`
1. To register a property, call `PropertyTable.use(name, kind, value, control)`.
2. The `use` method first checks `byName` to see if the property name is already registered.
3. If known, it returns the existing uniform name or `null` if the provided `kind` conflicts with the stored type.
4. If new, it calls `uniformName` to get a unique uniform string, adds it to `uniforms`, and stores a new `GraphProperty` object in `byName`.
5. To retrieve all registered properties in order of first use, call `PropertyTable.list()`.
6. To get the GLSL uniform declaration strings for all registered properties, call `PropertyTable.declarations()`.

## Changing it
### Changing the Uniform Naming Convention
1. Modify the logic inside `uniformName` within `src/editor/shader-graph/compiler/graph-properties.ts`.
2. If the base name generation needs to change, update the regex replacement logic in `uniformName`.
3. Verify that `PropertyTable.use` correctly handles name collisions using the updated naming scheme.

### Altering Default Value Calculation
1. Modify the logic inside `propertyDefault` within `src/editor/shader-graph/compiler/graph-properties.ts`.
2. Adjust the logic for determining the size based on `kind` or change the default fill values (e.g., changing the default for 'color' from 1 to 0).
3. Ensure that `NodeValue` inputs are correctly handled when they are not arrays.

## Contracts & pitfalls
- `PropertyTable.use` assumes that if a property name is already registered, the provided `kind` must match the stored type, or it returns `null`.
- The `uniformName` function guarantees uniqueness only within the scope of the `PropertyTable` instance's `uniforms` set.
- `propertyDefault` relies on `glslType` and `portSize` from `../model/port-types` to correctly determine array sizing and GLSL type representation.
- The `list()` method returns properties strictly in the order they were first registered via `PropertyTable.use`.

## Configuration
No configuration.
