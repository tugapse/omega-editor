# ScriptRegistration (`src/code-editor/script-registration.ts`)

This file is responsible for automatically discovering and registering all project scripts into the game engine's dependency system using metadata present on script classes.

## Look here to
- How do I include a new set of scripts in the build process?
- Where is the entry point script name defined for the bundle?
- How can I ensure my script class is correctly picked up by the registration logic?
- What happens if two scripts share the same metadata name?

## Not here
- The definition of `Game` class structure: see [main.md](/main.md).
- The specific implementation of `EntityBehaviour` or `RendererBehaviour`: these are assumed to be available from `omega-game-engine`.

## How it works
### Building the script module code
1. `ScriptRegistration.withEntry` takes a map of script paths and an optional entry script path.
2. It constructs a new Map by adding the special `REGISTRATION_SCRIPT` pointing to the generated module code.
3. `ScriptRegistration.module` generates the content of the starting module file:
    a. It filters the input files to find those containing `ScriptMetadataSource.has(source)`.
    b. It imports all necessary scripts (`import * as scriptX from ...`).
    c. It iterates over all imported modules, collecting types that are instances of `EntityBehaviour` and possess a `metadata` object.
    d. It checks for and logs errors if metadata is missing or if the name conflicts with an existing engine class.
    e. It populates a `scripts` Map using the metadata name as the key.
    f. It defines a `register` function which uses `ObjectInstanciator.addDependency` to register the script type, correctly setting the dependency type (`ClassType.RenderBehaviour` or `ClassType.EntityBehaviour`) based on the prototype instance.
    g. It defines the exported `Game` class, which overrides `registerDependencies` to iterate over the collected `scripts` Map and call `register` for each.
    h. It exports `scriptNames` containing all registered names.

## Changing it
### Adding a new script type to be registered
1. Ensure the script class has a `static metadata` property containing a `name`.
2. Verify the script class prototype is an instance of `EntityBehaviour` or `RendererBehaviour`.
3. If the script is intended to be the main entry point, ensure its path is correctly provided to `ScriptRegistration.withEntry`.

## Contracts & pitfalls
- Scripts must have a `static metadata` object containing a `name` for registration to occur.
- If a script's metadata name matches an existing engine class name, it will be ignored and logged as an error.
- If two scripts share the same metadata name, only the last one processed will be registered, and a warning will be logged.
- The generated module relies on `omega-game-engine` providing `ClassType`, `EntityBehaviour`, `ObjectInstanciator`, and `RendererBehaviour`.

## Configuration
No configuration.
