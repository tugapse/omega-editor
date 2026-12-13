# Script Templates (`src/code-editor/script-templates.ts`)

This file is responsible for generating boilerplate code strings for different types of scripts ('game', 'behaviour', 'class') used within the system.

## Look here to
- Generate a new template for a script type not currently supported (e.g., 'system').
- Modify the base structure of the 'game' template to include specific imports or setup.
- Change the default inheritance or constructor logic for 'behaviour' scripts.
- Update the serialization/deserialization boilerplate for 'class' templates.

## Not here
- The definition of `Engine`, `EntityBehaviour`, or `JsonSerializable` classes themselves; these are imported from "omega-game-engine".
- Logic for how the generated code is actually used or executed; this is handled by the code editor components.

## How it works
### Generating a Script Template
1. The `scriptTemplate` function receives a `ScriptTemplate` ('game', 'behaviour', or 'class') and a `className`.
2. A `switch` statement determines the template type.
3. Based on the type, a pre-formatted string template is returned, embedding the provided `className` where necessary, and including specific imports from "omega-game-engine".

### Generating a 'game' template
1. The function returns a string importing `Engine` from "omega-game-engine".
2. It defines a `Game` class extending `Engine`.
3. The `registerDependencies` method is overridden to call `super.registerDependencies()`.

### Generating a 'behaviour' template
1. The function returns a string importing `EntityBehaviour` from "omega-game-engine".
2. It defines a class extending `EntityBehaviour`, setting `this._className` in the constructor.
3. It overrides `initialize` and `update` to call their respective super methods.

### Generating a 'class' template
1. The function returns a string importing `JsonSerializable` and `JsonSerializedData` from "omega-game-engine".
2. It defines a class extending `JsonSerializable`, calling `super(className)` in the constructor.
3. It overrides `fromJson` to call `super.fromJson` and then `this.deserializeAutomatically(jsonObject)`.
4. It overrides `toJsonObject` to merge `super.getBaseJsonInfo()` with `this.serializeAutomatically()`.

## Changing it
### Adding a new script type (e.g., 'system')
1. Add a new case to the `switch` statement in `scriptTemplate`.
2. Define the required imports for the new type from "omega-game-engine".
3. Provide the boilerplate code string for the 'system' template, ensuring it adheres to the expected class structure.

## Contracts & pitfalls
- The returned strings rely on the existence and specific signatures of `Engine`, `EntityBehaviour`, and `JsonSerializable` within "omega-game-engine".
- The 'behaviour' template assumes `this._className` is a valid property to set in the constructor.
- The 'class' template relies on the existence of `deserializeAutomatically` and `serializeAutomatically` methods on the base class instance.

## Configuration
No configuration.
