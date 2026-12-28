# VisualScriptGraph Types (`src/editor/visual-script/model/vs-types.ts`)

This file defines the core data structures, types, and utility functions governing the structure and data flow within Visual Scripting (`.vscript`) documents.

## Look here to
- determine the valid data types that can flow between nodes (`VsDataType`).
- find the constraints for numeric variables exposed in the Inspector (`VariableRange`).
- understand how to check if a port is an execution flow port (`isExecType`).
- see the rules for determining if two ports can connect (`canConnectTypes`).
- find the default value for a specific data type when a variable is uninitialized (`defaultValueFor`).
- know how to convert a data type and value into a TypeScript literal string representation (`tsLiteral`).

## Not here
- The definition of the underlying graph components (`GraphClip`, `GraphNode`, etc.) which are imported from [../../node-graph/model/graph-types.md](/editor/visual-script/model/vs-types.ts).
- The specific UI rendering logic for displaying variable hints on a node card (`formatVsValue`).

## How it works
### Defining Data Flow Types
The system defines `VsDataType` as a union of primitive types and complex types. `VsPortType` extends this by including `'exec'` for flow control. `VsValue` specifies that inline values can be `number[]`, `string`, or `boolean`.

### Validating Identifiers
The `isValidIdentifier` function uses a regex (`IDENT_RE`) and a predefined set of `RESERVED` keywords to ensure that names used for classes or variables adhere to JavaScript/TypeScript naming conventions.

### Formatting Literal Expressions
The `tsLiteral` function takes a `VsPortType` and `VsValue` to generate a string that represents the value as it would appear in TypeScript code, handling specific formatting for booleans, numbers, strings, and vectors.

### Casting Expressions
The `castTsExpr` function provides a mechanism to wrap an expression string in `String()` if the target port type is `'string'`, otherwise, it passes the expression through unchanged, respecting type compatibility rules.

### Formatting Value Hints
The `formatVsValue` function generates a short, readable string hint for a node port based on its type and value, omitting hints for execution flow or complex types.

## Changing it
### Changing Allowed Data Types
1. Modify the `VsDataType` union type to include new primitives or complex types.
2. Update `VsPortType` if the new type requires special handling (e.g., adding `'exec'` logic).
3. Update `canConnectTypes` to reflect the new type's connectivity rules.
4. Update `defaultValueFor` to provide a sensible default for the new type.

### Modifying Variable Range Constraints
1. Adjust the `VariableRange` interface if new constraints (e.g., precision) are needed.
2. Update the `ScriptVariable` interface if new metadata fields are required for variables.

## Contracts & pitfalls
- `canConnectTypes` logic dictates connectivity; changing this without updating node behavior will cause runtime connection failures.
- `tsLiteral` relies on `num` helper; ensure `num` handles all potential `VsValue` inputs correctly, especially when converting to finite numbers.
- `ScriptVariable.type` excludes `'any'`, `'behaviour'`, and `'list'`; if a variable needs to hold one of these, it must be handled outside the standard `ScriptVariable` structure.
- `VS_PORT_COLORS` and `VS_CATEGORY_COLORS` are hardcoded lookups; changing these affects visual representation across the editor.

## Configuration
No configuration.
