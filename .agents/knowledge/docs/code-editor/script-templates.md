# ScriptTemplates (`src/code-editor/script-templates.ts`)

This file is responsible for generating boilerplate code strings for new scripts based on a specified type ('game', 'behaviour', or 'class').

## Look here to
- generate the starting code for a new 'game' script template
- create the boilerplate for an 'EntityBehaviour' script
- generate the base code for a generic 'JsonSerializable' class script
- find the structure for `ScriptTemplates.create`
- determine the required imports for different script types

## Not here
- The definition of `Engine` or `EntityBehaviour` (these are imported from `omega-game-engine`).
- The logic for serialization/deserialization (handled by `omega-game-engine` methods like `serializeAutomatically`).

## How it works
### Generating a 'game' template
1. Call `ScriptTemplates.create` with `template: "game"` and a `className`.
2. The function returns a string importing `Engine` from `"omega-game-engine"` and defining a class extending `Engine`.

### Generating a 'behaviour' template
1. Call `ScriptTemplates.create` with `template: "behaviour"` and a `className`.
2. The function returns a string importing several types from `"omega-game-engine"` and defining a class extending `EntityBehaviour`.
3. The generated code includes hardcoded properties like `speed` using `NumberRange` and overrides for `initialize`, `update`, `toJsonObject`, and `fromJson`.

### Generating a 'class' template
1. Call `ScriptTemplates.create` with `template: "class"` and a `className`.
2. The function returns a string importing `JsonSerializable` and `JsonSerializedData` from `"omega-game-engine"` and defining a class extending `JsonSerializable`.

## Changing it
### Adding a new script template type
1. Update the `ScriptTemplate` type definition to include the new type string.
2. Add a new `case` block inside `ScriptTemplates.create` matching the new type.
3. Provide the corresponding boilerplate code string for the new template type.

## Contracts & pitfalls
- The generated code relies on the existence and structure of classes like `Engine`, `EntityBehaviour`, and `JsonSerializable` from `"omega-game-engine"`.
- The 'behaviour' template hardcodes specific properties like `speed` and assumes certain methods like `serializeAutomatically` are available on the base class.
- The `className` parameter must be a valid identifier for the generated code.

## Configuration
No configuration.
