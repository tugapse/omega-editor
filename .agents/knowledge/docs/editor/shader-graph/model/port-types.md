# Port Types (`src/editor/shader-graph/model/port-types.ts`)

This file provides utility functions for determining properties, conversions, and representations of different port types within the shader graph context, particularly relating to GLSL types.

## Look here to
- determine the size (number of components) associated with a given `PortType`
- check if a `PortType` represents a sampler (texture or cubemap)
- convert a numerical size (1-4) back into its corresponding `PortType`
- find the GLSL string representation for a specific `PortType`
- determine the widest numerical type when given an array of `PortType`s
- check if a connection between two ports is valid based on their types
- generate a GLSL expression string when casting one number type to another
- create a GLSL literal string from a given `PortType` and an array of numbers

## Not here
- The definition of `PortType` itself, which is imported from `./graph-types` ([./graph-types.md](/editor/shader-graph/model/graph-types.md)).
- The logic for how nodes connect or execute, which relies on these port types.

## How it works
### Calculating Port Size
The `portSize` function takes a `PortType` and returns its component count: 1 for 'float', 2 for 'vec2', 3 for 'vec3', 4 for 'vec4', and 0 for 'texture'/'cubemap'.

### Determining Sampler Status
The `isSampler` function checks if a `PortType` is 'texture' or 'cubemap'.

### Converting Size to Type
The `typeOfSize` function takes a numerical size (1-4) and maps it back to the corresponding `PortType` ('float' through 'vec4').

### Generating GLSL Type String
The `glslType` function translates a `PortType` into its corresponding GLSL type string ('sampler2D' or 'samplerCube' for samplers).

### Finding Widest Type
The `widest` function calculates the maximum component size among an array of `PortType`s and returns the corresponding `PortType`.

### Checking Connection Validity
The `canConnect` function determines if a connection is valid: if either port is a sampler, they must match exactly; otherwise, any connection is allowed.

### Casting Expressions
The `castExpr` function generates a GLSL expression string to convert from `from` type to `to` type, handling component spreading, truncation, and padding with zeros/ones based on the size difference.

### Creating Number Literals
The `floatLiteral` function converts a standard JavaScript number into a valid GLSL float literal string, ensuring proper formatting for integers or decimals.

### Creating Type Literals
The `literal` function constructs a GLSL literal string for a given `PortType` and an array of numbers, using `floatLiteral` for each component, defaulting missing values to 0.

## Changing it
### Modifying Sampler Detection
To change which types are considered samplers, modify the `isSampler` function by altering the condition checking for 'texture' or 'cubemap'.

### Adjusting Type Size Mapping
To change the component size associated with a type, update the `portSize` function's switch statement for the relevant `PortType`.

### Changing GLSL Type Names
To use different GLSL names for samplers, update the `glslType` function's return values for 'texture' and 'cubemap'.

## Contracts & pitfalls
- `portSize` returns 0 for 'texture' and 'cubemap', which is used in `canConnect` logic.
- `canConnect` logic: If either port is a sampler, they must be identical (`from === to`); otherwise, connections are always allowed (`true`).
- `castExpr` relies on the specific component ordering ('xyzw') when truncating wider vectors.
- `literal` assumes that if `numbers` array is shorter than `portSize(type)`, missing values should default to 0.

## Configuration
No configuration.
