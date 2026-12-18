# ScriptRegistrationSpec (`src/code-editor/script-registration.spec.ts`)

This file contains unit tests verifying the behavior of `ScriptRegistration` regarding module generation, script inclusion, and entry point handling.

## Look here to
- Verify how `ScriptRegistration.module` handles imports when provided a map of scripts.
- Confirm the behavior of `ScriptRegistration.module` when no `main.ts` entry is present.
- Check the contract for adding a specific entry point using `ScriptRegistration.withEntry`.

## Not here
- The actual implementation details of `ScriptRegistration` or `ScriptTemplates` (see `/code-editor/script-registration.md` or `/code-editor/script-templates.md`).
- The content of `main.ts` itself (see `/main.md`).

## How it works
### Testing module generation with scripts
1. `ScriptTemplates.create` is used to generate script objects (`game`, `player`).
2. `ScriptRegistration.module` is called with a `Map` containing file paths and their corresponding script objects.
3. Assertions verify that imports match the provided script paths and that non-script files are excluded from imports.

### Testing module generation without main.ts
1. `ScriptRegistration.module` is called with a `Map` containing only script objects, omitting `main.ts`.
2. Assertions verify that `main.ts` is not imported and that the engine entry point (`Game: engine.Engine`) is present.

### Testing entry point addition
1. `ScriptRegistration.withEntry` is called with a `Map` containing the entry file and its script object.
2. Assertions verify that the resulting keys include both the entry file and the `REGISTRATION_SCRIPT` identifier.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test assumes `ScriptTemplates.create` correctly generates valid script objects for use in `ScriptRegistration`.
- The test relies on the specific behavior that `ScriptRegistration.module` only imports files explicitly provided in the input `Map`.

## Configuration
No configuration.
