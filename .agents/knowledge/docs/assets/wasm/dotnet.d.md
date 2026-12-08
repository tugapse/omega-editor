## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **Wasm Runtime Definitions** | [assets/wasm/dotnet.d.ts](/assets/wasm/dotnet.d.ts) |

This file serves as a TypeScript declaration file (`.d.ts`) defining the interfaces and types necessary to interact with a .NET runtime compiled to WebAssembly (Wasm). It provides the necessary contracts for functions, configuration objects, and memory structures that bridge JavaScript/TypeScript code with the underlying native Wasm environment.

It acts as a crucial interface layer, allowing higher-level application code to configure, initialize, and execute the .NET runtime without needing direct knowledge of the low-level Emscripten bindings. It integrates configuration structures like [MonoConfig](/assets/wasm/dotnet.d.md) and exposes the primary entry points for runtime management.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `NativePointer` | Interface | Represents a generic pointer type within the Wasm memory space. |
| `VoidPtr` | Interface | A pointer type specifically designated as void. |
| `CharPtr` | Interface | A pointer type specifically designated for character strings. |
| `Int32Ptr` | Interface | A pointer type specifically designated for 32-bit integers. |
| `EmscriptenModule` | Interface | Defines the low-level interface to the Emscripten runtime, including heap access and C-style function calls (`ccall`, `cwrap`). |
| `DotnetHostBuilder` | Interface | Provides a fluent builder pattern for configuring the .NET runtime environment before instantiation. |
| `MonoConfig` | Type | A configuration object detailing runtime settings such as resource loading, globalization mode, and environment variables. |
| `ResourceGroups` | Interface | Defines the structure for specifying and loading various types of runtime assets (assemblies, PDBs, etc.). |
| `ResourceList` | Type | A map structure used within `ResourceGroups` to associate asset names with integrity hashes. |
| `LoadBootResourceCallback` | Type | A callback function used by `DotnetHostBuilder` to override the default mechanism for fetching boot resources. |
| `LoadingResource` | Interface | Describes a resource being loaded, including its name, URL, and the promise representing its download. |
| `AssetEntry` | Interface | Defines a single asset to be loaded, specifying its behavior, URL, and optional metadata. |
| `SingleAssetBehaviors` | Type | A union type enumerating the possible behaviors for a loaded asset (e.g., "dotnetwasm", "resource", "assembly"). |
| `AssetBehaviors` | Type | A union type encompassing all possible asset handling behaviors. |
| `GlobalizationMode` | Enum | Defines the operational modes for ICU data loading within the runtime. |
| `DotnetModuleConfig` | Type | Configuration specific to a module, potentially extending `MonoConfig` and including Emscripten bindings. |
| `APIType` | Type | Defines the high-level API available after the runtime is initialized, including methods for running main functions and accessing heap memory. |
| `RuntimeAPI` | Type | The complete object returned upon successful runtime initialization, containing the `EmscriptenModule` and the high-level `APIType`. |
| `ModuleAPI` | Type | A structure containing the `dotnet` builder and an `exit` function for runtime control. |
| `IDisposable` | Interface | Defines a contract for objects that can be explicitly disposed of. |
| `IMemoryView` | Interface | Extends `IDisposable` and provides methods for reading and writing data between the Wasm memory and typed arrays. |
| `dotnet` | Constant | The globally exposed instance of `DotnetHostBuilder`. |
| `exit` | Function | A global function alias for `mono_exit`, used to signal the runtime exit. |
| `createDotnetRuntime` | Function | The primary factory function used to instantiate the entire .NET runtime. |

## 3. Implementation Details & Side Effects
- **Core Logic:** This file contains no executable logic; it is purely a set of type definitions. It describes the structure of the runtime initialization process, where `DotnetHostBuilder` is used to configure parameters (like environment variables or resource paths) before calling `createDotnetRuntime` to obtain the `RuntimeAPI`.
- **Side Effects:** None (as a declaration file).
- **Error Handling:** None (as a declaration file).

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.
