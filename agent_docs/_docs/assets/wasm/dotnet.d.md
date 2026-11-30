## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **dotnet.d.ts** | [assets/wasm/dotnet.d.ts](/assets/wasm/dotnet.d.ts) |

This file serves as a TypeScript declaration file (`.d.ts`) defining the interfaces and types necessary to interact with a .NET runtime compiled to WebAssembly (Wasm). Its primary responsibility is to provide type safety and a strongly-typed contract for JavaScript code that needs to call into the low-level Wasm environment, including memory management, system calls, and runtime initialization.

It acts as the bridge layer between the high-level JavaScript host environment and the compiled .NET runtime instance. It defines structures like `EmscriptenModule` and `RuntimeAPI`, allowing external code to configure, run, and interact with the managed .NET application lifecycle via the `DotnetHostBuilder` interface.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `NativePointer` | Interface | Represents a raw pointer type within the Wasm memory space. |
| `VoidPtr` | Interface | A specialized pointer type, extending `NativePointer`. |
| `CharPtr` | Interface | A specialized pointer type for character arrays, extending `NativePointer`. |
| `Int32Ptr` | Interface | A specialized pointer type for 32-bit integers, extending `NativePointer`. |
| `EmscriptenModule` | Interface | Defines low-level Wasm/Emscripten functions like `_malloc`, `_free`, `ccall`, and heap accessors. |
| `InstantiateWasmSuccessCallback` | Type | Callback signature executed upon successful WebAssembly instantiation. |
| `InstantiateWasmCallBack` | Type | Callback signature used during the Wasm instantiation process. |
| `TypedArray` | Type | Union type encompassing various JavaScript typed arrays used for memory manipulation. |
| `DotnetHostBuilder` | Interface | Provides a fluent builder pattern for configuring the .NET runtime startup process. |
| `MonoConfig` | Type | Configuration object containing settings like resource paths, download limits, and debugging levels for the runtime. |
| `ResourceExtensions` | Type | Maps extension names to resource lists, allowing for custom resource handling. |
| `ResourceGroups` | Interface | Defines the structure for grouping various types of assets (e.g., `assembly`, `pdb`, `wasmNative`). |
| `ResourceList` | Type | A map where keys are asset names and values are optional integrity hashes. |
| `LoadBootResourceCallback` | Type | A callback function used to override the default mechanism for loading boot resources from custom sources. |
| `LoadingResource` | Interface | Describes a resource being loaded, including its URL and associated promise. |
| `AssetEntry` | Interface | Defines metadata for a single asset, including its name, behavior, and optional overrides. |
| `SingleAssetBehaviors` | Type | Enumeration defining the specific type or role of an asset (e.g., "dotnetwasm", "resource"). |
| `AssetBehaviors` | Type | Union type combining `SingleAssetBehaviors` with resource loading types. |
| `GlobalizationMode` | Enum | Defines the operational mode for ICU data loading (e.g., "Sharded", "All"). |
| `DotnetModuleConfig` | Type | Configuration object for initializing a specific .NET module, including imports and exports. |
| `APIType` | Type | Defines the high-level API methods available after the runtime is initialized, such as `runMain` and heap manipulation functions. |
| `RuntimeAPI` | Type | The complete interface returned upon successful runtime initialization, containing the `Module` and `APIType`. |
| `ModuleAPI` | Type | A minimal interface providing access to the `dotnet` builder and an `exit` function. |
| `CreateDotnetRuntimeType` | Type | A function type responsible for creating and initializing the entire .NET runtime instance. |
| `WebAssemblyBootResourceType` | Type | Enumeration specifying the type of resource being loaded during boot. |
| `IDisposable` | Interface | Defines a contract for resources that must be explicitly cleaned up via `dispose()`. |
| `IMemoryView` | Interface | Extends `IDisposable` and provides methods for reading and writing data between Wasm memory and JavaScript TypedArrays. |
| `mono_exit` | Function | External declaration for exiting the runtime with a specific code and reason. |
| `dotnet` | Constant | A globally available instance of `DotnetHostBuilder` for immediate configuration. |
| `exit` | Constant | A globally available function alias for `mono_exit`. |
| `getDotnetRuntime` | Function | Global function to retrieve a previously initialized `RuntimeAPI` instance by its ID. |
| `createDotnetRuntime` | Function | Global function implementing `CreateDotnetRuntimeType` to bootstrap the runtime. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The file primarily serves as a comprehensive type definition layer. It models the state and capabilities of the .NET runtime environment. The `DotnetHostBuilder` implements a fluent configuration pattern, allowing users to chain setup methods (`withConfig`, `withEnvironmentVariable`, etc.) before calling `create()` or `run()`. The `EmscriptenModule` interface exposes direct bindings to underlying Wasm functions for memory and system interaction.
- **Side Effects:** The types themselves do not execute logic, but they define interfaces that *will* cause side effects when implemented: network interaction (via `LoadBootResourceCallback`), filesystem interaction (via `FS_createPath`, `FS_createDataFile`), and global state mutation (via `mono_exit`).
- **Error Handling:** The `DotnetHostBuilder.create()` method returns a `Promise<RuntimeAPI>`, indicating asynchronous initialization which inherently handles setup errors. The `onAbort` and `onExit` properties within `EmscriptenModule` allow for explicit error and exit handling hooks during runtime execution.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables are explicitly read or configured within this declaration file itself; configuration is managed via the `MonoConfig` object passed to `DotnetHostBuilder`.

**Module Dependencies:**
- **Standard/External:** None explicitly listed as external dependencies; relies on standard JavaScript/TypeScript types (`Int8Array`, `Uint8Array`, `Promise`, etc.).
- **Internal:** None.