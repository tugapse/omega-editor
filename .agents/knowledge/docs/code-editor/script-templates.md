# ScriptTemplates (`src/code-editor/script-templates.ts`)

This file is responsible for generating boilerplate TypeScript code strings for different types of scripts: 'game', 'behaviour', and 'class'.

## Look here to
- generate the starting code for a new 'game' script template
- create the boilerplate for a new 'behaviour' script template, including inspector fields
- generate the base code for a generic 'class' script template that handles JSON serialization
- find the structure for the `ScriptTemplates.create` method
- determine the required imports for a 'behaviour' script template

## Not here
- Logic for how the generated script is actually used or instantiated (this file only generates the string).
- Definitions for `Engine`, `ScriptBehaviour`, `JsonSerializable`, etc., which are imported from `omega-game-engine`.

## How it works
### Generating a 'game' template
1. Call `ScriptTemplates.create("game", className)`.
2. The function returns a string containing an `import { Engine } from "omega-game-engine";` and a class extending `Engine`.

### Generating a 'behaviour' template
1. Call `ScriptTemplates.create("behaviour", className)`.
2. The function returns a string containing imports from `omega-game-engine` and a class extending `ScriptBehaviour`.
3. This template includes predefined fields decorated with `@header`, `@range`, and `@tooltip`.

### Generating a 'class' template
1. Call `ScriptTemplates.create("class", className)`.
2. The function returns a string containing imports from `omega-game-engine` and a class extending `JsonSerializable`.
3. This template overrides `fromJson` and `toJsonObject` methods.

## Changing it
### Adding a new script template type
1. Update the `ScriptTemplate` type definition to include the new type string.
2. Add a new `case` block within the `switch` statement in `ScriptTemplates.create`.
3. Provide the desired boilerplate code string for the new template type.

## Contracts & pitfalls
- The `className` provided must be a valid identifier for the generated class.
- The generated code relies heavily on specific imports from `omega-game-engine` (e.g., `Engine`, `ScriptBehaviour`, `JsonSerializable`).
- The 'behaviour' template assumes specific metadata structure (`ClassMetadata`, `ClassType.EntityBehaviour`).

## Configuration
No configuration.
