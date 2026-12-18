# MonacoService script revalidation (`src/code-editor/monaco.service.spec.ts`)

This file contains unit tests for the `MonacoService`, specifically verifying the logic around script revalidation, model creation, and disposal behavior when interacting with a mocked Monaco environment.

## Look here to
- verify how `MonacoService` handles script revalidation after a batch of new scripts
- test if `MonacoService` avoids rechecking models that already exist or are shaders
- check the behavior of script revalidation when a model is explicitly disposed via `service.disposeModel`

## Not here
- The actual implementation details of `MonacoService` itself (use `src/code-editor/monaco.service.ts`).
- The main application entry point logic ([main.md](/main.md)).

## How it works
### Testing script revalidation after batch creation
1. `beforeEach` sets up a mock Monaco environment (`monaco`) and injects `MonacoService` into the test environment.
2. `service.createOrGetModel` is called for two different TypeScript scripts.
3. `expect(monaco.setOptions).toBe(0)` asserts no initial options check occurs.
4. `await Promise.resolve()` allows asynchronous operations to settle.
5. `expect(monaco.setOptions).toBe(1)` asserts that the batch creation triggers exactly one options check.
6. `expect(monaco.languages.typescript.typescriptDefaults.eager).toBeTrue()` confirms the eager model synchronization is enabled.

### Testing model existence and shader handling
1. `service.createOrGetModel` is called for an existing script (`Scripts/main.ts`) and then for a shader (`Shaders/x.frag`).
2. `await Promise.resolve()` allows asynchronous operations to settle.
3. `expect(monaco.setOptions).toBe(1)` asserts that no new options checks occur if the model exists or is a shader.

### Testing script revalidation upon disposal
1. `service.createOrGetModel` is called for a script (`Scripts/a.ts`).
2. `service.disposeModel` is called for the created script and a non-existent script (`Scripts/missing.ts`).
3. `await Promise.resolve()` allows asynchronous operations to settle.
4. `expect(monaco.setOptions).toBe(2)` asserts that disposing models triggers subsequent revalidation checks.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The mock environment relies on `window as any` to hold the `monaco` object during tests.
- The test logic relies on `await Promise.resolve()` to force asynchronous execution steps to complete before assertions are made.

## Configuration
No configuration.
