# OmegaCoreBridgeService (`app/services/omega-core-bridge.service.ts`)

This service manages the connection, initialization, and exposure of functionalities from the underlying .NET WebAssembly engine core to the Angular application.

## Look here to
- How to initialize the .NET WebAssembly runtime and retrieve the `OmegaEngineExports`.
- Where to call `calculateTransform` using the engine's math functions.
- How to check if the engine is already initialized before calling `initializeEngine`.
- What configuration parameters are used when creating the .NET runtime instance.

## Not here
- The definition of the `OmegaEngineExports` interface structure itself.
- The implementation details of the .NET WebAssembly runtime or its DLLs.
- The definition of `AppUrl` or the `scoped` function from `i18n/i18n.ts`.

## How it works
### Initializing the .NET WebAssembly Runtime
1. Check if `this.isInitialized` and `this.dotNetExports` are set; if so, return existing exports immediately.
2. Construct the `dotnetScriptUrl` using `AppUrl.to("assets/wasm/dotnet.js")`.
3. Dynamically import the module from `dotnetScriptUrl` to get `dotnetModule`.
4. Create the runtime instance by calling `dotnetModule.dotnet.withDiagnosticTracing(false).withConfig({...}).withResourceLoader(...)` and finally `.create()`.
5. Attempt to retrieve exports using `runtime.getAssemblyExports("omega-engine-core.dll")`.
6. If the first attempt fails, a fallback attempts to retrieve exports using `runtime.getAssemblyExports("omega-engine-core")`.
7. Set `this.isInitialized = true` and return `this.dotNetExports`.

### Running a Test Calculation
1. Call `this.initializeEngine()` to ensure the engine is ready and retrieve `exports`.
2. Check if `exports.OmegaCore?.EngineMath` exists.
3. If present, call `exports.OmegaCore.EngineMath.CalculateTransform(10, 20, 2)` and return the result.
4. Otherwise, return the `exports` object.

### Calculating Transformation
1. Call `this.initializeEngine()` to ensure the engine is ready and retrieve `exports`.
2. Check if `exports.OmegaCore?.EngineMath` exists.
3. If present, call `exports.OmegaCore.EngineMath.CalculateTransform(x, y, scale)` and return the resulting number.
4. If not present, throw an error using `tr('error.engine_math_not_available')`.

## Changing it
### Modifying .NET Runtime Configuration
1. Locate the `withConfig({...})` call within `initializeEngine`.
2. Update the `mainAssemblyName` or the DLL names listed under `assembly` if the core engine components change.
3. Verify that the resource paths in `resources` match the expected structure within `assets/wasm/`.

### Changing the Fallback Export Retrieval
1. In `initializeEngine`, locate the `try...catch` block around `runtime.getAssemblyExports`.
2. Modify the string passed to `getAssemblyExports` in the `catch` block if the expected name for the fallback assembly changes.

## Contracts & pitfalls
- The service relies on `AppUrl.to("assets/wasm/dotnet.js")` resolving correctly to load the WebAssembly runtime.
- The `initializeEngine` method must successfully complete the runtime creation and export retrieval, or it throws an error.
- `calculateTransform` requires the `OmegaCore.EngineMath` structure to be present in the retrieved exports, otherwise it throws a specific error.
- The service assumes that the necessary DLLs (`omega-engine-core.dll`, etc.) are available in the expected location relative to the runtime loading mechanism.

## Configuration
No configuration.
