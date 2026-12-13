# OmegaCoreBridgeService (`app/services/omega-core-bridge.service.ts`)

This service manages the lifecycle and interface to the .NET WebAssembly runtime, providing access to core engine functionalities like mathematical transformations.

## Look here to
- How do I initialize the .NET WebAssembly Runtime?
- Where can I find the `CalculateTransform` function exposed from the engine?
- What happens if the initial attempt to load `omega-engine-core.dll` fails?
- How do I ensure the engine is initialized before calling calculation methods?

## Not here
- The definition of the `OmegaEngineExports` interface structure.
- The implementation details of the internationalization service ([i18n/i18n.md](/i18n/i18n.md)).
- The application URL configuration ([../app-url](/../app-url.md)).

## How it works
### Initializing the .NET Runtime
1. Check `this.isInitialized` and `this.dotNetExports`; if both are true, return cached exports immediately.
2. Construct the `dotnetScriptUrl` using `appUrl("assets/wasm/dotnet.js")`.
3. Dynamically import the module from `dotnetScriptUrl` to get `dotnetModule`.
4. Call `dotnetModule.dotnet.withDiagnosticTracing(false)` to start configuration.
5. Configure the runtime using `withConfig`, specifying `mainAssemblyName` and listing required DLLs/resources in the `resources` object.
6. Set up `withResourceLoader` to resolve assets using `appUrl(\`assets/wasm/${name}\`)`.
7. Create the runtime instance via `.create()`.
8. Attempt to retrieve exports using `runtime.getAssemblyExports("omega-engine-core.dll")`.
9. If step 8 fails, it falls back to `runtime.getAssemblyExports("omega-engine-core")` after logging a warning.
10. Set `this.isInitialized = true` and return the exports.

### Running a Test Calculation
1. Call `this.initializeEngine()` to ensure the runtime is ready and retrieve `exports`.
2. Check if `exports.OmegaCore?.EngineMath` exists.
3. If present, call `exports.OmegaCore.EngineMath.CalculateTransform(10, 20, 2)` and return the result.
4. If not present, return the raw `exports` object.

### Calculating Transform
1. Call `this.initializeEngine()` to ensure the runtime is ready and retrieve `exports`.
2. Check if `exports.OmegaCore?.EngineMath` exists.
3. If present, call `exports.OmegaCore.EngineMath.CalculateTransform(x, y, scale)` and return the result.
4. If not present, throw an error using the translated message from `tr('error.engine_math_not_available')`.

## Changing it
### Modifying the .NET Runtime Configuration
1. Update the `resources` object within `withConfig` in `initializeEngine()` to include or remove DLLs/resources needed by the engine.
2. If changing resource paths, ensure the `withResourceLoader` callback correctly resolves the new paths using `appUrl`.
3. If changing the main assembly name, update the string passed to `withConfig` and the subsequent calls to `getAssemblyExports`.

## Contracts & pitfalls
- The service relies on `appUrl` correctly resolving paths within the `assets/wasm/` directory structure.
- The fallback logic in `initializeEngine` assumes that if `.dll` fails, the name without the extension (`omega-engine-core`) will succeed.
- The `calculateTransform` method throws an error if `OmegaCore.EngineMath` is missing, relying on the translation service ([i18n/i18n.md](/i18n/i18n.md)) for the error message.
- The service maintains internal state (`isInitialized`, `dotNetExports`); repeated calls to `initializeEngine` after successful initialization will return the cached result without re-running the setup.

## Configuration
No configuration.
