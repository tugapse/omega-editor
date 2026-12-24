# Port Types (`src/editor/shader-graph/model/port-types.ts`)

This file defines utility functions for mapping between internal shader graph port types and their corresponding GLSL representations, handling type conversions and literal generation.

## Look here to
- determine the size (number of components) of a specific `PortType`
- find the corresponding GLSL type string for a given `PortType`
- implement logic for safely casting an expression from one `PortType` to another in GLSL
- generate a GLSL literal string from a given `PortType` and an array of numbers
- check if two ports can be connected based on their types
- find the widest encompassing `PortType` from a set of input types

## Not here
- The definition of `PortType` itself, which is imported from [./graph-types.md](/src/editor/shader-graph/model/graph-types.md).

## How it works
### Determining Port Size
1. Call `portSize(type)`: A switch statement maps the input `PortType` ('float', 'vec2', 'vec3', 'vec4', 'texture') to its component count (1, 2, 3, 4, 0 respectively).

### Mapping Size to Type
1. Call `typeOfSize(size)`: This function takes a size (1-4) and maps it back to a `PortType` ('float', 'vec2', 'vec3', 'vec4') by clamping the input size between 1 and 4.

### GLSL Type Conversion
1. Call `glslType(type)`: Checks if the input `PortType` is 'texture'; if so, returns 'sampler2D', otherwise returns the `PortType` string itself.

### Finding Widest Type
1. Call `widest(types)`: It maps all input `types` to their sizes using `portSize`, finds the maximum size (ensuring it is at least 1), and then uses `typeOfSize` to return the corresponding `PortType`.

### Checking Connection Compatibility
1. Call `canConnect(from, to)`: Returns true if and only if both the `from` and `to` ports are both 'texture' or both are not 'texture'.

### Casting Expressions
1. Call `castExpr(expr, from, to)`:
    a. Checks for early exit if `from === to`, or if either type is 'texture'.
    b. Determines sizes `a` and `b` using `portSize`.
    c. If `a === 1` (float to anything), it wraps the expression in `to(...)`.
    d. If `b === 1` (anything to float), it returns the `.x` component of the expression.
    e. If `b < a` (wider to narrower), it slices the expression components using `.xyzw`.
    f. Otherwise (wider to wider, or specific vector conversions), it appends a fill value (e.g., ', 0.0' or ', 1.0') to the expression before wrapping it in `to(...)`.

### Generating Literals
1. Call `floatLiteral(n)`: Checks if the input number `n` is finite; if not, returns '0.0', otherwise formats the number to ensure it has a decimal point if it lacks one.
2. Call `literal(type, numbers)`:
    a. Determines the required size using `portSize(type)`.
    b. Maps each required component to a GLSL float literal using `floatLiteral`, defaulting missing numbers to 0.
    c. If the size is 1, returns only the single float literal; otherwise, returns the type wrapped around the comma-separated components.

## Changing it
### Modifying GLSL Type Mapping
1. Update `portSize`: Change the return value for a specific `PortType` in the `switch` statement.
2. Update `typeOfSize`: Adjust the array mapping or the clamping logic if new sizes are introduced.

### Changing Connection Rules
1. Modify `canConnect`: Adjust the boolean logic to allow or disallow connections between specific combinations of `PortType`s.

### Altering Expression Casting Behavior
1. Modify `castExpr`: Change the logic within the `if/else` blocks to alter how components are sliced (`.xyzw`) or how fill values are generated for different size mismatches.

## Contracts & pitfalls
- `portSize` assumes 'texture' maps to 0, which is used as a special case in `canConnect` and `castExpr`.
- `typeOfSize` relies on the input `size` being within the range [1, 4] for predictable output; inputs outside this range are clamped.
- `castExpr` relies on the string literal `'xyzw'` being the correct sequence for component access when slicing.
- `literal` assumes that if `numbers` array is shorter than `portSize(type)`, the missing values should default to 0.

## Configuration
No configuration.
