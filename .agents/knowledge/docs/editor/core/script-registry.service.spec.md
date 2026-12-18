# ScriptRegistryService Spec (`src/editor/core/script-registry.service.spec.ts`)

This file contains unit tests for the `ScriptRegistryService` to verify its logic regarding script registration and tracking when scripts are removed or re-registered.

## Look here to
- verify the behavior of `isGone` after calling `loaded` on `ScriptRegistryService`
- test how re-registering a script affects its status in `ScriptRegistryService`
- confirm that scripts not explicitly loaded are correctly reported as not gone by `ScriptRegistryService`

## Not here
- The implementation details of `ScriptRegistryService` itself (see [editor/core/script-registry.service.md](/editor/core/script-registry.service.md)).
- The definition of `ObjectInstanciator` or its dependency registration methods.

## How it works
### Testing script removal and re-registration
1. Initialize `ScriptRegistryService`.
2. Register dependencies using `ObjectInstanciator.addDependency` for test cases ('RegistrySpecA', 'RegistrySpecB').
3. Call `registry.loaded(['RegistrySpecA', 'RegistrySpecB'])` to mark scripts as present.
4. Assert that `registry.isGone('RegistrySpecA')` is false.
5. Call `registry.loaded(['RegistrySpecB'])` again, effectively removing 'RegistrySpecA' from the loaded list.
6. Assert that `registry.isGone('RegistrySpecA')` is true, but `registry.isGone('RegistrySpecB')` is false.
7. Assert that an unregistered script ('RotateBehaviour') is not marked as gone.
8. Re-register 'RegistrySpecA' using `ObjectInstanciator.addDependency`.
9. Assert that `registry.isGone('RegistrySpecA')` is false after re-registration.

## Changing it
### Modifying the removal/re-registration logic
1. Modify the test case structure within `describe('ScriptRegistryService', ...)` to test a different sequence of `loaded` calls.
2. Update assertions to reflect the new expected state of `isGone` based on the modified flow.

## Contracts & pitfalls
- The test assumes that `ObjectInstanciator.addDependency` correctly registers the specified names for the test environment.
- The test verifies that `loaded` acts as a set operation; subsequent calls to `loaded` only update the state based on the provided list.

## Configuration
No configuration.
