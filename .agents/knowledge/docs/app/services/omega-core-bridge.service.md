# OmegaCoreBridgeService (`app/services/omega-core-bridge.service.ts`)

This service manages the connection and initialization process between the Angular application and the underlying .NET WebAssembly engine core, exposing its functionalities to the application layer.

## Look here to
- how to initialize the .NET WebAssembly runtime for the first time
- what configuration parameters are required when creating the .NET runtime instance
- how to invoke the `CalculateTransform` method from the engine core
- what to do if `omega-engine-core.dll` cannot be found during export retrieval
- how to check if the engine is already initialized before calling `initializeEngine`

## Not here
- the structure of the engine exports themselves: defined by `OmegaEngineExports`
- the application URL resolution logic: handled by `AppUrl` ([app/services/omega-core-bridge.service.ts](/app/services/omega-core-bridge.service.md))
- the internationalization scope: managed by `scoped` ([i18n/i18n.ts](/i18n/i18n.md))

## How it works
### Initializing the .NET WebAssembly Runtime
1. Check if `this.isInitialized` and `this.dotNetExports` are set; if so, return existing exports immediately.
2. Construct the `dotnetScriptUrl` using `AppUrl.to("assets/wasm/dotnet.js")`.
3. Dynamically import the script module using `import(dotnetScriptUrl)`.
4. Call `dotnetModule.dotnet.withConfig({...})` providing specific assembly and resource mappings.
5. Call `withResourceLoader` to map asset loading to `AppUrl.to(\`assets/wasm/${name}\`)`.
6. Call `.create()` on the configured runtime to instantiate the runtime object.
7. Attempt to retrieve exports using `runtime.getAssemblyExports("omega-engine-core.dll")`.
8. If the first attempt fails, log a warning and retry using `runtime.getAssemblyExports("omega-engine-core")`.
9. Set `this.isInitialized = true` and return `this.dotNetExports`.

### Calculating Transformation
1. Call `this.initializeEngine()` to ensure the runtime is ready and exports are loaded.
2. Check if `exports.OmegaCore?.EngineMath` exists.
3. If present, call `exports.OmegaCore.EngineMath.CalculateTransform(x, y, scale)` and return the result.
4. If not present, throw an error using `tr('error.engine_math_not_available')`.

## Changing it
### Modifying .NET Runtime Configuration
1. Update the `mainAssemblyName` or the list of DLLs within the `withConfig` call in `initializeEngine()`.
2. Ensure any corresponding changes to asset paths are reflected in the `withResourceLoader` function if necessary.
3. Verify that the required DLLs are available in the expected assets directory structure.

### Changing the Fallback Export Retrieval Logic
1. Modify the `catch` block within `initializeEngine()` to change the fallback assembly name from `"omega-engine-core"` to a new string.
2. Update any calling code that relies on the specific structure of the returned exports if the fallback assembly exposes a different interface.

## Contracts & pitfalls
- The service relies on `AppUrl` correctly resolving paths within the `assets/wasm/` directory.
- The initialization process is idempotent: calling `initializeEngine()` multiple times will not re-initialize the runtime if it succeeded once.
- The `calculateTransform` method will throw if the engine initializes but the `OmegaCore.EngineMath` interface is missing.
- The service assumes that `dotnet.js` is available at the path resolved by `AppUrl.to("assets/wasm/dotnet.js")`.

## Configuration
No configuration.
