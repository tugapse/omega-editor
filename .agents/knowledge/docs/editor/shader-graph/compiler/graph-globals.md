# GraphGlobals (`src/editor/shader-graph/compiler/graph-globals.ts`)

This file manages the mapping between user-defined global names in a shader graph and the actual uniform names used by the underlying engine, ensuring uniqueness across all defined globals.

## Look here to
- How to generate a unique uniform name for a global given its name and existing uniforms.
- Where to register a new global variable within a shader graph compilation context.
- How to retrieve the list of all registered global definitions for shader compilation output.
- What the default value calculation is when a global is registered.

## Not here
- The definition of `GraphGlobal` or `NodeValue`: these are imported from `omega-game-engine` and `../model/graph-types`.
- The definition of `portSize`: this is imported from `../model/port-types`.

## How it works
### Registering a Global Uniform
1. Call `GlobalTable.use(name, type, value)` to register a global.
2. The function first checks `this.byName` to see if `name` is already known.
3. If known, it checks if the existing type matches the input `type`; if so, it returns the existing uniform name, otherwise it returns `null`.
4. If not known, `globalUniform(name, this.uniforms)` is called to generate a unique uniform name, which is added to `this.uniforms`.
5. A default value array is created based on `portSize(type)` using a fallback function that checks if the input `value` (if an array) has a finite number at index `i`, defaulting to `0` otherwise.
6. The global definition is stored in `this.byName`, and the generated uniform name is returned.

### Listing Globals
1. Call `GlobalTable.list()` to return an array of all registered `GraphGlobal` objects from `this.byName.values()`.

### Generating Declarations
1. Call `GlobalTable.declarations()` to map over all registered globals and return an array of strings formatted as `uniform <type> <uniform>;`.

## Changing it
### Modifying Uniform Name Generation
1. Change the logic within `globalUniform(name, taken)` to alter how the base name is constructed or how collision resolution (`n++`) is handled.
2. This change affects how unique uniform names are generated across all uses of `GlobalTable.use()`.

### Altering Default Value Behavior
1. Modify the fallback logic inside `GlobalTable.use()` where `const fallback = (i: number) => (Number.isFinite(numbers[i]) ? numbers[i]! : 0);` is defined.
2. This change dictates the default value assigned to a global if the input `value` does not provide a finite number for a specific port index.

## Contracts & pitfalls
- `GlobalTable.use()` returns `null` if a global name is already registered but with a conflicting `type`.
- The `globalUniform` function guarantees uniqueness by appending `_n` if the base name is taken, but this relies on the `taken` set being accurate.
- The default value calculation assumes that if `value` is an array, its length corresponds to the required `portSize(type)`.

## Configuration
No configuration.
