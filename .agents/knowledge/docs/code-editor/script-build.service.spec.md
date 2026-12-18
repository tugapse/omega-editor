# ScriptBuildServiceSpec (`src/code-editor/script-build.service.spec.ts`)

This file contains unit tests for the `ScriptBuildService`, verifying its behavior regarding script compilation, publishing, and state updates within an Angular testing environment.

## Look here to
- verify the logic of `service.buildMissing('p')` when scripts are present and compilation succeeds.
- check the conditions under which `service.build('p')` results in publishing code.
- confirm that `service.buildMissing('p')` returns false when no scripts are available for a project.
- test the failure path where `service.buildMissing('p')` returns false if compilation errors occur.

## Not here
- The actual implementation logic of `ScriptBuildService` itself (see [src/code-editor/script-build.service.ts](/src/code-editor/script-build.service.md)).
- The definition of `ScriptFile` or `BundleResult` structures (see related service definitions).
- The core logic of `AssetCodeService` or `BrowserCompilerService` (these are mocked).

## How it works
### Testing successful build and publishing flow
1. `beforeEach` sets up mocks for `AssetCodeService`, `BrowserCompilerService`, and `EditorStateService`.
2. `service.buildMissing('p')` is called: This simulates checking if a build is needed; it returns true if scripts exist and compilation is successful.
3. `service.build('p')` is called: This simulates triggering the build; it returns null if the build was already processed or if compilation failed.

### Testing build failure flow
1. `beforeEach` sets up mocks.
2. `result` is configured to contain compilation errors.
3. `service.buildMissing('p')` is called: This executes the build check, which returns false due to the configured errors.

## Changing it
### Modifying the success criteria for `buildMissing`
1. Adjust the mock return value for `AssetCodeService.readScripts` in `beforeEach` to test different script scenarios.
2. Modify the mock return value for `BrowserCompilerService.bundle` to simulate different compilation outcomes (e.g., warnings only, success).
3. Update assertions in the test cases to reflect the new expected return values or side effects (e.g., `published.length`, `builds`).

## Contracts & pitfalls
- The tests rely heavily on the mocked implementations of `AssetCodeService`, `BrowserCompilerService`, and `EditorStateService` behaving exactly as defined in the `beforeEach` block.
- The test assumes that `service.buildMissing` returns `true` only when a build is necessary and possible.
- The test verifies that `EditorStateService.scriptBuilds.update` is called exactly once when a build is successfully processed (`builds` counter increments).

## Configuration
No configuration.
