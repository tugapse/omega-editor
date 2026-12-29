# ScriptRegistration (`src/code-editor/script-registration.ts`)

This file is responsible for automatically discovering and registering all project scripts into the main application's dependency system by leveraging static metadata present on script classes.

## Look here to
- How do I include a new script in the dependency registration process?
- Where is the entry point script defined for the bundle?
- How can I check if a compiled code string contains specific package script paths?
- What is the order in which scripts are registered (project vs. package)?
- How is the `Game` class extended to include script registrations?

## Not here
- The definition of script paths: handled by [code-editor/script-paths.ts](/src/code-editor/script-paths.md).
- The source of script metadata: handled by [code-editor/script-metadata-source.ts](/src/code-editor/script-metadata-source.md).
- The main application entry point: defined in [main.ts](/main.md).

## How it works
### Building the Registration Bundle
1. `ScriptRegistration.withEntry` takes a map of script files and an optional entry script name, returning a new Map that includes the registration module (`REGISTRATION_SCRIPT`).
2. `ScriptRegistration.module` generates the source code string for the module that starts the bundle.
3. It filters all provided scripts to find those with metadata using `ScriptMetadataSource.has`.
4. It iterates over all imported modules, extracts all types, and filters them to only include types that are functions, possess a `metadata` property, and whose prototype is an instance of `EntityBehaviour`.
5. For each valid type, it checks for a `name` in its metadata; if present and unique, it stores the type in the `scripts` Map.
6. The `register` function is called for each script type, which uses `ObjectInstanciator.addDependency` to register the script's dependency with the appropriate class type (`ClassType.RenderBehaviour` or `ClassType.EntityBehaviour`).
7. Finally, the `Game` class is exported, which extends the base `Game` from `main.ts` and overrides `registerDependencies` to iterate over the collected `scripts` and call `register` for each.

### Checking Package Inclusion
1. `ScriptRegistration.hasPackages` checks if every path provided in `paths` is included within the `code` string after URL encoding.

## Changing it
### Adding a new script to dependency registration
1. Ensure the new script class has a `static metadata` containing a `name`.
2. Update the `files` map passed to `ScriptRegistration.withEntry` to include the new script's path.
3. If the script is part of a package, ensure its path is correctly listed in the package paths used by `ScriptRegistration.hasPackages`.

## Contracts & pitfalls
- The registration relies on script classes having a `static metadata` object containing a `name`.
- If a script's metadata lacks a `name`, it will be logged as an error and not registered.
- If a script's name matches an existing engine class name, it will be logged as an error and not registered.
- If two scripts share the same name, only the last one encountered during iteration will be used.
- The registration order prioritizes project scripts over package scripts due to `packagesFirst` logic.

## Configuration
No configuration.
