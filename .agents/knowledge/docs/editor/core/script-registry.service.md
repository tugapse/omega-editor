# ScriptRegistryService (`editor/core/script-registry.service.ts`)

This service maintains a registry of script classes loaded by the engine, tracking which scripts are currently active and providing a mechanism to check if a registered class belongs to a script that has been removed.

## Look here to
- How to register a set of script names and their corresponding class factories.
- Determine if a specific script class name is no longer present in the currently loaded scripts.
- Understand the internal state tracking of loaded script names and factories.

## Not here
- The main entry point for application bootstrapping: see [main.md](/main.md).
- The implementation details of dependency resolution: see `ObjectInstanciator`.

## How it works
### Registering a script bundle
1. Call `loaded(names: readonly string[])` with an array of script names.
2. The `this.current` set is updated to contain exactly the provided `names`.
3. For every `name` in `names`, the corresponding factory is retrieved using `ObjectInstanciator.getDependency(name)` and stored in `this.factories` mapped by `name`.

### Checking if a script is gone
1. Call `isGone(name: string)` with a script name.
2. The method checks if the `name` is not in `this.current` AND if `this.factories` contains the `name` AND if the factory stored in `this.factories` matches the factory returned by `ObjectInstanciator.getDependency(name)`.
3. Returns `true` if the conditions are met, indicating the script is gone.

## Changing it
### Modifying script registration logic
1. Update the `loaded` method in `ScriptRegistryService`.
2. Ensure that any changes to how `ObjectInstanciator.getDependency(name)` is called are reflected in the logic.
3. If the dependency resolution mechanism changes, the logic in `isGone` might need adjustment to maintain consistency.

## Contracts & pitfalls
- `this.current` must accurately reflect the set of names passed to `loaded()` for the current state.
- `isGone` relies on the assumption that if a factory exists in `this.factories`, it was previously registered, and the comparison against `ObjectInstanciator.getDependency(name)` is the definitive check for its current existence/identity.
- The service is provided in 'root', implying a singleton pattern across the application.

## Configuration
No configuration.
