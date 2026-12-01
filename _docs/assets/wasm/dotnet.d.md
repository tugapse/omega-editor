## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **dotnet.d.ts** | [assets/wasm/dotnet.d.ts](/assets/wasm/dotnet.d.ts) |

This file serves as a TypeScript declaration file defining the external interface for the .NET runtime compiled to WebAssembly (Wasm). Its primary responsibility is to expose the necessary types, interfaces, and global functions that allow JavaScript code to interact with the underlying C#/.NET runtime environment running in the browser. It provides bindings for memory management, I/O operations, and application lifecycle control.

Architecturally, this component acts as the primary bridge between the JavaScript host environment and the Wasm runtime. It defines the contract for initialization (`DotnetHostBuilder`), runtime execution (`RuntimeAPI`), and low-level memory access (`EmscriptenModule`, `NativePointer`). Consumers of this file rely on it to correctly type-check interactions with the runtime, such as calling `dotnet.create()` or using `EmscriptenModule.ccall`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `NativePointer` | Interface | Represents a raw pointer type used for memory addressing within the Wasm module. |
| `VoidPtr` | Interface | A specific type of `NativePointer` representing a void pointer. |
| `CharPtr` | Interface | A specific type of `NativePointer` representing a character pointer. |
| `Int32Ptr` | Interface | A specific type of `NativePointer` representing a 32-bit integer pointer. |
| `EmscriptenModule` | Interface | Defines low-level Wasm/Emscripten functions like memory allocation (`_malloc`), function calling (`ccall`), and heap access. |
| `InstantiateWasmSuccessCallback` | Type | Callback signature executed upon successful Wasm instantiation. |
| `InstantiateWasmCallBack` | Type | Callback signature used during the Wasm instantiation process. |
| `TypedArray` | Type | Union type encompassing various standard JavaScript typed arrays used for memory manipulation. |
| `DotnetHostBuilder` | Interface | Provides a fluent builder pattern for configuring the .NET runtime before it is initialized and run. |
| `MonoConfig` | Type | Configuration object passed to `DotnetHostBuilder` to specify runtime settings like resource paths and debugging levels. |
| `ResourceExtensions` | Type | Maps resource extension names to lists of resources. |
| `ResourceGroups` | Interface | Defines the structure for grouping various types of assets (e.g., `wasmNative`, `pdb`, `icu`) to be loaded. |
| `ResourceList` | Type | A map where keys are asset names and values are optional integrity hashes. |
| `LoadBootResourceCallback` | Type | Callback function used by `DotnetHostBuilder` to override the default mechanism for fetching boot resources. |
| `LoadingResource` | Interface | Describes a resource being loaded, including its URL and potential promise for the response. |
| `AssetEntry` | Interface | Defines a single asset to be loaded, including its name, behavior, and optional metadata like `hash` or `virtualPath`. |
| `SingleAssetBehaviors` | Type | Union type enumerating specific behaviors for loading assets (e.g., `"dotnetwasm"`, `"resource"`). |
| `AssetBehaviors` | Type | Union type combining `SingleAssetBehaviors` with more specific loading behaviors. |
| `GlobalizationMode` | Enum | Defines how the runtime should handle globalization (e.g., `Sharded`, `Invariant`). |
| `DotnetModuleConfig` | Type | Configuration object used when creating a runtime, potentially including overrides for `MonoConfig`. |
| `APIType` | Type | Defines the high-level API methods available after the runtime is initialized, such as `runMain` and heap manipulation functions. |
| `RuntimeAPI` | Type | The complete interface returned upon successful runtime initialization, containing the `Module` and the high-level `APIType`. |
| `ModuleAPI` | Type | A specialized interface providing access to the `dotnet` builder and an `exit` function. |
| `CreateDotnetRuntimeType` | Type | A function signature used to create the .NET runtime instance, accepting a factory function or configuration object. |
| `WebAssemblyBootResourceType` | Type | Union type enumerating the types of resources that can be loaded during the boot process. |
| `IDisposable` | Interface | Defines a contract for objects that can be cleanly shut down via a `dispose()` method. |
| `IMemoryView` | Interface | Extends `IDisposable` and provides methods for reading and writing data between JavaScript and Wasm memory. |
| `mono_exit` | Function | External function declaration for exiting the runtime with a specified code and reason. |
| `dotnet` | Constant | A globally available instance of `DotnetHostBuilder` for direct configuration. |
| `exit` | Constant | A globally available reference to the `mono_exit` function. |
| `getDotnetRuntime` | Function | Global function to retrieve an initialized `RuntimeAPI` given a runtime ID. |
| `createDotnetRuntime` | Function | Global function implementing `CreateDotnetRuntimeType` to instantiate the runtime. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The file itself is a declaration file, meaning it contains no executable logic. It defines the structure and contracts for the runtime environment. The logic resides within the implementations of the interfaces like `DotnetHostBuilder` and `RuntimeAPI`.
- **Side Effects:** None within this declaration file. It only describes potential side effects (e.g., network I/O via `LoadBootResourceCallback`, or process exit via `mono_exit`) that the implemented runtime will exhibit.
- **Error Handling:** The `DotnetHostBuilder` methods return `Promise<RuntimeAPI>` or `Promise<number>`, indicating that initialization and execution are asynchronous and can result in promise rejections or specific exit codes.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.